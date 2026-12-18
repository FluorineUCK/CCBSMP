"""Render or check the season-2 download references. Never download game files."""
import argparse
import json
import re
import tomllib
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "pack"
SIDES = {"both": "双端", "client": "仅客户端", "server": "仅专服"}
NOTES = {"build": "自行构建", "manual": "手动提供", "generated": "自动汉化生成",
         "local": "本地修改，不分发", "optional": "可选，默认不装", "release": "原始直链"}


def read(name):
    return json.loads((ROOT / name).read_text("utf8"))


def check(ok, key):
    if not ok:
        raise ValueError(f"catalog: {key}")


def reference(row):
    url = row["url"]
    parsed = urlsplit(url)
    check(parsed.scheme == "https" and parsed.netloc in {
        "cdn.modrinth.com", "mediafilez.forgecdn.net", "github.com", "ci.blamejared.com"
    } and not parsed.query and not parsed.fragment, row["path"])
    lines = ["# Imported version: " + row["version"]]
    for key in ("name", "filename", "side"):
        lines.append(f"{key} = {json.dumps(row[key], ensure_ascii=False)}")
    lines.extend(["", "[download]", "url = " + json.dumps(url), 'hash-format = "sha256"',
                  f'hash = "{row["sha256"]}"'])
    if row.get("source") == "optional":
        lines.extend(["", "[option]", "optional = true", "default = false"])
    if parsed.hostname == "cdn.modrinth.com":
        match = re.fullmatch(r"/data/(\w+)/versions/(\w+)/[^/]+", parsed.path)
        check(match, url)
        lines.extend(["", "[update.modrinth]", f'mod-id = "{match[1]}"', f'version = "{match[2]}"'])
    if "curseforge" in row:
        cf = row["curseforge"]
        check(parsed.hostname == "mediafilez.forgecdn.net" and
              parsed.path.startswith("/files/%d/%d/" % divmod(cf["file-id"], 1000)), url)
        lines.extend(["", "[update.curseforge]", f'project-id = {cf["project-id"]}',
                      f'file-id = {cf["file-id"]}'])
    text = "\n".join(lines) + "\n"
    tomllib.loads(text)
    return text


def listing(mods, resources):
    lines = ["# 二周目文件清单", "", "由 `tools/catalog.py` 根据锁文件生成。名称链接指向原始下载地址。"
             "安装侧按发布客户端和正式服实际文件划分，不代表模组作者声明的兼容性。"
             "模组按 JAR 计数，合并包的其余 ID 见 [模组锁文件](../tools/test-mods.lock.json)。",
             "", "资源包按客户端外部文件加载顺序列出。默认光影为 Complementary Reimagined，本地修改版不进入 packwiz。", ""]

    def table(title, rows):
        lines.extend([f"## {title}（{len(rows)}）", "", "| 名称 | 版本或文件标识 | 文件名 | 来源 |",
                      "| --- | --- | --- | --- |"])
        for r in rows:
            name = r["name"].replace("|", "&#124;")
            if r["url"]:
                name = f'[{name}](<{r["url"]}>)'
            note = NOTES[r.get("source", "release")]
            lines.append(f'| {name} | `{r["version"]}` | `{r["filename"]}` | {note} |')
        lines.append("")

    for folder, name in (("resourcepacks", "资源包"), ("shaderpacks", "光影")):
        table(name, [r for r in resources if r["path"].startswith(folder + "/")])
    for side, name in SIDES.items():
        table(name + "模组", sorted((r for r in mods if r["side"] == side),
                                    key=lambda r: r["name"].casefold()))
    return "\n".join(lines)


def catalog(write=False):
    mods = read("tools/test-mods.lock.json")
    resources = read("tools/resources.lock.json")
    server = read("deploy/production-mods.lock.json")
    check(sorted((r["filename"], r["sha256"]) for r in mods if r["side"] != "client")
          == sorted((r["name"], r["sha256"]) for r in server), "server baseline mismatch")
    by_id = {mid: r for r in mods for mid in r["ids"]}
    check(len(by_id) == sum(len(r["ids"]) for r in mods), "duplicate mod ID")
    for mid, side in (("voxy", "server"), ("directauth", "server"), ("lss", "both")):
        check(by_id[mid]["side"] == side, mid)
    for patch in read("tools/hotai/patches.lock.json"):
        mid = patch["target_mod_id"]
        if mid != "minecraft":
            row = by_id[mid]
            check(row["side"] in ("both", patch["side"]) and
                  row["filename"] == patch["target_file"] and
                  row["sha256"] == patch["target_jar_sha256"], patch["path"])

    refs, targets = {}, set()
    for row in mods + resources:
        folder, filename = row["path"].split("/", 1)
        key = row["path"].casefold()
        check(key not in targets and filename == row["filename"] and
              not re.search(r'[\\/:*?"<>|\x00-\x1f]', filename), key)
        targets.add(key)
        if folder == "mods":
            check(filename.endswith(".jar") and row["side"] in SIDES, key)
            slug = row["ids"][0]
        else:
            check(folder in ("resourcepacks", "shaderpacks") and
                  filename.endswith(".zip") and row["side"] == "client", key)
            slug = row["slug"]
        check(re.fullmatch("[a-z0-9_-]+", slug) and row["size"] > 0 and
              re.fullmatch("[a-f0-9]{64}", row["sha256"]) and
              re.fullmatch("[a-f0-9]{128}", row["sha512"]), key)
        if not row["url"]:
            check(row["source"] in ("build", "generated", "manual", "local"), key)
            continue
        check(row.get("source", "release") in ("release", "optional"), key)
        path = PACK / folder / (slug + ".pw.toml")
        check(path not in refs, path)
        refs[path] = reference(row)

    stale = set(PACK.rglob("*.pw.toml")) - refs.keys()
    check(not stale, f"review obsolete references: {stale}")
    doc = ROOT / "docs/catalog.md"
    for path, text in {**refs, doc: listing(mods, resources)}.items():
        check(not path.is_symlink(), path)
        if write:
            path.write_bytes(text.encode())
        else:
            check(path.is_file() and path.read_bytes() == text.encode(), path)
    return len(refs)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="render reviewed locks to packwiz and Markdown")
    print(f"{catalog(parser.parse_args().write)} download references")
