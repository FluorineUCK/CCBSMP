import java.nio.file.*;
import java.security.*;
import java.util.*;
import java.util.jar.*;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;

public class PatchJei implements Opcodes {
    static final String TARGET="org/forsteri/ratatouille/compat/jei/RatatouilleJei$CategoryBuilder";
    static final String HOLDER="net/minecraft/world/item/crafting/RecipeHolder";
    static final String SHA="718725af78207805901df06f5dbcbf5f5f30fb6def1795b07ff0b60c653df194";
    static ClassNode read(byte[] b){ClassNode c=new ClassNode();new ClassReader(b).accept(c,0);return c;}
    static byte[] write(ClassNode c){ClassWriter w=new ClassWriter(0);c.accept(w);return w.toByteArray();}
    static MethodNode build(ClassNode c){return c.methods.stream().filter(m->m.name.equals("build")).findFirst().orElseThrow();}
    static MethodInsnNode constructor(MethodNode m){
        var matches=new ArrayList<MethodInsnNode>();
        for(var i:m.instructions)if(i instanceof MethodInsnNode n && n.owner.equals("mezz/jei/api/recipe/RecipeType") && n.name.equals("<init>") && n.desc.equals("(Lnet/minecraft/resources/ResourceLocation;Ljava/lang/Class;)V"))matches.add(n);
        if(matches.size()!=1)throw new AssertionError("Expected exactly one JEI type constructor");return matches.getFirst();
    }
    static void verify(ClassNode c){
        var producer=constructor(build(c)).getPrevious();
        if(!(producer instanceof LdcInsnNode ldc && Type.getObjectType(HOLDER).equals(ldc.cst)))throw new AssertionError("JEI recipe type is not RecipeHolder.class");
        // Check that raw value filtering was NOT globally switched to RecipeHolder.
        boolean filter=false;
        for(var m:c.methods)if(m.name.startsWith("lambda$addTypedRecipes"))for(var i:m.instructions)
            if(i instanceof FieldInsnNode f && f.name.equals("recipeClass") && f.getOpcode()==GETFIELD)filter=true;
        if(!filter)throw new AssertionError("Raw recipe filter lost");
    }
    public static void main(String[] args)throws Exception{
        Path jar=Path.of(args[0]),out=Path.of(args[1]);
        String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(jar)));
        if(!SHA.equals(hash))throw new IllegalArgumentException("Unsupported JAR: "+hash);
        byte[] raw;try(JarFile j=new JarFile(jar.toFile())){raw=j.getInputStream(j.getJarEntry(TARGET+".class")).readAllBytes();}
        ClassNode c=read(raw);byte[] baseline=write(c);
        try{verify(c);throw new AssertionError("Original unexpectedly passes");}catch(AssertionError e){if(!e.getMessage().equals("JEI recipe type is not RecipeHolder.class"))throw e;System.out.println("RED confirmed: original declares raw recipe class");}
        MethodNode m=build(c);var field=constructor(m).getPrevious();var receiver=field.getPrevious();
        if(!(field instanceof FieldInsnNode f && f.owner.equals(TARGET) && f.name.equals("recipeClass") && f.desc.equals("Ljava/lang/Class;") && f.getOpcode()==GETFIELD && receiver instanceof VarInsnNode v && v.getOpcode()==ALOAD && v.var==0))throw new AssertionError("Unexpected operand producer");
        m.instructions.insertBefore(receiver,new LdcInsnNode(Type.getObjectType(HOLDER)));
        m.instructions.remove(receiver);m.instructions.remove(field);
        byte[] patched=write(c);verify(read(patched));
        for(var method:read(patched).methods)new Analyzer<>(new BasicVerifier()).analyze(TARGET,method);
        // Reverse the one replacement; byte-identical normalized class proves every other method/annotation/field stayed intact.
        ClassNode reverse=read(patched);var prod=constructor(build(reverse)).getPrevious();
        var restore=new InsnList();restore.add(new VarInsnNode(ALOAD,0));restore.add(new FieldInsnNode(GETFIELD,TARGET,"recipeClass","Ljava/lang/Class;"));
        build(reverse).instructions.insertBefore(prod,restore);build(reverse).instructions.remove(prod);
        if(!Arrays.equals(write(reverse),baseline))throw new AssertionError("Unexpected additional change");
        Path full=out.resolve("classes/"+TARGET+".class"),diffPath=out.resolve("hotai/"+TARGET+".badiff");
        Files.createDirectories(full.getParent());Files.createDirectories(diffPath.getParent());Files.write(full,patched);Files.write(out.resolve("original.class"),raw);
        try(var stream=Files.newOutputStream(diffPath)){MemoryDiffs.diff(baseline,patched).serialize(DefaultSerialization.newInstance(),stream);}
        MemoryDiff diff=new MemoryDiff();try(var stream=Files.newInputStream(diffPath)){diff.deserialize(DefaultSerialization.newInstance(),stream);}
        if(!Arrays.equals(MemoryDiffs.apply(baseline,diff),patched))throw new AssertionError("badiff roundtrip");
        System.out.println("PASS: holder declaration; original raw recipe filtering retained; exact single-site change; ASM verifier; badiff roundtrip");
    }
}
