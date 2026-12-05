# SableBetterTPS × CCB 生命周期兼容（配对 Hotai 候选）

## 不是仅改优先级

已核实原失败日志：CCB 的 WrapOperation 无法注入 SableBetterTPS 同优先级覆盖的 removeSubLevel。即使只改优先级，原方法里也已没有 CCB 寻找的 `SubLevel.onRemove()`，因为调用被移入事务方法 `sablebettertps$removeClaimed`。

本补丁修两个类，必须配对使用：

1. **SableBetterTPS** `com/moepus/sablebettertps/mixin/lifecycle/SubLevelContainerLifecycleMixin`：将 Mixin priority 由默认 1000 改为 900，使 CCB 1000 可以注入合并方法。事务方法的指令、异常处理、重入保护、occupancy 和注销逻辑均不改。
2. **CCB** `net/ty/createcraftedbeginning/mixin/compat/sable/SubLevelContainerMixin`：把原 WrapOperation 的目标方法改为 `sablebettertps$removeClaimed(SubLevel,int,int,SubLevelRemovalReason)`；仍包装原来的 `SubLevel.onRemove()`。给 handler 增加一个被捕获的 SubLevel 参数，并调整本地变量索引及 Coerce 注解，使 x/z/reason 保持原含义。

CCB 仍先调用 original，成功后仅在服务端且 reason=REMOVED 时调用原 LoadingNetworkSavedData.removeSubLevel。没有复制/重写 CCB 清理算法、丢弃回调、设置 require=0 或关闭 lifecycleGuard。普通基类删除和服务端覆盖路径都汇入同一事务，所以两条路径都能执行原清理挂钩。

## 精确适用范围

- Minecraft 1.21.1 / NeoForge 21.1.265 / Sable 2.0.6 / Hotai 2.0。
- SableBetterTPS 1.0.0.0，本地原作者提交 `38d6e42d9990147e040a87f4b4cb6570037bae24` 构建。
  SHA256 `8339cb2a64cb5b3b6b72717bfccb290b6c037d6f92f1ce6f8ef2ba91fbf4cff3`。
- CCB 0.1.1：SHA256 `03a5f100d385093ff4b9e68c2ed0d94eae38ba04182f05a424ea1aa6fed2e075`。
- **要求同时安装上述 SableBetterTPS 和 CCB，且 lifecycleGuard=true。** CCB 补丁不能单独用于旧 Fuck Sable 组合；回滚时必须一并移除两个补丁。不要同时启用 Fuck Sable 和 SableBetterTPS。
- 测试配置：nativeRapier=false、storageEngine=true、lifecycleGuard=true、trackingSync=false、dependencyTicketCap=256。

生成器验证精确 JAR 哈希。Hotai 不提供相同的版本检查，不要向其他哈希或版本直接套用差分。服务端候选已测试；客户端虽有相同类，但尚未测试，不应宣称双端兼容已验收。

## 构建

在 D:/CCBSMP 执行：

```powershell
python project/tools/hotai/sbt-ccb/build.py --jdk 'C:/Program Files/Java/jdk-21.0.11' --sbt outputs/sablebetterfps-review/source/build/libs/sablebettertps-1.21.1-1.0.0.0.jar --ccb 'run/versions/CCBSMP v1.1 Hotfix 1/mods/createcraftedbeginning-0.1.1.jar' --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-sbt-ccb
```

输出 ZIP 的 hotai 下包含两个 badiff。完整 class/badiff 归档在 tools/hotai/artifacts，对应原始 class 在本工具 original 下。ASM BasicVerifier、Hotai 规范化差分回放通过。Probe.java 仅为隔离回归测试，不进入分发包。

## 状态与部署边界

**2026-11-30 经批准尝试部署后已回滚；未替换本地运行实例、未加入 pack 默认分发。** 两个生命周期补丁成功加载，但 SBT 的存储读取器在正式旧世界报 `Invalid sector span`，因此恢复逐文件校验的部署前世界及 Fuck Sable。原组合也记录了已有存储区间重叠告警；不能据此把问题归因为候选新造成的数据损坏。存储兼容调查完成前不要重新部署。

回滚后另行发现的 Ratatouille 多接口流体编号崩溃由 `../ratatouille-fluid/` 独立 Hotai 修复，不是此配对补丁的一部分。生产尝试、回滚与备份证据保存在 `D:/CCBSMP/outputs/hotai-sbt-ccb/deployment/`。

测试使用 release-v1.1 服务端模组集，加精确候选/CCB；排除 Fuck Sable 和 AutoModpack、DirectAuth、VoiceChat 等分发/认证/网络服务。新测试世界仅监听本机，不读取远端备份。保留 create_biotech、气体/光学相关 CCB 与其他 gameplay 模组。它不是远端正式服逐文件等同副本。

启动验证须同时看到两个 `Patched class`。通过 `.mixin.out` 导出的最终 SubLevelContainer，已确认事务的两个编译后 finally 分支调用 CCB wrapper（每次实际执行一条路径），wrapper 内仍调用 original.onRemove 和 CCB 原清理方法。

## 已完成验证

- 原始失败作为 RED 证据：部署失败日志明确显示等优先级覆盖后的 CCB InvalidInjectionException。
- 配对补丁两轮隔离启动通过，Hotai 两个目标均已应用，没有原来的注入失败；均执行保存并正常停服，退出码 0。
- 第二轮探针在真实服务端创建两个空子结构，在 CCB physical map 放入关联 UUID 的临时网络条目，然后通过公开删除入口执行 REMOVED。
- 正常删除与“观察者重入删除后主动抛出异常”均通过：对应观察者只调用一次、SubLevel UUID 注册和 loadedCount 恢复、CCB 临时条目被删除。故意抛出的 `EXPECTED_PROBE_OBSERVER_FAILURE` 是测试输入，原 SBT 错误隔离路径仍生效。
- 证明的是空子结构及测试数据的事务/清理调用，不是有内容船体的物理、气体或网络设备全流程。
- 日志：`D:/CCBSMP/outputs/hotai-sbt-ccb/startup-first.log`、`smoke-console.log`；最终合并字节码：`woven.javap.txt`。项目索引检查及已有 12 项 Python 测试通过。

尚需正式副本验证有内容的船体/子结构、气体及光学设备、卸载与重新载入、异常存储/物理资源释放、多人客户端、旧世界迁移与重启后持久化一致性。不以启动成功替代完整兼容验收。
