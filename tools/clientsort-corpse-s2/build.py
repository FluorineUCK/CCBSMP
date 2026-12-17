"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/clientsort-corpse-s2/build'
target = 'dev/terminalmc/clientsort/network/handler/TransferHandler'
diff = 'hotai/' + target + '.badiff'
versions = {
    'clientsort-neoforge-3.89.2+1.21.1.jar':'de14d1671e25b5446b7a9cd17f3693202ddb78351675d166e2723cbeef7c27e7',
    'ragdoll_corpse-1.21.1-0.4.0.jar':'86fee7f780560a3168440e56cb635d116d5b6dd19aececa10e0194ae5926e8f1',
    '[绷带] hotai-2.0.jar':'14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38'
}
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

sort, corpse, hotai = [mods / name for name in versions]
for name, expected in versions.items():
    if sha(mods / name) != expected:
        raise ValueError('Unsupported JAR: ' + name)
cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), hotai]
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), sort, corpse,
        next(mods.glob('sable_player_ragdoll-*.jar')), *sorted(lib.rglob('*.jar'))]

def compile_java(files, dest, deps):
    dest.mkdir(parents=True, exist_ok=True)
    args = dest / 'javac.args'
    args.write_text('-proc:none\n-encoding UTF-8\n-cp\n"' + os.pathsep.join(p.as_posix() for p in deps)
                    + '"\n-d\n"' + dest.as_posix() + '"\n'
                    + '\n'.join('"' + (src/f).as_posix() + '"' for f in files), encoding='utf8')
    subprocess.run([jdk/'javac.exe', '@'+str(args)], check=True)

if __name__ == '__main__':
    compile_java(['Hooks.java','Patch.java'], out, cp + game)
    subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
                    'Patch',sort,out], check=True)
    package = out.parent / 'clientsort-3.89.2-corpse-0.4.0-hotai-server.zip'
    with zipfile.ZipFile(package,'w') as z:
        z.writestr(zipfile.ZipInfo(diff), (out/diff).read_bytes(), zipfile.ZIP_DEFLATED)
    files = [diff, 'classes/'+target+'.class', 'original/'+target+'.class']
    manifest = {'side':'logical server','versions':versions,'files':{f:sha(out/f) for f in files},
                'zip':{package.name:sha(package)}}
    (out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    print(package, sha(package))
