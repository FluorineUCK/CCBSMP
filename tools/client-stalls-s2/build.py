from pathlib import Path
import hashlib,json,subprocess,os,zipfile
src=Path(__file__).resolve().parent
repo=src.parents[1]
root=Path(os.environ.get('CCBSMP_WORKSPACE',repo)).resolve()
out=repo/'outputs/client-stalls-s2'
build=out/'build'
lib=root/'run/libraries'
game=root/'run/versions/CCBSMP Test'
mods=game/'mods'
jdk=Path(os.environ.get('JAVA_HOME','C:/Program Files/Java/jdk-21.0.11'))/'bin'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pinned(folder,pattern,expected):
    [p]=folder.glob(pattern)
    if sha(p)!=expected:raise ValueError(p)
    return p
ali=pinned(mods,'*AdvancedLootInfo*.jar','d296d55dc3f206ad841c1da0e0364516a1498a51e089a5aaed2372f5b96bf88e')
aci=pinned(mods,'*AdvancedCoreInfo*.jar','1368ff938b4b54abcbe54f3a45ab6d60c6fd5c6fc80f2cddca5a3ffc11750a3a')
jei=pinned(mods,'* jei-*.jar','792672a26e6f301916d2e234ca90311a3d9bc4ca2681fb2e4b967b07a97f0554')
hot=pinned(mods,'*hotai*.jar','14e2af94e0e60a005090de6b2621c717e4108ff3db8a4b3576858abd3463ba38')
mc=pinned(lib,'net/minecraft/client/1.21.1-*/*-srg.jar','a649bd3ce77f122d0f83ae1b37b4b303e662470f928b9bee5fbc76580805ffd4')
neo=pinned(lib,'net/neoforged/neoforge/21.1.265/*client.jar','374997701b28d3c9374d5dd5fa8bdd96e4143a6786ccba660246b4451a0be23d')
auth=pinned(lib,'com/mojang/authlib/6.0.54/*.jar','319ea7b53b5e52f62ad3e2b81e9db7f0751240edac548bd74f5f19e35dc21a3b')
deps=[*sorted((lib/'org/ow2/asm').rglob('*9.10.1.jar')),hot]
targets={'ali':{'Core':(aci,'com/yanny/aci/manager/CoreClientRegistry'),'Loot':(ali,'com/yanny/ali/jei/compatibility/JeiCompatibility')},
         'chat':{'Social':(mc,'net/minecraft/client/gui/screens/social/PlayerSocialManager'),'Gate':(neo,'net/minecraft/client/multiplayer/chat/ChatListener')}}
if __name__=='__main__':
    build.mkdir(parents=True,exist_ok=True)
    cp=deps+[neo,mc,auth,jei,ali,aci,*sorted(lib.rglob('*.jar'))]
    args=build/'compile.args'
    args.write_text('-proc:none\n-encoding UTF-8\n-cp\n"'+os.pathsep.join(p.as_posix() for p in cp)+'"\n-d\n"'+build.as_posix()+'"\n',encoding='utf8')
    subprocess.run([jdk/'javac.exe','@'+str(args),src.parent/'unload-fix-s2/Patch.java',*[src/(s+'.java') for s in ['Generate','Core','Loot','Social','Gate']]],check=True)
    info={'versions':{p.name:sha(p) for p in [ali,aci,jei,hot,mc,neo,auth]},'files':{},'packages':{}}
    for group,items in targets.items():
        for key,(jar,name) in items.items():
            subprocess.run([jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[build,*deps])),'Generate',build,key,jar],check=True)
        package=out/f's2-{group}-async-client.zip'
        with zipfile.ZipFile(package,'w') as z:
            for jar,name in items.values():
                diff='hotai/'+name+'.badiff'
                z.writestr(zipfile.ZipInfo(diff),(build/diff).read_bytes(),zipfile.ZIP_DEFLATED)
                for f in (diff,'original/'+name+'.class','classes/'+name+'.class'):info['files'][f]=sha(build/f)
        info['packages'][package.name]=sha(package)
    (out/'manifest.json').write_text(json.dumps(info,ensure_ascii=False,indent=2),encoding='utf8')
