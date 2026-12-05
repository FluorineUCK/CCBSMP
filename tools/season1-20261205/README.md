# 一周目结档前代码盘点（2026-12-05）

这是结档前的代码快照，不是世界存档备份或正式结档标签；未部署、更改或重启服务器。

## 来源与优先级

- `pack/kubejs` 的服务端脚本、启动脚本、数据规则及公共配置以本次正式服只读快照为准。
- 客户端入口保留仓库版本；不让旧 Test 覆盖正式服。
- `inventory.json` 记录正式服、Test、Hotfix 1 的路径、字节数、SHA256 和归档路径。
- `snapshots/` 保留三者独立原样快照；`pre-sync/` 保留合并前本地脚本（含未提交工作）。这些目录不进入客户端 pack 索引。
- Test 的四个自定义玩偶仅归档在 Test 快照中，没有加入正式 pack 或服务端。
- 排除 KubeJS Web 认证配置、世界、玩家数据、缓存、日志、RCON/面板凭据。

## 统计

| 来源 | 启用扩展名 .js | Hotai 文件 | 归档文件总数 |
|---|---:|---:|---:|
| production | 30 | 2 | 60 |
| test | 3 | 8 | 26 |
| hotfix1 | 3 | 2 | 10 |

正式服额外保留 2 个 `.js.disabled` 旧扫地文件，不会当作启用脚本统计；创造箱目录有一个 0 字节占位脚本，计入文件数但不实现功能。OE 数据包含 OEI 15 条、OEF 3 条；OEB 无有效规则。另有原油燃料与经验流体 data map。

## 脚本功能

- 扫地阿姨：提醒倒计时、掉落物回收、公共垃圾桶与领取事务。
- 杀虫：普通玩家入口、命名实体排除、限制目标类型及运行预算。
- 序列转换：`seqconv_core.js` 与 `startup_scripts/recipes/seqconv/seqconv.js`。
- 创造物品：燃烧蛋糕、发电机、电源、电机、激光、物理权杖、列车迁移工具、龙蛋/龙尘、创造箱/流体罐等配方和转换。
- 原油/植物油/蜂蜜统一、经验流体兼容、金属与农作物 OEI 统一。

旧 `ccbsmp_sequence_api.js`、`sequence_conversion_core.js`、`sequence_dragon_egg.js`、`creative_airtight.js` 和旧柴油配方脚本移出运行目录，原样保存在 pre-sync，不同时启用两套。

## Hotai 状态

| 目标 | 正式服 | Test | Hotfix 1 | 本次 pack |
|---|---|---|---|---|
| MobRagdollSourceRecovery | 已安装 | 已安装 | 已安装 | 保留 |
| CompostFluidTank | 已安装 | 已安装 | 无 | 加入 |
| CreativeInventoryScreenMixin | 无（客户端补丁） | 已安装 | 无 | 保留 |
| RatatouilleJei$CategoryBuilder | 无（客户端补丁） | 已安装 | 无 | 保留 |
| SaltemoneBlockEntity | 无 | 已安装 | 已安装 | 加入 |
| Spawn ForgeEvents | 无 | 候选已安装 | 无 | 仅归档 |
| Create PressingBehaviour | 无 | 候选已安装 | 无 | 仅归档 |
| MoreCulling BlockStateBase_cullShapeMixin | 无 | 文件保留，目标模组禁用 | 无 | 保留原状态 |
| SBT / CCB lifecycle 两个补丁 | 已回滚、不在本次快照 | 无 | 无 | 仅保留源码和产物，不启用 |

`tools/hotai/artifacts` 共保留 10 组完整 class + badiff；可用的 Java 方法供体、生成器和测试代码保留在各补丁目录。class 是完整 JVM 字节码，不是 Java 源码。既有 candidate.json 的历史测试状态保留，本清单表示本次文件部署核对状态，二者不要混淆。

`pack/hotai` 是联合分发候选集合（6 个目标），不等于正式服的 2 个实际目标，禁止把整个目录无差别推到服务端。该次归档不表示旧故障已经获得新的游戏内验收。

## 运维与版本边界

现有 `tools/server-watchdog`、`tools/server-world-backup` 与 `tools/recoverable-cleanup` 一并版本化。独立看门狗是历史实现，不能与 MCSManager 同时自动拉起同一实例。面板运行策略的补充只读查询两次连接被重置，未取得最新配置，因此不宣称当前计划任务/自动重启设置已核实。`maintenance/` 保存本地已有的面板转发和 Java 切换工具源码，仅供维护参考，不自动执行；不保存面板账号与 token。

`production-mods.snapshot.json` 是本次正式服 JAR 实际文件名和哈希清单；旧 deploy/production-mods.lock.json、下载清单及旧 README 的日期基线并非本次全量模组发布。没有自动更新模组下载源、版本号或发布客户端包。

## 验证范围

