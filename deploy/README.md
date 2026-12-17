# 二周目服务端文件

以 [Hotai 清单](../tools/hotai/patches.lock.json) 为准。客户端使用 `pack/hotai`；服务端仅取其中的 `both`，再合并 `server/hotai` 的 `server` 条目。路径相对于游戏根目录。Voxy 的两个补丁只适用于装有相应 Voxy 的服务端，不要求玩家安装 Voxy。

KubeJS 脚本和数据从 `pack/kubejs` 按侧使用。OEI、物品标签和储物箱配方来自正式服。商店在 `pack/ldlib2`。KubeJS Web 服务保持关闭，未入库实际配置；新实例可参考 [无凭据示例](templates/kubejs/config/web_server.json.example)。

## 从卸载诊断切到修复

这是操作说明，**不是自动部署脚本**。只覆盖同名文件不会清理旧探针。

1. 正常停服，确认世界备份成功并备份原补丁。在 `hotai/net/minecraft/server/level/` 核对原有文件。如果有未知的同名差分或完整类，先核实，不覆盖。
2. 如果仍使用旧诊断，**同时移出** `ChunkMap.badiff`、`GenerationChunkHolder.badiff`、`ChunkGenerationTask.badiff`，将备份放在 Hotai 扫描范围外。
3. 从 [专服目录](server/hotai/net/minecraft/server/level) 只安装新版 `ChunkMap.badiff`。修复从原始类构建，不在诊断差分上叠加。该目录最终只应有一个文件，SHA-256 为 `1f14902a816945e9ba1bb29b5948e35e0cb1ea3c9844c5d0ca53fc1a56244e71`。
4. 完整启动，确认这三个目标中只有 ChunkMap 出现 Hotai 修补记录。回归探索、离开、重返、再次卸载和正常停服保存。回滚时停服移走修复并恢复上线前的完整备份，不混用两版。
