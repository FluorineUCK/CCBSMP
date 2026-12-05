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

public class PatchPress implements Opcodes {
 static final String TARGET="com/simibubi/create/content/kinetics/press/PressingBehaviour";
 static final String STACK="net/minecraft/world/item/ItemStack";
 static final String HELPER="ccbsmp$filterEmptyParticleItems";
 static final String FILTER="(Ljava/util/List;)Ljava/util/List;";
 static final String SHA="ef87fe5709f1ba1f5b8bb20a2925b5afb4669e178fd6d8bf10c167759eefe37a";
 static ClassNode read(byte[] b){ClassNode c=new ClassNode();new ClassReader(b).accept(c,0);return c;}
 static byte[] write(ClassNode c){ClassWriter w=new ClassWriter(ClassWriter.COMPUTE_MAXS);c.accept(w);return w.toByteArray();}
 static MethodNode method(ClassNode c,String name,String desc){return c.methods.stream().filter(m->m.name.equals(name)&&m.desc.equals(desc)).findFirst().orElseThrow();}
 static byte[] methodBytes(MethodNode m){ClassWriter w=new ClassWriter(0);w.visit(V21,ACC_PUBLIC,TARGET,null,"java/lang/Object",null);m.accept(w);w.visitEnd();return w.toByteArray();}
 static MethodInsnNode filter(){return new MethodInsnNode(INVOKESTATIC,TARGET,HELPER,FILTER,false);}
 static void guard(MethodNode m){
  LabelNode valid=new LabelNode();InsnList l=new InsnList();l.add(new VarInsnNode(ALOAD,2));l.add(new MethodInsnNode(INVOKEVIRTUAL,STACK,"isEmpty","()Z",false));l.add(new JumpInsnNode(IFEQ,valid));l.add(new InsnNode(RETURN));l.add(valid);l.add(new FrameNode(F_SAME,0,null,0,null));m.instructions.insert(l);
 }
 static MethodNode helper(){
  MethodNode m=new MethodNode(ACC_PRIVATE|ACC_STATIC,HELPER,FILTER,null,null);
  m.visitCode();m.visitVarInsn(ALOAD,0);m.visitMethodInsn(INVOKEINTERFACE,"java/util/List","iterator","()Ljava/util/Iterator;",true);m.visitVarInsn(ASTORE,1);
  Label loop=new Label(),end=new Label();m.visitLabel(loop);m.visitFrame(F_APPEND,1,new Object[]{"java/util/Iterator"},0,null);
  m.visitVarInsn(ALOAD,1);m.visitMethodInsn(INVOKEINTERFACE,"java/util/Iterator","hasNext","()Z",true);m.visitJumpInsn(IFEQ,end);
  m.visitVarInsn(ALOAD,1);m.visitMethodInsn(INVOKEINTERFACE,"java/util/Iterator","next","()Ljava/lang/Object;",true);m.visitTypeInsn(CHECKCAST,STACK);m.visitMethodInsn(INVOKEVIRTUAL,STACK,"isEmpty","()Z",false);m.visitJumpInsn(IFEQ,loop);
  m.visitVarInsn(ALOAD,1);m.visitMethodInsn(INVOKEINTERFACE,"java/util/Iterator","remove","()V",true);m.visitJumpInsn(GOTO,loop);
  m.visitLabel(end);m.visitFrame(F_SAME,0,null,0,null);m.visitVarInsn(ALOAD,0);m.visitInsn(ARETURN);m.visitMaxs(1,2);m.visitEnd();return m;
 }
 public static void main(String[] a)throws Exception{
  Path jar=Path.of(a[0]),out=Path.of(a[1]);String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(jar)));
  if(!SHA.equals(hash))throw new IllegalArgumentException("Unsupported JAR hash: "+hash);
  byte[] raw;try(JarFile j=new JarFile(jar.toFile())){raw=j.getInputStream(j.getJarEntry(TARGET+".class")).readAllBytes();}
  ClassNode c=read(raw);ClassWriter bw=new ClassWriter(0);c.accept(bw);byte[] baseline=bw.toByteArray();
  if(c.methods.stream().anyMatch(m->m.name.equals(HELPER)))throw new AssertionError("Already patched");
  String effect="(Lnet/minecraft/world/phys/Vec3;L"+STACK+";";
  MethodNode compact=method(c,"makeCompactingParticleEffect",effect+")V"),press=method(c,"makePressingParticleEffect",effect+"I)V");
  guard(compact);guard(press);
  MethodNode spawn=method(c,"spawnParticles","()V");InsnList s=new InsnList();s.add(new VarInsnNode(ALOAD,0));s.add(new FieldInsnNode(GETFIELD,TARGET,"particleItems","Ljava/util/List;"));s.add(filter());s.add(new InsnNode(POP));spawn.instructions.insert(s);
  MethodNode send=method(c,"write","(Lnet/minecraft/nbt/CompoundTag;Lnet/minecraft/core/HolderLookup$Provider;Z)V");int matches=0;
  for(var n:send.instructions.toArray())if(n instanceof LdcInsnNode ldc && "ParticleItems".equals(ldc.cst)){
   var receiver=n.getNext();var field=receiver.getNext();
   if(!(receiver instanceof VarInsnNode v && v.var==0 && v.getOpcode()==ALOAD && field instanceof FieldInsnNode f && f.owner.equals(TARGET)&&f.name.equals("particleItems")))throw new AssertionError("Unexpected packet shape");
   send.instructions.insert(field,filter());matches++;
  }
  if(matches!=1)throw new AssertionError("Expected one ParticleItems writer");c.methods.add(helper());byte[] patched=write(c);ClassNode result=read(patched);
  for(var m:result.methods)new Analyzer<>(new BasicVerifier()).analyze(TARGET,m);
  Set<String> changed=Set.of(compact.name+compact.desc,press.name+press.desc,spawn.name+spawn.desc,send.name+send.desc);
  for(var original:read(raw).methods)if(!changed.contains(original.name+original.desc))if(!Arrays.equals(methodBytes(original),methodBytes(method(result,original.name,original.desc))))throw new AssertionError("Unrelated method changed: "+original.name);
  Path full=out.resolve("classes/"+TARGET+".class"),diffPath=out.resolve("hotai/"+TARGET+".badiff");Files.createDirectories(full.getParent());Files.createDirectories(diffPath.getParent());Files.write(full,patched);Files.write(out.resolve("original.class"),raw);
  try(var stream=Files.newOutputStream(diffPath)){MemoryDiffs.diff(baseline,patched).serialize(DefaultSerialization.newInstance(),stream);}
  MemoryDiff diff=new MemoryDiff();try(var stream=Files.newInputStream(diffPath)){diff.deserialize(DefaultSerialization.newInstance(),stream);}
  if(!Arrays.equals(MemoryDiffs.apply(baseline,diff),patched))throw new AssertionError("badiff mismatch");
  System.out.println("PASS: four target methods, one internal helper; unrelated methods byte-identical; ASM verified; normalized badiff roundtrip");
 }
}
