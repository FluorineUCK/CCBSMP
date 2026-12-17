# Hotai 2.0 补丁清单

[patches.lock.json](patches.lock.json) 每项记录相对于游戏根目录的路径、安装侧、差分 SHA-256、目标模组、当前目标 JAR 的文件名和 SHA-256，以及相对于仓库的源码目录。客户端与双端差分在 `pack/`，专服独有差分在 `deploy/server/`。侧别按本期实例的实际安装位置记录，不从包名推断。源码和游戏文件分离。

| 范围 | 数量 | 用途 |
| --- | ---: | --- |
| 双端 | 11 | Buddy Battles 会话和网络 3、Species 绳圈与鱼叉 3、CCB 捕捉笼和仪表 2、Liquid Fuel 燃烧室、Sable 关节、ClientSort 容器各 1 |
| 客户端 | 4 | Buddy Battles 牌桌与提示、Species 绳圈渲染及骨骼兼容 |
| 专服 | 4 | Flaminco、Voxy 可选联机和列车采样、ChunkMap 卸载修复 |

绳索 V2 要求双端一致，并保留 `pack/kubejs/data/sable/tags/entity_type/retain_in_sub_level.json` 的绳圈条目。已核对隔离专服与客户端测试记录。Liquid Fuel 补丁只处理兼容的储罐类型。卸载修复仅在待卸载表已无对应条目且活动表仍为同一对象时阻止旧回调重排；不修改保存条件。其余补丁以实例文件核对为准，不代表逐项重新做过游戏测试。

## 构建说明

这里只归档差分和生成源码，不附第三方 JAR、反编译产物或游戏目录。生成器保留各自的版本锁和本地目录约定。客户端依赖通常来自 `run/versions/CCBSMP Test/mods` 和 `run/libraries`，服务端依赖来自 `outputs/server-deploy/s2/runtime`。历史版本的生成器可能需要旧构建输入（例如 CCB 0.2.0、Sable Ragdoll），清单中的当前目标不等于生成时的全部输入。不要绕过指纹校验或为此在正式实例启用旧模组。

卸载修复独立构建，不依赖监测源码。设置 `CCBSMP_RUNTIME` 为独立的 NeoForge 21.1.265 服务端依赖目录、`JAVA_HOME` 为 JDK 21，执行 `python tools/unload-fix-s2/build.py`。成功时经过 ASM 验证及差分回放；对照清单核验输出。安装参见 [部署说明](../../deploy/README.md)。
