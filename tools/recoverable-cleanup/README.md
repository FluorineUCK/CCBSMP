# 可回收扫地任务

独立静默杀虫已另外部署：普通玩家 `/pestclear`，面板 `ccbsmp_cleanup pests run`。见 [杀虫说明](PESTS.md)。它不改变下述掉落物清理提醒或公共垃圾桶。

## 已部署行为

MCSManager 的“扫地阿姨”每 7200 秒发送 `ccbsmp_cleanup start`。KubeJS 收到后广播提前 10 分钟提示、提前 5 分钟提示、最后 10～1 秒逐秒提示，再执行回收并广播实体数量、物品件数、耗时与 `/trash` 入口。清理之间仍间隔 2 小时；首次清理在登记计划任务约 2 小时 10 分钟后。服务器停机、脚本重载会取消内存中的倒计时，不会补做过期清理。

只处理主世界、下界、末地已加载区块中的 `minecraft:item`。不强制加载区块，不碰尸体、物理结构、生物、容器内容或经验球。不改变原版自然消失机制：提前自然消失的物品不在本垃圾桶中。

`/trash` 是全服共享分页菜单；左键领取一组，其他取物操作无效。需要足够空背包格，暂不合并到已有物品堆。每人领取间隔 1 秒。只展示最后一次成功清理批次，下一轮成功完成后替换旧批次（包括清理结果为 0 的情况）。没有权限限制，也不按原主人限制。

## 命令

- 玩家：`/trash`
- 管理员/RCON：`ccbsmp_cleanup start`（开始 10 分钟倒计时，不能重复开始）
- `ccbsmp_cleanup cancel`（取消当前倒计时）
- `ccbsmp_cleanup status`（批次、事务锁、倒计时与可领取组数）
- `ccbsmp_cleanup inspect`（只读计数，不构造物品快照、不移除；组件往返验证在实际回收和 selftest 中进行）
- `ccbsmp_cleanup selftest`（脱离世界的 ItemEntity + NeoForge FakePlayer 自测，不清理真实物品，不往正式垃圾桶塞测试物品）

停止自动清理请在面板删除/停用“扫地阿姨”，并运行 `ccbsmp_cleanup cancel`。不要把面板命令改回 kill。

## 文件

远端脚本：`C:\Users\Administrator\Desktop\CCBSMP\kubejs\server_scripts\ccbsmp\cleanup.js`

远端配置：`C:\Users\Administrator\Desktop\CCBSMP\kubejs\config\ccbsmp-trash.json`

