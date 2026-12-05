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

public class PatchCompat implements Opcodes {
 static final String SBT="com/moepus/sablebettertps/mixin/lifecycle/SubLevelContainerLifecycleMixin";
 static final String CCB="net/ty/createcraftedbeginning/mixin/compat/sable/SubLevelContainerMixin";
 static final String SBT_HASH="8339cb2a64cb5b3b6b72717bfccb290b6c037d6f92f1ce6f8ef2ba91fbf4cff3";
 static final String CCB_HASH="03a5f100d385093ff4b9e68c2ed0d94eae38ba04182f05a424ea1aa6fed2e075";
 static byte[] readJar(String jar,String target,String hash)throws Exception {
  if(!HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(Path.of(jar)))).equals(hash))throw new AssertionError("Unsupported JAR "+jar);
  try(JarFile j=new JarFile(jar)){return j.getInputStream(j.getJarEntry(target+".class")).readAllBytes();}
 }
 static ClassNode read(byte[] b){ClassNode c=new ClassNode();new ClassReader(b).accept(c,0);return c;}
 static byte[] write(ClassNode c){ClassWriter w=new ClassWriter(0);c.accept(w);return w.toByteArray();}
 static void save(String target,byte[] raw,ClassNode c,Path out)throws Exception {
  byte[] original=write(read(raw)),patched=write(c);
  for(var m:c.methods)if((m.access&(ACC_ABSTRACT|ACC_NATIVE))==0)new Analyzer<>(new BasicVerifier()).analyze(c.name,m);
  for(String dir:List.of("original","classes","hotai"))Files.createDirectories(out.resolve(dir+"/"+target).getParent());
  Files.write(out.resolve("original/"+target+".class"),raw);Files.write(out.resolve("classes/"+target+".class"),patched);
  Path diffPath=out.resolve("hotai/"+target+".badiff");
  try(var s=Files.newOutputStream(diffPath)){MemoryDiffs.diff(original,patched).serialize(DefaultSerialization.newInstance(),s);}
  MemoryDiff diff=new MemoryDiff();try(var s=Files.newInputStream(diffPath)){diff.deserialize(DefaultSerialization.newInstance(),s);}
  if(!Arrays.equals(MemoryDiffs.apply(original,diff),patched))throw new AssertionError("Badiff mismatch");
 }
 public static void main(String[] args)throws Exception {
  Path out=Path.of(args[2]);byte[] raw=readJar(args[0],SBT,SBT_HASH);ClassNode sbt=read(raw);
  var mixin=sbt.invisibleAnnotations.stream().filter(a->a.desc.equals("Lorg/spongepowered/asm/mixin/Mixin;")).findFirst().orElseThrow();
  if(mixin.values.contains("priority"))throw new AssertionError("Unexpected existing priority");mixin.values.add("priority");mixin.values.add(900);
  // No transaction instructions, fields, exception handlers or guards are changed.
  save(SBT,raw,sbt,out);
  raw=readJar(args[1],CCB,CCB_HASH);ClassNode ccb=read(raw);var m=ccb.methods.stream().filter(x->x.name.equals("ccb$removeSubLevel")).findFirst().orElseThrow();
  String old="(Ljava/lang/Object;Lcom/llamalad7/mixinextras/injector/wrapoperation/Operation;IILjava/lang/Object;)V";
  if(!m.desc.equals(old))throw new AssertionError("Unexpected handler");
  var wrap=m.visibleAnnotations.stream().filter(a->a.desc.endsWith("/WrapOperation;")).findFirst().orElseThrow();
  int index=wrap.values.indexOf("method");
  if(!wrap.values.get(index+1).equals(List.of("removeSubLevel(IILdev/ryanhcode/sable/sublevel/storage/SubLevelRemovalReason;)V")))throw new AssertionError("Unexpected selector");
  wrap.values.set(index+1,List.of("sablebettertps$removeClaimed(Ldev/ryanhcode/sable/sublevel/SubLevel;IILdev/ryanhcode/sable/sublevel/storage/SubLevelRemovalReason;)V"));
  // Capture the added first transaction argument; retain x/z/reason and the wrapped onRemove receiver.
  m.desc=old.replace(";II",";Ljava/lang/Object;II");m.signature=null;
  for(var insn:m.instructions){if(insn instanceof VarInsnNode v && v.var>=3)v.var++;if(insn instanceof IincInsnNode v && v.var>=3)v.var++;}
  if(m.localVariables!=null)for(var v:m.localVariables)if(v.index>=3)v.index++;
  m.maxLocals++;
  @SuppressWarnings("unchecked") List<AnnotationNode>[] annotations=new List[6];
  if(m.invisibleParameterAnnotations!=null)for(int i=0;i<m.invisibleParameterAnnotations.length;i++)annotations[i<2?i:i+1]=m.invisibleParameterAnnotations[i];
  annotations[2]=new ArrayList<>(List.of(new AnnotationNode("Lorg/spongepowered/asm/mixin/injection/Coerce;")));
  m.invisibleParameterAnnotations=annotations;m.invisibleAnnotableParameterCount=6;
  save(CCB,raw,ccb,out);
  System.out.println("PASS: exact JAR pins; SBT transaction unchanged; CCB onRemove wrapper retargeted with argument adaptation; ASM and badiff roundtrips");
 }
}
