// priority: 100
// Transaction/state logic; Minecraft/filesystem details are supplied by the host adapter.
var CCBTrashCore = (function () {
  function create(host, options) {
    var cfg = options || {};
    var countdown = null;
    var last = host.read('last.json');
    function exists(name) { return host.exists ? host.exists(name) : !!host.read(name); }
    var blocked = exists('pending.json') || exists('discarded.json');
    var claims = host.read('claims.json') || {batch: null, entries: {}};
    var busy = false;
    var uncertain = Object.keys(claims.entries).some(function (id) { return claims.entries[id].state === 'reserved'; });
    var remaining = 0;
    function recount() {
      remaining = 0;
      if (last) last.entries.forEach(function (e) { if (claims.batch !== last.id || !claims.entries[e.uuid]) remaining++; });
    }
    recount();
    function uncertainClaims() { return uncertain; }
    function record(type, data) { host.audit({time: host.now(), type: type, data: data}); }
    function status() {
      return {blocked: blocked || uncertainClaims(), reserved: uncertain, countdown: !!countdown, deadline: countdown ? countdown.deadline : null,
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
    // A pending snapshot is not proof of removal. Never use the merged spawn
    // guard as evidence: it may already include UUIDs from the pending file.
    function recoveryPlan() {
      if (busy || countdown || uncertain) throw new Error('正在操作或有未确认的领取，不能恢复');
      var pending = exists('pending.json'), discarded = exists('discarded.json');
      if (!blocked || (!pending && !discarded)) throw new Error('没有待恢复的清理事务');
      if (pending && discarded) throw new Error('存在多份事务标记，请人工核验');
      var file = discarded ? 'discarded.json' : 'pending.json';
      var journal = host.read(file), batch = journal && journal.batch;
      if (pending && journal && journal.schema === 2) throw new Error('实体移除尚未确认，禁止发布，请人工核验');
      if (!batch || journal.schema !== (discarded ? 2 : 1) || journal.phase !== 'prepared' || batch.schema !== 1 ||
          !Number.isSafeInteger(batch.created) || batch.created <= 0 ||
          (batch.id !== String(batch.created) && batch.id !== String(batch.created) + '-next') ||
          !Array.isArray(batch.entries) || batch.entries.length > cfg.maxEntitiesPerSweep) {
        throw new Error('无法识别待恢复快照');
      }
      var current = host.read('last.json'), previous = host.read('previous.json');
      var committed = !!current && current.id === batch.id;
      if ((committed && !equal(current, batch)) ||
          (!committed && (!equal(current, previous) || (current && current.created >= batch.created)))) {
        throw new Error('当前批次与事务历史不符');
      }
      var persisted = host.read('tombstones.json'), seen = {}, count = 0;
      if (!persisted || typeof persisted !== 'object' || Array.isArray(persisted)) throw new Error('缺少去重主文件');
      batch.entries.forEach(function (e) {
        if (!e || typeof e.uuid !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(e.uuid) ||
            seen[e.uuid] || !Number.isSafeInteger(e.count) || e.count <= 0 ||
            !Number.isSafeInteger(persisted[e.uuid]) || persisted[e.uuid] < batch.created) {
          throw new Error('物品记录或持久化 UUID 去重证据不完整');
        }
        seen[e.uuid] = true;
        count += e.count;
      });
      if (count !== batch.items) throw new Error('待恢复物品总数不符');
      var ledger = host.read('claims.json') || {batch: null, entries: {}};
      var prior = host.read('previous-claims.json');
      validateLedger(ledger);
      validateLedger(prior);
      if (Object.keys(prior.entries).some(function (id) { return seen[id] === true; })) {
        throw new Error('本批 UUID 已存在于上批领取记录');
      }
      if (ledger.batch === batch.id) {
        if (!committed || Object.keys(ledger.entries).some(function (id) { return seen[id] !== true; })) {
          throw new Error('领取记录与待恢复批次不符');
        }
      } else if (!equal(ledger, prior)) {
        // claims.json is only rewritten on the first claim of a batch.
        if (Object.keys(prior.entries).length || ledger.batch === prior.batch ||
            Object.keys(ledger.entries).some(function (id) { return seen[id] === true; })) {
          throw new Error('上批领取记录发生变化');
        }
      }
      host.validateRecovery(batch.entries);
      return {file: file, batch: batch, ledger: ledger, summary: {id: batch.id, entities: batch.entries.length,
        items: count, legacy: pending, committed: committed}};
    }
    function equal(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
    function validateLedger(value) {
      if (!value || !value.entries || typeof value.entries !== 'object' || Array.isArray(value.entries) ||
          (typeof value.batch !== 'string' && !(value.batch === null && !Object.keys(value.entries).length)) ||
          Object.keys(value.entries).some(function (id) { return !value.entries[id] || value.entries[id].state !== 'claimed'; })) {
        throw new Error('领取记录损坏或有未确认的领取');
      }
    }
    function recover(id) {
      var plan = recoveryPlan(), batch = plan.batch;
      if (batch.id !== id) throw new Error('批次号不符，请重新检查');
      busy = true;
      try {
        // Replays only the publication step. Never discard or deliver on recovery.
        if (!plan.summary.committed && batch.entries.length) host.write('last.json', batch);
        record('cleanup_recovery_commit', plan.summary);
        host.remove(plan.file);
        if (batch.entries.length || plan.summary.committed) last = batch;
        claims = plan.ledger;
        recount();
        blocked = false;
        return plan.summary;
      } finally { busy = false; }
    }
    function clean() {
      if (blocked || busy || uncertainClaims()) throw new Error('存在未完成事务');
      busy = true;
      var started = host.now();
      try {
        var selected = host.collect();
        if (selected.length === 0) {
          host.notice('[扫地阿姨] 本轮没有掉落物，/trash 保留上一批物品。');
          return {id: null, entities: 0, items: 0};
        }
        var seen = {};
        var batch = {schema: 1, id: String(started), created: started, entries: [], items: 0};
        if (last && last.id === batch.id) batch.id += '-next';
        // Records contain immutable SNBT strings and are not mutated by the adapter.
        selected.forEach(function (entry) {
          if (seen[entry.record.uuid]) throw new Error('本轮存在重复的实体 UUID，未移除物品');
          seen[entry.record.uuid] = true;
          batch.entries.push(entry.record);
          batch.items += entry.record.count;
        });
        if (host.beforeReplace) host.beforeReplace();
        // One snapshot and all discards happen on the same server-thread callback.
        if (last) host.write('previous.json', last);
        host.write('previous-claims.json', claims);
        host.write('pending.json', {schema: 2, phase: 'prepared', batch: batch});
        host.prepare(selected);
        record('cleanup_prepared', {batch: batch.id, entities: selected.length, items: batch.items});
        selected.forEach(function (entry) { host.discard(entry.entity); });
        // Same-directory rename records the completion boundary without another snapshot write.
        host.markDiscarded();
        host.write('last.json', batch);
        host.remove('discarded.json');
        last = batch;
        claims = {batch: batch.id, entries: {}};
        remaining = batch.entries.length;
        record('cleanup_complete', {batch: batch.id, entities: selected.length, items: batch.items, milliseconds: host.now() - started});
        host.notice('[扫地阿姨] 清理完成：' + selected.length + ' 个掉落物实体，共 ' + batch.items + ' 件物品，耗时 ' + (host.now() - started) + 'ms。输入 /trash 取回丢失的物品，下次有掉落物入箱时将替换本批。');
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
      checkRecovery: function () { return recoveryPlan().summary; }, recover: recover,
      isClaimed: function (batch, id) { return claims.batch === batch && !!claims.entries[id]; },
      page: page, hasCountdown: function () { return countdown !== null; }, claim: claim, cancel: cancel};
  }
  return {create: create};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CCBTrashCore;
