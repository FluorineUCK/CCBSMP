"""Offline version-locked builder. Never installs to a game directory."""
import argparse
import os
from pathlib import Path
import subprocess
import zipfile

p = argparse.ArgumentParser()
p.add_argument('--jdk', type=Path, required=True)
p.add_argument('--mod', type=Path, required=True)
p.add_argument('--hotai', type=Path, required=True)
p.add_argument('--asm-dir', type=Path, required=True)
p.add_argument('--out', type=Path, required=True)
a = p.parse_args()
a.out.mkdir(parents=True, exist_ok=True)
cp = os.pathsep.join(str(f.resolve()) for f in [*sorted(a.asm_dir.rglob('*9.10.1.jar')), a.hotai])
source = Path(__file__).resolve().parent
subprocess.run([str(a.jdk / 'bin/javac.exe'), '-cp', cp, '-d', str(a.out), str(source / 'PatchSpawn.java')], check=True)
subprocess.run([str(a.jdk / 'bin/java.exe'), '-Xverify:all', '-cp', str(a.out.resolve()) + os.pathsep + cp,
                'PatchSpawn', str(a.mod), str(a.out)], check=True)
with zipfile.ZipFile(a.out / 'spawn-4.0.8-container-facing-hotai.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    patch = a.out / 'hotai/com/ninni/spawn/server/events/ForgeEvents.badiff'
    z.write(patch, patch.relative_to(a.out).as_posix())
