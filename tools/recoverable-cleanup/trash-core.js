// priority: 100
// Transaction/state logic; Minecraft/filesystem details are supplied by the host adapter.
var CCBTrashCore = (function () {
  function create(host, options) {
    var cfg = options || {};
    var countdown = null;
    var last = host.read('last.json');
    var blocked = host.exists ? host.exists('pending.json') : !!host.read('pending.json');
    var claims = host.read('claims.json') || {batch: null, entries: {}};
    var busy = false;
    var uncertain = Object.keys(claims.entries).some(function (id) { return claims.entries[id].state === 'reserved'; });
    var remaining = 0;
    if (last) last.entries.forEach(function (e) { if (claims.batch !== last.id || !claims.entries[e.uuid]) remaining++; });
    function uncertainClaims() { return uncertain; }
    function record(type, data) { host.audit({time: host.now(), type: type, data: data}); }
    function status() {
      return {blocked: blocked || uncertainClaims(), countdown: !!countdown, deadline: countdown ? countdown.deadline : null,
        batch: last ? last.id : null, entries: last ? last.entries.length : 0};
    }
    function available() {
      return page(0, Math.max(1, remaining)).entries;
    }
    function availableCount() { return blocked || busy || uncertain || !last ? 0 : remaining; }
    function page(index, size) {
      var total = availableCount(), pages = Math.max(1, Math.ceil(total / size));
      index = Math.max(0, Math.min(index, pages - 1));
      var result = {page: index, pages: pages, total: total, entries: []};
      if (!total) return result;
      var skip = index * size, seen = 0;
      for (var i = 0; i < last.entries.length && result.entries.length < size; i++) {
        var entry = last.entries[i];
        if (claims.batch === last.id && claims.entries[entry.uuid]) continue;
        if (seen++ >= skip) result.entries.push(entry);
      }
      return result;
    }
    function clean() {
      if (blocked || busy || uncertainClaims()) throw new Error('存在未完成事务');
      busy = true;
      var started = host.now();
      try {
        var selected = host.collect();
        var batch = {schema: 1, id: String(started), created: started, entries: [], items: 0};
        if (last && last.id === batch.id) batch.id += '-next';
        // Records contain immutable SNBT strings and are not mutated by the adapter.
        selected.forEach(function (entry) { batch.entries.push(entry.record); batch.items += entry.record.count; });
        // One snapshot and all discards happen on the same server-thread callback.
        if (last) host.write('previous.json', last);
        host.write('previous-claims.json', claims);
        host.write('pending.json', {schema: 1, phase: 'prepared', batch: batch});
        if (host.prepare) host.prepare(selected);
        record('cleanup_prepared', {batch: batch.id, entities: selected.length, items: batch.items});
        selected.forEach(function (entry) { host.discard(entry.entity); });
        host.flush();
        host.write('last.json', batch);
        host.remove('pending.json');
        last = batch;
        claims = {batch: batch.id, entries: {}};
        remaining = batch.entries.length;
        record('cleanup_complete', {batch: batch.id, entities: selected.length, items: batch.items, milliseconds: host.now() - started});
        host.notice('[扫地阿姨] 清理完成：' + selected.length + ' 个掉落物实体，共 ' + batch.items + ' 件物品，耗时 ' + (host.now() - started) + 'ms。输入 /trash 取回丢失的物品，下一轮成功清理后将被清空。');
        return {id: batch.id, entities: batch.entries.length, items: batch.items};
      } catch (error) {
        blocked = true;
        throw error;
      } finally { busy = false; }
    }
    function start() {
      if (countdown || busy || blocked || uncertainClaims()) return false;
      var next = {deadline: host.now() + 600000, five: false, second: -1};
      record('countdown_start', {deadline: next.deadline});
      host.notice('[扫地阿姨] 10 分钟后清理掉落物。 及时输入/trash 来取回上一轮清理的物品');
      countdown = next;
      return true;
    }
    function cancel() {
      var had = !!countdown;
      countdown = null;
      if (had) record('countdown_cancelled', {});
      return had;
    }
    function claim(player, batchId, uuid) {
      if (blocked || busy || uncertainClaims() || !last || last.id !== batchId) return false;
      if (claims.batch !== last.id) claims = {batch: last.id, entries: {}};
      if (claims.entries[uuid]) return false;
      var entry = null;
      for (var i = 0; i < last.entries.length; i++) if (last.entries[i].uuid === uuid) {
        if (entry !== null) return false;
        entry = last.entries[i];
      }
      if (entry === null || !host.canReceive(player, entry)) return false;
      busy = true;
      try {
        claims.entries[uuid] = {state: 'reserved', player: host.playerId ? host.playerId(player) : String(player), time: host.now()};
        uncertain = true;
        host.write('claims.json', claims);
        record('claim_reserved', {batch: batchId, uuid: uuid, player: claims.entries[uuid].player, item: entry.item, count: entry.count});
        host.deliver(player, entry);
        host.savePlayer(player);
        claims.entries[uuid].state = 'claimed';
        host.write('claims.json', claims);
        record('claim_complete', {batch: batchId, uuid: uuid, player: claims.entries[uuid].player, item: entry.item, count: entry.count});
        uncertain = false;
        remaining--;
        return true;
      } catch (error) {
        // A persisted reservation is never automatically retried after a crash/error.
        claims.entries[uuid].state = 'reserved';
        uncertain = true;
        blocked = true;
        throw error;
      } finally { busy = false; }
    }
    function tick() {
      if (!countdown) return;
      var left = Math.ceil((countdown.deadline - host.now()) / 1000);
      if (left <= 0) { countdown = null; clean(); return; }
      if (left <= 300 && !countdown.five) {
        countdown.five = true;
        host.notice('[扫地阿姨] 5 分钟后清理掉落物');
      }
      if (left <= 10 && left !== countdown.second) {
        countdown.second = left;
        host.notice('[扫地阿姨] 距离清理还有 ' + left + ' 秒');
      }
    }
    return {start: start, tick: tick, status: status, sweep: clean, available: available, availableCount: availableCount,
      page: page, hasCountdown: function () { return countdown !== null; }, claim: claim, cancel: cancel};
  }
  return {create: create};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CCBTrashCore;
