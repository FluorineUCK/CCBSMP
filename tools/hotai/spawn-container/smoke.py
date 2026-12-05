"""Disposable real NeoForge server test; never reads a production world.

Example: python smoke.py --root D:/CCBSMP --out D:/CCBSMP/outputs/hotai-spawn-container/red
         --jdk "C:/Program Files/Java/jdk-21.0.11" [--patches .../hotai]
"""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import time
import zipfile

p = argparse.ArgumentParser()
p.add_argument('--root', type=Path, required=True)
p.add_argument('--out', type=Path, required=True)
p.add_argument('--jdk', type=Path, required=True)
p.add_argument('--patches', type=Path)
a = p.parse_args()
root, out = a.root.resolve(), a.out.resolve()
# Refuse an existing game directory, so no world is silently reused or overwritten.
server = out / 'server'
server.mkdir(parents=True, exist_ok=False)
(server / 'mods').mkdir()
mods = root / 'run/versions/CCBSMP v1.1 Hotfix 1/mods'
for name in ('spawn-4.0.8-1.21.1.jar', 'teallib-1.3.teal.jar', '[绷带] hotai-2.0.jar'):
    shutil.copy2(mods / name, server / 'mods' / name)
if a.patches:
    shutil.copytree(a.patches, server / 'hotai')

libraries = root / 'outputs/server-deploy/server/libraries'
args = (libraries / 'net/neoforged/neoforge/21.1.265/win_args.txt').read_text()
args = args.replace('libraries/', libraries.as_posix() + '/')
args = args.replace('-DlibraryDirectory=libraries', '-DlibraryDirectory=' + libraries.as_posix())
(server / 'args.txt').write_text(args, encoding='utf-8')
(server / 'eula.txt').write_text('eula=true\n')
(server / 'server.properties').write_text(
    'server-ip=127.0.0.1\nserver-port=0\nonline-mode=false\n'
    'view-distance=2\nsimulation-distance=2\nspawn-protection=0\n'
    'max-tick-time=120000\nlevel-type=minecraft:flat\ngenerate-structures=false\n'
    'generator-settings={"layers":[{"block":"minecraft:bedrock","height":1}],"biome":"minecraft:plains"}\n')

mapped = root / 'run/libraries/net/minecraft/client/1.21.1-20240808.144430/client-1.21.1-20240808.144430-srg.jar'
classpath = [mapped, *sorted((root / 'run/libraries').rglob('*.jar')), *sorted((server / 'mods').glob('*.jar'))]
classes = out / 'probe-classes'
classes.mkdir()
source = Path(__file__).with_name('SpawnContainerProbe.java').resolve()
compile_args = out / 'javac.args'
compile_args.write_text('-proc:none\n-cp\n"' + os.pathsep.join(f.as_posix() for f in classpath)
                        + '"\n-d\n"' + classes.as_posix() + '"\n"' + source.as_posix() + '"\n')
subprocess.run([str(a.jdk / 'bin/javac.exe'), '@' + str(compile_args)], check=True)
with zipfile.ZipFile(server / 'mods/spawn-container-probe.jar', 'w') as z:
    for f in classes.rglob('*.class'):
        z.write(f, f.relative_to(classes).as_posix())
    z.writestr('META-INF/neoforge.mods.toml', 'modLoader="javafml"\nloaderVersion="[4,)"\nlicense="MIT"\n'
               '[[mods]]\nmodId="spawn_container_probe"\nversion="1.0"\ndisplayName="Isolated Spawn container probe"\n')

log_path = out / 'console.log'
with log_path.open('w', encoding='utf-8') as log:
    process = subprocess.Popen([str(a.jdk / 'bin/java.exe'), '-Xms512m', '-Xmx3g',
                                '-Xverify:all', '@args.txt', 'nogui'], cwd=server,
                               stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.PIPE,
                               creationflags=subprocess.CREATE_NO_WINDOW)
    try:
        for _ in range(240):
            time.sleep(1)
            output = log_path.read_text(encoding='utf-8', errors='replace')
            if process.poll() is not None:
                raise RuntimeError(f'Unexpected exit {process.returncode}; see {log_path}')
            if 'SPAWN_CONTAINER_PROBE_PASS' in output or 'SPAWN_CONTAINER_PROBE_FAIL' in output:
                process.stdin.write(b'save-all flush\nstop\n')
                process.stdin.flush()
                process.wait(timeout=60)
                output = log_path.read_text(encoding='utf-8', errors='replace')
                assert process.returncode == 0, output[-4000:]
                assert 'SPAWN_CONTAINER_PROBE_PASS' in output, f'Regression failed; see {log_path}'
                assert 'SPAWN_CONTAINER_PROBE_FAIL' not in output
                assert 'Saved the game' in output
                if a.patches:
                    assert 'Patched class: com/ninni/spawn/server/events/ForgeEvents' in output
                print(f'PASS: actual event, Hotai launch (if supplied), save and clean stop; {log_path}')
                break
        else:
            raise RuntimeError(f'Timeout; see {log_path}')
    finally:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=30)
