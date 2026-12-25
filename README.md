# CCBSMP

仓库：https://github.com/FluorineUCK/CCBSMP

![1795633339104](image/README/1795633339104.png)

欢迎，这里是CCBSMP的仓库

你可以在这里找到CCBSMP使用的所有模组（的下载路径），kjs脚本，或者hotai补丁。如果你对共同维护这个项目感兴趣，欢迎以PR的形式向服务器投稿配方/修复/兼容，它们将会以热更新的方式添加到服务器中。或者，你希望某些新模组出现在这个服务器/希望某些模组赶紧消失，你可以在issue提供你的意见，我们会根据支持率（比投票更好！）来决定模组的去留。

## 项目结构

```text
pack/                           # packwiz 整合包目录
  pack.toml                     # 游戏、加载器及整合包版本，索引哈希
  index.toml                    # 运行文件和下载引用的 SHA-256
  .packwizignore                # 排除目录占位文件
  mods/                         # 模组下载引用（*.pw.toml，按 side 安装）
  resourcepacks/                # 资源包下载引用
  shaderpacks/                  # 光影下载引用
  config/                       # 整合包配置
  configureddefaults/           # 首次启动选项及资源包顺序
  defaultconfigs/               # 新世界默认配置预留目录
  kubejs/
    assets/                     # 语言文件和客户端资源
    data/                       # 数据包、标签和 OEI 规则
    config/                     # KubeJS 配置
    client_scripts/             # 客户端脚本
    startup_scripts/            # 启动脚本
    server_scripts/             # 服务端脚本
      recpies/                  # 配方，按 <主题>/<产物>.js 拆分
  ldlib2/assets/viscript_shop/shop/  # 工业补给、货币置换
  hotai/                        # 双端及仅客户端差分，见下方
deploy/                         # 不进入 packwiz 索引
  server/config/ordertocook/    # 餐厅订单奖励及配送参数
  server/hotai/                 # 仅专服差分
  production-mods.lock.json     # 正式服模组文件名和哈希
  templates/                    # 无凭据配置模板
  README.md                     # 部署与回滚说明
tools/
  hotai/                        # 补丁清单和构建说明
  test-mods.lock.json           # Test 和专服模组并集
  resources.lock.json           # 资源包和光影清单
  catalog.py                    # 生成下载引用及可读列表
  verify_pack.py                # 校验文件、补丁和索引
  build_mrpack.py               # packwiz 项目 → mrpack
  version_to_packwiz.py         # 本地实例 → packwiz / mrpack
docs/
  catalog.md                    # 模组、资源包和光影列表
  packaging.md                  # 打包命令、来源和校验规则
  management/                   # 维护资料和卡牌文案
CHANGELOG.md
README.md
.gitignore
.gitattributes
```

投稿配方时请优先复用已有物品和加工设备，在 [recpies](pack/kubejs/server_scripts/recpies) 下按主题归类，每个产物单独一个脚本。

### Hotai 补丁结构

差分文件按目标类的包路径存放，文件名为 `<类名>.badiff`。例如，专服的区块卸载修复位于 `deploy/server/hotai/net/minecraft/server/level/ChunkMap.badiff`。

```text
pack/hotai/                              # 11 个双端 + 8 个仅客户端
  com/aelux/buddybattles/                # 对战会话、网络、牌桌和提示
  com/forsteri/createliquidfuel/         # 燃烧室
  com/ninni/species/                     # 绳圈、鱼叉、渲染和骨骼兼容
  com/yanny/                             # ACI 和 ALI 登录阶段处理
  net/minecraft/client/                  # 社交与聊天异步处理
  dev/ryanhcode/sable/                   # 物理关节
  dev/terminalmc/clientsort/             # 容器整理
  net/ty/createcraftedbeginning/         # 紫晶捕捉笼和物流仪表
deploy/server/hotai/                     # 8 个仅服务端
  cn/breezeth/ordertocook/               # 订单计价和 Numismatics 找零
  com/wildcard/buddycards/               # 巴迪钢充能器 V2 分面物流和批量均分
  com/ninni/species/                     # Flaminco
  me/cortex/voxy/                        # 可选联机、列车采样
  net/minecraft/server/level/            # ChunkMap 卸载修复
tools/
  hotai/
    patches.lock.json                    # 安装侧、目标 JAR、哈希和源码路径
    README.md                            # 构建说明
  species-rope-v2/                       # 绳圈与鱼叉补丁源码
  buddy-charger-s2-v2/                   # 充能器 V2 及隔离测试
  otc-economy-s2/                        # 餐厅经济、测试及收益模拟
  client-stalls-s2/                      # 客户端登录和聊天补丁
  unload-fix-s2/                         # 卸载修复源码
  …                                      # 其他生成器见清单的 source 字段
```

