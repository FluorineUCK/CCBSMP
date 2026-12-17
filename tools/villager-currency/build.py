from pathlib import Path
import os, subprocess, zipfile, shutil

src = Path(__file__).resolve().parent
root = src.parents[1]
mods = root / 'run/versions/CCBSMP Test/mods'
lib = root / 'run/libraries'
out = root / 'outputs/villager-currency'
out.mkdir(parents=True, exist_ok=True)
jar = out / 'ccbsmp-trades-1.1.0.jar'

def build():
    deps = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), *lib.rglob('*.jar')]
    args = out / 'javac.args'
    args.write_text('-proc:none -encoding UTF-8 --release 21 -cp "' +
                    os.pathsep.join(p.as_posix() for p in deps) + '" -d "' + out.as_posix() +
                    '" ' + ' '.join('"'+p.as_posix()+'"' for p in src.glob('*.java')), encoding='utf8')
    subprocess.run([Path(shutil.which('jfr')).with_name('javac.exe'), '@'+str(args)], check=True)
    with zipfile.ZipFile(jar, 'w') as z:
        for f in sorted((out/'ccbsmp').rglob('*.class')):
            z.writestr(zipfile.ZipInfo(f.relative_to(out).as_posix()), f.read_bytes())
        z.writestr(zipfile.ZipInfo('META-INF/neoforge.mods.toml'),'''modLoader="javafml"
loaderVersion="[4,)"
license="MIT"
[[mods]]
modId="ccbsmp_trades"
version="1.1.0"
displayName="CCBSMP Villager Currency"
[[mixins]]
config="ccbsmp_trades.mixins.json"
[[dependencies.ccbsmp_trades]]
modId="numismatics"
type="required"
versionRange="[1.1.0,)"
side="BOTH"
''')
        z.writestr(zipfile.ZipInfo('ccbsmp_trades.mixins.json'),'''{
  "required": true,
  "package": "ccbsmp.trades.mixin",
  "compatibilityLevel": "JAVA_21",
  "mixins": ["OfferAccess", "VillagerCurrency", "TradingDepotStock"],
  "injectors": {"defaultRequire": 1}
}''')

if __name__ == '__main__':
    build()
