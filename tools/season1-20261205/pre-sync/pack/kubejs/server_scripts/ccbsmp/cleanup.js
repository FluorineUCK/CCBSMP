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
      ['tombstones.json', 'tombstones.json.bak', 'tombstones.json.tmp', 'pending.json', 'pending.json.bak', 'pending.json.tmp'].forEach(function (name) {
        var file = child(root, name);
        if (!file.exists()) return;
        present++;
        try {
          var value = JSON.parse(String(FileUtils.readFileToString(file, 'UTF-8')));
          if (name.indexOf('pending') === 0) {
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
    return {read: read, write: write, exists: function (name) {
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
  function freeSlots(player, count) {
    var slots = [], inv = player.getInventory();
    for (var i = 0; i < 36 && slots.length < count; i++) if (inv.getItem(i).isEmpty()) slots.push(i);
    return slots;
  }
  function minecraftHost(server, storage, shared) {
    var delivered = {};
    var privateIndex = shared ? null : (storage.read('tombstones.json') || {});
    function index() { return shared ? sharedIndex(server) : privateIndex; }
    return {
      now: now, read: storage.read, write: storage.write, exists: storage.exists, remove: storage.remove, audit: storage.audit,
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
      discard: function (entity) { entity.discard(); if (!entity.isRemoved()) throw new Error('实体移除失败'); },
      flush: function () { if (!server.saveEverything(true, true, true)) throw new Error('世界保存未成功'); },
      playerId: function (player) { return String(player.uuid) + '/' + player.getGameProfile().getName(); },
      canReceive: function (player, entry) {
        var stack = parseStack(server, entry.snbt);
        var required = Math.ceil(stack.getCount() / stack.getMaxStackSize());
        return freeSlots(player, required).length === required;
      },
      deliver: function (player, entry) {
        var stack = parseStack(server, entry.snbt), max = stack.getMaxStackSize();
        var count = stack.getCount(), slots = freeSlots(player, Math.ceil(count / max));
        if (slots.length !== Math.ceil(count / max)) throw new Error('背包空位发生变化');
        var result = [];
        slots.forEach(function (slot) {
          var part = stack.copyWithCount(Math.min(count, max));
          count -= part.getCount();
          player.getInventory().setItem(slot, part);
          result.push({slot: slot, snbt: String(part.save(server.registryAccess()))});
        });
        player.getInventory().setChanged();
        player.inventoryMenu.broadcastFullState();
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
    var data = new ChestData(player, Text.of('公共垃圾桶'), 6);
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
    function info() {
      button(49, Item.of('minecraft:paper').withCustomName(Text.of(
        '第 ' + (page + 1) + '/' + pages + ' 页｜剩余 ' + rt.core.availableCount() +
        ' 组｜点击整理刷新｜领取需要空背包格')), function () { render(page); sync(); });
    }
    function render(next) {
      var result = rt.core.page(next, cfg.pageSize);
      page = result.page; pages = result.pages;
      // Clear both old previews and callbacks when the new page is shorter.
      for (var i = 0; i < 54; i++) clear(i);
      result.entries.forEach(function (entry, index) {
        button(index, parseStack(rt.server, entry.snbt), function () {
          var uuid = String(player.uuid);
          if (now() < (rt.cooldown[uuid] || 0)) return;
          rt.cooldown[uuid] = now() + cfg.claimCooldownMillis;
          var ok = rt.core.claim(player, batch, entry.uuid);
          player.sendSystemMessage(Text.of(ok ? '[垃圾桶] 已取回 ' + entry.count + ' 件物品。' :
            '[垃圾桶] 物品已被领取或背包没有足够空位；可点击底部纸张刷新'));
          // Keep the remaining slots stable: a second click must not claim a different item.
          if (ok) clear(index);
          info();
          sync();
        });
      });
      button(45, Item.of('minecraft:arrow').withCustomName(Text.of('上一页')), function () {
        if (page > 0) { render(page - 1); sync(); }
      });
      info();
      button(53, Item.of('minecraft:arrow').withCustomName(Text.of('下一页')), function () {
        if (page + 1 < pages) { render(page + 1); sync(); }
      });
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
    host.flush = function () {};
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
    var UUID = Java.loadClass('java.util.UUID');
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
    for (var index = 54; index < 90; index++) if (!menu.getSlot(index).getItem().isEmpty()) throw new Error('Player preview slots must be empty');
    [ClickType.QUICK_MOVE, ClickType.SWAP, ClickType.THROW, ClickType.CLONE, ClickType.PICKUP_ALL, ClickType.QUICK_CRAFT].forEach(function (type) { menu.clicked(0, 0, type, fake); });
    if (deliveries !== 0) throw new Error('Non-left click issued a claim');
    menu.clicked(0, 0, ClickType.PICKUP, fake);
    if (deliveries !== 1 || refreshes !== 1 || !same(sample, fake.getInventory().getItem(1))) throw new Error('Menu claim delivery failed');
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
    function command(name, fn) {
      return C.literal(name).executes(function (ctx) {
        try {
          var message = fn(ensure(ctx.source.getServer()));
          ctx.source.sendSuccess(Text.of(message), false);
          return 1;
        } catch (error) { ctx.source.sendFailure(Text.of('[CCBTrash] ' + String(error))); console.error('[CCBTrash] ' + String(error)); return 0; }
      });
    }
    event.register(C.literal('ccbsmp_cleanup').requires(function (source) { return source.hasPermission(2); })
      .then(command('start', function (rt) { return rt.core.start() ? '已开始 10 分钟清理倒计时' : '未启动：已有倒计时或未完成事务'; }))
      .then(command('cancel', function (rt) { var result = rt.core.cancel(); if (result) tell(rt.server, '[扫地阿姨] 本轮清理已取消'); return result ? '倒计时已取消' : '没有进行中的倒计时'; }))
      .then(command('status', function (rt) { return JSON.stringify(rt.core.status()) + ' available=' + rt.core.availableCount(); }))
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
      var status = runtime.core.status();
      if (status.countdown && now() >= status.deadline) closeViewers(runtime);
      runtime.core.tick();
    } catch (error) { report(event.server, error); }
  });
  EntityEvents.spawned('minecraft:item', function (event) {
    // Includes entities loaded from saved chunks. Never catch the cancel() EventExit.
    if (collectedBefore(event.server, String(event.entity.uuid))) event.cancel();
  });
  console.info('[CCBTrash] Scripts registered; schedule requires ccbsmp_cleanup start.');
})();
