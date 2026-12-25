# Order to Cook 1.3.6 / Numismatics 收益试调

适配 MC 1.21.1、NeoForge 21.1.265、Hotai 2.0、Order to Cook 1.3.6（build.py 锁定 SHA-256），实测 Create Numismatics 1.1.0。仅服务端需要；本地 Test 用于单人内置服务器。已生成的订单可能保留票面 Prestige，建议用新刷出的订单测试。

- config/ordertocook/ordertocook.json5：白绿蓝紫红 4/8/16/32/64、急单 +12、近/远配送 2.5/5。保持 600 秒刷新；1 结算单位仍为 1 Spur。
- hotai/cn/breezeth/ordertocook/core/OrderGenerator.badiff：0 至 8 级饥饿值系数统一 ×4。票价仍按原代码将基础价与急单相加后乘配送倍率及等级系数，再加独立向上取整的饥饿值部分。获得的声望也会随之增加。未修改客户端说明界面。
- hotai/cn/breezeth/ordertocook/util/CoinUtils.badiff：选择 numismatics:spur 且六币种齐全时，按 4096/512/64/16/8/1 大额优先发放。餐厅扣款读取随身物品栏，先规划扣款与找零，无法放下找零则拒绝整笔扣款。发奖溢出沿用原版 placeItemBackInInventory，不自动存入银行。其他货币走原逻辑。

## 安装与回滚

正常停服，备份同名文件，核对原配置后解压 outputs/otc-economy-s2/ordertocook-1.3.6-num-economy-hotai-server.zip 至实例根目录，完整启动。ZIP 包含完整配置而非局部合并。回滚时停服撤下上述两份差分并恢复原配置；原工作区本地 Test 原配置保存在 outputs/otc-economy-s2/rollback/config/ordertocook/ordertocook.json5。不要分发隔离服探针或世界。

## 验证

设置 CCBSMP_WORKSPACE 指向本地工作区，从仓库根目录运行 python -B tools/otc-economy-s2/build.py，再分别运行同目录的 test.py 新目录名 和 test.py 另一新目录名 --pack。后者使用二周目服务端快照加目标模组，非实时正式服。探针实际调用原生订单生成、票价重算及模拟玩家支付接口，并非操作玩家 UI。

simulate.py 独立统计 10 万个 10 分钟窗口，8 级，菜单至少 6 种、每份 8 点饥饿值，5 个机打单与 10 次独立的 35% 散客尝试，无小费和奖励事件。未模拟席位占用、缺货、延误和跑图耗时。80pct 为独立随机完成 80%，不是实服完成率。
