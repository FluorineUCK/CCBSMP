"""Build the one-class client patch against the exact tested JAR set."""
import hashlib,json,os,subprocess,zipfile
from pathlib import Path
src=Path(__file__).resolve().parent
root=src.parents[1]
out=root/'outputs/gecko-species-s2/build'
mods=root/'run/versions/CCBSMP Test/mods'
jdk=Path('C:/Program Files/Java/jdk-21.0.11/bin')
target='com/ninni/species/mixin/client/geckolib/GeoBoneSurfingMixin'
versions={
    'species-4.1_1.21.1.jar':'a1e8264a9f6a428241c7c5bf8bd368233217101f13d6d4b24a8be15585960a2c',
    'gbf-1.21.1-1.0.2.jar':'48984167d9e0b3c8608497dc1a09a26b1fa26e8297b0f9e6ad065e5513a776a1',
    'geckolib-neoforge-1.21.1-4.9.6.jar':'f1d8bb6beb736d566e1ef5f9cf53ffe32d820668c79ca4599c856c61f4aed9ee',
    '[绷带] hotai-2.0.jar':'14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38'
}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for name,expected in versions.items():
    if sha(mods/name)!=expected:raise ValueError('Unsupported JAR: '+name)
out.mkdir(exist_ok=True,parents=True)
cp=os.pathsep.join(map(str,[*sorted((root/'run/libraries/org/ow2/asm').rglob('*9.10.1.jar')),mods/'[绷带] hotai-2.0.jar']))
subprocess.run([jdk/'javac.exe','-proc:none','-cp',cp,'-d',out,src/'Patch.java'],check=True)
subprocess.run([jdk/'java.exe','-Xverify:all','-cp',str(out)+os.pathsep+cp,'Patch',mods/'species-4.1_1.21.1.jar',out],check=True)
diff='hotai/'+target+'.badiff'
package=out.parent/'species-4.1-gbf-1.0.2-hotai-client.zip'
with zipfile.ZipFile(package,'w',zipfile.ZIP_DEFLATED) as z:z.write(out/diff,diff)
files=[diff,'classes/'+target+'.class','original/'+target+'.class']
manifest={'side':'client','versions':versions,'files':{f:sha(out/f) for f in files},'zip':{package.name:sha(package)}}
(out.parent/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(package,sha(package))
