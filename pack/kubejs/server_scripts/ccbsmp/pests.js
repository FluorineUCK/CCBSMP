// Independent, silent pest cleanup. No countdown, broadcasts, drops, or public claims.
var CCBPestsCore = (function () {
  function reason(facts, cfg) {
    if (cfg.entityTypes.indexOf(facts.type) < 0) return 'not_whitelisted';
    if (!facts.mob) return 'not_mob';
    var flags = ['removed', 'named', 'owned', 'persistent', 'tamed', 'leashed', 'riding', 'passengers', 'tagged', 'fromBucket'];
    for (var i = 0; i < flags.length; i++) if (facts[flags[i]]) return flags[i];
    return null;
  }
  function create(host, cfg) {
    var blocked = host.hasPending ? host.hasPending() : !!host.read('pending.json'), busy = false;
    var last = blocked ? null : host.summary();
    var cooldown = host.read('cooldown.json') || {until: 0};
    function status() { return {enabled: cfg.enabled, blocked: blocked, busy: busy, batch: last ? last.id : null, removed: last ? last.count : 0, manualCooldownRemainingMillis: Math.max(0, cooldown.until - host.now())}; }
    function run(manual) {
      if (!cfg.enabled) throw new Error('杀虫模块已停用');
      if (blocked || busy) throw new Error('杀虫存在未完成事务，请管理员检查备份');
      if (manual && host.now() < cooldown.until) throw new Error('全服杀虫冷却中，还需 ' + Math.ceil((cooldown.until - host.now()) / 1000) + ' 秒');
      busy = true;
      var started = host.now();
      try {
        cooldown = {until: started + cfg.manualCooldownMillis};
        host.write('cooldown.json', cooldown);
        var scan = host.collect(), selected = scan.selected;
        if (selected.length > cfg.maxEntitiesPerSweep) throw new Error('杀虫数量超过安全上限，未移除');
        // Adapter checks while collecting; retain the same guard for custom hosts/tests.
        if (cfg.maxSnapshotBytes) {
          var budget = scan.snapshotBudget;
          if (typeof budget !== 'number') {
            budget = 768;
            selected.forEach(function (x) { budget += (JSON.stringify(x.record).length + 1) * 3; if (budget > cfg.maxSnapshotBytes) throw new Error('杀虫备份超过大小上限，未移除'); });
          }
          if (!isFinite(budget) || budget < 0 || budget > cfg.maxSnapshotBytes) throw new Error('杀虫备份超过大小上限，未移除');
        }
        var batch = {schema: 1, id: String(started), created: started, entries: selected.map(function (x) { return x.record; })};
        if (last && last.id === batch.id) batch.id += '-next';
        if (selected.length) {
          host.write('pending.json', {phase: 'prepared', batch: batch});
          host.audit({time: started, type: 'pests_prepared', data: {batch: batch.id, entities: selected.length}});
          selected.forEach(function (x) { host.discard(x.entity); });
          host.flush();
          if (last) host.rotateLast();
          host.write('last.json', batch);
          var summary = {id: batch.id, count: batch.entries.length};
          host.saveSummary(summary);
          host.remove('pending.json');
          last = summary;
        }
        var result = {removed: selected.length, protected: scan.protected, scanned: scan.scanned,
          milliseconds: host.now() - started, batch: selected.length ? batch.id : null};
        host.audit({time: host.now(), type: 'pests_complete', data: result});
        return result;
      } catch (error) { blocked = true; throw error; }
      finally { busy = false; }
    }
    return {run: run, status: status};
  }
  return {create: create, reason: reason};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CCBPestsCore;

// Separate silent pest entry; does not alter the item-cleanup schedule or /trash.
(function () {
  var FileUtils = Java.loadClass('org.apache.commons.io.FileUtils');
  var LevelResource = Java.loadClass('net.minecraft.world.level.storage.LevelResource');
  var CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
  var TagParser = Java.loadClass('net.minecraft.nbt.TagParser');
  var Mob = Java.loadClass('net.minecraft.world.entity.Mob');
  var Registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  var ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
  var cfg = JSON.parse(String(JsonIO.readString('kubejs/config/ccbsmp-pests.json')));
  var runtime = null;
  function integer(n, min, max) { return typeof n === 'number' && isFinite(n) && n % 1 === 0 && n >= min && n <= max; }
  function ids(values) { return Array.isArray(values) && values.length > 0 && values.every(function (x) { return typeof x === 'string' && /^[a-z0-9_.-]+:[a-z0-9_/.-]+$/.test(x); }); }
  if (typeof cfg.enabled !== 'boolean' || !ids(cfg.entityTypes) || !ids(cfg.dimensions) ||
      !integer(cfg.manualCooldownMillis, 0, 86400000) || !integer(cfg.maxEntitiesPerSweep, 1, 10000) ||
      !integer(cfg.maxSnapshotBytes, 1024, 33554432)) throw new Error('Invalid ccbsmp-pests.json');
  function child(parent, name) {
    if (/[\\/]/.test(String(name))) throw new Error('Invalid path component');
    var file = FileUtils['getFile(java.io.File,java.lang.String[])'](parent, [String(name)]);
    if (String(file.getParentFile().getCanonicalPath()) !== String(parent.getCanonicalPath())) throw new Error('Pest storage escaped parent');
    return file;
  }
  function root(server) { return child(server.getWorldPath(LevelResource.ROOT).toFile(), 'ccbsmp-pests'); }
  function storage(directory) {
    directory.mkdirs();
    function path(name) { if (!/^[a-z-]+\.json$/.test(name)) throw new Error('Invalid state name'); return child(directory, name); }
    function force(file, text, append) {
      FileUtils.writeStringToFile(file, String(text), 'UTF-8', !!append);
      var out = FileUtils.openOutputStream(file, true); try { out.getFD().sync(); } finally { out.close(); }
    }
    function read(name) {
      if (child(directory, name + '.writing').exists()) throw new Error('杀虫状态文件写入未完成：' + name);
      var file = path(name); return file.exists() ? JSON.parse(String(FileUtils.readFileToString(file, 'UTF-8'))) : null;
    }
    function write(name, value) {
      var text = JSON.stringify(value);
      if (text.length * 3 > cfg.maxSnapshotBytes) throw new Error('杀虫备份超过大小上限');
      var file = path(name), temp = child(directory, name + '.tmp'), marker = child(directory, name + '.writing'), backup = child(directory, name + '.bak');
      if (marker.exists()) throw new Error('杀虫文件锁未解除：' + name);
      force(marker, JSON.stringify({time: Date.now()}), false); force(temp, text, false);
      if (backup.exists() && !backup.delete()) throw new Error('备份轮换失败');
      if (file.exists() && !file.renameTo(backup)) throw new Error('状态备份失败');
      if (!temp.renameTo(file)) throw new Error('状态提交失败');
      if (String(FileUtils.readFileToString(file, 'UTF-8')) !== text) throw new Error('状态回读不一致');
      if (!marker.delete()) throw new Error('状态锁解除失败');
    }
    function unlocked(name) {
      if (child(directory, name + '.writing').exists()) throw new Error('杀虫状态文件写入未完成：' + name);
    }
    function saveSummary(value) {
      var file = path('last.json'); unlocked('last.json');
      if (!file.exists()) throw new Error('杀虫归档缺失');
      write('summary.json', {schema: 1, id: value.id, count: value.count, bytes: Number(file.length()), modified: Number(file.lastModified())});
    }
    function summary() {
      unlocked('last.json'); unlocked('previous.json');
      var file = path('last.json'), meta = read('summary.json');
      if (!file.exists()) { if (meta) throw new Error('杀虫摘要存在但归档缺失'); return null; }
      if (meta && meta.schema === 1 && typeof meta.id === 'string' && integer(meta.count, 0, 10000000) &&
          meta.bytes === Number(file.length()) && meta.modified === Number(file.lastModified())) return {id: meta.id, count: meta.count};
      // One-time legacy migration/fingerprint mismatch: release full NBT after returning summary.
      if (file.length() > cfg.maxSnapshotBytes) throw new Error('旧杀虫归档超过读取预算，请管理员检查');
      var old = read('last.json');
      if (!old || typeof old.id !== 'string' || !Array.isArray(old.entries)) throw new Error('旧杀虫归档格式不完整');
      var value = {id: old.id, count: old.entries.length}; saveSummary(value); return value;
    }
    function rotateLast() {
      unlocked('last.json'); unlocked('previous.json');
      var source = path('last.json'), target = path('previous.json'), temp = child(directory, 'previous.json.tmp');
      var marker = child(directory, 'previous.json.writing'), backup = child(directory, 'previous.json.bak');
      if (!source.exists()) throw new Error('杀虫归档轮换源缺失');
      force(marker, JSON.stringify({time: Date.now()}), false);
      FileUtils.copyFile(source, temp);
      var out = FileUtils.openOutputStream(temp, true); try { out.getFD().sync(); } finally { out.close(); }
      if (!FileUtils.contentEquals(source, temp)) throw new Error('杀虫归档复制校验失败');
      if (backup.exists() && !backup.delete()) throw new Error('杀虫历史归档轮换失败');
      if (target.exists() && !target.renameTo(backup)) throw new Error('杀虫历史归档备份失败');
      if (!temp.renameTo(target)) throw new Error('杀虫历史归档提交失败');
      if (!marker.delete()) throw new Error('杀虫历史归档锁未解除');
    }
    function audit(event) {
      // KubeJS forwards console output to the normal server logger; no separate log file.
      console.info('[扫地阿姨] 杀虫 ' + event.type + ' ' + JSON.stringify(event.data));
    }
    return {read: read, write: write, audit: audit, summary: summary, saveSummary: saveSummary, rotateLast: rotateLast,
      hasPending: function () { unlocked('pending.json'); return path('pending.json').exists(); }, remove: function (name) { var p = path(name); if (p.exists() && !p.delete()) throw new Error('事务标记移除失败'); }};
  }
  function describe(entity) {
    var type = String(entity.type);
    if (!(entity instanceof Mob)) return {facts: {type: type, mob: false}};
    var facts = {type: type, mob: true, removed: entity.isRemoved(), named: entity.hasCustomName(),
      persistent: entity.isPersistenceRequired(), riding: entity.isPassenger(), passengers: entity.isVehicle(),
      leashed: entity.getLeashData() !== null, tagged: !entity.getTags().isEmpty()};
    if (CCBPestsCore.reason(facts, cfg)) return {facts: facts};
    var tag = new CompoundTag();
    if (!entity.save(tag)) throw new Error('无法保存实体 ' + type + '/' + String(entity.uuid));
    facts.tamed = tag.getBoolean('Tame');
    facts.owned = tag.contains('Owner') || tag.contains('OwnerUUID') || tag.contains('Thrower');
    facts.leashed = facts.leashed || tag.contains('leash') || tag.contains('Leash');
    facts.fromBucket = tag.getBoolean('FromBucket');
    return {facts: facts, tag: tag};
  }
  function record(entity, tag) {
    var snbt = String(tag);
    if (!TagParser.parseTag(snbt).equals(tag)) throw new Error('实体 NBT 回读不一致');
    return {uuid: String(entity.uuid), type: String(entity.type), dimension: String(entity.level.dimension),
      position: [entity.getX(), entity.getY(), entity.getZ()], snbt: snbt};
  }
  function scan(server, inspectOnly) {
    var result = {selected: [], eligible: 0, scanned: 0, protected: 0, reasons: {}, byType: {}}, budget = 768;
    var worlds = server.getAllLevels().iterator();
    while (worlds.hasNext()) {
      var level = worlds.next(); if (cfg.dimensions.indexOf(String(level.dimension)) < 0) continue;
      var entities = level.getAllEntities().iterator();
      while (entities.hasNext()) {
        var entity = entities.next(), type = String(entity.type);
        if (cfg.entityTypes.indexOf(type) < 0) continue;
        result.scanned++;
        var d = describe(entity), why = CCBPestsCore.reason(d.facts, cfg);
        if (why) { result.protected++; result.reasons[why] = (result.reasons[why] || 0) + 1; continue; }
        result.eligible++;
        if (!inspectOnly) {
          if (result.selected.length >= cfg.maxEntitiesPerSweep) throw new Error('杀虫数量超过上限；未移除任何实体');
          var entry = record(entity, d.tag);
          budget += (JSON.stringify(entry).length + 1) * 3;
          if (budget > cfg.maxSnapshotBytes) throw new Error('杀虫备份超过大小上限；未移除任何实体');
          result.selected.push({entity: entity, record: entry});
        }
        result.byType[type] = (result.byType[type] || 0) + 1;
      }
    }
    result.snapshotBudget = budget;
    return result;
  }
  function host(server, store) {
    return {now: function () { return Date.now(); }, read: store.read, write: store.write, remove: store.remove, audit: store.audit,
      summary: store.summary, saveSummary: store.saveSummary, rotateLast: store.rotateLast, hasPending: store.hasPending,
      collect: function () { return scan(server); },
      discard: function (entity) {
        // Final invariant: a name-tagged mob must never be removed by this module.
        if (entity.hasCustomName()) throw new Error('检测到命名实体，已停止移除');
        entity.discard(); if (!entity.isRemoved()) throw new Error('实体移除未完成');
      },
      flush: function () { if (!server.saveEverything(true, true, true)) throw new Error('世界保存失败'); }};
  }
  function ensure(server) {
    if (!runtime) { var s = storage(root(server)); runtime = {core: CCBPestsCore.create(host(server, s), cfg)}; }
    return runtime;
  }
  function selftest(server) {
    var type = Registries.ENTITY_TYPE.get(ResourceLocation.parse('spawn:stickbug')), level = server.overworld();
    var entity = type.create(level), d = describe(entity);
    if (CCBPestsCore.reason(d.facts, cfg) !== null) throw new Error('新竹节虫应可清理：' + JSON.stringify(d.facts));
    var saved = record(entity, d.tag), clone = type.create(level); clone.load(TagParser.parseTag(saved.snbt));
    if (String(clone.uuid) !== saved.uuid || String(clone.type) !== saved.type) throw new Error('原生 NBT 重建失败');
    clone.setCustomName(Text.of('受保护')); if (describe(clone).tag || CCBPestsCore.reason(describe(clone).facts, cfg) !== 'named') throw new Error('命名保护失败');
    var owned = type.create(level); owned.setThrower(Java.loadClass('java.util.UUID').randomUUID());
    if (!describe(owned).facts.owned) throw new Error('离线所有者保护失败');
    var persistent = type.create(level); persistent.setPersistenceRequired();
    if (!describe(persistent).facts.persistent) throw new Error('持久化保护失败');
    var leash = type.create(level), leashNbt = describe(leash).tag, link = new CompoundTag();
    link.putUUID('UUID', Java.loadClass('java.util.UUID').randomUUID()); leashNbt.put('leash', link); leash.load(leashNbt);
    if (!describe(leash).facts.leashed) throw new Error('未解析拴绳保护失败');
    var testRoot = child(child(root(server), 'selftests'), String(Date.now()));
    var s = storage(testRoot), h = host(server, s);
    try { h.discard(clone); throw new Error('命名保护未生效'); }
    catch (e) { if (String(e).indexOf('检测到命名实体') < 0) throw e; }
    if (clone.isRemoved()) throw new Error('命名实体被移除');
    h.collect = function () { return {selected: [{entity: entity, record: saved}], scanned: 1, protected: 0}; };
    h.flush = function () {}; // Detached entity: no world mutation or real flush required.
    var core = CCBPestsCore.create(h, cfg), result = core.run(false);
    if (result.removed !== 1 || !entity.isRemoved() || s.read('last.json').entries[0].snbt !== saved.snbt || core.status().blocked) throw new Error('原生移除/持久化测试失败');
    var summary = s.summary();
    if (summary.id !== core.status().batch || summary.count !== 1 || summary.entries) throw new Error('摘要缓存测试失败');
    s.rotateLast();
    if (s.read('previous.json').entries[0].snbt !== saved.snbt) throw new Error('流式备份轮换失败');
    // Simulate an existing deployment without summary: old archive remains readable and migrates once.
    s.remove('summary.json');
    if (s.summary().id !== summary.id) throw new Error('旧归档摘要迁移失败');
    var inspection = scan(server, true);
    if (inspection.selected.length !== 0 || inspection.eligible < 0) throw new Error('只读扫描不应缓存实体快照');
    var fresh = CCBPestsCore.create(h, cfg);
    if (cfg.manualCooldownMillis > 0) { try { fresh.run(true); throw new Error('冷却未生效'); } catch (e) { if (String(e).indexOf('冷却中') < 0) throw e; } }
    var FakePlayer = Java.loadClass('net.neoforged.neoforge.common.util.FakePlayer');
    var GameProfile = Java.loadClass('com.mojang.authlib.GameProfile');
    var fake = new FakePlayer(level, new GameProfile(Java.loadClass('java.util.UUID').randomUUID(), 'CCBPestTest'));
    var source = fake.createCommandSourceStack().withPermission(0), tree = server.getCommands().getDispatcher().getRoot();
    if (!tree.getChild('pestclear').canUse(source) || tree.getChild('ccbsmp_cleanup').canUse(source)) throw new Error('普通玩家与管理员命令权限边界错误');
    return 'SELFTEST PASSED native NBT/load/discard, named/owner/persistence/leash protection, durable cooldown, non-op command access; realEntitiesAffected=0';
  }
  function resultText(r) { return '杀虫完成：清理 ' + r.removed + ' 只，保护跳过 ' + r.protected + ' 只，扫描 ' + r.scanned + ' 只，耗时 ' + r.milliseconds + ' ms。'; }
  function execute(ctx, fn) {
    try { ctx.source.sendSuccess(Text.of('[扫地阿姨] ' + fn(ctx.source)), false); return 1; }
    catch (e) { ctx.source.sendFailure(Text.of('[扫地阿姨] ' + String(e))); console.warn('[扫地阿姨] 杀虫 ' + String(e)); return 0; }
  }
  ServerEvents.commandRegistry(function (event) {
    var C = event.commands;
    // Public entry separate from the existing admin-only ccbsmp_cleanup root.
    event.register(C.literal('pestclear').executes(function (ctx) { return execute(ctx, function (source) {
      return resultText(ensure(source.getServer()).core.run(source.isPlayer() && !source.hasPermission(2)));
    }); }));
    function sub(name, fn) { return C.literal(name).executes(function (ctx) { return execute(ctx, fn); }); }
    event.register(C.literal('ccbsmp_cleanup').requires(function (s) { return s.hasPermission(2); }).then(C.literal('pests')
      .then(sub('run', function (s) { return resultText(ensure(s.getServer()).core.run(false)); }))
      .then(sub('status', function (s) { return JSON.stringify(ensure(s.getServer()).core.status()) + ' allowlist=' + cfg.entityTypes.join(','); }))
      .then(sub('inspect', function (s) { var r = scan(s.getServer(), true); return JSON.stringify({scanned: r.scanned, eligible: r.eligible, protected: r.protected, reasons: r.reasons, byType: r.byType, removed: 0}); }))
      .then(sub('selftest', function (s) { return selftest(s.getServer()); }))));
  });
  console.info('[扫地阿姨] 静默杀虫入口已注册：/pestclear；ccbsmp_cleanup pests run。');
})();
