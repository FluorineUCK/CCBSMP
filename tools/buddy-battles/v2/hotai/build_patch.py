"""Build a normalized Hotai badiff without modifying a mod jar. Windows, Java 21."""
from pathlib import Path
import hashlib, os, subprocess, shutil, sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
GAME=ROOT/'run/versions/CCBSMP Test'
JAR=next((GAME/'mods').glob('buddybattles-*.jar'))
EXPECTED='4132124afa82e49e859f2c99bc5a19c25f93b3ad0ec6ffca5a69291fcfb8f50b'
if hashlib.sha256(JAR.read_bytes()).hexdigest()!=EXPECTED:raise SystemExit('Buddy Battles changed: refusing to build this patch')
out=ROOT/'outputs/buddy-battles/v2/build-hotai'
out.mkdir(parents=True,exist_ok=True)
hot,=(GAME/'mods').glob('*hotai-2.0.jar')
cp=os.pathsep.join(map(str,[hot]+[ROOT/f'run/libraries/org/ow2/asm/{s}/9.10.1/{s}-9.10.1.jar' for s in ['asm','asm-tree']]))
jdk=Path(os.environ.get('JAVA_HOME','C:/Program Files/Java/jdk-21.0.11'))/'bin'
# Build in staging; actual deployment is controlled by v2/build.py.
subprocess.run([str(jdk/'javac.exe'),'--release','21','-cp',cp,'-d',str(out),str(HERE/'SessionPatch.java'),str(HERE/'ClientFacesPatch.java')],check=True)
subprocess.run([str(jdk/'java.exe'),'-cp',os.pathsep.join([str(out),cp]),'SessionPatch',str(JAR),str(out)],check=True)
subprocess.run([str(jdk/'java.exe'),'-cp',os.pathsep.join([str(out),cp]),'ClientFacesPatch',str(JAR),str(out)],check=True)
print(out/'BattleSession.badiff')


