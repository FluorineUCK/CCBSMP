# CCBSMP

仓库：https://github.com/FluorineUCK/CCBSMP

![1795633339104](image/README/1795633339104.png)

欢迎，这里是CCBSMP的仓库

默认分支 `season-2` 归档 **CCBSMP v2.2**（Minecraft 1.21.1 / NeoForge 21.1.265）正在使用的脚本、资源和补丁。一周目留在 `season-1`。这是在现有整合包上维护的文件，不是完整的可启动客户端，不包含模组 JAR、玩家数据或连接凭据。欢迎通过 PR 投稿配方与兼容修复。

## 项目结构

- [pack/kubejs](pack/kubejs)：客户端、启动和服务端脚本，语言资源、数据包及受控配置。配方按 `server_scripts/recpies/<主题>/<产物>.js` 拆分；尽量使用已有物品。
- [pack/ldlib2](pack/ldlib2)：工业补给和货币置换两个商店。
- [pack/hotai](pack/hotai)：双端和客户端差分。**专服不能整目录复制**，按 [补丁清单](tools/hotai/patches.lock.json) 的 `side` 选择。
- [deploy/server](deploy/server)：专服独有的 Hotai 差分，不进入客户端索引。切换前先看 [部署说明](deploy/README.md)。
- [tools](tools)：补丁生成、卡牌和清理脚本源文件、维护工具。与 [docs](docs) 一样不进入 packwiz。
- [pack/index.toml](pack/index.toml)：记录 pack 下运行文件的 SHA-256；`pack.toml` 记录索引本身的哈希。

## 本地校验

在仓库根目录，用 Python 3.11+ 和 Node.js 运行：

```powershell
python tools/verify_pack.py
node --test tools/ccbsmp-cleanup-s2/trash-core.test.cjs tools/ccbsmp-cleanup-s2/trash-menu.test.cjs
```

新增或修改文件后，先审阅变更与安装侧，更新对应补丁清单，再执行 `python tools/verify_pack.py --refresh` 重新生成索引。无参数校验只读，不会更新、部署或下载任何文件。

## 维护脚本

- [Buddy Battles V2](tools/buddy-battles/v2)：P26 的服务端代码从模块和 [卡牌文案](docs/management/buddy-battles-copy) 生成。使用 `python tools/buddy-battles/v2/build.py --stage --server-only` 在 outputs 下生成候选脚本并与 pack 比较。非纯脚本的构建还需对应 JDK、游戏依赖和原模组。
- [公共回收箱](tools/ccbsmp-cleanup-s2)：由两个源码文件生成 cleanup.js；交易逻辑另见 [ccbsmp-trades 源码](tools/villager-currency)。
- [Hotai](tools/hotai/README.md)：按原始类路径归档二进制差分，原版类和模组不入库。Hotai 或启动脚本变动需要完整重启，不是普通数据包重载。
- 服务端备份工具依赖进程看门狗的 `Probe` 操作；这些是独立运维工具，不会随包安装。不要将真实配置或操作记录提交到仓库。

## 致谢

感谢 [YunXian_LI（@YunXianLI338）](https://github.com/YunXianLI338) 为 CCBSMP 一周目提供的两个 KubeJS JavaScript 脚本
