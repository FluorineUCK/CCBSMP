"""Assemble the isolated CCBSMP V2 mode from its checked-in sources and reference cards."""
from pathlib import Path
import editor_copy as copybook
import p26
import json, re, zipfile, sys, subprocess, shutil, hashlib
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
INSTANCE=ROOT/'pack'
RESOURCES=[f'kubejs/assets/ccbsmp_bb_v2/lang/{lang}.json' for lang in ('zh_cn','en_us')]
PREFIX='battles.ability.buddycards.ccbsmp_v2_'
SECOND_EFFECT={"create2":"mesh","create3":"mesh","create12":"swap","create18":"swap","create22":"mobile","create32":"tow","create35":"lens","create36":"reset","delightful3":"harvest","delightful6":"transplant","delightful8":"share","delightful11":"harvest","base29":"kill","base30":"reforge"}
def read_lang(path):
    def unique(pairs):
        obj=dict(pairs)
        if len(pairs)!=len(obj):raise ValueError('duplicated translation key: '+str(path))
        return obj
    obj=json.loads(path.read_text(encoding='utf-8-sig'),object_pairs_hook=unique)
    if not all(isinstance(v,str) and v.strip() for v in obj.values()):raise ValueError('empty translation: '+str(path))
    return obj
def detail_map():
    return json.loads((HERE/'native-detail-map.json').read_text(encoding='utf8'))
def glossary_markers():
    return json.loads((HERE/'glossary-markers.json').read_text(encoding='utf8'))
def glossary_index(release=False):
    """Compile stable face IDs, not rendered tooltip lines. Use the editor's zh master."""
    markers=glossary_markers()
    zh=read_lang(INSTANCE/RESOURCES[0]); index={}
    if release:zh=p26.language(zh,'zh')
    for key,body in zh.items():
        if not key.endswith('.desc'):continue
        slug=key[len(PREFIX):-5]
        terms=[t for t,words in markers.items() if any(w in body for w in words)]
        if not slug.startswith('detail_'):
            terms=[{'play':'mixed_play','kill':'mixed_kill'}.get(t,t) for t in terms]
        elif any(w in body for w in ('供能','【主动】','友军并使其【登场】','敌军【登场】时')):
            terms.append('repeat')
        if slug in ('create2','create3','create12','create32','create35','create5','create22','create34'):
            terms=['relay','route'] if slug=='create5' else ['relay'] # relay itself is not a second drive
        if slug=='create22_mobile':terms=[] # companion to its engine face
        if 'drive' in terms and 'route' not in terms:terms.append('route')
        if slug=='cave12':terms=['mixed_poison' if t=='status_poison' else t for t in terms]
        if 'cook' in terms and 'exhaust' not in terms:terms.append('exhaust')
        if terms:index[key[:-5]]=terms
    return index
def client_tooltip(release=True):
    mini={k:{field:v[field] for field in ['cost','power','maturePower','faceKeys']} for k,v in catalog(release).items()}
    source=(HERE/'face.js').read_text(encoding='utf8')+'\n'+copybook.text_module('tooltip')
    return ('// requires: buddybattles\n;(function(){var BB2_CARDS='+json.dumps(mini,ensure_ascii=False,separators=(',',':'))+';\n'
        +'var BB2_GLOSSARY='+json.dumps(glossary_index(release),separators=(',',':'))+';\n'+source+'\nvar BB2_DETAIL_MAP='+json.dumps(detail_map(),separators=(',',':'))+';\n'
        +(HERE/'detail-preview.js').read_text(encoding='utf8')+'\n})();\n')
PATCH_TARGETS=['session/BattleSession','session/BattleSessionManager','network/BattleNetworkHandlers','client/BattleScreen','client/BattleTooltipHandler']
OBSOLETE='hotai/com/aelux/buddybattles/deck/DeckboxItem.badiff'
def retire_hub(base):
    f=base/OBSOLETE
    if f.exists():
        if hashlib.sha256(f.read_bytes()).hexdigest()!='66aed995dc9d7e8b6b29117f50aed12200783bc1529043bd20c537d44ed01ada':
            raise ValueError('Unrecognized DeckboxItem patch: '+str(f))
        f.unlink()
