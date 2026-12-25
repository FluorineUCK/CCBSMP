import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.commons.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.*;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;
import static org.objectweb.asm.Opcodes.*;

class Generate {
    static final Map<String,String> types=Map.of(
        "Core","com/yanny/aci/manager/CoreClientRegistry",
        "Loot","com/yanny/ali/jei/compatibility/JeiCompatibility",
        "Social","net/minecraft/client/gui/screens/social/PlayerSocialManager",
        "Gate","net/minecraft/client/multiplayer/chat/ChatListener");
    static final Map<String,String> backups=Map.of("startOnlineMode","Start","isBlocked","Blocked",
        "willDelayMessages","Delay","tick","Tick");
    static void runtime(ClassNode c) {
        // Clone only the decoder and the four category registrations for JEI's runtime API.
        String reg="mezz/jei/api/registration/IRecipeRegistration",rt="mezz/jei/api/runtime/IJeiRuntime";
        var remap=new SimpleRemapper(reg,rt);
        int converted=0, calls=0;
        for(var original:List.copyOf(c.methods)){
            if(!original.name.equals("registerData") && !(original.name.equals("registerRecipes")
                    && original.desc.endsWith("Ljava/util/Map;)V")))continue;
            var copy=new MethodNode(original.access,original.name,remap.mapMethodDesc(original.desc),null,null);
            original.accept(new MethodRemapper(copy,remap));
            for(var n:copy.instructions.toArray()){
                if(n instanceof MethodInsnNode call && call.owner.equals(rt) && call.name.equals("addRecipes")){
                    var publish=Patch.method(c,"stall$publish");
                    if(!publish.desc.equals("(L"+rt+";"+call.desc.substring(1)))throw new AssertionError();
                    copy.instructions.set(n,new MethodInsnNode(INVOKESTATIC,c.name,publish.name,publish.desc,false));
                    calls++;
                }
            }
            c.methods.add(copy);
            converted++;
        }
        if(converted!=2 || calls!=1)throw new AssertionError("registration shape");
        var reset=Patch.method(c,"stall$reset");
        var ins=Patch.method(c,"onRuntimeUnavailable").instructions;
        ins.insert(new MethodInsnNode(INVOKESPECIAL,c.name,reset.name,reset.desc,false));
        ins.insert(new VarInsnNode(ALOAD,0));
    }
    static void apply(ClassNode c,String key,Path dir)throws Exception {
        var template=new ClassNode();
        new ClassReader(Files.readAllBytes(dir.resolve(key+".class"))).accept(
            new ClassRemapper(template,new SimpleRemapper(types)),0);
        for(var f:template.fields){
            if(f.name.startsWith("stall$")) c.fields.add(f);
            else if(c.fields.stream().noneMatch(o->o.name.equals(f.name)&&o.desc.equals(f.desc)))
                throw new AssertionError(f.name);
        }
        for(var m:template.methods){
            if(m.name.equals("<init>") || (m.access&ACC_NATIVE)!=0)continue;
            var old=c.methods.stream().filter(o->o.name.equals(m.name)&&o.desc.equals(m.desc)).findFirst().orElse(null);
            if(old==null){
                if(!m.name.startsWith("lambda$onRuntimeAvailable$")&&!m.name.contains("stall$")&&!m.name.equals("onRuntimeAvailable"))throw new AssertionError(m.name);
                c.methods.add(m);
            }else{
                m.access=old.access;
                c.methods.set(c.methods.indexOf(old),m);
                if(backups.containsKey(m.name)){
                    old.name="stall$original"+backups.get(m.name);
                    old.access=ACC_PRIVATE|ACC_SYNTHETIC;
                    c.methods.add(old);
                }else if(!m.name.equals("registerRecipes"))throw new AssertionError(m.name);
            }
        }
        if(key.equals("Loot"))runtime(c);
    }
    // Preserve live access flags. Only replace changed attribute blocks, not
    // the original method/field access headers (possibly changed by an AT).
    static MemoryDiff diff(byte[] base,byte[] data){
        var a=Patch.Layout.of(base);var b=Patch.Layout.of(data);
        var edits=new ArrayList<int[]>();
        edits.add(new int[]{8,10,8,10});
        edits.add(new int[]{a.header(),a.header(),a.header(),b.header()});
        edits.add(new int[]{a.fields(),a.fields()+2,b.fields(),b.fields()+2});
        edits.add(new int[]{a.methods(),a.methods()+2,b.fields()+a.methods()-a.fields(),b.methods()+2});
        int count=a.starts().length-1;
        for(int i=0;i<count;i++){
            int x=a.starts()[i]+6,y=b.starts()[i]+6;
            if(!Arrays.equals(base,x,a.starts()[i+1],data,y,b.starts()[i+1]))
                edits.add(new int[]{x,a.starts()[i+1],y,b.starts()[i+1]});
        }
        edits.add(new int[]{a.attributes(),base.length,b.starts()[count],data.length});
        int x=0,y=0;
        var ops=new ArrayList<Op>();
        for(var e:edits){
            if(!Arrays.equals(base,x,e[0],data,y,e[2]))throw new AssertionError("drift "+x);
            if(e[0]>x)ops.add(new Op(Op.NEXT,e[0]-x,null));
            if(e[1]>e[0])ops.add(new Op(Op.DELETE,e[1]-e[0],null));
            if(e[3]>e[2])ops.add(new Op(Op.INSERT,e[3]-e[2],Arrays.copyOfRange(data,e[2],e[3])));
            x=e[1];y=e[3];
        }
        return new MemoryDiff(ops.iterator());
    }
    public static void main(String[] args)throws Exception {
        Path out=Path.of(args[0]);
        String key=args[1],target=types.get(key);
        byte[] raw;
        try(var jar=new JarFile(args[2])){
            raw=jar.getInputStream(jar.getJarEntry(target+".class")).readAllBytes();
        }
        var c=Patch.parse(raw);
        var base=Patch.write(c,0);
        apply(c,key,out);
        var w=new ClassWriter(new ClassReader(base),ClassWriter.COMPUTE_MAXS);
        c.accept(w);
        byte[] data=w.toByteArray();
        for(var m:Patch.parse(data).methods)new Analyzer<>(new BasicVerifier()).analyze(target,m);
        var orig=out.resolve("original/"+target+".class");
        var full=out.resolve("classes/"+target+".class");
        var file=out.resolve("hotai/"+target+".badiff");
        for(var p:List.of(orig,full,file))Files.createDirectories(p.getParent());
        Files.write(orig,raw);Files.write(full,data);
        try(var s=Files.newOutputStream(file)){diff(base,data).serialize(DefaultSerialization.newInstance(),s);}
        var replay=new MemoryDiff();
        try(var s=Files.newInputStream(file)){replay.deserialize(DefaultSerialization.newInstance(),s);}
        if(!Arrays.equals(data,MemoryDiffs.apply(base,replay)))throw new AssertionError("badiff");
        System.out.println("ASM + replay PASS "+target);
    }
}

