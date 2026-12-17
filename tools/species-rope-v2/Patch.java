import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;
import static org.objectweb.asm.Opcodes.*;

public final class Patch {
    static ClassNode parse(byte[] bytes) {
        var c = new ClassNode();
        new ClassReader(bytes).accept(c,0);
        return c;
    }
    static byte[] encode(ClassNode c) {
        var writer = new ClassWriter(0);
        c.accept(writer);
        return writer.toByteArray();
    }
    static MethodNode method(ClassNode c,String name){
        var l=c.methods.stream().filter(m->m.name.equals(name)).toList();
        if(l.size()!=1)throw new AssertionError(name);
        return l.getFirst();
    }
    static MethodInsnNode fn(ClassNode c,String name){
        var m=method(c,"rope$"+name);
        return new MethodInsnNode((m.access&ACC_STATIC)!=0?INVOKESTATIC:INVOKESPECIAL,c.name,m.name,m.desc,false);
    }
    static InsnList list(AbstractInsnNode... nodes){
        var r=new InsnList();
        for(var i:nodes) r.add(i);return r;
    }
    static VarInsnNode load(int i){return new VarInsnNode(ALOAD,i);}
    static void tail(ClassNode c,String name,String hook){
        var m=method(c,name);
        int n=0;
        for(var i:m.instructions.toArray())if(i.getOpcode()==RETURN){
            m.instructions.insertBefore(i,name.equals("<clinit>")?list(fn(c,hook)):list(load(0),load(1),fn(c,hook)));n++;
        }
        if(n!=1)throw new AssertionError(name);
    }
    static void renderer(ClassNode c){
        int bounds=0,other=0,sag=0,minimum=0;
        for(var m:c.methods){
            if(!m.desc.startsWith("(Lcom/ninni/species/server/entity/mob/update_3/Coil;"))continue;
            for(var i:m.instructions.toArray())if(i instanceof MethodInsnNode call){
                if(m.name.equals("shouldRender") && call.owner.endsWith("/Frustum") && call.name.equals("isVisible")){
                    m.instructions.insertBefore(i,list(load(1),load(9),fn(c,"bounds")));bounds++;
                }
                if(!m.name.equals("render"))continue;
                if(call.name.equals("getCenter") && call.getPrevious().getPrevious() instanceof VarInsnNode ref && ref.var==11){
                    m.instructions.insert(i,list(load(1),load(11),new VarInsnNode(FLOAD,3),fn(c,"other")));other++;
                }
                if(call.name.equals("add") && call.desc.startsWith("(DDD)") && call.owner.endsWith("/Vec3")){
                    m.instructions.insertBefore(i,list(load(1),load(11),new VarInsnNode(FLOAD,3)));
                    m.instructions.set(call,fn(c,"sag"));sag++;
                }
                if(call.owner.equals("java/lang/Math") && call.name.equals("min") && call.desc.equals("(II)I")){
                    m.instructions.insert(i,list(new InsnNode(ICONST_1),new MethodInsnNode(INVOKESTATIC,"java/lang/Math","max","(II)I",false)));
                    minimum++;
                }
            }
        }
        if(bounds!=1 || other!=1 || sag!=1 || minimum!=1)throw new AssertionError("renderer shape "+bounds+"/"+other+"/"+sag+"/"+minimum);
    }
    static void patch(ClassNode c,Path out)throws Exception{
        boolean hook=c.name.endsWith("/Harpoon"),item=c.name.endsWith("/CoilItem");
        boolean render=c.name.endsWith("/CoilRenderer");
        String src=render?"Cable":hook?"Hooks":"Guard";
        var template=new ClassNode();
        new ClassReader(Files.readAllBytes(out.resolve(src+".class"))).accept(new org.objectweb.asm.commons.ClassRemapper(
          template,new org.objectweb.asm.commons.SimpleRemapper(src,c.name)),ClassReader.EXPAND_FRAMES);
        for(var f:template.fields){
            if(f.name.startsWith("rope$"))c.fields.add(f);
            else if(c.fields.stream().noneMatch(x->x.name.equals(f.name)&&x.desc.equals(f.desc)))throw new AssertionError(f.name);
        }
        for(var m:template.methods){
            if(m.name.startsWith("rope$")){
                if(!hook && m.name.equals(item?"rope$checked":"rope$allow"))continue;
                c.methods.add(m);
            }else if(!m.name.equals("<init>")&&!method(c,m.name).desc.equals(m.desc))throw new AssertionError(m.name);
        }
        if(render){renderer(c);return;}
        if(item){
            var m=method(c,"useOn");
            var ok=new LabelNode();
            String result="net/minecraft/world/InteractionResult";
            m.instructions.insert(list(load(1),fn(c,"allow"),new JumpInsnNode(IFNE,ok),
              new FieldInsnNode(GETSTATIC,result,"FAIL","L"+result+";"),new InsnNode(ARETURN),ok,
              new FrameNode(F_NEW,2,new Object[]{c.name,"net/minecraft/world/item/context/UseOnContext"},0,null)));
        }else if(!hook){
            var m=method(c,"getEndPoint");
            int n=0;
            for(var i:m.instructions.toArray())if(i.getOpcode()==ARETURN){
                m.instructions.insertBefore(i,list(load(0),fn(c,"checked")));n++;
            }
            if(n!=4)throw new AssertionError("endpoint "+n);
        }else{
            tail(c,"<clinit>","init");
            tail(c,"defineSynchedData","define");
            tail(c,"addAdditionalSaveData","save");
            tail(c,"readAdditionalSaveData","read");
            int tick=0,anchor=0,filters=0,owner=0;
            for(var m:c.methods)for(var i:m.instructions.toArray())if(i instanceof MethodInsnNode call){
                if(m.name.equals("tick") && call.name.equals("tick") && call.owner.equals(c.superName)){
                    m.instructions.insert(i,list(load(0),fn(c,"owner")));owner++;
                }
                if(m.name.equals("tick") && call.name.equals("updateOwnerPosition")){
                    var pass=new LabelNode();
                    m.instructions.insert(i,list(load(0),load(1),fn(c,"tick"),new JumpInsnNode(IFEQ,pass),new InsnNode(RETURN),
                        pass,new FrameNode(F_NEW,3,new Object[]{c.name,"net/minecraft/world/entity/player/Player","net/minecraft/world/entity/Entity"},0,null)));
                    tick++;
                }
                if(m.name.equals("handleSwingMovement")&&call.name.equals("atCenterOf")){
                    m.instructions.insert(i,list(load(0),new InsnNode(SWAP),fn(c,"anchor")));
                    anchor++;
                }
                if((m.name.equals("tick")||m.name.equals("handleZiplining")) && call.name.equals("getEntitiesOfClass")){
                    m.instructions.insert(i,fn(c,"world"));filters++;
                }
            }
            if(tick!=1||anchor!=1||filters!=2||owner!=1)throw new AssertionError("shape");
        }
    }

