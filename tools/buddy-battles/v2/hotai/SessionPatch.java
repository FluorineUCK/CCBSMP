import java.nio.file.*;
import java.util.*;
import java.util.jar.*;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.badiff.MemoryDiffs;
import org.badiff.io.DefaultSerialization;

/** Hook only a fully accepted, registered native match. No entity-interaction,
 * deckbox, reward, cooldown, or matchmaking code is replaced. */
public class SessionPatch implements Opcodes {
 static final String BB="com/aelux/buddybattles/", BS=BB+"session/BattleSession", BM=BB+"session/BattleSessionManager",
     NH=BB+"network/BattleNetworkHandlers",P="java/util/function/Predicate",C="java/util/function/Consumer";
 static byte[] bytes(ClassNode n){var w=new ClassWriter(0);n.accept(w);return w.toByteArray();}
 static String d(String s){return "L"+s+";";}
 static void patch(ClassNode n) {
   if(n.name.equals(BS)){
     n.fields.add(new FieldNode(ACC_PRIVATE|ACC_STATIC|ACC_VOLATILE,"ccbsmpStart",d(P),null,null));
     n.fields.add(new FieldNode(ACC_PRIVATE|ACC_STATIC|ACC_VOLATILE,"ccbsmpStop",d(C),null,null));
     n.fields.add(new FieldNode(ACC_PUBLIC,"ccbsmpOwnsRules","Z",null,null));
     var set=new MethodNode(ACC_PUBLIC|ACC_STATIC,"ccbsmpSetHooks","("+d(P)+d(C)+")V",null,null);
     set.visitVarInsn(ALOAD,0);set.visitFieldInsn(PUTSTATIC,BS,"ccbsmpStart",d(P));
     set.visitVarInsn(ALOAD,1);set.visitFieldInsn(PUTSTATIC,BS,"ccbsmpStop",d(C));set.visitInsn(RETURN);set.visitMaxs(1,2);n.methods.add(set);
     var m=n.methods.stream().filter(x->x.name.equals("beginGame")).findFirst().orElseThrow();
     var ins=new InsnList();var old=new LabelNode();
     ins.add(new FieldInsnNode(GETSTATIC,BS,"ccbsmpStart",d(P)));ins.add(new JumpInsnNode(IFNULL,old));
     ins.add(new FieldInsnNode(GETSTATIC,BS,"ccbsmpStart",d(P)));ins.add(new VarInsnNode(ALOAD,0));ins.add(new MethodInsnNode(INVOKEINTERFACE,P,"test","(Ljava/lang/Object;)Z",true));
     ins.add(new JumpInsnNode(IFEQ,old));ins.add(new VarInsnNode(ALOAD,0));ins.add(new InsnNode(ICONST_1));ins.add(new FieldInsnNode(PUTFIELD,BS,"ccbsmpOwnsRules","Z"));ins.add(new InsnNode(RETURN));
     ins.add(old);ins.add(new FrameNode(F_SAME,0,null,0,null));m.instructions.insert(ins);m.maxStack=Math.max(2,m.maxStack);
     for(var f:n.methods)if(f.name.equals("end")||f.name.equals("interrupt")){
       var at=Arrays.stream(f.instructions.toArray()).filter(x->x instanceof MethodInsnNode call&&call.owner.equals(BM)&&call.name.equals("remove")).findFirst().orElseThrow();
       var q=new InsnList();var done=new LabelNode();q.add(new VarInsnNode(ALOAD,0));q.add(new FieldInsnNode(GETFIELD,BS,"ccbsmpOwnsRules","Z"));q.add(new JumpInsnNode(IFEQ,done));
       q.add(new FieldInsnNode(GETSTATIC,BS,"ccbsmpStop",d(C)));q.add(new JumpInsnNode(IFNULL,done));q.add(new FieldInsnNode(GETSTATIC,BS,"ccbsmpStop",d(C)));q.add(new VarInsnNode(ALOAD,0));
       q.add(new MethodInsnNode(INVOKEINTERFACE,C,"accept","(Ljava/lang/Object;)V",true));q.add(done);q.add(new FrameNode(F_SAME,0,null,0,null));f.instructions.insert(at,q);f.maxStack=Math.max(f.maxStack,2);
     }
   }else if(n.name.equals(BM)){
     var f=n.methods.stream().filter(x->x.name.equals("onServerTick")).findFirst().orElseThrow();
     var at=Arrays.stream(f.instructions.toArray()).filter(x->x instanceof VarInsnNode v&&v.getOpcode()==ASTORE&&v.var==3).findFirst().orElseThrow();
     var repeat=(JumpInsnNode)Arrays.stream(f.instructions.toArray()).filter(x->x.getOpcode()==GOTO).findFirst().orElseThrow();
     var q=new InsnList();q.add(new VarInsnNode(ALOAD,3));q.add(new FieldInsnNode(GETFIELD,BS,"ccbsmpOwnsRules","Z"));q.add(new JumpInsnNode(IFNE,repeat.label));
     f.instructions.insert(at,q);
   }else{
     int hits=0;
     for(var f:n.methods)if(f.name.startsWith("lambda$handle") && f.desc.endsWith(d(BS)+")V")){
       Type[] types=Type.getArgumentTypes(f.desc);int slot=0;for(int j=0;j<types.length-1;j++)slot+=types[j].getSize();
       var q=new InsnList();var old=new LabelNode();q.add(new VarInsnNode(ALOAD,slot));q.add(new FieldInsnNode(GETFIELD,BS,"ccbsmpOwnsRules","Z"));q.add(new JumpInsnNode(IFEQ,old));q.add(new InsnNode(RETURN));q.add(old);q.add(new FrameNode(F_SAME,0,null,0,null));f.instructions.insert(q);hits++;
     }if(hits!=3)throw new IllegalStateException("Expected 3 native server handlers, got "+hits);
   }
 }
 public static void main(String[] args)throws Exception{
   try(var jar=new JarFile(args[0])){
     for(String name:List.of(BS,BM,NH)){
       var n=new ClassNode();new ClassReader(jar.getInputStream(jar.getEntry(name+".class"))).accept(n,0);
       var orig=bytes(n);patch(n);var bytes=bytes(n);var diff=MemoryDiffs.diff(orig,bytes);
       if(!Arrays.equals(MemoryDiffs.apply(orig,diff),bytes))throw new AssertionError(name);
       try(var out=Files.newOutputStream(Path.of(args[1],name.substring(name.lastIndexOf('/')+1)+".badiff"))){diff.serialize(DefaultSerialization.newInstance(),out);}
     }
   }
 }
}

