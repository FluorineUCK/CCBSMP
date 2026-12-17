# 二周目公共回收箱

源文件为 `trash-core.js` 和 `trash-minecraft.js`，用 `build.py` 合并成单个服务端脚本。部署到 Test 和服务端时仅同步以下两个目标：

* `kubejs/server_scripts/ccbsmp/cleanup.js`
* `kubejs/config/ccbsmp-trash.json`

在工程根目录构建、验证：

```powershell
node --test tools/ccbsmp-cleanup-s2/trash-core.test.cjs tools/ccbsmp-cleanup-s2/trash-menu.test.cjs
python tools/ccbsmp-cleanup-s2/build.py --output 'run/versions/CCBSMP Test/kubejs/server_scripts/ccbsmp/cleanup.js'
Copy-Item -LiteralPath tools/ccbsmp-cleanup-s2/ccbsmp-trash.json -Destination 'run/versions/CCBSMP Test/kubejs/config/ccbsmp-trash.json'
```

玩家输入 `/trash`。上方 45 格左键领取整组，合并相同物品和组件；下方为背包只读副本，不捕获、清空或替换背包。领取不移动相邻条目。箭头翻页，纸张重新整理未领取的物品。其他人已领取的条目不能重复领取。公共回收箱仅保留最近一次成功清理的**非空**批次，不是个人失物箱。空轮次不关闭菜单、不轮换批次、不写清理事务，倒计时的开始和取消仍记审计。

沿用 MCSManager「扫地阿姨」每 1800 秒触发一次 `ccbsmp_cleanup start`，脚本倒计时 10 分钟后清理主世界、下界、末地已加载区块的掉落物。不要额外添加定时器。重载脚本会重置进行中的倒计时。生产服可用 `ccbsmp_cleanup status` 检查状态，`ccbsmp_cleanup cancel` 取消倒计时；控制台无法用 `/trash` 打开玩家菜单。

存档目录 `world/ccbsmp-trash` 保留批次快照、领取状态、去重索引和审计。发生异常锁定时先备份状态并核对玩家存档，不要直接删锁或重新发物品。不要在正式服为测试而执行清理。隔离自测 `ccbsmp_cleanup selftest` 使用独立测试数据和未加入世界的实体。

## 事务与恢复（2026-12-15）

本版只更新 `kubejs/server_scripts/ccbsmp/cleanup.js`，不变更配置、存档格式中的物品记录、看门狗或调度。清理不再请求全服保存或等待区块卸载。非空批次在同一服务器线程回调中先写快照和 UUID 索引，回读成功才移除实体。全部移除后在同一目录把 `pending.json` 改名为 `discarded.json`，写入并校验 `last.json`，最后解除标记。旧区块再加载时，物品加入事件按 UUID 阻止回流。领取仍先写 reserved，交付、保存并核验玩家数据，最后标为 claimed。不是跨文件数据库事务。

**控制台或权限等级 2 以上**：

1. 先备份整个 `world/ccbsmp-trash` 与旧脚本。避免恢复后立刻触发下一轮非空清理。替换脚本，执行 `reload`，等资源重载完成。仅更新服务端脚本无需重启。
2. 用 `ccbsmp_cleanup status` 查看锁和现有批次。这里的 batch 可能是旧批次，不是待恢复 ID。用 `ccbsmp_cleanup check` 检查事务，不提交、不发物。核对 ID、实体数、物品数和实际日志。
3. 仅在确认所有原实体已经移除后执行 `ccbsmp_cleanup recover <批次号>`。该命令重新校验，不依赖上次检查的缓存。只发布快照，不删除世界实体、不发物、不重置领取记录。若已经发布且内容一致，只完成收尾。再查 status，确认 blocked=false、available 符合预期，通知玩家通过 /trash 领取。
4. 旧格式 schema 1 不能证明所有实体均已移除；没有独立证据排除补发、残留或回档时，不要恢复。

新版 schema 2 尚处于 pending（可能只移除一部分）、多重标记、写锁、未确认领取、快照/历史不符、仍有同 UUID 实体、去重主文件不完整等均拒绝发布。不要把 pending 手动重命名为 discarded，不要清空索引或删除锁；保留文件与审计供人工核对。恢复只查询已加载实体，不强加载区块，未加载的旧实体依赖加入事件去重。有未完成事务时不可回滚到不识别新标记的旧脚本。

本地隔离测试使用合成数据，不连接生产服。日志中的故意拒绝用例会产生 CCBTrash 错误行。此修复只消除清理触发全服强制保存的路径，不修复其他途径引起的区块卸载卡死。
