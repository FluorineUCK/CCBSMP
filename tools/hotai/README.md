# Hotai 2.0 补丁清单

[patches.lock.json](patches.lock.json) 每项记录相对于游戏根目录的路径、安装侧、差分 SHA-256、目标模组、当前目标 JAR 的文件名和 SHA-256，以及相对于仓库的源码目录。客户端与双端差分在 `pack/`，专服独有差分在 `deploy/server/`。侧别按本期实例的实际安装位置记录，不从包名推断。源码和游戏文件分离。

| 范围 | 数量 | 用途 |
| --- | ---: | --- |
| 双端 | 11 | Buddy Battles 会话和网络 3、Species 绳圈与鱼叉 3、CCB 捕捉笼和仪表 2、Liquid Fuel 燃烧室、Sable 关节、ClientSort 容器各 1 |
| 客户端 | 8 | Buddy Battles 牌桌与提示、Species 绳圈渲染及骨骼兼容、ACI/ALI 登录、社交与聊天各 2 |
| 服务端 | 8 | Flaminco、Voxy 可选联机和列车采样、ChunkMap 卸载修复、巴迪钢充能器 V2 与餐厅收益各 2 |

单人 Test 的内置服务器也会加载充能器和餐厅差分。它们按服务端功能归档，不随联机客户端分发。仅客户端的 ChatListener 以 NeoForge client JAR 中实际变换的类为基准。

绳索 V2 要求双端一致，并保留 `pack/kubejs/data/sable/tags/entity_type/retain_in_sub_level.json` 的绳圈条目。已核对隔离专服与客户端测试记录。Liquid Fuel 补丁只处理兼容的储罐类型。卸载修复仅在待卸载表已无对应条目且活动表仍为同一对象时阻止旧回调重排；不修改保存条件。其余补丁以实例文件核对为准，不代表逐项重新做过游戏测试。

## 构建说明

对本次新增的三组补丁，设置 `CCBSMP_WORKSPACE` 指向包含 `run/` 和 `outputs/` 的本地工作区，`JAVA_HOME` 指向 JDK 21。在仓库根目录分别执行下列命令。输出写入仓库本地的 `outputs/`，不会自动安装：

```powershell
python -B tools/client-stalls-s2/build.py
python -B tools/client-stalls-s2/verify.py
python -B tools/buddy-charger-s2-v2/build.py
python -B tools/otc-economy-s2/build.py
```

生成器复用 `tools/unload-fix-s2` 的类文件处理和运行库校验代码，不依赖卸载监控。客户端探针另需通过 `CCBSMP_FIXTURE` 指定可用于测试的世界目录，不要把探针、世界或日志加入发行包。

这里只归档差分和生成源码，不附第三方 JAR、反编译产物或游戏目录。生成器保留各自的版本锁和本地目录约定。客户端依赖通常来自 `run/versions/CCBSMP Test/mods` 和 `run/libraries`，服务端依赖来自 `outputs/server-deploy/s2/runtime`。历史版本的生成器可能需要旧构建输入（例如 CCB 0.2.0、Sable Ragdoll），清单中的当前目标不等于生成时的全部输入。不要绕过指纹校验或为此在正式实例启用旧模组。

卸载修复独立构建，不依赖监测源码。设置 `CCBSMP_RUNTIME` 为独立的 NeoForge 21.1.265 服务端依赖目录、`JAVA_HOME` 为 JDK 21，执行 `python tools/unload-fix-s2/build.py`。成功时经过 ASM 验证及差分回放；对照清单核验输出。安装参见 [部署说明](../../deploy/README.md)。
