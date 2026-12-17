"""Release overlay. Keep the stock engine available to the paired ecology tests."""
from pathlib import Path
import json

CARDS = json.loads(Path(__file__).with_name('p26-cards.json').read_text(encoding='utf8'))
if len(CARDS) != 71 or any(row['code'] == 'v16' for row in CARDS.values()):
    raise ValueError('Unexpected P26 selection')

def language(original, locale):
    result = original.copy()
    for row in CARDS.values():
        if 'face' not in row:
            continue
        face = row['face']
        if locale == 'stock':
            if result[face] == row['zh']:
                result[face] = row['stock_zh']
        elif result[face] == row['stock_'+locale]:
            # Migrate stock text once; subsequent edits in the language files win.
            result[face] = row[locale]
    return result

def apply_stats(catalog):
    for key, row in CARDS.items():
        card = catalog[key]
        if 'face' in row and row['face'] != card['faceKeys'][0] + '.desc':
            raise ValueError('Changed face: '+key)
        card.update(row['stats'])
        if 'tags' in row:
            card['tags'] = row['tags'][:]
            card['v2Tags'] = row['tags'][:]

# Keep the production state copy, network bridge, NPC policy and replay code intact.
# These are the only seven rule changes plus the second seat's opening health.
RULES = (
    ('hp:20,energy:0', 'hp:p===0?20:23,energy:0'),
    ("if(key(b[j])==='end16')add(x,j,2)", "if(key(b[j])==='end16')add(x,j,j===i?2:1)"),
    ("while(tutor(x,function(d){return key(d)==='end16'})){}", "tutor(x,function(d){return key(d)==='end16'});"),
    ("case 'delightful4':", "case 'delightful4':\n      if(friends(x,x.self).length){c.power++;api.log(x,'Milky +1','promoBuff',c,1)}"),
    ("case 'delightful14':", "case 'delightful14':\n      if(friends(x,x.self,crop).length){c.power++;api.log(x,'Bord +1','promoBuff',c,1)}\n     "),
    ("j=api.opp(slot); if(power===1", "c.power+=2;api.log(x,'Mc Borgar +2','promoBuff',c,2)\n      j=api.opp(slot); if(power===1"),
    ("else if(c.id===BASE+'8')s.players[1-ctx.side].hp--", "else if(c.id===BASE+'8')s.players[1-ctx.side].hp-=(s.players[1-ctx.side].hp<=10?2:1)"),
    ("case 'cave9':face(x,1);", "case 'cave9':face(x,x.s.players[1-x.side].hp<=8?2:1);"),
)

def rules(source):
    for old, new in RULES:
        if source.count(old) != 1:
            raise ValueError('P26 rule hook changed: '+old)
        source = source.replace(old, new)
    return '// CCBSMP V2 P26: 71 cards, opening health 20 / 23\n'+source
