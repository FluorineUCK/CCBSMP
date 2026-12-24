"""Export an indexed packwiz client via the real packwiz CLI, without changing the source."""
import argparse
import hashlib
import io
import json
import re
import shutil
import subprocess
import tempfile
import tomllib
import zipfile
from pathlib import Path
from urllib.parse import unquote, urlsplit

from catalog import ROOT, PACK, read
from verify_pack import check, sha

CACHE = ROOT / "outputs/packwiz-cache"
EMBED = {"mods/ccbsmp-trades-1.1.0.jar", "resourcepacks/Minecraft-Mod-Language-Modpack-Converted-1.21.1.zip"}
# I18nUpdateMod can reorder entries or change timestamps on each launch.
TRANSLATION_CONTENT = "c2cf215baa0479c35bf776d99686ae8e21f8081f350c49a693af0873a853216d"
HOSTS = {"cdn.modrinth.com", "github.com", "mediafilez.forgecdn.net", "ci.blamejared.com"}
ENDPOINT = re.compile(rb"(?i)(?<![\w.-])(?:[a-z0-9-]+\.)+[a-z0-9-]+:\d{2,5}\b")
PRIVATE = re.compile(
    r"(?i)(?:^|/)(?:servers\.dat[^/]*|server\.properties|whitelist\.json|ops\.json|"
    r"usercache\.json|banned-[^/]*|launcher_accounts\.json|quickplay[^/]*|"
    r"logs|saves|playerdata|backups|credentials|secrets|\.env[^/]*|"
    r"[^/]*\.(?:pem|key|p12|pfx|db|sqlite))(?:/|$)"
)
SENSITIVE = re.compile(
    rb"""(?im)[a-z]:[\\/]+(?:users|ccbsmp|mymod|wxfiles)|wxid_|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}"""
    rb"""|^\s*["']?(?:api_?key|access_?token|reportToken|password|refresh_?token|secret|auth|cookie|uuid)"""
    rb"""["']?\s*[:=]\s*["']?[\w-]{4,}"""
)


def safe(name):
    check(not re.search(r'[\\:*?"<>|\x00-\x1f]', name)
          and all(p and p[-1] not in " ." for p in name.split("/"))
          and not PRIVATE.search(name), f"Private or unsafe path: {name}")


def clean(name, data):
    safe(name)
    if name.lower().split("/")[-1] == "options.txt":
        data = re.sub(rb"(?im)^lastServer:[^\r\n]*", b"lastServer:", data)
        data = re.sub(rb"(?im)^soundDevice:[^\r\n]*", b'soundDevice:""', data)
    check(not ENDPOINT.search(data), f"Possible server address: {name}")
    if name.startswith(("config/", "defaultconfigs/", "configureddefaults/", "kubejs/config/")):
        check(not SENSITIVE.search(data), f"Review possible private data: {name}")
    return data


def local_asset(name, data, locks):
    check(name in EMBED, f"Not allowed to embed: {name}")
    if hashlib.sha256(data).hexdigest() != locks[name]["sha256"]:
        check(name.endswith(".zip"), f"Local build does not match the lock: {name}")
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            check(sum(i.file_size for i in z.infolist()) < 64 * 1024**2, name)
            content = hashlib.sha256()
            for path in sorted(z.namelist()):
                content.update(path.encode() + b"\0" + hashlib.sha256(z.read(path)).digest())
            check(content.hexdigest() == TRANSLATION_CONTENT, f"Unreviewed language pack: {name}")


def write(root, name, data):
    safe(name)
    target = root / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


def run(exe, folder, *args):
    result = subprocess.run([str(exe), *args, "--cache", str(CACHE)], cwd=folder,
                            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, encoding="utf8", errors="replace")
    errors = [s for s in result.stdout.splitlines() if re.search(r"(?i)failed:|^error ", s)]
    if result.returncode or errors:
        raise ValueError("\n".join(errors[:8]) or result.stdout[-1500:] or "packwiz failed")
    print("packwiz", *args[:2], "OK")


def cli(path):
    local = ROOT / "tools/bin/packwiz.exe"
    exe = path or (local if local.is_file() else shutil.which("packwiz"))
    check(exe and Path(exe).is_file(), "Install packwiz on PATH or pass --packwiz PATH")
    CACHE.mkdir(parents=True, exist_ok=True)
    return Path(exe).resolve()


