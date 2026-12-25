from build import src,lib,out,jar,package,test,targets
from pathlib import Path
import shutil,subprocess,socket,time,sys,zipfile
run=out/sys.argv[1]
if run.resolve().parent!=out.resolve():raise ValueError(run)
run.mkdir(exist_ok=False)
if '--pack' in sys.argv:
    for name in ['mods','config','kubejs','hotai','ldlib2']:
        shutil.copytree(lib.base/name,run/name)
else:
    (run/'mods').mkdir()
    (run/'config').mkdir()
    (run/'config/fml.toml').write_text('maxThreads=3\nversionCheck=false\n')
    for pattern in ['*hotai-2.0.jar','CreateNumismatics-1*.jar','create-1.21.1-6.0.10.jar','geckolib-*.jar']:
        mod,=(test/'mods').glob(pattern)
        shutil.copy2(mod,run/'mods'/mod.name)
shutil.copy2(jar,run/'mods'/jar.name)
shutil.copy2(lib.base/'eula.txt',run/'eula.txt')
with zipfile.ZipFile(package) as z:
    for k in z.namelist():
        assert (run/k).resolve().is_relative_to(run.resolve()) and z.read(k)==(out/'build'/k).read_bytes()
        (run/k).parent.mkdir(parents=True,exist_ok=True)
        (run/k).write_bytes(z.read(k))
dest=run/'classes'
lib.compile_java([src/'Check.java'],dest,[jar]+lib.game)
with zipfile.ZipFile(run/'mods/otc-test.jar','w') as z:
    for c in dest.rglob('*.class'):z.write(c,c.relative_to(dest).as_posix())
    z.writestr('META-INF/neoforge.mods.toml','modLoader="javafml"\nloaderVersion="[4,)"\nlicense="MIT"\n[[mods]]\nmodId="otc_review"\nversion="1.0"\ndisplayName="Isolation test only"\n')
with socket.socket() as tcp, socket.socket(type=socket.SOCK_DGRAM) as udp:
    for port in range(32780,32880):
        try:
            tcp.bind(('127.0.0.1',port))
        except OSError:
            continue
        udp.bind(('127.0.0.1',port))
        break
    else:raise RuntimeError("No free loopback port")
(run/'server.properties').write_text(f'server-ip=127.0.0.1\nserver-port={port}\nwhite-list=true\nonline-mode=true\nenable-rcon=false\nlevel-name=fixture\nlevel-type=minecraft:flat\nview-distance=2\nsimulation-distance=2\n')
path=lib.lib.as_posix()
(run/'args.txt').write_text((lib.lib/'net/neoforged/neoforge/21.1.265/win_args.txt').read_text().replace('libraries/',path+'/').replace('-DlibraryDirectory=libraries','-DlibraryDirectory='+path))
log=run/'console.log'
def read():return log.read_text(encoding='utf8',errors='replace')
with log.open('xb') as stream:
    p=subprocess.Popen([lib.jdk/'java.exe','-Xms256m','-Xmx6G','-XX:ActiveProcessorCount=4','@args.txt','nogui'],cwd=run,stdin=subprocess.PIPE,stdout=stream,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
    try:
        for _ in range(195):
            time.sleep(1)
            txt=read()
            if p.poll()!=None or 'OTCTEST_FAIL' in txt or 'OTCTEST_DONE' in txt:break
        if p.poll()==None:p.stdin.write(b'stop\n');p.stdin.flush()
        p.wait(timeout=75)
    finally:
        if p.poll()==None:p.terminate();p.wait(timeout=30)
txt=read()
lines=[l[:450] for l in txt.splitlines() if any(k in l for k in ('OTCTEST_','All dimensions are saved','Patched class: cn/breezeth/','FAILED TO BIND'))]
(run/'results.txt').write_text('\n'.join(lines),encoding='utf8')
print('\n'.join(lines)[:2000])
assert p.returncode==0 and 'OTCTEST_DONE' in txt and 'OTCTEST_FAIL' not in txt and 'All dimensions are saved' in txt
assert all('Patched class: '+n in txt for n in targets)
