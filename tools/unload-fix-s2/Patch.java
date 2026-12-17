import java.nio.file.*;
import java.util.*;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.Op;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;
import static org.objectweb.asm.Opcodes.*;

public final class Patch {
    static ClassNode parse(byte[] bytes) {
        var c = new ClassNode();
        new ClassReader(bytes).accept(c, 0);
        return c;
    }
    static byte[] write(ClassNode c, int flags) {
        var w = new ClassWriter(flags);
        c.accept(w);
        return w.toByteArray();
    }
    static MethodNode method(ClassNode c, String name) {
        var hits = c.methods.stream().filter(m -> m.name.equals(name)).toList();
        if (hits.size() != 1) throw new AssertionError(name);
        return hits.getFirst();
    }
    static List<MethodInsnNode> calls(MethodNode m, String owner, String name, int expected) {
        var hits = new ArrayList<MethodInsnNode>();
        for (var insn : m.instructions)
            if (insn instanceof MethodInsnNode call && owner.equals(call.owner) && name.equals(call.name))
                hits.add(call);
        if (hits.size() != expected) throw new AssertionError(name);
        return hits;
    }

    static final String HOLDER = "net/minecraft/server/level/ChunkHolder";
    static final Map<MethodNode,List<AbstractInsnNode>> inserted=new IdentityHashMap<>();
    static final Map<MethodNode,Integer> stack=new IdentityHashMap<>();
    static void add(MethodNode m, AbstractInsnNode before, AbstractInsnNode... nodes) {
        stack.putIfAbsent(m,m.maxStack);
        m.maxStack=stack.get(m)+6;
        for (var n:nodes) {
            inserted.computeIfAbsent(m,k->new ArrayList<>()).add(n);
            m.instructions.insertBefore(before,n);
        }
    }
    static VarInsnNode self() {return new VarInsnNode(ALOAD,0);}
    static AbstractInsnNode exit(MethodNode m) {
        var list=Arrays.stream(m.instructions.toArray()).filter(n->n.getOpcode()==RETURN).toList();
        if (list.size()!=1) throw new AssertionError(m.name);
        return list.getFirst();
    }
    static final String CALLBACK = "lambda$scheduleUnload$12";
    // Copy existing members from the live Hotai input, including its AccessTransformer flags.
    // A generic diff can replace these with the less accessible flags from the disk JAR.
    record Layout(int header,int fields,int methods,int[] starts,int attributes) {
        static int end(ClassReader cr,int offset) {
            int count=cr.readUnsignedShort(offset+6);
            int p=offset+8;
            for (int j=0;j<count;j++) p+=6+cr.readInt(p+2);
            return p;
        }
        static Layout of(byte[] data) {
            var cr=new ClassReader(data);
            int head=cr.header;
            int fields=head+8+2*cr.readUnsignedShort(head+6);
            int p=fields+2;
            for (int i=0;i<cr.readUnsignedShort(fields);i++) p=end(cr,p);
            int methods=p;
            p+=2;
            int[] starts=new int[cr.readUnsignedShort(methods)+1];
            for (int i=0;i<starts.length-1;i++) {
                starts[i]=p;
                p=end(cr,p);
            }
            starts[starts.length-1]=p;
            return new Layout(head,fields,methods,starts,p);
        }
    }
    static MemoryDiff splice(byte[] base,byte[] patched) {
        var a=Layout.of(base);
        var b=Layout.of(patched);
        // Each row is [start, end) in the original, then [start, end) in the output.
        var edits=new ArrayList<>(Arrays.asList(new int[][]{
            {8,10,8,10}, // constant pool count
            {a.header,a.header,a.header,b.header}, // new constants only
            {a.fields,a.fields+2,b.fields,b.fields+2},
            {a.methods,a.methods+2,b.fields+2+(a.methods-a.fields-2),b.methods+2},
        }));
        int count=a.starts.length-1;
        for (int i=0;i<count;i++) {
            int x=a.starts[i]+8,y=b.starts[i]+8;
            if (!Arrays.equals(base,x,a.starts[i+1],patched,y,b.starts[i+1]))
                edits.add(new int[]{x,a.starts[i+1],y,b.starts[i+1]});
        }
        edits.add(new int[]{a.attributes,a.attributes,b.starts[count],b.attributes});
        var ops=new ArrayList<Op>();
        int x=0,y=0;
        for (var r:edits) {
            if (!Arrays.equals(base,x,r[0],patched,y,r[2])) throw new AssertionError("Unexpected drift at "+x);
            if (r[0]>x) ops.add(new Op(Op.NEXT,r[0]-x,null));
            if (r[1]>r[0]) ops.add(new Op(Op.DELETE,r[1]-r[0],null));
            if (r[3]>r[2]) ops.add(new Op(Op.INSERT,r[3]-r[2],Arrays.copyOfRange(patched,r[2],r[3])));
            x=r[1]; y=r[3];
        }
        if (!Arrays.equals(base,x,base.length,patched,y,patched.length)) throw new AssertionError("class attributes");
        ops.add(new Op(Op.NEXT,base.length-x,null));
        return new MemoryDiff(ops.iterator());
    }
    static void save(Path out,String target,byte[] raw,byte[] base,ClassNode c) throws Exception {
        var writer=new ClassWriter(new ClassReader(base),0);
        c.accept(writer);
        byte[] patched=writer.toByteArray();
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(target, m);
        inserted.forEach((m,nodes)->{
            nodes.forEach(m.instructions::remove);
            m.maxStack=stack.get(m);
        });
        if (!Arrays.equals(write(c,0),base)) throw new AssertionError("unexpected edits");
        Path diff = out.resolve("hotai/"+target+".badiff");
        Path orig = out.resolve("original/"+target+".class");
        Path full = out.resolve("classes/"+target+".class");
        for (var path : List.of(diff, orig, full)) Files.createDirectories(path.getParent());
        Files.write(orig, raw);
        Files.write(full, patched);
        try (var stream = Files.newOutputStream(diff)) {
            splice(base,patched).serialize(DefaultSerialization.newInstance(), stream);
        }
        var replay = new MemoryDiff();
        try (var stream = Files.newInputStream(diff)) {
            replay.deserialize(DefaultSerialization.newInstance(), stream);
        }
        if (!Arrays.equals(patched, MemoryDiffs.apply(base, replay))) throw new AssertionError("badiff mismatch");
        var at=parse(base);
        for (var f:at.fields) f.access=(f.access & ~7)|ACC_PUBLIC;
        for (var fn:at.methods) fn.access=(fn.access & ~7)|ACC_PUBLIC;
        var result=parse(MemoryDiffs.apply(write(at,0),replay));
        for (int i=0;i<at.fields.size();i++)
            if (at.fields.get(i).access!=result.fields.get(i).access) throw new AssertionError("field access");
        for (int i=0;i<at.methods.size();i++)
            if (at.methods.get(i).access!=result.methods.get(i).access) throw new AssertionError("method access");
        System.out.println("PASS: ASM and Hotai roundtrip: "+target);
    }
}
