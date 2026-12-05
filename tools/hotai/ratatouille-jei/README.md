# Ratatouille 1.4.0 / Create 6 / JEI RecipeHolder 修复

## 根因与改动

本地报告 `D:/CCBSMP/outputs/compost-review/诊断.md` 与字节码一致：列表收集的是 `RecipeHolder<T>`，Create 基类也接受 holder，但 CategoryBuilder.build 向 JEI 声明的是原始业务配方类，导致 JEI 在第一个脱粒分类校验失败，后续分类注册被中断。

仅修改 `org/forsteri/ratatouille/compat/jei/RatatouilleJei$CategoryBuilder.build` 中构造 `mezz.jei.api.recipe.RecipeType` 的第二个参数：

```java
// 原来：new RecipeType(id, this.recipeClass)
new RecipeType(id, RecipeHolder.class)
```

**保留 recipeClass 字段、构造赋值及 holder.value() 的筛选。** 不解包注册列表、不跳过 JEI 校验、不改配方 JSON、不修改 KubeJS/机器逻辑/服务端。

目标版本：Ratatouille 1.4.0 / Create 6.0.10 / JEI 19.76.1.481 / Minecraft 1.21.1 / NeoForge 21.1.265。
目标 JAR SHA256：`718725af78207805901df06f5dbcbf5f5f30fb6def1795b07ff0b60c653df194`。

## 安装和回滚

**仅客户端，依赖 Hotai 2.0。** 将 ZIP 的 `hotai` 文件夹解压合并到启动器所选实例的实际 gameDir，而不是 mods 目录。

最终相对 gameDir 的路径：
`hotai/org/forsteri/ratatouille/compat/jei/RatatouilleJei$CategoryBuilder.badiff`

完全退出并重启客户端。无需重启正式服务器。检查日志：
`Patched class: org/forsteri/ratatouille/compat/jei/RatatouilleJei$CategoryBuilder`

不得同时放置同类 `.class` 与 `.badiff`。回滚只删除上述 badiff 并重启。目标模组升级后必须重新审核，不沿用差分。生成器检查目标哈希，但 Hotai 运行时不执行这个版本检查。

本次未自动安装到用户游戏实例。诊断探针 mod 仅用于隔离验证，不包含于分发包。

## 重建

在 `D:/CCBSMP`：

```powershell
$mod = (Get-ChildItem 'run/versions/CCBSMP Test/mods' -Filter '*ratatouille*.jar').FullName
python project/tools/hotai/ratatouille-jei/build.py --jdk 'C:/Program Files/Java/jdk-21.0.11' --mod $mod --hotai 'run/versions/CCBSMP Test/mods/[绷带] hotai-2.0.jar' --asm-dir run/libraries/org/ow2/asm --out outputs/hotai-ratatouille-jei
```

验证原始字节码的类型声明检查失败、修复后通过；将修改逆转后与原始规范化字节码完全相同，确保只改一个参数读取位置，其余筛选/字段/注解/方法未变。ASM BasicVerifier、JVM 校验和 Hotai 规范化 badiff 序列化回放均通过。

完整修改后 class、badiff 保存在项目 `tools/hotai/artifacts/`，原始 class 保存在本工具目录的 `original/`；仅 badiff 纳入 pack。测试日志、分发 ZIP 在 `D:/CCBSMP/outputs/hotai-ratatouille-jei/`。

## 实际 JEI 回归（2026-11-28）

隔离客户端使用 Create 6.0.10、Ratatouille 1.4.0、JEI 19.76.1.481、Farmer's Delight 1.3.4、MezzConfig 及 Create 内嵌依赖，NeoForge 21.1.265。复制一次性测试世界，用 Quick Play 启动内置服；没有连接正式服务器或使用用户存档。

探针在 JEI 初始化完成后，通过真实 IRecipeManager 查询全部 Ratatouille 分类和配方，并为每一条已注册配方调用 createRecipeLayoutDrawable。结果：

| 分类 | 实际 JEI 配方数 |
|---|---:|
| bakesmoking | 22 |
| baking | 0 |
| composting | 5 |
| demolding | 3 |
| freezing | 3 |
| squeezing | 7 |
| threshing | 4 |

七类的 recipeClass 均为 RecipeHolder，44 条配方的布局构建全部成功，包括五条堆肥配方。日志有 Hotai patched target 和 `RATATOUILLE_PROBE_PASS`，没有原始 Ratatouille 注册类型异常。

普通 baking 在此最小实例中为空：原 JAR 未包含该类默认配方文件，不能因此宣称所有分类都已有可显示配方。demolding/freezing 则有运行时生成的配方。

探针代码是测试辅助，不随补丁发布。最初探针在 onRuntimeAvailable 回调内过早构建布局，会报 JEI runtime 尚未创建；已改为排入下一主线程任务后再检查。另一个过严的“每类必须非空”测试也已改正。修正后的最终完整日志为 `smoke-console.log`；这些是测试探针问题，不是增加了其他补丁。

本次验证了实际注册及布局构建，**没有进行玩家逐页点击的视觉验收、堆肥动画/多流体输出绘制截图、正式整合包全部兼容回归或机器加工测试**。测试结束由脚本终止隔离进程，不宣称正常退出/保存验证。项目索引校验及已有 12 项 Python 测试通过。
