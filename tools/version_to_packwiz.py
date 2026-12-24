"""Convert a NeoForge versions/<instance> into a packwiz project and/or a packwiz-exported mrpack."""
import argparse
import hashlib
import json
import re
import tempfile
import urllib.request
import zipfile
from pathlib import Path

import catalog
from build_mrpack import (EMBED, PRIVATE, ROOT, SENSITIVE, check, clean, cli, export, inputs,
                          local_asset, read, reference, run, safe, sha, write)

FOLDERS = ("config", "defaultconfigs", "configureddefaults", "kubejs", "hotai",
           "ldlib2/assets/viscript_shop/shop", "patchouli_books", "moonlight-global-datapacks")
SKIP = {"config/sodium-fingerprint.json", "config/resourceful-config-web.json",
        "config/xaeropatreon.txt", "config/bilibili_media.json", "kubejs/README.txt",
        "config/collapsiblegroups/expand_state.json", "config/collapsiblegroups/ui_state.json"}
EXCLUDE = re.compile(
    r"(?i)^config/(?:spark|zstdnet/stats|csc|jei/world|chunky/tasks|voicechat|automodpack)/"
    r"|(?:^|/)(?:\.|cache/|history/|accounts?[./]|.*(?:token|credential|password))"
    r"|\.(?:bak|backup|disabled|old|tmp|log|lock|partial)(?:\.\d+)?$"
    r"|voxy|(?:^|[/_.-])(?:krypton|directauth|automodpack)(?:$|[/_.-])"
)


def dependencies(src, args):
    path = src / (src.name + ".json")
    game = []
    if path.is_file() and not (args.minecraft and args.neoforge):
        game = json.loads(path.read_text("utf-8-sig")).get("arguments", {}).get("game", [])

    def value(override, flag):
        result = override or next((b for a, b in zip(game, game[1:]) if a == flag), None)
        check(isinstance(result, str) and re.fullmatch(r"[\w.+-]+", result),
              f"Missing {flag}; specify --minecraft and --neoforge")
        return result

    return value(args.minecraft, "--fml.mcVersion"), value(args.neoforge, "--fml.neoForgeVersion")


def initialize(pack, args, mc, neo):
    index = b'hash-format = "sha256"\n'
    write(pack, "index.toml", index)
    text = (f"name = {json.dumps(args.name, ensure_ascii=False)}\nversion = {json.dumps(args.version)}\n"
            'pack-format = "packwiz:1.1.0"\n\n[index]\nfile = "index.toml"\nhash-format = "sha256"\n'
            f'hash = "{hashlib.sha256(index).hexdigest()}"\n\n[versions]\n'
            f'minecraft = "{mc}"\nneoforge = "{neo}"\n')
    write(pack, "pack.toml", clean("pack.toml", text.encode()))
    write(pack, ".packwizignore", b"servers.dat*\n**/servers.dat*\nserver.properties\nlogs/\nsaves/\n")


def resolve_modrinth(missing):
    # Only send file digests, never local paths, accounts or configuration.
    hashes = {hashlib.sha512(p.read_bytes()).hexdigest(): digest for digest, p in missing.items()}
    sources = {}
    for offset in range(0, len(hashes), 100):
        group = list(hashes)[offset:offset + 100]
        req = urllib.request.Request("https://api.modrinth.com/v2/version_files",
                                     data=json.dumps({"hashes": group, "algorithm": "sha512"}).encode(),
                                     headers={"Content-Type": "application/json",
                                              "User-Agent": "FluorineUCK/CCBSMP/packwiz-converter"})
        with urllib.request.urlopen(req, timeout=45) as response:
            result = json.load(response)
        for key in group:
            for file in result.get(key, {}).get("files", []):
                if file["hashes"].get("sha512") == key and file["size"] == missing[hashes[key]].stat().st_size:
                    sources[hashes[key]] = file["url"]
                    break
    return sources


def checked(src, path):
    check(path.resolve().is_relative_to(src) and not path.is_symlink(), "Link outside the instance")
    name = path.relative_to(src).as_posix()
    safe(name)
    return name


