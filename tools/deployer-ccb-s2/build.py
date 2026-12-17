"""Build only the CCB 0.2.0 + Deployer 1.1.0 gauge compatibility delta."""
import hashlib
import os
import subprocess
import zipfile
from pathlib import Path

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/deployer-ccb-s2/build'
out.mkdir(parents=True, exist_ok=True)
ccb = mods / 'createcraftedbeginning-0.2.0.jar'
deployer = mods / 'deployer-1.1.0.jar'
create = mods / 'create-1.21.1-6.0.10.jar'
for mod, sha in [
    (ccb, '5813cd7be46c505ee55e42f311ef64f740ec57dca13a2863ee664f473921bb4b'),
    (deployer, '6f6c91106aef65840bbfcb01eb68671ccbb246e37cdfe042ef50a5b93e48d91b'),
    (create, 'ef87fe5709f1ba1f5b8bb20a2925b5afb4669e178fd6d8bf10c167759eefe37a'),
]:
    if hashlib.sha256(mod.read_bytes()).hexdigest() != sha.lower():
        raise RuntimeError(f'Review gauge mixins before rebuilding against {mod.name}')

cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), next(mods.glob('*hotai-2.0.jar'))]
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), create, ccb]
for mod, prefix in [(create, 'Registrate-'), (create, 'ponder-'), (deployer, 'mixinextras-')]:
    with zipfile.ZipFile(mod) as jar:
        name, = [p for p in jar.namelist() if p.endswith('.jar') and Path(p).name.startswith(prefix)]
        path = out / Path(name).name
        path.write_bytes(jar.read(name))
        game.append(path)
args = out / 'javac.args'
args.write_text('-proc:none -encoding UTF-8 --release 21 -cp "' +
                os.pathsep.join(p.as_posix() for p in cp + game + sorted(lib.rglob('*.jar'))) + '"',
                encoding='utf-8')
subprocess.run([jdk / 'javac.exe', '@' + str(args), '-d', out, src / 'Delta.java',
                src / 'FactoryPanelNativeDropsMixin.java'], check=True)
subprocess.run([jdk / 'java.exe', '-Xverify:all', '-cp', os.pathsep.join(map(str, [out, *cp])),
                'Delta', ccb, out], check=True)
