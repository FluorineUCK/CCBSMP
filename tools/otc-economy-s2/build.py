from pathlib import Path
import hashlib, os, subprocess, zipfile, importlib.util
src=Path(__file__).resolve().parent
root=src.parents[1]
spec=importlib.util.spec_from_file_location("lib",root/'tools/unload-fix-s2/build.py')
lib=importlib.util.module_from_spec(spec)
spec.loader.exec_module(lib)
out=root/'outputs/otc-economy-s2'
out.mkdir(exist_ok=True)
test=Path(os.environ.get('CCBSMP_WORKSPACE',root)).resolve()/'run/versions/CCBSMP Test'
jar,=(test/'mods').glob('*ordertocook-1.3.6*.jar')
assert lib.sha(jar)=='78c6070a0f6db59660b45ba37d5fbc653228a5907483cebf404206a550a347d1'
targets=['cn/breezeth/ordertocook/'+n for n in ['core/OrderGenerator','util/CoinUtils']]
config='config/ordertocook/ordertocook.json5'
package=out/'ordertocook-1.3.6-num-economy-hotai-server.zip'
if __name__=='__main__':
    data=(root/'deploy/server'/config).read_bytes()
    build=out/'build'
    (build/config).parent.mkdir(parents=True,exist_ok=True)
    (build/config).write_bytes(data)
    lib.compile_java([src/'Build.java',src/'Money.java'],build,lib.cp+[jar]+lib.game)
    subprocess.run([lib.jdk/'java.exe','-Xverify:all','-cp',os.pathsep.join(map(str,[build,*lib.cp])),'Build',jar,build,*targets],check=True)
    with zipfile.ZipFile(package,'w') as archive:
        for path in [config]+['hotai/'+n+'.badiff' for n in targets]:
            archive.writestr(zipfile.ZipInfo(path),(build/path).read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
    print(package,lib.sha(package))
