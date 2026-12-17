"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = src.parents[1]
base = root / 'outputs/server-deploy/s2/runtime'
lib = base/'libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/liquidfuel-s2/build'
target='com/forsteri/createliquidfuel/core/BurnerStomachHandler'
targets=[target]
package=out.parent/'liquidfuel-3.0.0-rancher-1.0.6-hotai.zip'
versions = {
    'libraries/net/neoforged/neoforge/21.1.265/neoforge-21.1.265-server.jar':'1e2d1236b58e4a975382a365fc6b91e2f2583a18fb3c4119700e17724b5f6331',
    'libraries/net/minecraft/server/1.21.1-20240808.144430/server-1.21.1-20240808.144430-srg.jar':'26ca9c40d7e1681190b428583c38816852218e78df3f8bdb60a59a78503aec71',
    'libraries/net/neoforged/neoforge/21.1.265/neoforge-21.1.265-universal.jar':'c12cf1a6cb0aa7792b13174b06088a4f54d8bcc92f6a32fcb03310b456936847',
    'mods/[绷带] hotai-2.0.jar':'14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38'
}
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

server, mc, neo, hotai = [base / name for name in versions]
for name, expected in versions.items():
    if sha(base / name) != expected:
        raise ValueError('Unsupported JAR: ' + name)
cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), hotai]
game = [server,mc,neo,*sorted(lib.rglob('*.jar'))]

def compile_java(files, dest, deps):
    dest.mkdir(parents=True, exist_ok=True)
    args = dest / 'javac.args'
    args.write_text('-proc:none\n-encoding UTF-8\n-cp\n"' + os.pathsep.join(p.as_posix() for p in deps)
                    + '"\n-d\n"' + dest.as_posix() + '"\n'
                    + '\n'.join('"' + (src/f).as_posix() + '"' for f in files), encoding='utf8')
    subprocess.run([jdk/'javac.exe', '-XDstringConcat=inline', '@'+str(args)], check=True)


mods={
    'createliquidfuel-3.0.0-1.21.1.jar':'6b0ccd1579f59d13b927d7462a1f3c60b1069da967e54d3fb5629dbe2ff89216',
    'createrancher-1.21.1-1.0.6.jar':'3ac4a4a9abd381418dbef2d517a29815ae991946ad6c51cfad1d51fcaa2dff2e',
    'create-1.21.1-6.0.10.jar':'ef87fe5709f1ba1f5b8bb20a2925b5afb4669e178fd6d8bf10c167759eefe37a'
}
for name,expected in mods.items():
    if sha(base/'mods'/name)!=expected: raise ValueError('Unsupported mod: '+name)
    versions['mods/'+name]=expected
fuel,rancher,create=[base/'mods'/n for n in mods]
game=[fuel,rancher,create,*game]

if __name__=='__main__':
    compile_java(['Patch.java'],out,cp)
    subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
                    'Patch',fuel,out,target],check=True)
    files = {}
    with zipfile.ZipFile(package,'w') as z:
        for t in targets:
            diff = 'hotai/'+t+'.badiff'
            z.writestr(zipfile.ZipInfo(diff),(out/diff).read_bytes(),zipfile.ZIP_DEFLATED)
            for f in [diff,'original/'+t+'.class','classes/'+t+'.class']:
                files[f] = sha(out/f)
    manifest = dict(side='server or client',versions=versions,files=files,zip={package.name:sha(package)})
    (out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    print(package,sha(package))

