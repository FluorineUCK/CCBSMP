"""Build exact-hash Hotai patch; never installs or touches a running instance."""
import argparse,os,re,subprocess,zipfile
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--jdk',type=Path,required=True)
p.add_argument('--classpath-args',type=Path,required=True,help='Existing quoted javac argument file containing -cp and the Minecraft/NeoForge/mod classpath')
p.add_argument('--mod',type=Path,required=True)
p.add_argument('--hotai',type=Path,required=True)
p.add_argument('--asm-dir',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True);src=Path(__file__).resolve().parent
oldargs=re.findall(r'"([^\"]*)"',a.classpath_args.read_text(encoding='utf-8-sig'));cp=oldargs[oldargs.index('-cp')+1]
def compile(file,dest,classpath):
 dest.mkdir(exist_ok=True)
 args=['-proc:none','-encoding','UTF-8','-cp',classpath,'-d',str(dest.resolve()),str(file)]
 argfile=a.out/(dest.name+'.args');argfile.write_text('\n'.join('"'+x.replace('\\','/')+'"' for x in args),encoding='utf-8')
 subprocess.run([str(a.jdk/'bin/javac.exe'),'@'+str(argfile)],check=True)
compile(src/'CompostFluidTank.java',a.out/'donor-classes',cp)
smallcp=os.pathsep.join(str(f.resolve()) for f in [*sorted(a.asm_dir.rglob('*9.10.1.jar')),a.hotai])
compile(src/'PatchFluid.java',a.out/'builder-classes',smallcp)
target='org/forsteri/ratatouille/content/compost_tower/CompostFluidTank'
subprocess.run([str(a.jdk/'bin/java.exe'),'-Xverify:all','-cp',str((a.out/'builder-classes').resolve())+os.pathsep+smallcp,'PatchFluid',str(a.mod),str(a.out/'donor-classes'/f'{target}.class'),str(a.out)],check=True)
with zipfile.ZipFile(a.out/'ratatouille-1.4.0-fluid-hotai.zip','w',zipfile.ZIP_DEFLATED) as z:
 patch=a.out/'hotai'/f'{target}.badiff';z.write(patch,patch.relative_to(a.out).as_posix())
print('Built ZIP and full patched class; installation not performed')
