# 独立静默杀虫（2026-11-30 已部署）

无倒计时、无游戏广播。普通玩家 `/pestclear` 即时触发，结果只反馈给本人。
一次调用只有一条结果是设计行为，不是只清理一只；结果现以中文显示清理、保护跳过、扫描数量及耗时。
所有反馈和模块日志统一使用 `[扫地阿姨]` 前缀；执行记录只通过常规服务器 logger 写入 `logs/latest.log`，不另建独立日志文件。
面板计划任务填写 `ccbsmp_cleanup pests run`，不带 `/`；周期由用户设置，本次没有新建面板任务。

| 命令 | 权限 | 行为 |
| --- | --- | --- |
| `/pestclear` | 普通玩家 | 即时清理，全服共享手动冷却默认 5 分钟 |
| `ccbsmp_cleanup pests run` | 管理员等级 2 / RCON | 即时清理，不受手动冷却限制 |
| `ccbsmp_cleanup pests inspect` | 管理员 / RCON | 只读扫描，返回可清数量和保护原因 |
| `ccbsmp_cleanup pests status` | 管理员 / RCON | 开关、锁、上次批次、剩余手动冷却 |
| `ccbsmp_cleanup pests selftest` | 管理员 / RCON | 脱离世界构造实体测试，不碰真实生物 |

每次开始扫描（包含管理员/RCON、空扫描）会持久化下一次手动可触发时间，防止玩家换号、重复空扫描或重载绕过冷却。
管理员/RCON 本身可绕过冷却；普通玩家无法使用管理分支。结果通过 sendSuccess(..., false) 仅发送给调用源。

## 范围与保护

默认只清主世界、下界、末地已加载区块中的 `spawn:stickbug`，不主动加载区块。
保护命名、持久化、驯服、NBT Owner/OwnerUUID/Thrower、拴绳（包含尚未解析持有人）、骑乘/乘客、custom tags、桶捕获。
命名牌命名的实体在扫描时跳过，最终 discard 前再检查 hasCustomName，防止带名字的实体被移除。
实体还必须是 Mob；不触碰玩家、物品、经验球、尸体或 Sable 非生物结构。
使用 discard 而非 kill/hurt，不走原版死亡掉落路径；天然竹节虫自身的 Item 字段不代表玩家背包。

## 配置和数据

远端脚本：`C:\Users\Administrator\Desktop\CCBSMP\kubejs\server_scripts\ccbsmp\pests.js`

远端配置：`C:\Users\Administrator\Desktop\CCBSMP\kubejs\config\ccbsmp-pests.json`

本地配置：`D:\CCBSMP\project\pack\kubejs\config\ccbsmp-pests.json`

可改 enabled、entityTypes、dimensions、manualCooldownMillis、maxEntitiesPerSweep、快照大小上限，修改后 `/reload`。
默认单轮最多 500 只、快照 8 MiB；超过上限整轮不移除，需管理员调整并重载。实体白名单只支持精确 ID，不支持通配符。

数据在远端 `C:\Users\Administrator\Desktop\CCBSMP\world\ccbsmp-pests\`：
- last.json：最后一次非空清理的完整实体 NBT、UUID、维度、坐标。
- previous.json：前一轮；空扫描不替换最后一轮非空备份。
- summary.json：批次 ID、数量及 last 文件大小/修改时间指纹；内存仅缓存摘要，不常驻完整实体 NBT。旧归档首次载入时生成摘要，不修改原 last。
- pending.json：未完成事务；存在时封锁下一轮，需管理员核查，不自动恢复或重放。
- cooldown.json：全服手动冷却。
- 执行结果不在此目录写独立日志，统一进入服务器 `logs/latest.log`；旧版历史测试日志不再追加。
- selftests：独立测试数据，不属于正式清理批次。

先持久化 NBT 后移除，再请求世界保存。文件提交有 .writing、.tmp、.bak 和回读校验；不承诺跨 Minecraft 世界文件的数据库式原子性。
备份仅供管理员人工恢复，不把生物放进公共 /trash，也不提供自动重生入口。

## 构建与验证

```powershell
node --test D:\CCBSMP\project\tools\recoverable-cleanup\pests-core.test.cjs D:\CCBSMP\project\tools\recoverable-cleanup\trash-core.test.cjs
python D:\CCBSMP\project\tools\recoverable-cleanup\build-pests.py --output D:\CCBSMP\project\pack\kubejs\server_scripts\ccbsmp\pests.js
```

2026-11-30 性能修订：两模块合计 21 项 Node 测试通过，其中杀虫 10 项。真实隔离服务端、正式服 detached selftest 通过：NBT 保存/载入、命名/所有者/持久化/拴绳保护、原生 discard、冷却磁盘重读、非 OP 权限检查，以及流式归档轮换、摘要生成/旧归档迁移。命名实体还直接测试了最终 discard 拦截；隔离服空扫描验证中文回复。
最新正式服只读扫描：29 只竹节虫，0 只符合条件，29 只因所有者记录受保护。此前用户触发的两轮实际清理分别为 2 只和 0 只；这次部署没有触发真实清理。
原物品垃圾桶保持同一批次及 23 条记录、17 条可领取；领取和去重数据、杀虫 last/cooldown 哈希均未变化。此次同步更新 cleanup.js、pests.js、ccbsmp-trash.json；无需客户端更新或服务器重启。
最新正式服备份：`D:\CCBSMP-backup\pre-cleanup-perf-20261130-100715`；本地测试证据：`D:\CCBSMP\outputs\cleanup-perf-fix\`。
未提交/推送 Git；本地 pack 新文件索引留待下次整合包构建刷新。

参数检查：白名单、维度、冷却、数量和快照上限均在 JSON 配置；不再单独配置日志轮换，跟随服务器 logger。NBT 键名与先备份后移除的顺序是固定接口/安全约束。

内存优化：先做命名等原生保护检查，再为必要对象生成 NBT；inspect 不持有实体列表或 SNBT 快照；逐条检查累计快照预算；归档 previous 使用文件复制/流式比较，不解析上轮完整 NBT。旧归档首次摘要迁移仍有一次完整读取，单个实体 NBT 和 JSON 写入仍有暂态分配，未测量 JVM 实际内存降幅。
