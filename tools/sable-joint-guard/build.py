"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/sable-joint-guard/build'
target = 'dev/ryanhcode/sable/physics/impl/rapier/RapierPhysicsPipeline'
diff = 'hotai/' + target + '.badiff'
versions = {
    'sable-neoforge-1.21.1-2.0.6.jar':'9c199157843bf953a47dff625fc5bb41c01a90538d35ad18e6996bbcb8a617c2',
    'sable_player_ragdoll-1.21.1-0.8.1.jar':'52231de8cf20713040e948ec41c0813d8b1eab2e7ec327c1ff5da8bdc3ba33fd',
    '[绷带] hotai-2.0.jar':'14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38'
}
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

sable, ragdoll, hotai = [mods / name for name in versions]
for name, expected in versions.items():
    if sha(mods / name) != expected:
        raise ValueError('Unsupported JAR: ' + name)
cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), hotai]
out.mkdir(parents=True, exist_ok=True)
rapier, companion = out/'rapier.jar', out/'companion.jar'
with zipfile.ZipFile(sable) as z:
    rapier.write_bytes(z.read('META-INF/jarjar/dev.ryanhcode.sable.sable-sable_rapier-1.21.1-2.0.6.jar'))
    companion.write_bytes(z.read('META-INF/jarjar/sable-companion-common-1.21.1-1.6.0.jar'))
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), sable, ragdoll, companion, *sorted(lib.rglob('*.jar'))]

def compile_java(files, dest, deps):
    dest.mkdir(parents=True, exist_ok=True)
    args = dest / 'javac.args'
    args.write_text('-proc:none\n-encoding UTF-8\n-cp\n"' + os.pathsep.join(p.as_posix() for p in deps)
                    + '"\n-d\n"' + dest.as_posix() + '"\n'
                    + '\n'.join('"' + (src/f).as_posix() + '"' for f in files), encoding='utf8')
    subprocess.run([jdk/'javac.exe', '@'+str(args)], check=True)

if __name__ == '__main__':
    compile_java(['Patch.java'], out, cp)
    compile_java(['Guard.java'], out, game)
    subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
                    'Patch',rapier,out], check=True)
    package = out.parent / 'sable-2.0.6-joint-guard-hotai.zip'
    with zipfile.ZipFile(package,'w') as z:
        z.writestr(zipfile.ZipInfo(diff), (out/diff).read_bytes(), zipfile.ZIP_DEFLATED)
    files = [diff, 'classes/'+target+'.class', 'original/'+target+'.class']
    manifest = {'side':'logical server','versions':versions,'files':{f:sha(out/f) for f in files},
                'zip':{package.name:sha(package)}}
    (out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    print(package, sha(package))
