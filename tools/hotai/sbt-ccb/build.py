"""Build a paired candidate; does not deploy or modify the input JARs."""
import argparse
import os
from pathlib import Path
import subprocess
import zipfile

p=argparse.ArgumentParser()
for name in ('jdk','sbt','ccb','hotai','asm-dir','out'):p.add_argument('--'+name,type=Path,required=True)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
cp=os.pathsep.join(str(f.resolve()) for f in [*sorted(a.asm_dir.rglob('*9.10.1.jar')),a.hotai])
subprocess.run([str(a.jdk/'bin/javac.exe'),'-cp',cp,'-d',str(a.out),str(Path(__file__).with_name('PatchCompat.java'))],check=True)
subprocess.run([str(a.jdk/'bin/java.exe'),'-Xverify:all','-cp',str(a.out.resolve())+os.pathsep+cp,'PatchCompat',str(a.sbt),str(a.ccb),str(a.out)],check=True)
with zipfile.ZipFile(a.out/'sbt-ccb-lifecycle-hotai-candidate.zip','w',zipfile.ZIP_DEFLATED) as z:
 for patch in (a.out/'hotai').rglob('*.badiff'):z.write(patch,patch.relative_to(a.out).as_posix())