def downloads(src, pack, args):
    rows = [r for group in ("test-mods", "resources") for r in read(f"tools/{group}.lock.json")]
    lookup = {r["sha256"]: r for r in rows}
    locks = {r["path"]: r for r in rows}
    sources = json.loads(args.sources.read_text("utf-8-sig")) if args.sources else {}
    pending, unknown = [], {}
    for folder, pattern in (("mods", "*.jar"), ("resourcepacks", "*.zip"), ("shaderpacks", "*.zip")):
        for path in sorted((src / folder).glob(pattern)):
            name = checked(src, path)
            if name != "mods/voxy-server-side-neoforge.jar" and EXCLUDE.search(name):
                continue
            digest = sha(path)
            row = lookup.get(digest)
            if name in EMBED:
                data = path.read_bytes()
                local_asset(name, data, locks)
                write(pack, name, data)
                continue
            if row and (row["side"] == "server" or row.get("source") == "local"):
                continue
            if row:
                check(row["path"].startswith(folder + "/") and row["url"], name)
                slug = row["ids"][0] if folder == "mods" else row["slug"]
                row = dict(row, filename=path.name)
            else:
                slug = "file-" + digest[:16]
                row = dict(path=name, name=path.stem, filename=path.name, sha256=digest, version="local",
                           side="both" if folder == "mods" else "client")
                if digest not in sources:
                    unknown[digest] = path
            pending.append((f"{folder}/{slug}.pw.toml", row))
    if args.resolve and unknown:
        sources.update(resolve_modrinth(unknown))
    missing = [f"{p.name} ({d})" for d, p in unknown.items() if d not in sources]
    check(not missing, "Need --resolve or --sources (SHA256 -> HTTPS URL); no embedding:\n" + "\n".join(missing))
    for name, row in pending:
        if not row.get("url"):
            row["url"] = sources[row["sha256"]]
        data = catalog.reference(row).encode()
        reference(name, data)
        check(not (pack / name).exists(), f"Duplicate reference: {name}")
        write(pack, name, clean(name, data))
    print(f"Indexed {len(pending)} external files")


def settings(src, pack):
    server_patches = {r["path"] for r in read("tools/hotai/patches.lock.json") if r["side"] == "server"}
    paths = [src / "options.txt"]
    for folder in FOLDERS:
        paths.extend((src / folder).rglob("*"))
    for path in paths:
        if not path.is_file():
            continue
        name = path.relative_to(src).as_posix()
        if name in SKIP or PRIVATE.search(name) or EXCLUDE.search(name) or name in server_patches:
            continue
        if name.startswith("hotai/") and path.suffix != ".badiff":
            continue
        checked(src, path)
        check(path.suffix.lower() not in {".zip", ".jar", ".exe", ".dll", ".class"}, name)
        data = path.read_bytes()
        if path.name == "options.txt":
            data = b"".join(line for line in data.splitlines(True) if b"voxy" not in line.partition(b":")[0].lower())
        elif name == "config/handson_vanilla-book.properties":
            data = b"".join(line for line in data.splitlines(True) if b".recent=" not in line)
        elif name == "config/ponderer-client.toml":
            data = re.sub(rb"(?ms)^\[ai\].*?(?=^\[|\Z)", b"", data)
        elif name == "kubejs/config/web_server.json":
            data = b'{"enabled":false}\n'
        data = clean(name, data)
        check(not SENSITIVE.search(data), f"Review possible private data: {name}")
        write(pack, name, data)


def convert(args):
    src = args.instance.resolve()
    check((src / "mods").is_dir(), "Expected a versions/<instance> directory with mods/")
    check(re.fullmatch(r"[\w.+-]+", args.version), "Invalid pack version")
    target = (args.output or ROOT / "outputs" / f"converted-{args.version}").resolve()
    check(not target.is_relative_to(src) and not target.exists(), "Choose a new directory outside the instance")
    mc, neo = dependencies(src, args)
    exe = cli(args.packwiz)
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        publish = Path(tmp) / "output"
        publish.mkdir()
        pack = (Path(tmp) if args.format == "mrpack" else publish) / "pack"
        initialize(pack, args, mc, neo)
        downloads(src, pack, args)
        settings(src, pack)
        expected = {p.relative_to(pack).as_posix() for p in pack.rglob("*") if p.is_file()}
        run(exe, pack, "refresh")
        _, rows = inputs(pack)
        check({r["file"] for r in rows} == expected - {"pack.toml", "index.toml", ".packwizignore"},
              "Incomplete packwiz index")
        if args.format != "packwiz":
            export(pack, publish / "client.mrpack", exe, artifacts=(src,))
        publish.rename(target)
    print(f"{target} ({args.format}; Minecraft {mc}, NeoForge {neo})")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("instance", type=Path, help="versions/<instance> directory")
    p.add_argument("--version", required=True, help="pack version, e.g. 2.2.0")
    p.add_argument("--name", default="CCBSMP v2")
    p.add_argument("--minecraft")
    p.add_argument("--neoforge")
    p.add_argument("--format", choices=("packwiz", "mrpack", "both"), default="packwiz")
    p.add_argument("--packwiz", type=Path)
    p.add_argument("--resolve", action="store_true", help="look up unknown SHA-512 hashes on Modrinth")
    p.add_argument("--sources", type=Path, help="JSON object mapping SHA-256 to reviewed direct URLs")
    p.add_argument("-o", "--output", type=Path, help="new directory for pack/ and/or client.mrpack")
    try:
        convert(p.parse_args())
    except (ValueError, KeyError, OSError, zipfile.BadZipFile) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