def prime(path, digest):
    # Packwiz consumes its import directory. Never give it the original file.
    if (CACHE / digest[:2] / digest[2:]).exists():
        return
    dest = CACHE / "import" / digest
    dest.parent.mkdir(exist_ok=True)
    check(not path.is_symlink() and sha(path) == digest, f"Unexpected local download: {path.name}")
    shutil.copyfile(path, dest)


def inputs(pack):
    meta = tomllib.loads((pack / "pack.toml").read_text("utf8"))
    idx = pack / "index.toml"
    check(meta["index"] == {"file": "index.toml", "hash-format": "sha256", "hash": sha(idx)},
          "pack.toml: check index checksum")
    index = tomllib.loads(idx.read_text("utf8"))
    check(index.get("hash-format") == "sha256", "Expected a SHA-256 index")
    for entry in index.get("files", []):
        name = entry["file"]
        safe(name)
        path = pack / name
        check(path.resolve().is_relative_to(pack.resolve()) and not path.is_symlink(), name)
        check(entry.get("hash-format", "sha256") == "sha256" and sha(path) == entry["hash"],
              f"Stale index: {name}; refresh the packwiz project first")
    return meta, index.get("files", [])


def reference(name, data):
    mod = tomllib.loads(data.decode("utf-8-sig"))
    filename = mod["filename"]
    safe(filename)
    check("/" not in filename and mod.get("side", "both") in {"client", "server", "both"}, name)
    dl = mod["download"]
    url = urlsplit(dl.get("url", ""))
    check(dl.get("mode", "url") == "url" and url.scheme == "https" and url.netloc in HOSTS
          and not url.query and not url.fragment, f"Expected a reviewed direct URL: {name}")
    lengths = {"sha1": 40, "sha256": 64, "sha512": 128}
    check(dl["hash-format"] in lengths and re.fullmatch("[a-f0-9]+", dl["hash"])
          and len(dl["hash"]) == lengths[dl["hash-format"]], name)
    return mod, (Path(name).parent / filename).as_posix()


def defaults(base, expected):
    # Optional trusted prior release: never inherit its mods, scripts or metadata.
    out = {}
    if base:
        with zipfile.ZipFile(base) as z:
            for item in z.infolist():
                if item.is_dir() or not item.filename.startswith("overrides/"):
                    continue
                name = item.filename[len("overrides/"):]
                if PRIVATE.search(name):
                    continue
                if name in EMBED:
                    data = z.read(item)
                    local_asset(name, data, expected)
                    out[name] = data
                elif name == "options.txt" or name.startswith(("config/", "defaultconfigs/")):
                    out[name] = clean(name, z.read(item))
    return out


def prepare(pack, dest, base, artifacts):
    meta, rows = inputs(pack)
    locks = {r["path"]: r for group in ("test-mods", "resources")
             for r in read(f"tools/{group}.lock.json")}
    files = defaults(base, locks)
    refs = {}
    write(dest, "pack.toml", (pack / "pack.toml").read_bytes())
    write(dest, "index.toml", b'hash-format = "sha256"\n')
    for row in rows:
        name = row["file"]
        check(name not in {"pack.toml", "index.toml", ".packwizignore"}, name)
        data = (pack / name).read_bytes()
        if row.get("metafile"):
            mod, key = reference(name, data)
            if mod.get("side") == "server" or mod.get("option", {}).get("optional"):
                continue
            check(key not in refs, f"Duplicate destination: {key}")
            dl = mod["download"]
            for folder in artifacts:
                local = folder / key
                if local.is_file() and dl["hash-format"] == "sha256":
                    check(local.resolve().is_relative_to(folder.resolve()), key)
                    prime(local, dl["hash"])
                    break
            write(dest, name, data)
            refs[key] = mod
        else:
            check(not name.endswith(".pw.toml"), f"Unmarked metafile: {name}")
            files[name] = clean(name, data)
    if pack.resolve() == PACK.resolve() or (pack.parent / "tools/test-mods.lock.json").is_file():
        for name in EMBED - files.keys():
            source = next((p / name for p in artifacts if (p / name).is_file()), None)
            check(source and not source.is_symlink() and any(source.resolve().is_relative_to(p.resolve())
                  for p in artifacts), f"Need matching --base or --artifacts: {name}")
            files[name] = source.read_bytes()
        files["kubejs/config/web_server.json"] = b'{"enabled":false}\n'
    if "configureddefaults/options.txt" in files:
        files.pop("options.txt", None)
    check(len(set(k.casefold() for k in [*refs, *files])) == len(refs) + len(files), "Path collision")
    for name, data in files.items():
        if name.lower().endswith((".jar", ".zip", ".class", ".exe", ".dll", ".disabled")):
            local_asset(name, data, locks)
        write(dest, name, data)
    return meta, refs, files, locks