def catalog(release=False):
    result={}
    ns='create'
    for line in (ROOT/'docs/management/season2-compat-001-v2-cardfile.md').read_text(encoding='utf8').splitlines():
        if line.startswith('## 农夫'): ns='delightful'
        if line.startswith('### '): rarity=line[4:]
        if not re.match(r'^\| \d+ \|',line):continue
        num,name,stats,desc=[x.strip() for x in line.strip('|').split('|')]
        faces=[tuple(map(int,x.split('/'))) for x in stats.split(' → ')]
        result[ns+num]=dict(name=name,cost=faces[0][0],power=faces[0][1],maturePower=(faces[1][1] if len(faces)>1 else None),rarity=rarity,text=desc.replace('**',''),animal=False)
    assert len(result)==54
    for n,name,c,p,animal,desc in [(1,'Saps',2,2,False,'己方回合开始：自身力量 +1。'),(2,'Rok',2,1,False,'登场：对本路敌军造成 1 点伤害；空路改为伤害敌方玩家。'),(3,'Oinke',3,3,True,'死亡：己方玩家恢复 2 生命。'),(5,'Metalico',3,3,False,'交战击杀：自身力量 +1。'),(8,'Snowbelle',1,1,False,'登场：对敌方玩家造成 1 点伤害。'),(10,'Fortuna',1,1,False,'死亡：己方玩家恢复 1 生命。'),(24,'Melony',2,2,False,'死亡：己方玩家恢复 2 生命。')]:
        result['buddycards:buddycard_base'+str(n)]=dict(name=name,cost=c,power=p,maturePower=None,rarity='原生联动',text=desc,animal=animal)
    result['buddycards:buddycard_cave12']=dict(name='Shooter',cost=2,power=2,maturePower=None,rarity='原生联动',text='登场：令本路敌军中毒。中毒单位在己方回合开始时损失 1 力量，不因此降到 1 以下。',animal=False)
    result.update(json.loads((HERE/'original.json').read_text(encoding='utf-8-sig')))
    # Registered IDs/panels from the four 0.1.0 SetCards factories; reuse the
    # existing native detail translations, including every secondary ability.
    extra=json.loads((HERE/'native-rest.json').read_text(encoding='utf8'))
    details=detail_map()
    assert not result.keys() & extra.keys()
    assert {k for k in result if ':' in k} | extra.keys()==details.keys()
    result.update(extra)
    promos=json.loads((HERE/'promos.json').read_text(encoding='utf8'))
    assert set(promos)=={'buddycards:buddycard_'+s+str(i) for s in ('holiday','bpc') for i in range(1,7)}
    result.update({key:dict(d,promo=True) for key,d in promos.items()})
    for tag,ids in json.loads((HERE/'npc-tags.json').read_text(encoding='utf8')).items():
        for k in ids:
            if tag=='animal' and k in result:result[k]['animal']=True
            if k in result and tag not in result[k].setdefault('tags',[]):result[k]['tags'].append(tag)
    for k,values in json.loads((HERE/'balance.json').read_text(encoding='utf-8-sig')).items():
        if k not in result or ':' in k or not set(values)<=set(['cost','power','maturePower']):raise ValueError(k)
        if not all(type(v)==int and 1<=v<=10 for v in values.values()):raise ValueError(values)
        if 'maturePower' in values and result[k]['maturePower'] is None:raise ValueError(k+' is not a crop')
        result[k].update(values)
    zh,en=[read_lang(INSTANCE/p) for p in RESOURCES]
    zh=p26.language(zh,'zh' if release else 'stock')
    required={PREFIX+x for x in ('plain','plain.desc','mature')}
    required.update(PREFIX+'detail_'+a+h for group in detail_map().values() for a in group for h in ('','.desc'))
    required.update(PREFIX+'term_'+x for x in set(glossary_markers())|{'ctrl','mixed_poison'})
    for key,d in result.items():
        if key in extra:
            d['rarity']='原生联动'
            d['faceKeys']=[PREFIX+'detail_'+a for a in details[key]]
            d['text']=' '.join(zh[a+'.desc'] for a in d['faceKeys'])
            d['effects']=[zh[a] for a in d['faceKeys']]
            continue
        slug=key.removeprefix('buddycards:buddycard_');k=PREFIX+slug
        d['faceKeys']=keys=[k]+([k+'_'+SECOND_EFFECT[slug]] if slug in SECOND_EFFECT else [])
        for name in keys:required.update((name,name+'.desc'))
        d['text']=' '.join(zh[name+'.desc'] for name in keys)
    if set(zh)!=required or set(en)!=required:raise ValueError('V2 face keys differ from the card catalog')
    if release:p26.apply_stats(result)
    return result
def build(release=False):
    d=catalog(release)
    source='\n'.join(['// Generated from tools/buddy-battles/v2. Change source, then rebuild.',
        'var BB2_CARDS = '+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';']+
        [copybook.text_module(name) for name in ['create','farm','original','promos','core']]+[(HERE/'policy.js').read_text(encoding='utf8')])
    return p26.rules(source) if release else source
