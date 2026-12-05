# 齿轮与麦穗 1.4.0 堆肥塔多接口流体崩溃修复

## 原因与范围

正式服原组合的 2026-11-30 15:32:24（远端 UTC+8）崩溃来自铁砧工艺管网调用
`CompostFluidTank.fill`，抛出 `HashBiMap: value already present: 0`。
`CompostTowerFluidHandler` 与控制器共享 `fluidIds/tanks`，却复制而不共享 primitive `index`。
不同 capability 填入新流体便可能重复分配编号；原 fill 还在补齐编号前调用更新回调，
回调若立即序列化，会观察到缺失编号的半更新状态。

仅修改一个原有类，不增加注册项、网络数据包或模组依赖：

- 新编号、可枚举槽数、NBT 的下一编号均以共享映射为准，兼容旧的过期 Index 与稀疏 Id。
- 先登记编号并更新数量，再发布更新回调；不使用 forcePut，不删除旧流体。
- SIMULATE、接受量为 0 时不写状态；容量缩小时不返回负的注入量。
- 序列化格式、反序列化、抽取逻辑、配方、渲染、塔高度/密度分层保持原样。

只要求在服务端安装；现有多人客户端无需强制更新。单人本地逻辑如需此修复，要自行加载补丁，
但本次未修改任何本地游戏实例或客户端分发包。与客户端 JEI 分类修复是不同目标类，可以并存。

## 精确版本

- Ratatouille `create_ratatouille-1.21.1-1.4.0.jar`
- JAR SHA256 `718725af78207805901df06f5dbcbf5f5f30fb6def1795b07ff0b60c653df194`
- Minecraft 1.21.1、NeoForge 21.1.265、Hotai 2.0。
- 补丁 SHA256 `c53a3489771050a925efa55b98f51ee240d914e4731cc192ef847b93411f6833`。
- 目标 `hotai/org/forsteri/ratatouille/content/compost_tower/CompostFluidTank.badiff`。

`CompostFluidTank.java` **只是方法供体，不能整类部署**；生成器把指定方法移植到原类，
保留所有无关字段和方法。完整可部署 class/badiff 保存在相邻 `../artifacts/org/forsteri/ratatouille/content/compost_tower/`。
生产只装 badiff，避免 Hotai 首次加载后删除 class；可读 Java 方法与完整 class 均留档。

## 构建与测试

```powershell
python project/tools/hotai/ratatouille-fluid/build.py --jdk 'C:/Users/wyh/AppData/Local/Programs/Eclipse Adoptium/jdk-21.0.11.10-hotspot' --classpath-args outputs/hotai-sbt-ccb/javac.args --mod 'run/versions/CCBSMP v1.1 Hotfix 1/mods/[机械动力：齿轮与麦穗] create_ratatouille-1.21.1-1.4.0.jar' --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-compost-fluid/rebuild
```

`Probe.java` 是隔离测试模组，绝不部署到正式服。真实 NeoForge 服务端测试：

- RED：共享映射、复制 index 的双接口填入水/岩浆，原类精确复现相同异常。
- GREEN：Hotai 确认目标加载；原用例、原生 CompostTowerFluidHandler 构造器、同步保存回调、
  NBT 往返、SIMULATE 无副作用、满槽、抽取再填充、旧 Index/稀疏 Id、容量缩小全部通过。
- 测试服实际 `save-all flush` 并正常退出，退出码 0。
- 生成器校验精确原 JAR、ASM BasicVerifier、badiff 回放，反向撤销指定更改后与规范化原类逐字节一致。
- 日志 `D:/CCBSMP/outputs/hotai-compost-fluid/red-console.log`、`green-console.log`。
- 隔离服不是正式服逐文件副本；测试没有替代玩家实际操作堆肥塔的验收。

## 正式服部署记录

详见 `D:/CCBSMP/outputs/hotai-compost-fluid/` 中的安装结果和运行验证。
先恢复 SHA256 全校验的部署前世界（4282 个 world/.sable/ccbsmp 文件），保留失败存档，
再加载补丁。维持原 Fuck Sable 1.8.0；SableBetterTPS 配对生命周期候选已因旧存储区间读取失败回滚，
本补丁不修复 Sable 存储问题，也不把候选重新启用。没有提交或推送 Git。

## 参数检查

未发现需要提取的游戏平衡参数。`0/1` 为索引与容量边界算法常量；精确 JAR 哈希及目标类名
是补丁兼容性约束，不能配置成任意值。构建输入/输出通过 CLI 参数传入。
