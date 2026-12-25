from pathlib import Path
import hashlib, os, subprocess, zipfile

src = Path(__file__).resolve().parent
jdk = Path(os.environ.get('JAVA_HOME', 'C:/Program Files/Java/jdk-21.0.11'))/'bin'
repo = src.parents[1]
root = Path(os.environ.get('CCBSMP_WORKSPACE',repo)).resolve()
mods = root/'run/versions/CCBSMP Test/mods'
lib = root/'run/libraries'
out = repo/'outputs/buddy-charger-s2-v2'
build = out/'build'
buddy = next(mods.glob('*buddycards-1.21.1-5.2.2.jar'))
if hashlib.sha256(buddy.read_bytes()).hexdigest() != '4094d04af74904aa7a5c5e7b167c1425aeab8d2382e957c7e9b6abf0f9bcbdae':
    raise ValueError('Unexpected Buddycards build')
cp = [*sorted((lib/'org/ow2/asm').rglob('*9.10.1.jar')), next(mods.glob('*hotai-2.0.jar'))]
game = [next(lib.glob('net/minecraft/client/*/*-srg.jar')), buddy,
        next(lib.glob('net/neoforged/neoforge/21.1.265/*universal.jar')), *sorted(lib.rglob('*.jar'))]
build.mkdir(parents=True, exist_ok=True)
args = build/'javac.args'
args.write_text('-proc:none -encoding UTF-8 --release 21 -cp "' + os.pathsep.join(p.as_posix() for p in cp+game) + '"', encoding='utf8')
subprocess.run([jdk/'javac.exe', '@'+str(args), '-d', build, *src.glob('*.java')], check=True)
subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[build,*cp])),'Build',buddy,build], check=True)
package = out/'buddycards-5.2.2-charger-hotai-server-v2.zip'
with zipfile.ZipFile(package,'w',zipfile.ZIP_DEFLATED) as archive:
    for file in ('Buddycards','block/entity/BuddysteelChargerBlockEntity'):
        name = f'hotai/com/wildcard/buddycards/{file}.badiff'
        archive.writestr(zipfile.ZipInfo(name), (build/name).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
print(package, hashlib.sha256(package.read_bytes()).hexdigest())