def server_script(engine):
    face=(HERE/'face.js').read_text(encoding='utf8')
    bridge='\n'.join(copybook.text_module(f) for f in ['native','native-table','minecraft'])
    return '// requires: buddybattles\n;(function(){\n'+engine+'\n'+face+'\n'+bridge+'\n})();\n'
def cardfile():
    d=catalog(release=True);lines=['# 对战牌盒 · 54 张扩展与 12 张限定卡面','','与实装共用费用、力量、成熟面与卡文。力量箭头表示幼苗 → 成熟；普通死亡回库，下厨、铆接等明确写「耗尽」的操作不回库。','']
    for key,title,n in [('create','Create · 共轴工坊',36),('delightful','农夫乐事 · 从田到桌',18)]:
        lines+=['## '+title,'','| 编号 | 卡名 | 品质 | 费用 | 力量 | 效果 |','|---:|---|---|---:|---|---|']
        for i in range(1,n+1):
            c=d[key+str(i)];power=str(c['power'])+(' → '+str(c['maturePower']) if c['maturePower'] is not None else '')
            lines.append(f"| {i} | {c['name']} | {c['rarity']} | {c['cost']} | {power} | {c['text']} |")
        lines.append('')
    lines+=['## 限定 · 节日与周年','','| 编号 | 卡名 | 品质 | 费用 | 力量 | 效果 |','|---|---|---|---:|---:|---|']
    for key,c in d.items():
        if c.get('promo'):lines.append(f"| {key.split('_')[-1]} | {c['name']} | {c['rarity']} | {c['cost']} | {c['power']} | {c['text']} |")
    return '\n'.join(lines)
def write_handoff(destination,install):
    with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED) as handoff:
        for n in RESOURCES:handoff.write(install/n,n)
        handoff.write(copybook.COPY/'限定卡设计草案.md','限定卡设计草案.md')
        for f in [copybook.UI_FILE,copybook.COPY/'编辑说明.md',copybook.COPY/'牌效触发与文案约定.md',copybook.COPY/'战斗详情与战报键对照.md',copybook.COPY/'卡面逐条核对.md']:handoff.write(f,f.name)

if __name__=='__main__':
    if '--catalog' in sys.argv:print(json.dumps(catalog(),ensure_ascii=True));sys.exit()
    engine=build(release=True);out=ROOT/'outputs/buddy-battles/v2';out.mkdir(parents=True,exist_ok=True)
    (out/'engine.cjs').write_text(engine+'\nmodule.exports = BB2;\n',encoding='utf8')
    install=out/'staging'
    target=install/'kubejs/server_scripts/ccbsmp_buddy_v2.js'
    target.parent.mkdir(parents=True,exist_ok=True)
    if '--server-only' in sys.argv:
        target.write_text(server_script(engine), encoding='utf8', newline='\n')
        print(target)
        sys.exit()
    subprocess.run([sys.executable,str(HERE/'hotai/build_patch.py')],check=True)
    retire_hub(install)
    patches=[]
    for name in PATCH_TARGETS:
        dest=install/'hotai/com/aelux/buddybattles'/(name+'.badiff')
        dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(out/'build-hotai'/dest.name,dest);patches.append(dest)
    target.write_text(server_script(engine), encoding='utf8', newline='\n')
    client=install/'kubejs/client_scripts/ccbsmp_buddy_v2_tooltip.js'
    client.parent.mkdir(parents=True,exist_ok=True)
    client.write_text(client_tooltip(release=True),encoding='utf8')
    screen=client.with_name('ccbsmp_buddy_v2_screen.js')
    screen.write_bytes(copybook.text_module('native-screen').encode('utf8'))
    current=(install if '--stage' in sys.argv else out)/'current-cards.md'
    current.write_text(cardfile(),encoding='utf8')
    with zipfile.ZipFile((install if '--stage' in sys.argv else out)/'CCBSMP-Buddy-Battles-V2.zip','w',zipfile.ZIP_DEFLATED) as z:
        for n,locale in zip(RESOURCES,('zh','en')):
            (install/n).parent.mkdir(parents=True,exist_ok=True)
            (install/n).write_text(json.dumps(p26.language(read_lang(INSTANCE/n),locale),ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
            z.write(install/n,n)
        for f in patches:z.write(f,f.relative_to(install).as_posix())
        z.write(target,'kubejs/server_scripts/'+target.name)
        z.write(client,'kubejs/client_scripts/'+client.name)
        z.write(screen,'kubejs/client_scripts/'+screen.name)
        z.write(current,'docs/current-cards.md')
    write_handoff((install if '--stage' in sys.argv else out)/'Buddy-Battles-文案交接.zip',install)
    print(target)

