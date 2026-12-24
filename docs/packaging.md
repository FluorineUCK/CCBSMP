# 客户端打包

在仓库根目录执行，需要 Python 3.11+ 和 [Packwiz CLI](https://packwiz.infra.link/installation/)。将 packwiz 放在 PATH 或 `tools/bin/packwiz.exe`，也可以用 `--packwiz` 指定可执行文件。

## 从仓库发布

```powershell
python tools/build_mrpack.py --artifacts "../run/versions/CCBSMP Test" -o "outputs/CCBSMP v2.2.mrpack"
```

默认读取 `pack/pack.toml`、`index.toml` 及索引指向的文件。先校验源索引，再在临时目录筛选客户端文件并运行 `packwiz refresh` 和 `packwiz modrinth export --restrictDomains=false`。只允许经过检查的 Modrinth、ForgeCDN、GitHub 和 BlameJared 直链，导出后核对路径、下载、哈希与覆盖文件。Python 不生成 mrpack 或拼写 Modrinth 清单。

- `--artifacts` 可以重复传入。只按已知路径补充自制交易模组与自动汉化包，并用匹配哈希的本地文件预热 Packwiz 缓存；不会把实例的脚本、模组列表或私人设置同步到仓库。缺少本地下载缓存时，Packwiz 需要联网。
- 可用 `--base "之前的可信发行包.mrpack"` 提供这两项本地文件和旧版 config、defaultconfigs、options.txt。仓库内容优先，不继承旧版下载清单、脚本、补丁或服务器列表。如有 configureddefaults/options.txt，不重复放置根目录 options.txt。
- 仓库不附带上述两个本地文件，须从实例或可信旧包提供。汉化包允许 ZIP 时间戳、顺序不同，不接受未经复核的内容变化。
- `--pack` 指定另一份已索引的项目目录。`--index-only` 从 Packwiz 实际导出的包中提取 `modrinth.index.json`。常规导出另写 `.mrpack.sha256`。
- 若源索引过期，先复查修改并在源项目刷新索引。脚本不替你修改仓库。

## 从本地版本创建项目

```powershell
python tools/version_to_packwiz.py "../run/versions/CCBSMP v2.2" --version 2.2.0 --format both -o outputs/local-v2.2
```

输入是包含 mods/ 的 NeoForge 实例目录，不是启动器根目录。默认从同名启动器 JSON 读取游戏与加载器版本；也可以传 `--minecraft 1.21.1 --neoforge 21.1.265`。用 `--name` 和 `--version` 设置整合包名称、版本。输出必须是实例外的新目录。

| --format | 输出 |
| --- | --- |
| packwiz（默认） | pack/，可继续用 Packwiz 编辑 |
| mrpack | client.mrpack 和校验文件 |
| both | 同时保留两者 |

按实例启用的 JAR、资源包和光影 ZIP 的哈希匹配仓库锁文件，不根据仓库列表补装已禁用的模组。保留 VSS（若启用），排除 Voxy 本体、仅专服条目、本地 Helian 修改版；可选的 Photon 在 Packwiz 项目保留为可选项，客户端导出默认不安装。会复制筛选后的配置、KubeJS、Hotai 差分及商店等运行资源。实例里仍在使用的旧脚本也会被复制，发布前请复核。

未匹配的第三方文件会列出文件名和 SHA-256 并停止，不直接塞进 overrides。可以选择：

1. 加 `--resolve`，仅向 Modrinth 查询未识别文件的 SHA-512。
2. 加 `--sources sources.json`，提供 JSON 对象，键为文件 SHA-256 小写十六进制，值为已自行核对的 HTTPS 下载直链。提供本地缓存时不保证会重新访问下载地址。

两个入口都不打包服务器列表，清空 options.txt 的 lastServer 和 soundDevice，检查可疑地址与配置。生成物和缓存位于本地输出目录，不要将实例或整个输出目录提交到 Git。
