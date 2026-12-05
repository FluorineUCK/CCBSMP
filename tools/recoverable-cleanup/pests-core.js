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