- 远端传输文件 SHA256 校验；归档与运行目录逐文件校验。
- pack 索引、Hotai 源产物及下载清单严格检查。
- 当前 pack KubeJS 全部 JS 的 Node 语法检查、JSON 解析；不等价于 Rhino/游戏运行验收。
- 12 项 Python 工具测试、42 项 Node 测试。旧序列/创造物品测试显式绑定 pre-sync 历史夹具，不冒充正式服新脚本回归。
- 未启动 Minecraft，未重载服务器脚本。

## 正式服 KubeJS 文件

- `kubejs/config/ccbsmp-pests.json` (240 bytes)
- `kubejs/config/ccbsmp-trash.json` (275 bytes)
- `kubejs/config/client.json` (184 bytes)
- `kubejs/config/common.json` (446 bytes)
- `kubejs/server_scripts/main.js` (116 bytes)
- `kubejs/startup_scripts/main.js` (117 bytes)
- `kubejs/assets/kubejs/textures/block/example_block.png` (247 bytes)
- `kubejs/assets/kubejs/textures/item/example_item.png` (372 bytes)
- `kubejs/data/createliquidfuel/data_maps/fluid/liquid_fuel.json` (161 bytes)
- `kubejs/data/create_enchantment_industry/data_maps/fluid/unit/experience.json` (118 bytes)
- `kubejs/data/oef/replacements/crude_oil.json` (201 bytes)
- `kubejs/data/oef/replacements/honey.json` (185 bytes)
- `kubejs/data/oef/replacements/plant_oil.json` (214 bytes)
- `kubejs/data/oei/replacements/amber.json` (122 bytes)
- `kubejs/data/oei/replacements/brass_ingot.json` (116 bytes)
- `kubejs/data/oei/replacements/brass_nugget.json` (118 bytes)
- `kubejs/data/oei/replacements/cocoa_butter.json` (123 bytes)
- `kubejs/data/oei/replacements/cocoa_powder.json` (123 bytes)
- `kubejs/data/oei/replacements/copper_nugget.json` (154 bytes)
- `kubejs/data/oei/replacements/dough.json` (182 bytes)
- `kubejs/data/oei/replacements/raw_zinc.json` (110 bytes)
- `kubejs/data/oei/replacements/rice_crop.json` (125 bytes)
- `kubejs/data/oei/replacements/sunflower.json` (110 bytes)
- `kubejs/data/oei/replacements/tomato.json` (124 bytes)
- `kubejs/data/oei/replacements/wheat_flour.json` (147 bytes)
- `kubejs/data/oei/replacements/zinc_ingot.json` (114 bytes)
- `kubejs/data/oei/replacements/zinc_nugget.json` (116 bytes)
- `kubejs/data/oei/replacements/zinc_sheet.json` (153 bytes)
- `kubejs/server_scripts/ccbsmp/cleanup.js` (31481 bytes)
- `kubejs/server_scripts/ccbsmp/pests.js` (19610 bytes)
- `kubejs/server_scripts/ccbsmp/seqconv_core.js` (42394 bytes)
- `kubejs/server_scripts/ccbsmp/trash-core.js.disabled` (5515 bytes)
- `kubejs/server_scripts/ccbsmp/trash-minecraft.js.disabled` (16515 bytes)
- `kubejs/server_scripts/recpies/unbreakable_smithing.js` (2999 bytes)
- `kubejs/server_scripts/recpies/anvilcraft/exp_exchange.js` (730 bytes)
- `kubejs/server_scripts/recpies/createdieselgenerator/blaze_rodz.js` (576 bytes)
- `kubejs/server_scripts/recpies/creative_items/create_blaze_cake.js` (459 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_air.js` (460 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_crate.js` (0 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_current_source.js` (424 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_gas_canister.js` (276 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_generator.js` (712 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_icecream.js` (705 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_items.js` (4860 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_lazer.js` (709 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_motor.js` (657 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_physics_staff.js` (1115 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_train_relocator.js` (250 bytes)
- `kubejs/server_scripts/recpies/creative_items/creative_votage_sources.js` (539 bytes)
- `kubejs/server_scripts/recpies/creative_items/dragon_dust.js` (1492 bytes)
- `kubejs/server_scripts/recpies/creative_items/dragon_egg.js` (1479 bytes)
- `kubejs/server_scripts/recpies/creative_items/world_shaper.js` (657 bytes)
- `kubejs/server_scripts/recpies/creative_items/transform/creative_crate.js` (316 bytes)
- `kubejs/server_scripts/recpies/creative_items/transform/creative_fluid_tank.js` (784 bytes)
- `kubejs/server_scripts/recpies/creative_items/transform/creative_resister.js` (354 bytes)
- `kubejs/server_scripts/recpies/creative_items/transform/creative_voltage_source.js` (376 bytes)
- `kubejs/startup_scripts/recipes/creative_items/create_blaze_cake.js` (2170 bytes)
- `kubejs/startup_scripts/recipes/seqconv/seqconv.js` (2515 bytes)
