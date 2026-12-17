"""Generate Buddy Battles assignment overrides. Run without --install to stage only."""
from pathlib import Path
import json
import math
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[3]
TEST = ROOT / 'run/versions/CCBSMP Test'
DATA = Path('kubejs/data/buddybattles/buddybattles')
STAGE = ROOT / 'outputs/buddy-rewards-v2/stage'
PACK = 'buddycards:buddycard_pack_'
BASE, CAVE = PACK+'base', PACK+'cave'
NETHER, END, MYSTERY = PACK+'nether', PACK+'end', PACK+'mystery'
GROUPS = {
    'createbuddycards:buddycard_pack_create': 'armorer toolsmith weaponsmith fletcher',
    'delightfulbuddycards:buddycard_pack_delightful': 'farmer butcher fisherman shepherd leatherworker',
    CAVE: 'mason cleric cartographer librarian _default',
}


def villager(tier, pack):
    # Percent, cards in the same payout. Currency and supplies are independent guarantees.
    return {
        1: (1, [(80, {}), (20, {BASE: 1})]),
        2: (2, [(65, {}), (20, {BASE: 1}), (15, {CAVE: 1})]),
        3: (3, [(50, {}), (50, {pack: 1})]),
        4: (5, [(30, {}), (60, {pack: 1}), (10, {pack: 1, BASE: 1})]),
        5: (8, [(80, {pack: 1}), (20, {pack: 2})]),
    }[tier]


def assignments():
    for pack, jobs in GROUPS.items():
        for job in jobs.split():
            for tier in range(1, 6):
                coins, rolls = villager(tier, pack)
                yield f'villager_decks/{job}/{tier}.json', coins, rolls
    yield 'piglin_decks/default.json', 3, [(50, {}), (50, {NETHER: 1})]
    yield 'enderling_decks/default.json', 8, [(80, {END: 1}), (20, {END: 1, MYSTERY: 1})]


def generate(jar, rel, coins, rolls):
    original = json.loads(jar.read('data/buddybattles/buddybattles/'+rel))
    assert sum(w for w, _ in rolls) == 100 and all(w > 0 for w, _ in rolls)
    # BB 0.1.0 samples array indices uniformly, not a JSON "weight" field.
    # Cross product preserves the original material odds, including four-way pools.
    unit = math.gcd(*(w for w, _ in rolls))
    loot = []
    for bundle in original['loot']:
        supplies = {k: v for k, v in bundle.items() if k not in ('minecraft:emerald', MYSTERY)}
        if '/shepherd/' in rel:
            supplies = {'minecraft:white_wool': supplies['minecraft:wool']}
        if '/toolsmith/' in rel:
            supplies = {'minecraft:copper_ingot': supplies['minecraft:coal']//4}
        if '/weaponsmith/' in rel:
            supplies = {'minecraft:flint': supplies['minecraft:coal']}
        for weight, cards in rolls:
            loot.extend([{'numismatics:spur': coins, **supplies, **cards}] * (weight//unit))
    return {'decks': original['decks'], 'loot': loot}


if __name__ == '__main__':
    dest = (TEST if '--install' in sys.argv else STAGE) / DATA
    with zipfile.ZipFile(TEST/'mods/buddybattles-1.21.1-0.1.0.jar') as jar:
        for rel, coins, rolls in assignments():
            path = dest / rel
            data = generate(jar, rel, coins, rolls)
            path.parent.mkdir(parents=True, exist_ok=True)
            rows = ',\n'.join('    '+json.dumps(x) for x in data['loot'])
            path.write_text('{\n  "decks": '+json.dumps(data['decks'])+
                            ',\n  "loot": [\n'+rows+'\n  ]\n}\n', encoding='utf-8')
    print('Generated 72 assignments:', dest)
