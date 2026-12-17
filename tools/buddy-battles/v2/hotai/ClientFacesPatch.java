import java.nio.file.*;
import java.util.*;
import java.util.jar.*;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.badiff.MemoryDiffs;
import org.badiff.io.DefaultSerialization;

// Native artwork/mouse geometry stay in BattleScreen. A single tooltip handoff lives
// behind Buddy Battles' existing relevant-screen/Shift test.
public class ClientFacesPatch implements Opcodes {
 static final String BASE="com/aelux/buddybattles/client/", S="net/minecraft/world/item/ItemStack",
  C="net/minecraft/core/component/", D="net/minecraft/world/item/component/CustomData", T="net/minecraft/nbt/CompoundTag";
 static final String READ="(L"+S+";I)I";
 static void addReader(ClassNode n){
   var m=new MethodNode(ACC_PRIVATE|ACC_STATIC,"ccbsmpPrintedCost",READ,null,null);var fallback=new Label();
   m.visitVarInsn(ALOAD,0);m.visitFieldInsn(GETSTATIC,C+"DataComponents","CUSTOM_DATA","L"+C+"DataComponentType;");
   m.visitMethodInsn(INVOKEVIRTUAL,S,"get","(L"+C+"DataComponentType;)Ljava/lang/Object;",false);
   m.visitTypeInsn(CHECKCAST,D);m.visitVarInsn(ASTORE,2);
   m.visitVarInsn(ALOAD,2);m.visitJumpInsn(IFNULL,fallback);
   m.visitVarInsn(ALOAD,2);m.visitMethodInsn(INVOKEVIRTUAL,D,"copyTag","()L"+T+";",false);m.visitLdcInsn("ccbsmp_v2_cost");
   m.visitMethodInsn(INVOKEVIRTUAL,T,"getInt","(Ljava/lang/String;)I",false);m.visitVarInsn(ISTORE,3);
   m.visitVarInsn(ILOAD,3);m.visitJumpInsn(IFLE,fallback);m.visitVarInsn(ILOAD,3);m.visitInsn(IRETURN);
   m.visitLabel(fallback);m.visitFrame(F_APPEND,1,new Object[]{D},0,null);m.visitVarInsn(ILOAD,1);m.visitInsn(IRETURN);
   m.visitMaxs(2,4);n.methods.add(m);
 }
 public static void main(String[] args)throws Exception{
   try(var jar=new JarFile(args[0])){for(var shortName:List.of("BattleScreen","BattleTooltipHandler")){
     String name=BASE+shortName;var n=new ClassNode();
     new ClassReader(jar.getInputStream(jar.getEntry(name+".class"))).accept(n,0);var orig=SessionPatch.bytes(n);
     if(shortName.equals("BattleScreen")){
       addReader(n);
       // Keep the native renderer's hand animation during V2 drags while using revisioned V2 inputs.
       var drag=new MethodNode(ACC_PUBLIC,"ccbsmpDragHand","(I)V",null,null);
       drag.visitVarInsn(ALOAD,0);drag.visitVarInsn(ILOAD,1);
       drag.visitFieldInsn(PUTFIELD,name,"draggingHandIndex","I");drag.visitInsn(RETURN);drag.visitMaxs(2,2);n.methods.add(drag);
       var m=n.methods.stream().filter(a->a.name.equals("isUnaffordable")&&a.desc.equals("(L"+S+";Z)Z")).findFirst().orElseThrow();
       var store=Arrays.stream(m.instructions.toArray()).filter(i->i instanceof VarInsnNode v&&v.getOpcode()==ISTORE&&v.var==3).findFirst().orElseThrow();
       var patch=new InsnList();patch.add(new VarInsnNode(ALOAD,1));patch.add(new InsnNode(SWAP));
       patch.add(new MethodInsnNode(INVOKESTATIC,name,"ccbsmpPrintedCost",READ,false));m.instructions.insertBefore(store,patch);m.maxStack=Math.max(2,m.maxStack);
     }else{
       var m=n.methods.stream().filter(a->a.name.equals("onItemTooltip")).findFirst().orElseThrow();
       // Enter *after* Buddy Battles' own isRelevantScreen()/Shift gate. The same
       // writer can suppress legacy combat details in deckbox/binder unless Shift is held.
       // No listener priorities, translated string matching, or unconditional lore append.
       String pred="java/util/function/Predicate",pd="L"+pred+";",event="net/neoforged/neoforge/event/entity/player/ItemTooltipEvent";
       n.fields.add(new FieldNode(ACC_PRIVATE|ACC_STATIC|ACC_VOLATILE,"ccbsmpFace",pd,null,null));
       var setter=new MethodNode(ACC_PUBLIC|ACC_STATIC,"ccbsmpSetFace","("+pd+")V","(Ljava/util/function/Predicate<L"+event+";>;)V",null);
       setter.visitVarInsn(ALOAD,0);setter.visitFieldInsn(PUTSTATIC,name,"ccbsmpFace",pd);setter.visitInsn(RETURN);setter.visitMaxs(1,1);n.methods.add(setter);
       var anchor=Arrays.stream(m.instructions.toArray()).filter(i->i.getOpcode()==ALOAD && ((VarInsnNode)i).var==0).findFirst().orElseThrow();
       var go=new LabelNode();var l=new InsnList();
       l.add(new FieldInsnNode(GETSTATIC,name,"ccbsmpFace",pd));l.add(new JumpInsnNode(IFNULL,go));
       l.add(new FieldInsnNode(GETSTATIC,name,"ccbsmpFace",pd));l.add(new VarInsnNode(ALOAD,0));
       l.add(new MethodInsnNode(INVOKEINTERFACE,pred,"test","(Ljava/lang/Object;)Z",true));l.add(new JumpInsnNode(IFEQ,go));
       l.add(new InsnNode(RETURN));l.add(go);l.add(new FrameNode(F_SAME,0,null,0,null));
       m.instructions.insertBefore(anchor,l);m.maxStack=Math.max(2,m.maxStack);
     }
     var bytes=SessionPatch.bytes(n);var d=MemoryDiffs.diff(orig,bytes);
     if(!Arrays.equals(bytes,MemoryDiffs.apply(orig,d)))throw new AssertionError(name);
     try(var os=Files.newOutputStream(Path.of(args[1],shortName+".badiff"))){d.serialize(DefaultSerialization.newInstance(),os);}
   }}
 }
}


