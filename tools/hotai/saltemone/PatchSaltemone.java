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

public class PatchSaltemone implements Opcodes {
 static final String TARGET="net/abraxator/moresnifferflowers/blockentities/SaltemoneBlockEntity";
 static final String SHA="1a84878443b85d9e9623fc59c7fa7fe31562030d669a2adf08780325aeb917b0";
 static final String DESC="(Lnet/minecraft/world/level/Level;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/state/BlockState;)V";
 static ClassNode read(byte[] b){ClassNode c=new ClassNode();new ClassReader(b).accept(c,0);return c;}
 static byte[] write(ClassNode c){ClassWriter w=new ClassWriter(0);c.accept(w);return w.toByteArray();}
 public static void main(String[] a)throws Exception{
  Path jar=Path.of(a[0]),out=Path.of(a[1]);
  String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(jar)));
  if(!SHA.equals(hash))throw new IllegalArgumentException("Unsupported JAR hash: "+hash);
  byte[] raw;try(JarFile j=new JarFile(jar.toFile())){raw=j.getInputStream(j.getJarEntry(TARGET+".class")).readAllBytes();}
  ClassNode c=read(raw);byte[] baseline=write(c);
  var targets=c.methods.stream().filter(m->m.name.equals("tick")&&m.desc.equals(DESC)).toList();
  if(targets.size()!=1)throw new AssertionError("Expected one tick");
  MethodNode tick=targets.getFirst();
  if((tick.access&ACC_STATIC)!=0)throw new AssertionError("Expected instance method");
  LabelNode server=new LabelNode();InsnList guard=new InsnList();
  guard.add(new VarInsnNode(ALOAD,1));
  guard.add(new MethodInsnNode(INVOKEVIRTUAL,"net/minecraft/world/level/Level","isClientSide","()Z",false));
  guard.add(new JumpInsnNode(IFEQ,server));guard.add(new InsnNode(RETURN));
  guard.add(server);guard.add(new FrameNode(F_SAME,0,null,0,null));
  var inserted=guard.toArray();tick.instructions.insert(guard);
  byte[] patched=write(c);
  for(var m:read(patched).methods)new Analyzer<>(new BasicVerifier()).analyze(TARGET,m);
  // Remove ONLY our prefix and verify the entire class returns byte-for-byte
  // to its normalized baseline. Includes all server logic, frames and metadata.
  for(var n:inserted)tick.instructions.remove(n);
  if(!Arrays.equals(baseline,write(c)))throw new AssertionError("Original logic changed");
  Path full=out.resolve("classes/"+TARGET+".class"),diffPath=out.resolve("hotai/"+TARGET+".badiff"),original=out.resolve("original/"+TARGET+".class");
  for(var p:List.of(full,diffPath,original))Files.createDirectories(p.getParent());
  Files.write(full,patched);Files.write(original,raw);
  try(var stream=Files.newOutputStream(diffPath)){MemoryDiffs.diff(baseline,patched).serialize(DefaultSerialization.newInstance(),stream);}
  MemoryDiff diff=new MemoryDiff();try(var stream=Files.newInputStream(diffPath)){diff.deserialize(DefaultSerialization.newInstance(),stream);}
  if(!Arrays.equals(MemoryDiffs.apply(baseline,diff),patched))throw new AssertionError("badiff mismatch");
  System.out.println("PASS: SHA locked; client guard; entire original class unchanged after prefix removal; ASM verifier; normalized badiff roundtrip");
 }
}
