# More Sniffer Flowers 6.8 咸银莲客户端 tick Hotai 补丁

## 状态与修改

已生成并通过隔离真实客户端/内置服务端 API 回归，**未安装正式实例、Test 或服务器，未加入 pack 默认分发**。
补丁仅在 `SaltemoneBlockEntity.tick(Level, BlockPos, BlockState)` 入口加入：

```java
if (level.isClientSide()) return;
```

在读取 BlockState、修改计数器、获取随机数、生成实体及发包之前返回。
不是仅屏蔽 `PacketDistributor.sendToAllPlayers`，也没有吞异常。
服务端原始代码、生成概率、泡泡数量上限、超时重置、NBT、网络广播代码都不改。
不改原崩溃世界的 `(112,65,382)` 方块，不处理随后出现的 `block_update` 解码问题。

## 精确版本

- MoreSnifferFlowers-1.21.1-neo-6.8.jar
- SHA256：`1a84878443b85d9e9623fc59c7fa7fe31562030d669a2adf08780325aeb917b0`
- 验证环境：Java 21.0.11、NeoForge 21.1.265、Hotai 2.0、内嵌 Tiny Multiblock Lib 4.0.1。
- 生成器强制校验 JAR 哈希；Hotai 运行时没有同等版本门槛，不要套用到其他版本。

## 安装/回滚

**必须覆盖受影响客户端；只装服务器不能修复远端客户端。** 单人客户端内的服务端也可以正常走原逻辑。

1. 退出游戏，核验客户端 **More Sniffer Flowers** JAR 哈希与上述一致，且已安装 Hotai 2.0。
2. 备份同路径已有补丁（如果存在，须先合并，不能无审核覆盖）。将 ZIP 内 `hotai/` 合并到实际游戏实例目录。
3. 运行目录只放 `hotai/net/abraxator/moresnifferflowers/blockentities/SaltemoneBlockEntity.badiff`，不要套成 `hotai/hotai/`，不要同时放同名 `.class`，不要放入 `mods/`。
4. 重启游戏，加载相关类后日志应有：

```text
Patched class: net/abraxator/moresnifferflowers/blockentities/SaltemoneBlockEntity
```

回滚：退出游戏，删除本差分或恢复同路径旧补丁，重新启动。原 JAR 和世界格式不变。
本补丁目标与先前 MSF 创造栏槽位补丁不同，不替换那份补丁。

## 重建

在 `D:/CCBSMP` 运行：

```powershell
$mod=(Get-ChildItem 'run/versions/CCBSMP v1.1 Hotfix 1/mods' | Where-Object Name -like '*MoreSnifferFlowers*').FullName
python project/tools/hotai/saltemone/build.py --jdk 'C:/Program Files/Java/jdk-21.0.11' --mod $mod --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-saltemone/build
```

`PatchSaltemone.java` 为生成器；原始类保留于本目录 `original/`，完整修改后的 class 和 badiff 保留于
`D:/CCBSMP/project/tools/hotai/artifacts/net/abraxator/moresnifferflowers/blockentities/`。
精确文件哈希与边界见 `candidate.json`。ZIP 仅包含一个运行 badiff，不包含测试探针。

## 验证证据

- 原报告确认 PacketDistributor 在客户端被调用；另外在无补丁真实 ClientLevel 中运行原 tick，
  `fullBubbleTicks` 从 37 变为 38，回归断言失败，证明错误逻辑确实在客户端执行。
  这是客户端状态错误的确定性复现，不宣称在单人环境重现了原联机发包 NPE。
- 修补后的同一路径通过；3602 次客户端调用覆盖计数 0/4/5、等待 0/7200/7201，计数不变。
  null state/position 探针进一步确认在访问原逻辑之前返回。
- 在内置服务端线程执行两次真实 tick，确认满额计数仍累加，超过 7200 tick 后仍重置，剪切状态阻止生成。
- 日志确认 Hotai 加载目标；ASM BasicVerifier 和差分回放通过。
- 去掉新增前缀后，整个类与规范化原始类逐字节一致，包含所有服务端代码和元数据。
- 两次构建 class/badiff 一致；错误 JAR 哈希会在写产物之前被拒绝。

日志位于 `D:/CCBSMP/outputs/hotai-saltemone/`：
`baseline-console.log`（无补丁失败）、`smoke-console.log`（修补后通过）。
`unstaged-console.log` 是测试阶段 Hotai 自动创建空目录导致复制未成功的一次无补丁运行，
确认进程结束后改为复制准确文件，再重跑通过；没有将未命中补丁当作通过。

`Probe.java` 和 `launch.py` 仅供隔离测试：当前夹具目录为该 outputs 下的 `smoke`，
复制的是既有 ProbeWorld，不是正式世界。脚本以自己的 Popen PID 启动、最终终止自己的进程，
并非 GUI 正常退出/保存重载验收。重新测试前须编译探针、只放所需模组并核对准确补丁路径。
没有验证多人网络同步、实际泡泡视觉、完整整合包、原崩溃世界或新 JVM 持久化重载。

参数检查：未新增玩法参数；仅增加逻辑侧边界判断，原有概率、计数与超时常量全部保留。
