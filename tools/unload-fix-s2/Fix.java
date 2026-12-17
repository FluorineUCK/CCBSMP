import java.nio.file.Path;
import java.util.jar.JarFile;
import org.objectweb.asm.tree.*;
import static org.objectweb.asm.Opcodes.*;

public final class Fix {
    static final String MAP = "it/unimi/dsi/fastutil/longs/Long2ObjectLinkedOpenHashMap";
    static FieldInsnNode field(ClassNode c,String name) {
        var desc="L"+MAP+";";
        if (c.fields.stream().noneMatch(f->name.equals(f.name) && desc.equals(f.desc) && (f.access&ACC_STATIC)==0))
            throw new AssertionError(name);
        return new FieldInsnNode(GETFIELD,c.name,name,desc);
    }
    static MethodInsnNode lookup() {
        return new MethodInsnNode(INVOKEVIRTUAL,MAP,"get","(J)Ljava/lang/Object;",false);
    }
    static void guard(ClassNode c) {
        var m=Patch.method(c,Patch.CALLBACK);
        var ready=Patch.calls(m,Patch.HOLDER,"isReadyForSaving",1).getFirst();
        var retry=Patch.calls(m,c.name,"scheduleUnload",1).getFirst();
        var first=retry.getPrevious().getPrevious().getPrevious();
        if (!m.desc.equals("(L"+Patch.HOLDER+";J)V") || (m.access&ACC_STATIC)!=0
                || !ready.desc.equals("()Z") || !(ready.getNext() instanceof JumpInsnNode branch)
                || branch.getOpcode()!=IFNE || !retry.desc.equals("(JL"+Patch.HOLDER+";)V")
                || m.instructions.indexOf(first)<=m.instructions.indexOf(branch)
                || m.instructions.indexOf(retry)>=m.instructions.indexOf(branch.label)
                || !(first instanceof VarInsnNode self) || self.getOpcode()!=ALOAD || self.var!=0
                || !(first.getNext() instanceof VarInsnNode pos) || pos.getOpcode()!=LLOAD || pos.var!=2
                || !(retry.getPrevious() instanceof VarInsnNode h) || h.getOpcode()!=ALOAD || h.var!=1
                || !(retry.getNext() instanceof JumpInsnNode end) || end.getOpcode()!=GOTO)
            throw new AssertionError("unexpected scheduleUnload callback");
        var next=end.label.getNext();
        while (next.getOpcode()<0) next=next.getNext();
        if (next!=Patch.exit(m)) throw new AssertionError("not a direct return");
        // Only the not-ready branch reaches this site. A fresh pending entry takes
        // precedence; without it, skip only if the very same holder is active again.
        var keep=new LabelNode();
        Patch.add(m,first,
            Patch.self(),field(c,"pendingUnloads"),new VarInsnNode(LLOAD,2),lookup(),
            new JumpInsnNode(IFNONNULL,keep),
            Patch.self(),field(c,"updatingChunkMap"),new VarInsnNode(LLOAD,2),lookup(),
            new VarInsnNode(ALOAD,1),new JumpInsnNode(IF_ACMPEQ,end.label),
            keep,new FrameNode(F_SAME,0,null,0,null));
        // The original scheduleUnload(this, long, holder) already needs four slots.
        m.maxStack=Patch.stack.get(m);
    }
    public static void main(String[] args) throws Exception {
        String target=args[2];
        try(var jar=new JarFile(args[0])) {
            var raw=jar.getInputStream(jar.getJarEntry(target+".class")).readAllBytes();
            var c=Patch.parse(raw);
            if (!target.equals(c.name)) throw new AssertionError(target);
            var base=Patch.write(c,0);
            guard(c);
            Patch.save(Path.of(args[1]),target,raw,base,c);
        }
    }
}
