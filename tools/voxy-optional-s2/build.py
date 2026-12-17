"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/voxy-optional-s2/build'
targets = ['me/cortex/voxy/Voxy','me/cortex/voxy/commonImpl/compat/create/CreateTrainSampler']
versions = {
    next(mods.glob('voxy*0.4.14*.jar')).name:'ea118067cfebd9b479ca267abb5dcd9f67baad1ae1389ff678bc264589a0baa5',
    'voxy-server-side-neoforge.jar':'6d1b2822f8825df869f244b336a5a4b68f8aae5f0f6e6f006d1412405a71b197',
    '[绷带] hotai-2.0.jar':'14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38'
}
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

voxy, vss, hotai = [mods / name for name in versions]
for name, expected in versions.items():
    if sha(mods / name) != expected:
        raise ValueError('Unsupported JAR: ' + name)
cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), hotai]
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), voxy, vss,
        next(lib.glob('net/neoforged/neoforge/21.1.265/*universal*.jar')), *sorted(lib.rglob('*.jar'))]

def compile_java(files, dest, deps):
    dest.mkdir(parents=True, exist_ok=True)
    args = dest / 'javac.args'
    args.write_text('-proc:none\n-encoding UTF-8\n-cp\n"' + os.pathsep.join(p.as_posix() for p in deps)
                    + '"\n-d\n"' + dest.as_posix() + '"\n'
                    + '\n'.join('"' + (src/f).as_posix() + '"' for f in files), encoding='utf8')
    subprocess.run([jdk/'javac.exe', '@'+str(args)], check=True)

if __name__ == '__main__':
    compile_java(['Patch.java','Hooks.java'],out,cp+game)
    subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
                    'Patch',voxy,out,*targets],check=True)
    package = out.parent/'voxy-0.4.14-optional-hotai-server.zip'
    files = {}
    with zipfile.ZipFile(package,'w') as z:
        for t in targets:
            diff = 'hotai/'+t+'.badiff'
            z.writestr(zipfile.ZipInfo(diff),(out/diff).read_bytes(),zipfile.ZIP_DEFLATED)
            for f in [diff,'original/'+t+'.class','classes/'+t+'.class']:
                files[f] = sha(out/f)
    manifest = dict(side='dedicated server',versions=versions,files=files,zip={package.name:sha(package)})
    (out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    print(package,sha(package))