    public static void main(String[] args) throws Exception {
        var out = Path.of(args[1]);
        String target = args[2];
        byte[] raw;
        try (var jar = new JarFile(args[0])) {
            raw = jar.getInputStream(jar.getJarEntry(target+".class")).readAllBytes();
        }
        var c = parse(raw);
        if (!target.equals(c.name)) throw new AssertionError(target);
        byte[] base = encode(c);
        new ClassReader(raw).accept(c=new ClassNode(),ClassReader.EXPAND_FRAMES);
        patch(c,out);
        var w=new ClassWriter(ClassWriter.COMPUTE_MAXS);c.accept(w);byte[] patched=w.toByteArray();
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(target,m);
        Path diff = out.resolve("hotai/"+target+".badiff");
        Path orig = out.resolve("original/"+target+".class");
        Path full = out.resolve("classes/"+target+".class");
        for (var path : List.of(diff,orig,full)) Files.createDirectories(path.getParent());
        Files.write(orig,raw);
        Files.write(full,patched);
        try (var stream = Files.newOutputStream(diff)) {
            MemoryDiffs.diff(base,patched).serialize(DefaultSerialization.newInstance(),stream);
        }
        var replay = new MemoryDiff();
        try (var stream = Files.newInputStream(diff)) {
            replay.deserialize(DefaultSerialization.newInstance(),stream);
        }
        if (!Arrays.equals(patched,MemoryDiffs.apply(base,replay))) throw new AssertionError("badiff mismatch");
        System.out.println("PASS: ASM, Hotai roundtrip "+target);
    }
}
