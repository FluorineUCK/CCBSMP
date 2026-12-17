"""Build the one-class Hotai delta for the isolated lab, not the live game."""
import hashlib
import os
from pathlib import Path
import subprocess

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
jdk = Path('C:/Program Files/Java/jdk-21.0.11/bin')
out = root / 'outputs/bio-industry-s2/build'
ccb = mods / 'createcraftedbeginning-0.2.0.jar'
if hashlib.sha256(ccb.read_bytes()).hexdigest() != '5813cd7be46c505ee55e42f311ef64f740ec57dca13a2863ee664f473921bb4b':
    raise RuntimeError('CCB changed; review cage logic before rebuilding')
cp = [*sorted((lib / 'org/ow2/asm').rglob('*9.10.1.jar')), next(mods.glob('*hotai-2.0.jar'))]
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), ccb,
        next(lib.glob('net/neoforged/neoforge/21.1.265/*universal.jar')), *sorted(lib.rglob('*.jar'))]
out.mkdir(parents=True, exist_ok=True)
args = out / 'javac.args'
args.write_text('-proc:none -encoding UTF-8 --release 21 -cp "' +
                os.pathsep.join(p.as_posix() for p in cp + game) + '"', encoding='utf-8')
subprocess.run([jdk / 'javac.exe', '@' + str(args), '-d', out, src / 'Build.java', src / 'Harvest.java'], check=True)
subprocess.run([jdk / 'java.exe', '-Xverify:all', '-cp', os.pathsep.join(map(str, [out, *cp])),
                'Build', ccb, out], check=True)
