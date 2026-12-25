"""Read-only review of the release, fresh localhost fixtures. Run from repo root."""
from pathlib import Path
import os,sys,zipfile,shutil,time,socket,subprocess,json,hashlib,importlib.util
here=Path(__file__).resolve().parent
root=here.parents[2]
spec=importlib.util.spec_from_file_location('tools',root/'tools/unload-fix-s2/build.py')
tools=importlib.util.module_from_spec(spec)
spec.loader.exec_module(tools)
out=root/'outputs/buddy-charger-s2-v2'
src=here
test=Path(os.environ.get('CCBSMP_WORKSPACE',root)).resolve()/'run/versions/CCBSMP Test'
base=tools.base
run=out/sys.argv[1]
if run.resolve().parent!=out.resolve():raise ValueError(run)
run.mkdir(exist_ok=False)
full='--pack' in sys.argv
baseline='--control' in sys.argv
assert not (full and baseline)
if full:
    for folder in ('config','mods','kubejs','ldlib2','hotai'):shutil.copytree(base/folder,run/folder)
    voxy=next((test/'mods').glob('voxy*0.4.14*.jar'))
    shutil.copy2(voxy,run/'mods'/voxy.name)
    shutil.copytree(root/'deploy/server/hotai/me',run/'hotai/me')
else:
    (run/'mods').mkdir()
    for pattern in ['*buddycards-1.21.1-5*.jar','*rhino-*.jar','*hotai-2.0.jar','architectury-*.jar',
                    'create-1.21.1-6.0.10.jar','curios-neoforge*.jar','kubejs-neoforge*.jar']:
        mod,=(test/'mods').glob(pattern)
        shutil.copy2(mod,run/'mods'/mod.name)
    (run/'config').mkdir()
    (run/'config/fml.toml').write_text('maxThreads=3\nversionCheck=false\n')
shutil.copy2(base/'eula.txt',run/'eula.txt')
buddy,=(run/'mods').glob('*buddycards-1.21.1-5.2.2.jar')
assert tools.sha(buddy)=='4094d04af74904aa7a5c5e7b167c1425aeab8d2382e957c7e9b6abf0f9bcbdae'
package=out/'buddycards-5.2.2-charger-hotai-server-v2.zip'
if not baseline:(run/'zip.sha256').write_text(tools.sha(package))
names=['com/wildcard/buddycards/'+s for s in ['Buddycards','block/entity/BuddysteelChargerBlockEntity']]
if not baseline:
    with zipfile.ZipFile(package) as z:
        assert sorted(z.namelist())==sorted('hotai/'+n+'.badiff' for n in names)
        for k in z.namelist():
            assert z.read(k)==(out/'build'/k).read_bytes()
            (run/k).parent.mkdir(exist_ok=True,parents=True)
            with (run/k).open('xb') as f:f.write(z.read(k))
    check=run/'kubejs/server_scripts/ccbsmp_charger_review.js'
    check.parent.mkdir(exist_ok=True,parents=True)
    shutil.copy2(src/'probe.js',check)
classes=run/'classes'
tools.compile_java([here/'Check.java'],classes,[buddy,*tools.game])
with zipfile.ZipFile(run/'mods/charger-test.jar','w') as z:
    for c in classes.rglob('*.class'):z.write(c,c.relative_to(classes).as_posix())
    z.writestr('META-INF/neoforge.mods.toml','modLoader="javafml"\nloaderVersion="[4,)"\nlicense="MIT"\n[[mods]]\nmodId="charger_review"\nversion="1.0"\ndisplayName="Isolation test only"\n')
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
(run/'server.properties').write_text(f'server-ip=127.0.0.1\nserver-port={port}\nwhite-list=true\nonline-mode=true\nenable-rcon=false\nlevel-name=fixture\nlevel-type=minecraft:flat\nview-distance=2\nsimulation-distance=2\n')
lib=tools.lib.as_posix()
(run/'args.txt').write_text((tools.lib/'net/neoforged/neoforge/21.1.265/win_args.txt').read_text().replace('libraries/',lib+'/').replace('-DlibraryDirectory=libraries','-DlibraryDirectory='+lib))
log=run/'console.log'
def read():return log.read_text(encoding='utf8',errors='replace')
with log.open('xb') as stream:
    p=subprocess.Popen([tools.jdk/'java.exe','-Xms256m','-Xmx6G','-XX:ActiveProcessorCount=4','-Dreview.base='+str(baseline).lower(),'@args.txt','nogui'],cwd=run,stdin=subprocess.PIPE,stdout=stream,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
    try:
        for _ in range(195):
            time.sleep(1)
            txt=read()
            if p.poll()!=None or 'REVIEW_FAIL' in txt or ('REVIEW_DONE' in txt and (baseline or 'CHARGER_DONE' in txt or 'CHARGER_FAIL' in txt)):break
        if p.poll()==None:p.stdin.write(b'stop\n');p.stdin.flush()
        p.wait(timeout=75)
    finally:
        if p.poll()==None:p.terminate();p.wait(timeout=30)
txt=read()
lines=[l[:420] for l in txt.splitlines() if any(k in l for k in ('REVIEW_','CHARGER_','All dimensions are saved','Patched class: com/wildcard/buddycards/'))]
(run/'results.txt').write_text('\n'.join(lines),encoding='utf8')
print('\n'.join(lines))
assert p.returncode==0 and 'REVIEW_DONE' in txt and 'REVIEW_FAIL' not in txt and 'All dimensions are saved' in txt
if not baseline:
    assert all('Patched class: '+n in txt for n in names)
    assert 'CHARGER_DONE' in txt and 'CHARGER_FAIL' not in txt
