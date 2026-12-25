"""Offline client against a new game directory; opens only a disposable copy of the local world."""
import json, os, pathlib, shutil, subprocess, sys, time, uuid, zipfile
from pathlib import Path
src=Path(__file__).resolve().parent
repo=src.parents[1]
root=Path(os.environ.get('CCBSMP_WORKSPACE',repo)).resolve()
game=root/'run/versions/CCBSMP Test'
out=repo/'outputs/client-stalls-s2'
jdk=Path(os.environ.get('JAVA_HOME','C:/Program Files/Java/jdk-21.0.11'))/'bin'
smoke=out/sys.argv[1]
if smoke.resolve().parent!=out.resolve():raise ValueError(smoke)
smoke.mkdir(parents=True,exist_ok=False)
mods=smoke/'mods'
(smoke/'config').mkdir()
shutil.copy2(game/'config/createefficientvisuals-client.toml',smoke/'config')
for folder in ['mods','kubejs','hotai']:
    shutil.copytree(game/folder,smoke/folder,ignore=shutil.ignore_patterns('*.disabled','*.log'))
shutil.copy2(game/'config/smsn.json',smoke/'config')
save=Path(os.environ['CCBSMP_FIXTURE']).resolve(strict=True)
if not (save/'level.dat').is_file():raise ValueError('Expected a test world')
shutil.copytree(save,smoke/'saves/fixture',ignore=shutil.ignore_patterns('session.lock','voxy'))
targets=[]
for package in ('ali','chat'):
  with zipfile.ZipFile(out/f's2-{package}-async-client.zip') as z:
    targets+=z.namelist()
    for rel in z.namelist():
        assert rel.startswith('hotai/') and rel.endswith('.badiff') and '..' not in rel
        (smoke/rel).parent.mkdir(exist_ok=True,parents=True)
        with (smoke/rel).open('wb') as f:f.write(z.read(rel))
(smoke/'options.txt').write_text('onboardAccessibility:false\npauseOnLostFocus:false\nrenderDistance:5\nsimulationDistance:5\n')

classes=smoke/'probe-classes';classes.mkdir()
lib=root/'run/libraries'
cp=[lib/'net/neoforged/neoforge/21.1.265/neoforge-21.1.265-client.jar',next(lib.glob('net/minecraft/client/1.21.1-*/*-srg.jar')),*sorted(lib.rglob('*.jar')),*mods.glob('*.jar')]
argsfile=smoke/'javac.args'
argsfile.write_text('-proc:none\n-encoding UTF-8\n-cp\n"'+os.pathsep.join(p.as_posix() for p in cp)+'"\n-d\n"'+classes.as_posix()+'"\n"'+(src/'ClientProbe.java').as_posix()+'"\n',encoding='utf-8')
subprocess.run([jdk/'javac.exe','@'+str(argsfile)],check=True)
with zipfile.ZipFile(mods/'stall-probe.jar','w') as z:
    for p in classes.rglob('*.class'):z.write(p,p.relative_to(classes).as_posix())
    z.writestr('META-INF/neoforge.mods.toml','modLoader="javafml"\nloaderVersion="[4,)"\nlicense="MIT"\n[[mods]]\nmodId="stall_probe"\nversion="1.0"\ndisplayName="S2 isolated model test"\n')
d=json.loads((game/'CCBSMP Test.json').read_text(encoding='utf-8-sig'))
def allowed(rules):
    if not rules:return True
    result=False
    for rule in rules:
        osrule=rule.get('os',{})
        if osrule.get('name','windows')=='windows' and osrule.get('arch','x86_64') in ('x86_64','amd64') and not any(rule.get('features',{}).values()):
            result=rule['action']=='allow'
    return result
libs=[]
for entry in d['libraries']:
    if not allowed(entry.get('rules')):continue
    artifact=entry.get('downloads',{}).get('artifact')
    if artifact:
        p=lib/artifact['path'];assert p.exists(),p;libs.append(str(p))
libs=list(dict.fromkeys(libs))+[str(game/'CCBSMP Test.jar')]
values={'auth_player_name':'S2StallProbe','version_name':d['id'],'game_directory':str(smoke),'assets_root':str(root/'run/assets'),'assets_index_name':d['assetIndex']['id'],'auth_uuid':uuid.uuid4().hex,'auth_access_token':'0','clientid':'0','auth_xuid':'0','user_type':'legacy','version_type':'release','natives_directory':str(game/'CCBSMP Test-natives'),'launcher_name':'CCBSMP-smoke','launcher_version':'1','classpath':';'.join(libs),'library_directory':str(lib),'classpath_separator':';'}
def args(items):
    result=[]
    for item in items:
        if isinstance(item,dict):
            if not allowed(item.get('rules')):continue
            item=item['value']
        for s in item if isinstance(item,list) else [item]:
            for k,v in values.items():s=s.replace('${'+k+'}',v)
            assert '${' not in s,s
            result.append(s)
    return result
cmd=[str(jdk/'java.exe'),'-Xms512m','-Xmx6g']+args(d['arguments']['jvm'])+[d['mainClass']]+args(d['arguments']['game'])+['--width','1000','--height','600']
log=smoke/'console.log'
if '--extended' in sys.argv:cmd.insert(1,'-Dprobe.extended=true')
with log.open('wb') as stream:
    p=subprocess.Popen(cmd,cwd=smoke,stdout=stream,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
    print('Owned isolated client',p.pid,smoke,flush=True)
    try:
        for _ in range(340):
            time.sleep(1)
            if p.poll()!=None:break
            txt=log.read_text(encoding='utf-8',errors='replace')
        else:raise RuntimeError('timeout '+str(log))
    finally:
        if p.poll()==None:p.terminate();p.wait(timeout=30)
txt=log.read_text(encoding='utf-8',errors='replace')
print('\n'.join(l[:300] for l in txt.splitlines() if 'STALL_' in l or 'S2-ALI' in l or any('Patched class: '+rel[6:-7] in l for rel in targets)))
assert all('Patched class: '+rel[6:-7] in txt for rel in targets)
assert p.returncode==0 and 'STALL_ALI_PASS' in txt and 'STALL_CHAT_PASS' in txt and 'STALL_FAIL' not in txt
if '--extended' in sys.argv:
    assert 'STALL_COLD_FAIL_PASS' in txt and 'STALL_ALIVE' in txt and txt.count('STALL_REQUEST held')==1
