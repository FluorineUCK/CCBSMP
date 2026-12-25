# 巴迪钢充能器自动化 V2 · 仅服务端

Minecraft 1.21.1 / NeoForge 21.1.265 / Hotai 2.0 / Buddycards 5.2.2，隔离服另含 Create 6.0.10。只支持本次核对的 Buddycards JAR（build.py 固定 SHA-256）。

## 安装 / 回滚

1. 正常停服。备份已有的同路径差分，尤其是 V1；如有其他来源的同名补丁需要先核对，不能叠加。
2. 将 [服务端 V2 压缩包](../../outputs/buddy-charger-s2-v2/buddycards-5.2.2-charger-hotai-server-v2.zip) 解压到服根目录，合并 hotai，**两份一起替换**。保留原模组 JAR。不安装 tests、测试世界、探针或额外模组，不需要给客户端分发补丁。
3. 完整启动，查找 Hotai 的两条 Patched class，分别为：
   - com/wildcard/buddycards/Buddycards
   - com/wildcard/buddycards/block/entity/BuddysteelChargerBlockEntity
4. 回滚时停服，移除 V2 的这两份 .badiff，原来已有 V1 时恢复备份。没有新增存档字段。不要仅执行 /reload。

## 用法

顶部和侧面均为自动输入，底部只能取成品，扫描仪手动拖入专用格。每台机器固定一段，推荐主锭走顶部溜槽，左右各送料一种辅料，底部用溜槽串联。动力臂可经已有交互点中转，没有添加直接选择充能器的交互点。

| 主锭 | 两种辅料，每种消耗 2 | 产物 |
| --- | --- | --- |
| 普通巴迪钢 | luminis、zylex | 充能巴迪钢 |
| 充能巴迪钢 | crimson_luminis、void_zylex | 完美巴迪钢 |
| 完美巴迪钢 | crimson_luminis、void_zylex | 真·完美巴迪钢 |

- NeoForge 分面物品接口支持一次投入整组。每对兼容的重复辅料槽由数量较少的一格接收，数量相同取靠前的一格，再将总量分成相差至多 1 的两份。模拟插入不写库存；不足容量时返回余料。外部物流应遍历可用输入槽，不要只绑定一个固定物理槽。
- V1 偏料机在**下一次成功的自动投料**时顺带整理适用的另一组，不会开服全图扫描或每 tick 整理。如果没有后续投料，手动把同种辅料拆到对应两格。带不同自定义名称或其他不同组件的堆栈不合并。
- 空机没有锁定等级，若一级辅料预先进入，二级主锭会被拒收。建议分线、过滤材料。手动往主格放入无关物品会阻止自动投料，取出即可。纯手动操作不会触发自动均分。
- 不改 ChargerMenu、收藏判定、扫描仪、配方、加工时间或手工充能物品。不要在空机用 Shift 快捷放入扫描仪或辅料，原菜单会优先使用主料槽。正常拖放不受影响。

## 复现

在仓库根目录，使用本地已有的运行库、Test 模组和二周目服务端快照，运行以下命令。每个测试名都需要是尚不存在的目录名。

~~~powershell
$env:CCBSMP_WORKSPACE = 'D:\CCBSMP'
python -B tools/buddy-charger-s2-v2/build.py
python -B tools/buddy-charger-s2-v2/tests/test.py control2 --control
python -B tools/buddy-charger-s2-v2/tests/test.py lab2
python -B tools/buddy-charger-s2-v2/tests/test.py pack2 --pack
~~~

生成器做 ASM 校验、差分回放和逐字节比较。完整类文件保留在 outputs/buddy-charger-s2-v2/build/classes，发布包只含两份差分。测试程序仅启动回环地址上的隔离世界。
