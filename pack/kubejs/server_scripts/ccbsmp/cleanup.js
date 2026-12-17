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

// priority: 0
// Server-only shared trash. No player inventory capture and no /kill command.
(function () {
  var FileUtils = Java.loadClass('org.apache.commons.io.FileUtils');
  var LevelResource = Java.loadClass('net.minecraft.world.level.storage.LevelResource');
  var Stack = Java.loadClass('net.minecraft.world.item.ItemStack');
  var TagParser = Java.loadClass('net.minecraft.nbt.TagParser');
  var NbtIo = Java.loadClass('net.minecraft.nbt.NbtIo');
  var NbtOps = Java.loadClass('net.minecraft.nbt.NbtOps');
  var NbtAccounter = Java.loadClass('net.minecraft.nbt.NbtAccounter');
  var ItemEntity = Java.loadClass('net.minecraft.world.entity.item.ItemEntity');
  var Registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  var ChestData = Java.loadClass('dev.latvian.mods.kubejs.gui.chest.ChestMenuData');
  var ChestMenu = Java.loadClass('dev.latvian.mods.kubejs.gui.chest.CustomChestMenu');
  var MenuProvider = Java.loadClass('net.minecraft.world.SimpleMenuProvider');
  var ClickType = Java.loadClass('net.minecraft.world.inventory.ClickType');
  var UUID = Java.loadClass('java.util.UUID');
  var StringArg = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType');
  var runtime = null;
  var lastTickSecond = -1;
  var generation = String(now());
  var currentServer = Java.loadClass('net.neoforged.neoforge.server.ServerLifecycleHooks').getCurrentServer();
  if (currentServer) currentServer.persistentData.putString('ccb_trash_generation', generation);
  var cfg = JSON.parse(String(JsonIO.readString('kubejs/config/ccbsmp-trash.json')));
  var guard = null;
  if (!Array.isArray(cfg.dimensions) || cfg.dimensions.length === 0 || cfg.pageSize !== 45 ||
      cfg.maxEntitiesPerSweep < 1 || cfg.maxSnapshotBytes < 1024 || cfg.claimCooldownMillis < 0 ||
      typeof cfg.playerDataReadBudgetBytes !== 'number' || cfg.playerDataReadBudgetBytes < 1024 || cfg.playerDataReadBudgetBytes > 1073741824) {
    throw new Error('Invalid ccbsmp-trash.json configuration');
  }
  function now() { return Date.now(); }
  function child(parent, name) {
    if (/[\\/]/.test(String(name))) throw new Error('Expected one filename component');
    var file = FileUtils['getFile(java.io.File,java.lang.String[])'](parent, [String(name)]);
    if (String(file.getParentFile().getCanonicalPath()) !== String(parent.getCanonicalPath())) throw new Error('Storage path escaped parent');
    return file;
  }
  function trashRoot(server) { return child(server.getWorldPath(LevelResource.ROOT).toFile(), 'ccbsmp-trash'); }
  function readIndex(root) {
      var merged = {}, valid = 0, present = 0;
      ['tombstones.json', 'tombstones.json.bak', 'tombstones.json.tmp', 'pending.json', 'discarded.json'].forEach(function (name) {
        var file = child(root, name);
        if (!file.exists()) return;
        present++;
        try {
          var value = JSON.parse(String(FileUtils.readFileToString(file, 'UTF-8')));
          if (name === 'pending.json' || name === 'discarded.json') {
            // New prepared files can predate the durable guard; never infer deletion from them.
            if (name === 'pending.json' && value.schema !== 1) { present--; return; }
            if (value.batch && value.batch.entries) value.batch.entries.forEach(function (e) { merged[e.uuid] = value.batch.created || now(); });
          } else Object.keys(value).forEach(function (id) { if (/^[0-9a-f-]{36}$/.test(id)) merged[id] = value[id] || now(); });
          valid++;
        } catch (error) { console.error('[CCBTrash] Guard recovery skipped damaged ' + name + ': ' + error); }
      });
      if (present && !valid) throw new Error('全部去重记录损坏，请联系管理员恢复存档');
      return merged;
  }
  function sharedIndex(server) { if (guard === null) guard = readIndex(trashRoot(server)); return guard; }
  function collectedBefore(server, uuid) {
    sharedIndex(server);
    return !!guard[uuid];
  }
  function parseStack(server, snbt) {
    var result = Stack.CODEC.parse(server.registryAccess().createSerializationContext(NbtOps.INSTANCE), TagParser.parseTag(String(snbt))).getOrThrow();
    if (result.isEmpty()) throw new Error('无法完整解码的物品快照');
    return result;
  }
  function same(a, b) { return a.getCount() === b.getCount() && Stack.isSameItemSameComponents(a, b); }
  function snapshot(server, entity) {
    var stack = entity.getItem().copy();
    var snbt = String(stack.save(server.registryAccess()).toString());
    if (!same(stack, parseStack(server, snbt))) throw new Error('物品序列化回读不一致');
    return {uuid: String(entity.uuid), dimension: String(entity.level.dimension),
      position: [entity.getX(), entity.getY(), entity.getZ()],
      item: String(Registries.ITEM.getKey(stack.getItem())), count: stack.getCount(), snbt: snbt};
  }
  function store(root) {
    root.mkdirs();
    function path(name) {
      if (!/^[a-z0-9-]+\.json$/.test(name)) throw new Error('Invalid state filename');
      return child(root, name);
    }
    function read(name) {
      var p = path(name);
      if (child(root, name + '.writing').exists()) throw new Error('未完成的状态写入：' + name + '，请联系管理员处理');
      return p.exists() ? JSON.parse(String(FileUtils.readFileToString(p, 'UTF-8'))) : null;
    }
    function forceWrite(file, text, append) {
      FileUtils.writeStringToFile(file, String(text), 'UTF-8', !!append);
      var out = FileUtils.openOutputStream(file, true);
      try { out.getFD().sync(); }
      finally { out.close(); }
    }
    function write(name, value) {
      var text = JSON.stringify(value);
      if (text.length * 3 > cfg.maxSnapshotBytes) throw new Error('快照超出大小限制');
      var target = path(name), temp = child(root, name + '.tmp');
      var marker = child(root, name + '.writing'), backup = child(root, name + '.bak');
      if (marker.exists()) throw new Error('状态写入已锁定：' + name);
      forceWrite(marker, JSON.stringify({time: now(), target: name}), false);
      forceWrite(temp, text, false);
      if (backup.exists() && !backup.delete()) throw new Error('无法更新备份：' + name);
      if (target.exists() && !target.renameTo(backup)) throw new Error('无法备份状态：' + name);
      if (!temp.renameTo(target)) throw new Error('无法提交状态：' + name);
      if (String(FileUtils.readFileToString(target, 'UTF-8')) !== text) throw new Error('状态回读校验失败：' + name);
      if (!marker.delete()) throw new Error('无法解除状态写入锁：' + name);
    }
    function audit(event) {
      var log = child(root, 'audit.jsonl');
      if (log.exists() && log.length() >= cfg.auditRotateBytes) {
        var old = child(root, 'audit.previous.jsonl');
        if (old.exists() && !old.delete()) throw new Error('无法轮换审计日志');
        if (!log.renameTo(old)) throw new Error('无法轮换审计日志');
      }
      forceWrite(log, JSON.stringify(event) + '\n', true);
      console.info('[CCBTrash] ' + event.type + ' ' + JSON.stringify(event.data));
    }
    function markDiscarded() {
      var dest = path('discarded.json');
      if (dest.exists() || !path('pending.json').renameTo(dest)) throw new Error('无法确认实体移除阶段');
    }
    return {read: read, write: write, markDiscarded: markDiscarded, exists: function (name) {
      if (child(root, name + '.writing').exists()) throw new Error('状态写入未完成：' + name);
      return path(name).exists();
    }, remove: function (name) { var f = path(name); if (f.exists() && !f.delete()) throw new Error('无法删除已完成事务标记'); }, audit: audit};
  }
  function tell(server, text) { server.getPlayerList().broadcastSystemMessage(Text.of(text), false); }
  function collect(server) {
    var selected = [];
    var budget = 2048; // Conservative allowance for enclosing batch/pending metadata.
    var worlds = server.getAllLevels().iterator();
    while (worlds.hasNext()) {
      var level = worlds.next();
      if (cfg.dimensions.indexOf(String(level.dimension)) < 0) continue;
      var entities = level.getAllEntities().iterator();
      while (entities.hasNext()) {
        var entity = entities.next();
        if (String(entity.type) !== 'minecraft:item' || entity.isRemoved() || entity.getItem().isEmpty()) continue;
        if (collectedBefore(server, String(entity.uuid))) throw new Error('发现已回收的实体 UUID，请核验去重记录');
        if (selected.length >= cfg.maxEntitiesPerSweep) throw new Error('掉落物超过上限，请联系管理员分批处理');
        var entry = snapshot(server, entity);
        budget += JSON.stringify(entry).length * 3 + 3;
        if (budget > cfg.maxSnapshotBytes) throw new Error('快照预算超限，未移除任何物品');
        selected.push({record: entry, entity: entity});
      }
    }
    return selected;
  }
  function inspect(server) {
    var count = 0, worlds = server.getAllLevels().iterator();
    while (worlds.hasNext()) {
      var level = worlds.next(); if (cfg.dimensions.indexOf(String(level.dimension)) < 0) continue;
      var entities = level.getAllEntities().iterator();
      while (entities.hasNext()) { var e = entities.next(); if (String(e.type) === 'minecraft:item' && !e.isRemoved() && !e.getItem().isEmpty()) count++; }
    }
    return count;
  }
  // Plan the whole delivery before touching the inventory. Never merge unlike components.
  function deliveryPlan(player, stack) {
    var result = [], inv = player.getInventory(), left = stack.getCount();
    for (var pass = 0; pass < 2 && left > 0; pass++) {
      for (var i = 0; i < 36 && left > 0; i++) {
        var current = inv.getItem(i), empty = current.isEmpty();
        if (empty !== (pass === 1)) continue;
        if (!empty && !Stack.isSameItemSameComponents(current, stack)) continue;
        var old = empty ? 0 : current.getCount();
        var add = Math.min(left, stack.getMaxStackSize() - old);
        if (add <= 0) continue;
        result.push({slot: i, stack: stack.copyWithCount(old + add)});
        left -= add;
      }
    }
    return left === 0 ? result : null;
  }
  function minecraftHost(server, storage, shared) {
    var delivered = {};
    var privateIndex = shared ? null : (storage.read('tombstones.json') || {});
    function index() { return shared ? sharedIndex(server) : privateIndex; }
    return {
      now: now, read: storage.read, write: storage.write, exists: storage.exists, remove: storage.remove, audit: storage.audit,
      markDiscarded: storage.markDiscarded,
      notice: function (message) { tell(server, message); },
      collect: function () { return collect(server); },
      prepare: function (selected) {
        // Mutate one exact index, not a deep copy of all historical UUIDs.
        // If persistence fails, pending.json already contains every selected record.
        var updated = index();
        selected.forEach(function (entry) { updated[entry.record.uuid] = now(); });
        storage.write('tombstones.json', updated);
      },
      isCollected: function (uuid) { return !!index()[String(uuid)]; },
      validateRecovery: function (entries) {
        var registered = index();
        entries.forEach(function (entry) {
          if (!registered[entry.uuid] || cfg.dimensions.indexOf(entry.dimension) < 0 ||
              typeof entry.snbt !== 'string' || !Array.isArray(entry.position) || entry.position.length !== 3 ||
              !entry.position.every(function (x) { return typeof x === 'number' && isFinite(x); })) {
            throw new Error('去重保护未生效或快照元数据无效：' + entry.uuid);
          }
          var stack = parseStack(server, entry.snbt);
          if (String(Registries.ITEM.getKey(stack.getItem())) !== entry.item || stack.getCount() !== entry.count) {
            throw new Error('物品快照不符：' + entry.uuid);
          }
          // UUID lookup is limited to already-loaded entities; do not request chunks.
          if (server.getEntityByUUID(UUID.fromString(entry.uuid)) != null) throw new Error('原实体仍在世界中：' + entry.uuid);
        });
      },
      discard: function (entity) { entity.discard(); if (!entity.isRemoved()) throw new Error('实体移除失败'); },
      playerId: function (player) { return String(player.uuid) + '/' + player.getGameProfile().getName(); },
      canReceive: function (player, entry) {
        return deliveryPlan(player, parseStack(server, entry.snbt)) !== null;
      },
      deliver: function (player, entry) {
        var slots = deliveryPlan(player, parseStack(server, entry.snbt));
        if (!slots) throw new Error('背包空位发生变化');
        var result = [];
        slots.forEach(function (part) {
          player.getInventory().setItem(part.slot, part.stack);
          result.push({slot: part.slot, snbt: String(part.stack.save(server.registryAccess()))});
        });
        player.getInventory().setChanged();
        // The open menu owns the client view. On close KubeJS resyncs the real inventory.
        delivered[String(player.uuid)] = result;
      },
      savePlayer: function (player) {
        server.getPlayerList().saveAll();
        // Minecraft catches player-save I/O failures internally; verify the actual file.
        var p = child(server.getWorldPath(LevelResource.PLAYER_DATA_DIR).toFile(), String(player.uuid) + '.dat').toPath();
        var inventory = NbtIo.readCompressed(p, NbtAccounter.create(cfg.playerDataReadBudgetBytes)).getList('Inventory', 10);
        delivered[String(player.uuid)].forEach(function (expected) {
          var matched = false;
          for (var i = 0; i < inventory.size(); i++) {
            var tag = inventory.getCompound(i);
            if ((tag.getByte('Slot') & 255) !== expected.slot) continue;
            var actual = parseStack(server, String(tag));
            matched = same(actual, parseStack(server, expected.snbt));
          }
          if (!matched) throw new Error('玩家存档未确认写入，本次领取已锁定，请联系管理员处理');
        });
        delete delivered[String(player.uuid)];
      }
    };
  }
  function ensure(server) {
    if (!runtime) {
      var root = trashRoot(server);
      var storage = store(root);
      var host = minecraftHost(server, storage, true);
      host.beforeReplace = function () { closeViewers(runtime); };
      runtime = {server: server, storage: storage, host: host, core: CCBTrashCore.create(host, cfg), viewers: {}, cooldown: {}};
      server.persistentData.putString('ccb_trash_generation', generation);
      storage.audit({time: now(), type: 'loaded', data: runtime.core.status()});
    }
    return runtime;
  }
  function report(server, error) {
    console.error('[CCBTrash] ' + String(error));
    tell(server, '[扫地阿姨] 本次操作已停止：' + String(error) );
  }
  function makeData(player, rt, page, sync) {
    var batch = rt.core.status().batch, pages = 1;
    var data = new ChestData(player, Text.of('公共垃圾桶 · 左键领取'), 6);
    // Never capture or map the real inventory into preview slots.
    data.playerSlots = false;
    data.anyClicked = function (event) { event.setHandled(); };
    function valid() {
      var menu = player.containerMenu;
      if (!(menu instanceof ChestMenu) || menu.data !== data) return false;
      if (String(rt.server.persistentData.getString('ccb_trash_generation')) !== generation ||
          rt.core.status().batch !== batch || rt.core.status().blocked) {
        player.closeContainer();
        player.sendSystemMessage(Text.of('[垃圾桶] 菜单已过期或领取已暂停，请重新输入 /trash'));
        return false;
      }
      return true;
    }
    function clear(index) {
      var slot = data.getSlot(index % 9, Math.floor(index / 9));
      slot.resetClickHandlers();
      slot.setItem(Stack.EMPTY);
    }
    function button(index, stack, action) {
      var slot = data.getSlot(index % 9, Math.floor(index / 9));
      slot.resetClickHandlers();
      slot.setItem(stack);
      slot.setLeftClicked(function (event) {
        event.setHandled();
        if (!valid()) return;
        try { action(); }
        catch (error) { player.closeContainer(); report(rt.server, error); }
      });
    }
    // Keep the same 45 positions per page until explicit refresh. Entries are shared,
    // immutable records, not live entities, ItemStacks or re-parsed copies.
    var view = rt.core.available();
    function inventoryPreview() {
      var inv = player.getInventory();
      for (var i = 0; i < 36; i++) {
        // Chest bottom: main inventory 9..35 followed by hotbar 0..8.
        var source = inv.getItem((i + 9) % 36);
        data.getSlot(i % 9, 6 + Math.floor(i / 9)).setItem(source.isEmpty() ? Stack.EMPTY : source.copy());
      }
    }
    function label(index, item, name) {
      data.getSlot(index % 9, 5).setItem(Item.of(item).withCustomName(Text.of(name)));
    }
    function info(text) {
      var left = rt.core.availableCount();
      label(48, 'minecraft:chest', text || (left ? '左键领取整组 · 自动放入背包' : '暂无可领取物品'));
      label(49, 'minecraft:paper', '第 ' + (page + 1) + '/' + pages + ' 页 · 剩余 ' + left + ' 组 · 点击刷新整理');
      label(50, 'minecraft:barrel', '下方背包只读 · 关闭后可整理');
    }
    function render(next) {
      pages = Math.max(1, Math.ceil(view.length / cfg.pageSize));
      page = Math.max(0, Math.min(next, pages - 1));
      for (var i = 0; i < 54; i++) clear(i);
      var start = page * cfg.pageSize;
      view.slice(start, start + cfg.pageSize).forEach(function (entry, index) {
        if (rt.core.isClaimed(batch, entry.uuid)) return;
        button(index, parseStack(rt.server, entry.snbt), function () {
          var uuid = String(player.uuid), time = now();
          if (rt.core.isClaimed(batch, entry.uuid)) {
            clear(index);
            info('这组物品已被其他玩家领取');
          } else if (time < (rt.cooldown[uuid] || 0)) {
            info('操作过快，请稍后再试');
          } else if (rt.core.claim(player, batch, entry.uuid)) {
            rt.cooldown[uuid] = time + cfg.claimCooldownMillis;
            clear(index);
            info('已放入背包 ×' + entry.count);
            player.sendSystemMessage(Text.of('[垃圾桶] 已取回 ' + entry.count + ' 件物品。'));
          } else {
            info('背包空间不足');
            player.sendSystemMessage(Text.of('[垃圾桶] 背包空间不足，请先关闭菜单整理背包。物品尚未领取。'));
          }
          inventoryPreview();
          sync();
        });
      });
      if (page > 0) {
        button(45, Item.of('minecraft:arrow').withCustomName(Text.of('上一页')), function () { render(page - 1); sync(); });
      } else label(45, 'minecraft:gray_stained_glass_pane', '已是第一页');
      button(49, Item.of('minecraft:paper'), function () {
        view = rt.core.available();
        render(page);
        sync();
      });
      info();
      if (page + 1 < pages) {
        button(53, Item.of('minecraft:arrow').withCustomName(Text.of('下一页')), function () { render(page + 1); sync(); });
      } else label(53, 'minecraft:gray_stained_glass_pane', '已是最后一页');
      inventoryPreview();
    }
    render(page);
    return data;
  }
  function openTrash(player, page) {
    var rt = ensure(player.getServer());
    if (!player.containerMenu.getCarried().isEmpty()) { player.sendSystemMessage(Text.of('[垃圾桶] 请先放回鼠标上拿着的物品')); return; }
    if (rt.core.status().blocked) { player.sendSystemMessage(Text.of('[垃圾桶] 存在未完成事务，等待管理员检查')); return; }
    var data = makeData(player, rt, page, function () {
      var menu = player.containerMenu;
      // ChestMenuData.sync() updates inventoryMenu, not the currently open trash menu.
      if (menu instanceof ChestMenu && menu.data === data) menu.broadcastChanges();
    });
    player.openMenu(new MenuProvider(function (id, inv, ignored) { return new ChestMenu(id, data); }, data.title));
    // Store only primitive menu IDs: closing/logout cannot retain a player/menu object graph.
    rt.viewers[String(player.uuid)] = Number(player.containerMenu.containerId);
  }
  function closeViewers(rt) {
    var players = rt.server.getPlayerList().getPlayers().iterator();
    while (players.hasNext()) {
      var player = players.next(), id = String(player.uuid);
      if (player.containerMenu instanceof ChestMenu && rt.viewers[id] === Number(player.containerMenu.containerId)) player.closeContainer();
    }
    rt.viewers = {};
  }
  function releaseStaleViewers(rt) {
    var live = {}, players = rt.server.getPlayerList().getPlayers().iterator(), time = now();
    while (players.hasNext()) {
      var player = players.next(), id = String(player.uuid);
      if (player.containerMenu instanceof ChestMenu && rt.viewers[id] === Number(player.containerMenu.containerId)) live[id] = true;
    }
    Object.keys(rt.viewers).forEach(function (id) { if (!live[id]) delete rt.viewers[id]; });
    Object.keys(rt.cooldown).forEach(function (id) { if (rt.cooldown[id] <= time) delete rt.cooldown[id]; });
  }
  function selftest(server) {
    // Detached native ItemEntity: never added to a world or public trash batch.
    var rt = ensure(server), root = child(child(trashRoot(server), 'selftests'), String(now()));
    var storage = store(root), host = minecraftHost(server, storage);
    var sample = parseStack(server, '{id:"minecraft:diamond_sword",count:1,components:{"minecraft:custom_name":\'{"text":"CCB回收测试"}\',"minecraft:damage":17,"minecraft:enchantments":{levels:{"minecraft:sharpness":3}},"minecraft:custom_data":{ccb_test:1}}}');
    var entity = new ItemEntity(server.overworld(), 0, -60, 0, sample.copy());
    var entry = snapshot(server, entity), received = null;
    host.collect = function () { return [{record: entry, entity: entity}]; };
    host.notice = function () {};
    host.canReceive = function () { return true; };
    host.playerId = function () { return 'isolated-selftest'; };
    host.deliver = function (player, record) { received = parseStack(server, record.snbt); };
    host.savePlayer = function () { storage.write('test-player.json', {snbt: String(received.save(server.registryAccess()))}); };
    var core = CCBTrashCore.create(host, cfg);
    core.sweep();
    if (!entity.isRemoved() || !same(sample, parseStack(server, core.available()[0].snbt))) throw new Error('Native archive roundtrip failed');
    core = CCBTrashCore.create(host, cfg);
    if (!core.claim(null, core.status().batch, entry.uuid) || !same(sample, received)) throw new Error('Claim roundtrip failed');
    core = CCBTrashCore.create(host, cfg);
    if (core.claim(null, core.status().batch, entry.uuid) || core.available().length !== 0) throw new Error('Duplicate claim guard failed');
    if (!host.isCollected(entry.uuid)) throw new Error('Tombstone persistence failed');
    // Exercise native menu slots/click paths against a detached NeoForge fake player.
    var FakePlayer = Java.loadClass('net.neoforged.neoforge.common.util.FakePlayer');
    var GameProfile = Java.loadClass('com.mojang.authlib.GameProfile');
    var fake = new FakePlayer(server.overworld(), new GameProfile(UUID.randomUUID(), 'CCBTrashTest'));
    var sentinel = Item.of('minecraft:emerald', 7);
    fake.getInventory().setItem(0, sentinel.copy());
    var second = new ItemEntity(server.overworld(), 0, -60, 0, sample.copy());
    host.collect = function () { return [{record: snapshot(server, second), entity: second}]; };
    var nativeHost = minecraftHost(server, storage), deliveries = 0;
    host.canReceive = nativeHost.canReceive;
    host.deliver = function (player, record) { nativeHost.deliver(player, record); deliveries++; };
    host.savePlayer = function (player) { storage.write('test-player.json', {snbt: String(player.getInventory().getItem(1).save(server.registryAccess()))}); };
    core = CCBTrashCore.create(host, cfg); core.sweep();
    var guiRt = {core: core, server: server, cooldown: {}}, refreshes = 0;
    var data = makeData(fake, guiRt, 0, function () { refreshes++; });
    var menu = new ChestMenu(1, data);
    var previousMenu = fake.containerMenu;
    fake.containerMenu = menu;
    if (!same(sentinel, menu.getSlot(81).getItem())) throw new Error('Hotbar preview missing');
    menu.clicked(81, 0, ClickType.PICKUP, fake);
    menu.clicked(81, 0, ClickType.THROW, fake);
    if (deliveries !== 0 || !same(sentinel, fake.getInventory().getItem(0))) throw new Error('Readonly preview changed inventory');
    var merge = deliveryPlan(fake, Item.of('minecraft:emerald', 60));
    if (merge.length !== 2 || merge[0].slot !== 0 || merge[0].stack.getCount() !== 64 || merge[1].stack.getCount() !== 3 || fake.getInventory().getItem(0).getCount() !== 7) throw new Error('Merge preview is not atomic');
    [ClickType.QUICK_MOVE, ClickType.SWAP, ClickType.THROW, ClickType.CLONE, ClickType.PICKUP_ALL, ClickType.QUICK_CRAFT].forEach(function (type) { menu.clicked(0, 0, type, fake); });
    if (deliveries !== 0) throw new Error('Non-left click issued a claim');
    menu.clicked(0, 0, ClickType.PICKUP, fake);
    if (deliveries !== 1 || refreshes !== 1 || !same(sample, menu.getSlot(82).getItem()) || !same(sample, fake.getInventory().getItem(1))) throw new Error('Menu claim delivery failed');
    if (!menu.getSlot(0).getItem().isEmpty()) throw new Error('Claimed preview must stay empty');
    menu.clicked(49, 0, ClickType.PICKUP, fake);
    if (fake.containerMenu !== menu || Number(menu.containerId) !== 1) throw new Error('Refresh reopened menu');
    guiRt.cooldown = {}; menu.clicked(0, 0, ClickType.PICKUP, fake);
    if (deliveries !== 1 || !same(sentinel, fake.getInventory().getItem(0))) throw new Error('Duplicate click or inventory corruption');
    menu.removed(fake);
    fake.containerMenu = previousMenu;
    if (!same(sentinel, fake.getInventory().getItem(0))) throw new Error('Closing menu changed inventory');
    var staleRt = {server: server, viewers: {}, cooldown: {}};
    staleRt.viewers[String(fake.uuid)] = Number(menu.containerId);
    staleRt.cooldown[String(fake.uuid)] = now() - 1;
    releaseStaleViewers(staleRt);
    if (Object.keys(staleRt.viewers).length || Object.keys(staleRt.cooldown).length) throw new Error('Stale menu/cooldown cleanup failed');
    var oldGuard = guard;
    guard = {}; guard[String(entity.uuid)] = true;
    try {
      var JoinEvent = Java.loadClass('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent');
      var NeoForge = Java.loadClass('net.neoforged.neoforge.common.NeoForge');
      var join = new JoinEvent(entity, server.overworld(), true);
      NeoForge.EVENT_BUS.post(join);
      if (!join.isCanceled()) throw new Error('Collected entity disk-load resurrection not blocked');
    } finally { guard = oldGuard; }
    storage.audit({time: now(), type: 'selftest_passed', data: {nativeComponents: true, nativeDiscard: true, diskReload: true, duplicateBlocked: true, nativeMenuClicks: true, inventoryUnchanged: true, resurrectionBlocked: true, publicItemsAffected: 0}});
    return String(root);
  }
  ServerEvents.commandRegistry(function (event) {
    var C = event.commands;
    event.register(C.literal('trash').requires(function (source) { return source.isPlayer(); }).executes(function (ctx) {
      try { openTrash(ctx.source.getPlayerOrException(), 0); return 1; }
      catch (error) { ctx.source.sendFailure(Text.of('[垃圾桶] ' + String(error))); return 0; }
    }));
    function command(name, fn, argument) {
      var node = C.literal(name);
      var target = argument || node;
      target.executes(function (ctx) {
        try {
          var message = fn(ensure(ctx.source.getServer()), ctx);
          ctx.source.sendSuccess(Text.of(message), false);
          return 1;
        } catch (error) { ctx.source.sendFailure(Text.of('[CCBTrash] ' + String(error))); console.error('[CCBTrash] ' + String(error)); return 0; }
      });
      return argument ? node.then(argument) : node;
    }
    event.register(C.literal('ccbsmp_cleanup').requires(function (source) { return source.hasPermission(2); })
      .then(command('start', function (rt) { return rt.core.start() ? '已开始 10 分钟清理倒计时' : '未启动：已有倒计时或未完成事务'; }))
      .then(command('cancel', function (rt) { var result = rt.core.cancel(); if (result) tell(rt.server, '[扫地阿姨] 本轮清理已取消'); return result ? '倒计时已取消' : '没有进行中的倒计时'; }))
      .then(command('status', function (rt) { return JSON.stringify(rt.core.status()) + ' available=' + rt.core.availableCount(); }))
      .then(command('check', function (rt) {
        var result = rt.core.checkRecovery();
        return JSON.stringify(result) + (result.legacy ? ' 旧事务：须先独立核实原实体已全部移除。' : '') +
          ' 核验后可执行 ccbsmp_cleanup recover ' + result.id;
      }))
      .then(command('recover', function (rt, ctx) {
        var result = rt.core.recover(String(StringArg.getString(ctx, 'batch')));
        return '已恢复清理事务 ' + JSON.stringify(result) + ' available=' + rt.core.availableCount();
      }, C.argument('batch', StringArg.word())))
      .then(command('inspect', function (rt) { return '扫描到：' + inspect(rt.server) + ' 个掉落物实体（只读计数）'; }))
      .then(command('selftest', function (rt) { return 'SELFTEST PASSED ' + selftest(rt.server); })));
  });
  ServerEvents.tick(function (event) {
    var second = Math.floor(now() / 1000);
    if (second === lastTickSecond || !runtime) return;
    lastTickSecond = second;
    try {
      releaseStaleViewers(runtime);
      if (!runtime.core.hasCountdown()) return;
      runtime.core.tick();
    } catch (error) { report(event.server, error); }
  });
  EntityEvents.spawned('minecraft:item', function (event) {
    // Includes entities loaded from saved chunks. Never catch the cancel() EventExit.
    if (collectedBefore(event.server, String(event.entity.uuid))) event.cancel();
  });
  console.info('[CCBTrash] Scripts registered; schedule requires ccbsmp_cleanup start.');
})();
