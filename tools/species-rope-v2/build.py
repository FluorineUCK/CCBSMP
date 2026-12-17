"""Build the pinned server-side patch; nothing is installed by this script."""
from pathlib import Path
import hashlib, json, os, subprocess, zipfile

src = Path(__file__).resolve().parent
root = src.parents[1]
base = root / 'outputs/server-deploy/s2/runtime'
lib = base/'libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/species-rope-v2/build'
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


out.mkdir(exist_ok=True,parents=True)
species=base/'mods/species-4.1_1.21.1.jar'
sable=base/'mods/sable-neoforge-1.21.1-2.0.6.jar'
aero=base/'mods/create-aeronautics-bundled-1.21.1-1.3.3.jar'
for p,h in zip([species,sable,aero],['a1e8264a9f6a428241c7c5bf8bd368233217101f13d6d4b24a8be15585960a2c','9c199157843bf953a47dff625fc5bb41c01a90538d35ad18e6996bbcb8a617c2','f430c52eedc1a20f7458c9f5b07cc212fe90869bd302c69c6dedf7b75a2a5c9f']):
    assert sha(p)==h and sha(root/'run/versions/CCBSMP Test/mods'/p.name)==h,p
    versions[p.name]=h
with zipfile.ZipFile(sable) as z:
    companion=out/'companion.jar'
    companion.write_bytes(z.read(next(f for f in z.namelist() if 'companion' in f and f.endswith('.jar'))))
game=[species,sable,companion,*game]
targets=['com/ninni/species/'+name for name in ['server/entity/mob/update_3/Harpoon','server/item/CoilItem','server/entity/mob/update_3/Coil']]
renderer='com/ninni/species/client/renderer/update_3/entity/CoilRenderer'
tag='kubejs/data/sable/tags/entity_type/retain_in_sub_level.json'

if __name__=='__main__':
    compile_java(['Patch.java','Guard.java','Hooks.java','Cable.java'],out,cp+game)
    for target in targets+[renderer]:
        subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[out,*cp])),
            'Patch',species,out,target],check=True)
    (out/tag).parent.mkdir(exist_ok=True,parents=True)
    (out/tag).write_text(json.dumps(dict(replace=False,values=['species:coil'])),encoding='utf8')
    files=['hotai/'+t+'.badiff' for t in targets]
    hashes={}
    client=files+['hotai/'+renderer+'.badiff']
    for role,entries in [('client',client),('server',files+[tag]),('singleplayer',client+[tag])]:
        path=out.parent/('species-rope-v2-'+role+'.zip')
        with zipfile.ZipFile(path,'w') as z:
            for name in entries:
                z.writestr(zipfile.ZipInfo(name),(out/name).read_bytes(),zipfile.ZIP_DEFLATED)
                hashes[name]=sha(out/name)
        hashes[path.name]=sha(path)
        print(path,sha(path))
    (out.parent/'manifest.json').write_text(json.dumps(dict(versions=versions,hashes=hashes),ensure_ascii=False,indent=2),encoding='utf8')