运行数据：`C:\Users\Administrator\Desktop\CCBSMP\world\ccbsmp-trash\`

- `last.json`：最后一轮完整物品 SNBT、来源维度/坐标、数量及实体 UUID。
- `claims.json`：领取预留与完成状态，玩家 UUID/名称、时间。
- `pending.json`：未完成清理事务；存在则停止清理及领取。
- `tombstones.json`：已经回收的实体 UUID。防止区块异步保存失败后旧掉落物重新加载。不会自动过期，不要单独删除。
- `previous.json` / `previous-claims.json`：上一批次管理员恢复资料，不向玩家开放。
- `audit.jsonl`：清理和领取日志，16 MiB 轮换到 `audit.previous.jsonl`。
- `.bak`：状态文件前一版本；`.writing`：未完成的文件提交，检测到会停止操作。
- `selftests\<时间戳>\`：隔离自测数据，不是公共垃圾桶。

数据位于 world 内，纳入原有每小时世界备份。恢复世界时应连同这些文件一起恢复，不能只回滚实体区块而保留不匹配的领取记录。

## 故障处理与安全边界

归档使用原生 ItemStack CODEC，严格拒绝部分解码，并比较原物品与回读结果；保留可持久化组件，包括名称、附魔、耐久、自定义数据。无法持久化的特殊运行时组件不能保证复原，往返不一致则整轮不清理。

先写待处理归档与 UUID 去重标记，再移除实体、刷新世界存档，最后公布可领取批次。领取先刷盘 reserved，再发放、保存并回读玩家文件，最后标记 claimed。异常或崩溃留下的 reserved 不会自动重发，需要管理员核查玩家存档与日志。不要直接删除 reserved 后让玩家再次领取。

文件写入使用 `.writing` 保护、临时文件、FileDescriptor.sync、同目录重命名和回读校验；不是跨 Minecraft 世界/玩家/垃圾桶的数据库原子事务，也不承诺机器断电时零损失。未完成文件提交需要保留相关文件并人工核查。

KubeJS 本版屏蔽 java.nio 类加载，且 Path.resolve 的重载转换可能把子路径转为绝对路径。因此使用现有 Commons IO 的显式方法签名建立子文件，并校验 canonical parent；不要改回含糊的 Path.resolve 调用。

菜单直接创建 CustomChestMenu，不使用会 captureInventory 的 openChestGUI。下方 36 格始终为空，不绑定真实背包；物品直接按事务发到真实空背包格。菜单重载/过期批次会拒绝旧点击。

## 配置及构建

配置包含维度列表、最多 10000 个实体/轮、快照大小上限、领取冷却、日志轮换；超过安全上限停止该轮而不是静默丢物。`playerDataReadBudgetBytes` 默认 67108864，为领取后读取玩家 NBT 的 64 MiB accounting 上限；超过上限会保留未决领取并停止后续领取，需要管理员核对，不自动重发。倒计时为固定 600 秒，计划周期在面板编辑。

本地源码：`D:\CCBSMP\project\tools\recoverable-cleanup\trash-core.js`、`trash-minecraft.js`。

```powershell
node --test D:\CCBSMP\project\tools\recoverable-cleanup\trash-core.test.cjs
python D:\CCBSMP\project\tools\recoverable-cleanup\build.py --output D:\CCBSMP\project\pack\kubejs\server_scripts\ccbsmp\cleanup.js
```

部署只需服务端脚本与配置；无需客户端更新。修改后 `/reload` 注册命令/事件；本版仅 `/kubejs reload server-scripts` 不足以保证新命令注册。重载前应取消倒计时。

## 验证范围

- Node 11 项垃圾桶测试通过：提醒时序、归档先于移除、落盘失败、重载后重复领取拒绝、满背包、未完成事务冻结全部领取、旧批次菜单、取消、去重标记顺序，以及分页/计数缓存和无快照深拷贝。
- 正式服隔离 selftest：原生带附魔/名称/耐久/自定义数据物品往返、native discard、磁盘重读、重复领取、原生菜单非左键拦截/左键领取、背包哨兵物品保持、EntityJoinLevelEvent(fromDisk=true) 去重拦截均通过。
- 真实已加载物品只读 inspect 通过，未执行真实清理。
- 实际 start/status/cancel 验证通过，测试倒计时已取消。
- 真实客户端界面的视觉显示和鼠标操作尚需玩家输入 `/trash` 验收；FakePlayer 原生菜单测试不等同于真实客户端 GUI 测试。
- 未提交或推送 Git。新文件及后续修订的整合包索引应在下一次构建时刷新。

## 2026-11-30 内存优化

- 批次记录复用不可变 SNBT，不再 JSON 深拷贝；清理返回摘要而不是完整批次副本。
- 菜单只提取当前页的记录；剩余数量和未决领取状态缓存，空闲 tick 不遍历全部领取记录。
- 观看者表只持有 UUID 和 menu ID，不再常驻玩家/菜单对象；每秒清除关闭、离线和过期冷却条目。
- 扫描逐条检查累计快照预算；inspect 仅计数。
- 实体复活拦截与清理去重共用一份精确 UUID 索引，保留所有历史 UUID，不再复制整张索引。
- 正式服更新后两个 native selftest 通过；23 条原记录、17 条可领取、6 次领取及去重文件哈希未变。没有执行真实清理。

尚未解决的边界：历史 UUID 索引仍随历史增长；磁盘有界索引迁移未实施，不能直接过期删除。JSON 持久化仍有完整序列化/回读的临时分配，单个实体也必须先构造 SNBT，累计预算不是 JVM 堆上限。领取仍调用公开的 saveAll，未使用反射调用 protected 的单玩家 save。没有做 JVM 堆对比，不能量化节省多少内存。

## 2026-12-03 菜单原地刷新（本地候选，未部署）

- `/trash` 首次打开才创建菜单；领取、翻页、纸张刷新均复用同一个菜单和 containerId，不再调用 openMenu。
- 标题固定为“公共垃圾桶”，页码和剩余组数显示在底部纸张按钮上。
- 成功领取后仅清空该格并删除它的点击回调，不把其他物品前移。点击纸张或有效翻页才重新整理当前页；首页/末页越界按钮无操作。
- 满背包或已被其他玩家领取时保留当前布局并提示手动刷新。其他观看者不会被强制重排；旧预览仍由原领取事务拒绝重复发放。
- 渲染新页时清除所有上部槽位及旧处理器，避免短页残留和回调累积。批次变化、脚本重载或未决事务会使旧菜单操作失效；已关闭菜单的旧回调不能作用于新窗口。
- 不改变领取事务、持久化、冷却、全服清理规则、客户端配置或真实背包映射。

验证：`node --test tools/recoverable-cleanup/trash-menu.test.cjs tools/recoverable-cleanup/trash-core.test.cjs tools/recoverable-cleanup/pests-core.test.cjs`，共 29 项通过。菜单测试执行实际适配器函数，但 Minecraft 边界为模拟，不能证明真实客户端鼠标行为。

本次已构建 `pack/kubejs/server_scripts/ccbsmp/cleanup.js` 并添加其索引。全量 `verify_pack.py` 仍被工作区原有未索引文件阻止（包括垃圾桶/杀虫配置、杀虫脚本及其他 Hotai 文件），不能据此发布整个包。没有把这些其他改动自动纳入索引。

参数检查：沿用配置中的 pageSize 和 claimCooldownMillis；6 行、9 列及导航槽位为固定菜单布局常量，没有新增可调玩法参数。

真实客户端验收：鼠标停在领取格，领取后位置不变、再次点击空格不领取邻格；翻页/刷新不重开窗口；再检查多人争领、满背包、末页清空、关闭重开和脚本重载。旧版 README 中的正式服自测记录仅对应当时版本，不代表本候选已经正式服验证。

本候选原生验证：本地隔离 NeoForge 服务端 `ccbsmp_cleanup selftest` 已通过，包括真实 CustomChestMenu 点击、领取格留空、刷新菜单身份/containerId 不变、防重复领取、组件往返及实体去重。初次原生检查发现 Rhino 不暴露 `ChestMenuData.equals()`，已改成对象身份比较并通过重测。隔离服退出后原脚本已恢复；日志在 `D:/CCBSMP/outputs/trash-menu-refresh/native-console.log`。仍未部署正式服、未完成真实客户端鼠标验收。

构建产物与源码一致、已有索引条目哈希均通过。项目 Python 测试 12 项中 10 项通过、2 项受既有未索引文件阻挡；Node 29 项全部通过。独立代码审查未发现本次改动的明确回归。
