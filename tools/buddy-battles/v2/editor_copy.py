"""Editor-owned Chinese copy. Never execute editable text as JavaScript."""
import json,re
from pathlib import Path
HERE=Path(__file__).resolve().parent
COPY=HERE.parents[2]/'docs/management/buddy-battles-copy'
CARD_FILE=COPY/'卡牌文案.md'
UI_FILE=COPY/'操作与提示.json'
# Only whole single-quoted string literals in our small, maintained JS modules.
# Keys are source phrases, not regex or executable templates. Keep edits local to the module.
QUOTED=re.compile(r"'((?:[^'\\\r\n]|\\.)*)'")
GROUPS={'promos':'限定牌结算','create':'工坊选择','farm':'厨房选择','core':'回合与线路','original':'原生牌结算','minecraft':'目标决斗操作','native-table':'牌桌面板','native-screen':'客户端操作','tooltip':'外部卡面','native':'注册表提示'}
def apply_cards(catalog,text):
    found=set()
    for line in text.splitlines():
        if not line.startswith('| `'):continue
        cells=[x.strip() for x in line.strip('|').split('|')]
        if len(cells)!=5:raise ValueError('卡文表必须为五列：'+line)
        key=cells[0].strip('`');body=cells[-1]
        if key not in catalog or key in found or not body:raise ValueError('无效、缺文案或重复的卡牌 ID：'+key)
        d=catalog[key];face=f"{d['cost']} / {d['power']}"+(f" → {d['maturePower']}" if d['maturePower'] is not None else '')
        if cells[1:4]!=[d['name'],d['rarity'],face]:raise ValueError('卡面资料与当前数值不一致，仅编辑最后一列：'+key)
        found.add(key);catalog[key]['text']=body
    if found!=set(catalog):raise ValueError('文案缺卡：'+str(sorted(set(catalog)-found)))
def words(line):
    if line.lstrip().startswith('//'):return []
    return [m[1] for m in QUOTED.finditer(line) if re.search(r'[\u3400-\u9fff]',m[1])]
def phrases(name):
    return sorted(set(w for line in (HERE/(name+'.js')).read_text(encoding='utf-8-sig').splitlines() for w in words(line)))
def text_module(name):
    path=HERE/(name+'.js');source=path.read_bytes().decode('utf-8-sig')
    # Compatibility: JS embedded in generated server scripts historically used LF; the standalone screen retains raw EOL.
    if name!='native-screen':source=source.replace('\r\n','\n')
    cfg=json.loads(UI_FILE.read_text(encoding='utf-8-sig'))[GROUPS[name]]
    current=set(phrases(name));unknown=set(cfg)-current
    if unknown or current-set(cfg):raise ValueError(f'{name}: 提示文案索引不同步 {unknown | (current-set(cfg))}')
    if any(not isinstance(v,str) or not v.strip() for v in cfg.values()):raise ValueError(name+' 存在空文案')
    def sub(m):
        old=m[1]
        if old not in cfg or cfg[old]==old:return m[0]
        return json.dumps(cfg[old],ensure_ascii=False).replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    return ''.join(l if l.lstrip().startswith('//') else QUOTED.sub(sub,l) for l in source.splitlines(keepends=True))
if __name__=='__main__':
    # Deliberate developer-only operation when adding/removing UI strings; preserve user edits.
    old=json.loads(UI_FILE.read_text(encoding='utf8')) if UI_FILE.exists() else {}
    fresh={group:{s:old.get(group,{}).get(s,s) for s in phrases(name)} for name,group in GROUPS.items()}
    UI_FILE.write_text(json.dumps(fresh,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
