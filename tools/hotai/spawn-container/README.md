# Spawn 容器苍蝇粒子朝向 Hotai 补丁

## 范围与状态

修复 `ForgeEvents.openContainer` 把木桶当箱子读取 `ChestBlock.FACING` 的异常。
**已完成真实隔离专服回归，未安装正式服、本地 Test 或 pack 默认分发。**
本补丁不处理箭实体空 ItemStack 保存失败，也不处理旧配方/掉落表错误。

仅修改一个朝向读取点，增加同类内的私有静态 helper：

1. 有 `ChestBlock.FACING` 时读取该属性，保留箱子原效果。
2. 否则有 `BarrelBlock.FACING` 时读取该属性，支持六个方向。
3. 都没有时使用水平偏移为零的方向哨兵，粒子居中，不抛异常。

属性按实际 `Property` 匹配，不按 `facing` 字符串比较。原粒子计算只使用
`stepX/stepZ`，所以朝上/下木桶和回退路径均无水平偏移；仍使用原固定高度
`y + 0.65`，没有改为按木桶盖子高度发射。5% 随机门槛、空容器/诱饵判断、
6 个粒子、音效以及所有其他事件处理器均保留。没有吞异常或取消开桶事件。

## 精确版本

- Spawn `4.0.8-1.21.1`，Minecraft 1.21.1。
- 原 JAR SHA256：`705dabdfb29b163500334a08c095b51ea8800db08b6c96ec430c52b30d6d9842`。
- 已测试：Java 21.0.11、NeoForge 21.1.265、Hotai 2.0、TealLib 1.3.teal。
- 运行目标：`com/ninni/spawn/server/events/ForgeEvents`。
- 服务端逻辑：联机时安装在**服务器**即可；仅改客户端不能修复远端开桶异常。
  单人内置服务器需装在客户端实例，但本轮未做真实客户端界面验收。

生成器强制校验原 JAR 哈希；Hotai 加载时没有同等版本保护，更新 Spawn 后须重新核验。

## 构建

在 `D:/CCBSMP` 执行（不写入运行实例）：

```powershell
python project/tools/hotai/spawn-container/build.py --jdk 'C:/Program Files/Java/jdk-21.0.11' --mod 'run/versions/CCBSMP v1.1 Hotfix 1/mods/spawn-4.0.8-1.21.1.jar' --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-spawn-container/build
```

`PatchSpawn.java`：ASM 修改器。精确匹配一次原始读取，保留栈映射帧；
将替换逆向还原后比较整个原事件方法，确保其他指令不变；所有其他方法分别比对。
对完整结果运行 ASM BasicVerifier，再按 Hotai 的 ASM-normalized 基线生成差分、反序列化回放，
要求与完整 class 逐字节一致。

完整 class 和 badiff 均归档于 `../artifacts/com/ninni/spawn/server/events/`；
原始 class 在本目录 `original/`；哈希和验证范围见 `candidate.json`。
测试探针和生成器不进入运行 ZIP。

## 回归

```powershell
# out 必须是全新测试目录，不复用已有世界。
python project/tools/hotai/spawn-container/smoke.py --root D:/CCBSMP --out D:/CCBSMP/outputs/hotai-spawn-container/new-test --jdk 'C:/Program Files/Java/jdk-21.0.11' --patches D:/CCBSMP/outputs/hotai-spawn-container/build/hotai
```

`smoke.py` 创建仅监听 127.0.0.1 随机端口的专服，只有 Spawn、TealLib、Hotai 和测试探针。
不带 `--patches` 可复现原故障。`SpawnContainerProbe.java` 在真实 ServerLevel 中创建
容器/菜单，用 FakePlayer 调用原版 `ForgeEvents.openContainer`，重置随机种子强制命中
原有 5% 分支；朝向 helper 的返回值另作补充断言，不以 helper 测试替代事件测试。

- RED：原 JAR 实际事件抛 `Cannot get property ... facing ... Block{minecraft:barrel}`。
- GREEN：Hotai 日志确认目标类已修补，同一空北向木桶事件通过。
- 扩展 GREEN：186 次真实事件调用；六向木桶 × 空/诱饵腐肉/7 钻石 × 10 次，
  四向箱子、方块已移除的旧菜单回退路径通过；库存堆栈内容和数量不变。
- 执行 `save-all flush`，看到 `Saved the game`，正常 `stop`，进程退出码 0。
- 最终矩阵日志：`D:/CCBSMP/outputs/hotai-spawn-container/green-matrix-v2/console.log`。

测试记录完整保留：首次普通权限启动因 Java NIO 本机连接权限失败，改在批准的权限下运行；
第一轮扩展矩阵的人工旧菜单没有绑定世界，在构造菜单阶段发生测试夹具 NPE，
改为先创建真实菜单再移除方块后重跑通过，补丁字节码未改。
隔离环境仍出现 Spawn 可选 mixin/已有掉落表告警，不能宣称消除了所有启动错误。

未验证：真实玩家 GUI 粒子视觉、完整整合包/正式世界、多客户端并发。

## 安装与回滚

1. 校验 Spawn JAR 哈希；目标服务器已有 Hotai 2.0。
2. 备份现有同路径补丁（如果有）；停止目标服务器后，将 ZIP 中的 `hotai/`
   合并到**服务器工作目录**，不是 `mods/` 或 `config/`，也不要形成 `hotai/hotai/`。
3. 唯一运行文件应为 `hotai/com/ninni/spawn/server/events/ForgeEvents.badiff`。
   不要同时放同名 `.class`，也不要直接覆盖另一份针对该类的补丁而不合并。
4. 重启后确认日志：`Patched class: com/ninni/spawn/server/events/ForgeEvents`。
5. 回滚：停服，移除此 badiff 或恢复备份的同路径旧补丁，再启动。不替换 Spawn JAR，不改世界数据格式。

## 参数检查

没有新增需配置化的玩法参数。原概率、数量和几何参数保持不变；类名、属性名、
方法描述符、版本哈希是补丁结构约束；UP 仅作零水平偏移哨兵，保留在代码中。