安装时以 [补丁清单](tools/hotai/patches.lock.json) 的 `side` 为准，不能按 Java 包名判断。客户端使用 [pack/hotai](pack/hotai) 中的 `both` 和 `client`；专服只取其中的 `both`，再合并 [deploy/server/hotai](deploy/server/hotai) 中的 `server`。两端都保留从 `hotai/` 开始的相对路径。详见 [构建说明](tools/hotai/README.md) 和 [部署说明](deploy/README.md)。

## [模组、资源包和光影列表](docs/catalog.md)

按 2.2.1 仓库锁文件，客户端 220 个 JAR，服务端 185 个，其中 183 个相同。按文件计数，不拆分 HexBundle 等合并包。清单包含仓库新增的模组，不等同于当前运行中的实例。VSS（`lss`）在双端，Voxy 本体和 DirectAuth 仅在专服。

- [模组清单](tools/test-mods.lock.json)记录 Test 与专服的并集；[正式服基线](deploy/production-mods.lock.json)按文件名和 SHA-256 校验专服子集。禁用文件不计入。
- [资源与光影清单](tools/resources.lock.json)含 4 个外部资源包和 3 款光影。默认使用 Complementary Reimagined；Photon 是 Test 新增的可选项，默认不下载。Helian 本地编辑版只记录指纹。
- [打包与实例转换](docs/packaging.md)：两个入口均由 packwiz 导出 mrpack，不改写源项目或游戏实例。
- [mods](pack/mods)、[resourcepacks](pack/resourcepacks)、[shaderpacks](pack/shaderpacks) 只存有来源的 packwiz 下载引用，不存本体。没有匹配直链的文件不生成引用：[交易模组](tools/villager-currency)需自行构建，Voxy 需提供与专服锁定哈希一致的版本，汉化资源包由 I18nUpdateMod 生成，Helian 不分发。自动更新后的汉化包可能与本次快照不同。

## 本地校验

在仓库根目录，用 Python 3.11+ 和 Node.js 运行：

```powershell
python tools/verify_pack.py
node --test tools/ccbsmp-cleanup-s2/trash-core.test.cjs tools/ccbsmp-cleanup-s2/trash-menu.test.cjs
```

更新模组或资源时，先核对安装侧、原始下载链接、文件哈希和受影响的补丁，再更新锁文件。执行 `python tools/catalog.py --write` 生成列表和下载引用；已过期的引用需人工核实后移除。最后执行 `python tools/verify_pack.py --refresh` 重新生成索引。无参数校验只读，不会更新、部署或下载任何文件。

## 维护脚本

- [Buddy Battles V2](tools/buddy-battles/v2)：P26 的服务端代码从模块和 [卡牌文案](docs/management/buddy-battles-copy) 生成。使用 `python tools/buddy-battles/v2/build.py --stage --server-only` 在 outputs 下生成候选脚本并与 pack 比较。非纯脚本的构建还需对应 JDK、游戏依赖和原模组。
- [公共回收箱](tools/ccbsmp-cleanup-s2)：由两个源码文件生成 cleanup.js；交易逻辑另见 [ccbsmp-trades 源码](tools/villager-currency)。
- [Hotai](tools/hotai/README.md)：按原始类路径归档二进制差分，原版类和模组不入库。Hotai 或启动脚本变动需要完整重启，不是普通数据包重载。
- 服务端备份工具依赖进程看门狗的 `Probe` 操作；这些是独立运维工具，不会随包安装。不要将真实配置或操作记录提交到仓库。

## 致谢

感谢 [YunXian_LI（@YunXianLI338）](https://github.com/YunXianLI338) 为 CCBSMP 一周目提供的两个 KubeJS JavaScript 脚本