def verify(archive, meta, refs, files, locks):
    # Some packwiz versions continue after a download failure: verify every path.
    with zipfile.ZipFile(archive) as z:
        members = [x.filename for x in z.infolist() if not x.is_dir()]
        expected = {"modrinth.index.json"} | {"overrides/" + name for name in files}
        check(len(members) == len(expected) and set(members) == expected,
              f"Unexpected or missing files: {sorted(set(members) ^ expected)[:8]}")
        for name, data in files.items():
            check(z.read("overrides/" + name) == data, name)
        raw = clean("modrinth.index.json", z.read("modrinth.index.json"))
        idx = json.loads(raw)
        check(idx["versionId"] == meta["version"] and idx["dependencies"] == meta["versions"]
              and idx["formatVersion"] == 1 and idx["game"] == "minecraft", "Unexpected metadata")
        paths = {f["path"] for f in idx["files"]}
        check(len(idx["files"]) == len(refs) and paths == refs.keys(),
              f"Packwiz download mismatch: {sorted(paths ^ refs.keys())[:8]}")
        for f in idx["files"]:
            key = f["path"]
            dl = refs[key]["download"]
            check(f["env"]["client"] == "required" and len(f["downloads"]) == 1 and
                  unquote(f["downloads"][0]) == unquote(dl["url"]), key)
            check(re.fullmatch("[0-9a-f]{40}", f["hashes"]["sha1"]) and
                  re.fullmatch("[0-9a-f]{128}", f["hashes"]["sha512"]) and f["fileSize"] > 0, key)
            locked = locks.get(key)
            if locked and locked.get(dl["hash-format"]) == dl["hash"]:
                check(f["hashes"]["sha512"] == locked["sha512"] and f["fileSize"] == locked["size"], key)
            elif dl["hash-format"] in f["hashes"]:
                check(f["hashes"][dl["hash-format"]] == dl["hash"], key)
            else:
                digest = dl["hash"]
                cached = CACHE / digest[:2] / digest[2:]
                check(cached.is_file() and sha(cached) == digest and
                      hashlib.sha512(cached.read_bytes()).hexdigest() == f["hashes"]["sha512"], key)
        return raw


def export(pack, output, exe, *, base=None, artifacts=(), index_only=False):
    check(output.suffix == (".json" if index_only else ".mrpack"), "Wrong output suffix")
    check(not output.resolve().is_relative_to(pack.resolve()), "Output must be outside the source pack")
    check(not base or output.resolve() != base.resolve(), "Refusing to overwrite base archive")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        dest = Path(tmp) / "pack"
        meta, refs, files, locks = prepare(pack, dest, base, artifacts)
        run(exe, dest, "refresh")
        archive = Path(tmp).resolve() / "export.mrpack"
        run(exe, dest, "modrinth", "export", "--restrictDomains=false", "-o", str(archive))
        raw = verify(archive, meta, refs, files, locks)
        if index_only:
            output.write_bytes(raw)
        else:
            archive.replace(output)
            output.with_suffix(".mrpack.sha256").write_bytes(f"{sha(output)}  {output.name}\n".encode())
        print(f"{output.name}: {len(refs)} downloads, {len(files)} overrides")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack", type=Path, default=PACK, help="directory containing pack.toml")
    parser.add_argument("--packwiz", type=Path, help="packwiz executable; otherwise tools/bin or PATH")
    parser.add_argument("--base", type=Path, help="trusted old release for client settings and local overrides only")
    parser.add_argument("--artifacts", type=Path, action="append", default=[], help="seed CLI cache from an instance")
    parser.add_argument("--index-only", action="store_true", help="extract the actual exported modrinth.index.json")
    parser.add_argument("-o", "--output", type=Path)
    args = parser.parse_args()
    try:
        version = tomllib.loads((args.pack / "pack.toml").read_text("utf8"))["version"]
        check(re.fullmatch(r"[\w.+-]+", version), "Invalid version")
        target = args.output or ROOT / "outputs" / ("modrinth.index.json" if args.index_only
                                                    else f"CCBSMP-{version}.mrpack")
        export(args.pack, target, cli(args.packwiz), base=args.base,
               artifacts=args.artifacts, index_only=args.index_only)
    except (ValueError, KeyError, OSError, subprocess.SubprocessError, zipfile.BadZipFile) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
