# Create 6.0.10 冲压空栈粒子防护（候选补丁）

## 适用与范围

- Minecraft 1.21.1，NeoForge 21.1.265，Create 6.0.10，Hotai 2.0。
- Create JAR SHA256：`ef87fe5709f1ba1f5b8bb20a2925b5afb4669e178fd6d8bf10c167759eefe37a`。
- 单个目标：`com/simibubi/create/content/kinetics/press/PressingBehaviour`。
- 安装侧 both：客户端显示防护和服务端发送防护位于同一 class，分别按原有调用路径执行。
- 只针对 `Empty stacks are not allowed`。不解决独立的 `Connection reset`，不认定库存栈引用就是本次空栈来源。

## 可读改动

```java
private static List<ItemStack> ccbsmp$filterEmptyParticleItems(List<ItemStack> items) {
    // 实际 ASM 使用 Iterator.remove；不修改任何 ItemStack 自身。
    for (Iterator<ItemStack> it = items.iterator(); it.hasNext();) {
        if (it.next().isEmpty()) it.remove();
    }
    return items;
}

// spawnParticles() 原方法之前：
ccbsmp$filterEmptyParticleItems(particleItems);
// 继续原有空列表检查、模式分支、末尾 clear。

// makeCompactingParticleEffect(Vec3, ItemStack) 与
// makePressingParticleEffect(Vec3, ItemStack, int) 原方法之前：
if (stack.isEmpty()) return;

// write(..., clientPacket=true) 的原列表参数读取后：
NBTHelper.writeCompoundList(ccbsmp$filterEmptyParticleItems(particleItems), originalSerializer);
// 继续原有 put("ParticleItems", ...) 及 clear。
```

两参数 pressing 重载保持原字节码，仍转发到三参数重载。只增加同类内部 helper，不引入新辅助 class，无须 anchor。没有 catch 吞包、全局 ItemParticleOption 改动、`.copy()` 快照、配方/库存操作或额外运行时日志。

Running、Mode、Finished、Ticks 和父类同步保留；`clientPacket=false` 的保存路径不执行过滤。空列表照常序列化为列表，不取消整个状态包。生成器验证非目标方法（包含 tick、加工入口、read、两参数转发及各 lambda）与原版逐字节一致。

## 构建

在 `D:/CCBSMP` 执行：

```powershell
python project/tools/hotai/press-empty/build.py --jdk 'C:/Program Files/Java/jdk-21.0.11' --mod 'run/versions/CCBSMP Test/mods/create-1.21.1-6.0.10.jar' --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-press-empty
```

基线精确哈希、方法描述符、序列化插入点均检查。ASM BasicVerifier 和规范化 badiff 回放通过；重建结果必须与完整修改 class 一致。运行时 Hotai 不代替生成器做目标 JAR 哈希检查。

## 安装/回滚

候选 ZIP：`D:/CCBSMP/outputs/hotai-press-empty/create-6.0.10-press-empty-hotai-candidate.zip`。

在目标客户端/服务端**停止后**，将 ZIP 内的 hotai 合并到实际 gameDir。最终路径只能是：
`hotai/com/simibubi/create/content/kinetics/press/PressingBehaviour.badiff`

不要多套一层 hotai，也不要把 ZIP 放进 mods。同一目标不能同时装 class/badiff；已有同目标补丁必须先比对、合并而非直接覆盖。重启后确认 Hotai 日志含该完整类名。

只装客户端可保护本客户端接收端；只装服务端只过滤发送前已为空的栈，无法保护客户端解析后才为空的情形。回滚需停止对应进程、恢复该目标原补丁状态、再重启。不改存档格式。

**未安装到任何用户实例或正式服，未加入 pack 默认分发。** 完整 class 和 badiff 保存在 `tools/hotai/artifacts/`，原始 class 在本工具 `original/`，候选哈希记录见 `candidate.json`。等待完整玩法和多人验收后再转入 pack/patches.lock.json。

## 验证边界

2026-11-28 已完成：

- `baseline-console.log`：未装补丁的真实 Create 调用 `makeCompactingParticleEffect(..., ItemStack.EMPTY)`，复现 `IllegalArgumentException: Empty stacks are not allowed`。
- `smoke-console.log`：Hotai 正确应用；空栈直调两参数/三参数 pressing 和 compacting 不再异常；非空调用通过；WORLD/BELT/BASIN 各覆盖空列表、仅空、仅正常、混合列表。真实 write/read、空 CompoundTag 解析为空、状态字段、列表清空、原栈数量保持检查通过。
- `server-console.log`：独立专服确认 Hotai 应用，同样 3 模式 × 4 输入检查发送过滤、保存路径、状态及数量，日志 `PRESS_SERVER_PROBE_PASS`；正常 stop，退出码 0。
- 最终构建 ASM 校验、非目标方法一致性、badiff 回放通过；项目索引与已有 12 项 Python 测试通过。

上述日志均在 `D:/CCBSMP/outputs/hotai-press-empty/`。客户端为有限时测试进程，结束时由测试脚本终止；专服使用正常 stop。测试期间曾出现补丁目录多嵌套一层导致未应用、旧测试进程占用存档的问题，已纠正路径并结束本任务旧进程后重新取得最终通过日志；不要把这些测试环境失败当作补丁已生效后的结果。

Probe.java、ServerProbe.java 是隔离测试辅助 mod 的源码，绝不能作为正式补丁安装。客户端探针使用真实游戏注册表、ItemStack、NBT 和 PressingBehaviour，在已加载世界里直接调用相关方法；并非玩家亲自放置机器后的全流程验收。

未覆盖：工作盆/传送带/地面真实加工数量与连续运行、工作盆抽取、区块重载、两个客户端同时观察、仅修服务端配旧客户端、create_biotech 等附属的完整整包 Mixin 组合、可视粒子数量/位置截图。因此这仍是候选补丁，不能声称“彻底修复集中掉线”。
