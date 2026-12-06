# CCBSMP · 二周目

二周目使用 Minecraft **1.21.1** 和 **NeoForge 21.1.265**。目前正在征集模组，仓库里还没有加入模组，也没有可下载的二周目客户端。

想推荐模组，可以[提交二周目模组提案](https://github.com/FluorineUCK/CCBSMP/issues/new?template=mod-request.yml)。先搜索已有提案；没有重复的话，用模组名作标题，一条 Issue 推荐一个模组。

## 整合包维护

`pack/pack.toml` 记录游戏、加载器和整合包版本，`pack/index.toml` 记录分发文件及哈希。模组下载清单放在 `pack/mods/`；公共配置放在 `pack/config/`，新世界的默认配置放在 `pack/defaultconfigs/`。KubeJS 脚本和资源放在 `pack/kubejs/`，运行时补丁放在 `pack/hotai/`，资源包和光影分别放在 `pack/resourcepacks/`、`pack/shaderpacks/`。

修改整合包内容后，在 `pack/` 目录运行 `packwiz refresh`，将更新的清单和内容一起提交。不要复制整个游戏实例：私人服务器地址（包括写在说明、配置里的地址）、多人列表、存档和凭据都不属于整合包。

一周目单独保存在 [season-1 分支](https://github.com/FluorineUCK/CCBSMP/tree/season-1)。想游玩一周目，请下载[一周目客户端](https://github.com/FluorineUCK/CCBSMP/releases/tag/season-1-v1.2.0-r2)。
