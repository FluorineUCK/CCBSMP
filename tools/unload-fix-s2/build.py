"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = Path(os.environ.get('CCBSMP_WORKSPACE',src.parents[1])).resolve()
base = Path(os.environ.get('CCBSMP_RUNTIME',root / 'outputs/server-deploy/s2/runtime')).resolve()
lib = base/'libraries'
jdk = Path(os.environ.get('JAVA_HOME','C:/Program Files/Java/jdk-21.0.11')) / 'bin'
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

out = root/'outputs/unload-fix-s2/build'
target = 'net/minecraft/server/level/ChunkMap'
diff = 'hotai/'+target+'.badiff'
package = out.parent/'unload-fix-s2-mc1.21.1-neo21.1.265-hotai-server.zip'

if __name__ == '__main__':
    compile_java([src/'Patch.java',src/'Fix.java'],out,cp)
    with zipfile.ZipFile(server) as jar:
        source=server if target+'.class' in jar.namelist() else mc
    subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
                    'Fix',source,out,target],check=True)
    files = {k:sha(out/k) for k in (diff,'original/'+target+'.class','classes/'+target+'.class')}
    if files['original/'+target+'.class']!='3fe2bcc86035b0f34273d5d1f16663cfb08d5a674bfae40e658b0203c1d98084':
        raise ValueError('ChunkMap fingerprint mismatch')
    with zipfile.ZipFile(package,'w') as z:
        z.writestr(zipfile.ZipInfo(diff),(out/diff).read_bytes(),zipfile.ZIP_DEFLATED)
    manifest=dict(side='dedicated server',versions=versions,files=files,zip={package.name:sha(package)})
    (out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    print(package,sha(package))
