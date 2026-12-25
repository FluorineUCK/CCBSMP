"""Check distributed bytes and emit small evidence excerpts; don't publish private client logs."""
import hashlib,json,re,sys,zipfile
from pathlib import Path
out=Path(__file__).resolve().parents[2]/'outputs/client-stalls-s2'
manifest=json.loads((out/'manifest.json').read_text(encoding='utf8'))
sha=lambda data:hashlib.sha256(data).hexdigest()
seen=set()
for archive,digest in manifest['packages'].items():
    path=out/archive
    assert sha(path.read_bytes())==digest
    with zipfile.ZipFile(path) as z:
        assert len(z.namelist())==2 and not seen.intersection(z.namelist())
        for name in z.namelist():
            assert name.startswith('hotai/') and name.endswith('.badiff')
            assert sha(z.read(name))==manifest['files'][name]
            seen.add(name)
for folder in sys.argv[1:]:
    run=out/folder
    assert run.resolve().parent==out.resolve()
    log=(run/'logs/latest.log').read_text(encoding='utf8',errors='replace')
    for name in seen:
        assert sha((run/name).read_bytes())==manifest['files'][name]
        assert 'Patched class: '+name[6:-7] in log
    assert 'STALL_FAIL' not in log and 'STALL_CHAT_PASS' in log and 'STALL_ALI_PASS' in log
    assert 'Timeout while waiting for server data' not in log and log.count('STALL_REQUEST held')==1
    assert log.index('STALL_REQUEST held')<log.index('Sending Runtime took')<log.index('STALL_RELEASE')<log.index('STALL_ALI_PASS')
    counts=re.findall(r'\[S2-ALI\] Added (\d+) recipes for (\S+)',log)
    n=int(re.search(r'STALL_ALI_PASS recipes=(\d+)',log).group(1))
    assert len(set(k for v,k in counts))==len(counts)
    assert n==sum(int(v) for v,k in counts)>0
    if 'STALL_COLD_FAIL_PASS' in log:
        assert int(re.search(r'STALL_RELEASE .*elapsedMs=(\d+)',log).group(1))>=95000 and 'STALL_ALIVE' in log
    lines=[s for s in log.splitlines() if any(k in s for k in ('[S2-ALI]','STALL_','Sending Runtime took','All dimensions are saved','[ali] Finished receiving data')) or any('Patched class: '+f[6:-7] in s for f in seen)]
    (run/'evidence.txt').write_text('\n'.join(lines)+'\n',encoding='utf8')
    print(folder,len(counts),'categories',n,'recipes; verified',len(seen),'diffs')
