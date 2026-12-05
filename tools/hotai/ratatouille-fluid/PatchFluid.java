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

public class PatchFluid implements Opcodes {
 static final String TARGET="org/forsteri/ratatouille/content/compost_tower/CompostFluidTank";
 static final String SHA="718725af78207805901df06f5dbcbf5f5f30fb6def1795b07ff0b60c653df194";
 static ClassNode read(byte[] b){var c=new ClassNode();new ClassReader(b).accept(c,0);return c;}
 static byte[] write(ClassNode c){var w=new ClassWriter(0);c.accept(w);return w.toByteArray();}
 public static void main(String[] args)throws Exception{
  Path jar=Path.of(args[0]),donor=Path.of(args[1]),out=Path.of(args[2]);
  String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(jar)));
  if(!SHA.equals(hash))throw new IllegalArgumentException("Unsupported Ratatouille JAR "+hash);
  byte[] raw;try(var j=new JarFile(jar.toFile())){raw=j.getInputStream(j.getJarEntry(TARGET+".class")).readAllBytes();}
  var c=read(raw);var d=read(Files.readAllBytes(donor));byte[] baseline=write(c);
  var originals=new HashMap<String,MethodNode>();
  for(String name:List.of("fill","getTanks")){
   var old=c.methods.stream().filter(m->m.name.equals(name)).findFirst().orElseThrow();
   var replacement=d.methods.stream().filter(m->m.name.equals(name)&&m.desc.equals(old.desc)).findFirst().orElseThrow();
   originals.put(name,old);c.methods.set(c.methods.indexOf(old),replacement);
  }
  var helper=d.methods.stream().filter(m->m.name.equals("ccbsmp$nextFluidId")).findFirst().orElseThrow();
  c.methods.add(helper);
  // Keep the existing NBT format, but serialize the shared map's next index, not a stale copy.
  int changes=0;MethodNode serializer=null;MethodInsnNode replacement=null;FieldInsnNode oldIndex=null;
  for(var m:c.methods)if(m.name.equals("serializeNBT"))for(var i:m.instructions.toArray()){
   if(i instanceof FieldInsnNode f&&f.getOpcode()==GETFIELD&&f.owner.equals(TARGET)&&f.name.equals("index")){
    oldIndex=f;replacement=new MethodInsnNode(INVOKEVIRTUAL,TARGET,"ccbsmp$nextFluidId","()I",false);
    m.instructions.set(f,replacement);serializer=m;changes++;
   }
  }
  if(changes!=1)throw new AssertionError("Unexpected serializer sites "+changes);
  byte[] patched=write(c);
  for(var m:read(patched).methods)new Analyzer<>(new BasicVerifier()).analyze(TARGET,m);
  // Prove unrelated fields/methods are untouched by reversing precisely our changes.
  c.methods.remove(helper);serializer.instructions.set(replacement,oldIndex);
  for(var entry:originals.entrySet()){
   var m=c.methods.stream().filter(x->x.name.equals(entry.getKey())).findFirst().orElseThrow();
   c.methods.set(c.methods.indexOf(m),entry.getValue());
  }
  if(!Arrays.equals(write(c),baseline))throw new AssertionError("Unexpected unrelated modification");
  Path full=out.resolve("classes/"+TARGET+".class"),diffPath=out.resolve("hotai/"+TARGET+".badiff");
  Files.createDirectories(full.getParent());Files.createDirectories(diffPath.getParent());Files.write(full,patched);
  try(var s=Files.newOutputStream(diffPath)){MemoryDiffs.diff(baseline,patched).serialize(DefaultSerialization.newInstance(),s);}
  var diff=new MemoryDiff();try(var s=Files.newInputStream(diffPath)){diff.deserialize(DefaultSerialization.newInstance(),s);}
  if(!Arrays.equals(MemoryDiffs.apply(baseline,diff),patched))throw new AssertionError("badiff roundtrip failed");
  System.out.println("PASS exact JAR pin; ASM verifier; limited change set; badiff roundtrip");
 }
}
