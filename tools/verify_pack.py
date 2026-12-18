"""Validate the seasonal runtime overlay. No game instance or network is required."""
import argparse
import gzip
import hashlib
import json
import re
import tomllib
from pathlib import Path

from catalog import catalog

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "pack"
SERVER = ROOT / "deploy/server"


def check(ok, message):
    if not ok:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def patches():
    rows = json.loads((ROOT / "tools/hotai/patches.lock.json").read_text("utf8"))
    found = {}
    for base in (PACK, SERVER):
        for path in (base / "hotai").rglob("*"):
            if not path.is_file() or path.name == ".gitkeep":
                continue
            name = path.relative_to(base).as_posix()
            check(path.suffix == ".badiff" and name not in found, name)
            found[name] = path
    check(len(found) == len(rows) == len({r["path"] for r in rows}), "patch inventory")
    for row in rows:
        name, side = row["path"], row["side"]
        check(side in ("client", "server", "both"), name)
        base = SERVER if side == "server" else PACK
        check(found.get(name) == base / name and sha(found[name]) == row["sha256"], name)
        check((ROOT / row["source"]).is_dir(), row["source"])
        check(re.fullmatch("[0-9a-f]{64}", row["target_jar_sha256"]), name)
    level = "hotai/net/minecraft/server/level/"
    check({n for n in found if n.startswith(level)} == {level + "ChunkMap.badiff"},
          "do not combine the unload fix with diagnostic patches")
    return len(found)


def inventory():
    entries = []
    for path in sorted(PACK.rglob("*")):
        check(not path.is_symlink(), path)
        if not path.is_file() or path.name == ".gitkeep":
            continue
        name = path.relative_to(PACK).as_posix()
        if name in {"pack.toml", "index.toml", ".packwizignore"}:
            continue
        check(path.suffix.lower() not in {".jar", ".class", ".disabled", ".zip", ".log", ".bak"}
              and name not in {"kubejs/config/web_server.json", "servers.dat", "options.txt", "server.properties"}, name)
        if path.suffix == ".json":
            json.loads(path.read_text("utf-8-sig"))
        if path.suffix == ".shop":
            gzip.decompress(path.read_bytes())
        entries.append(dict(file=name, hash=sha(path), metafile=name.endswith(".pw.toml")))
    check(len({x["file"].casefold() for x in entries}) == len(entries), "case collision")
    return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true", help="rebuild the two packwiz hashes/index files")
    args = parser.parse_args()
    count = patches()
    downloads = catalog()
    files = inventory()
    index, pack = PACK / "index.toml", PACK / "pack.toml"
    if args.refresh:
        content = ['hash-format = "sha256"']
        for row in files:
            content.extend(["", "[[files]]", *(
                f"{k} = {json.dumps(v, ensure_ascii=False)}" for k, v in row.items())])
        index.write_bytes(("\n".join(content) + "\n").encode())
        text, changed = re.subn(r'(?m)^hash = "[0-9a-f]{64}"$', f'hash = "{sha(index)}"',
                                pack.read_text("utf8"))
        check(changed == 1, "missing or ambiguous pack.toml hash")
        pack.write_bytes(text.encode())
    meta = tomllib.loads(pack.read_text("utf8"))["index"]
    check(meta == {"file": "index.toml", "hash-format": "sha256", "hash": sha(index)}, "pack.toml")
    data = tomllib.loads(index.read_text("utf8"))
    check(data["hash-format"] == "sha256" and sorted(data["files"], key=lambda r:r["file"])
          == sorted(files, key=lambda r:r["file"]), "index.toml: missing, changed or stale files")
    print(f"Verified {len(files)} indexed files, {downloads} download references "
          f"and {count} Hotai patches across both sides")


if __name__ == "__main__":
    main()
