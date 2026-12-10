import { B, R, S } from "./draw.js";

// q(track, id, rest): the fields every question here shares; fu is [[question, answer], ...]
const q = (track, id, { fu, ...o }) => ({ id: `java-${track}-${id}`, track, lang: "java", src: "bank", ...o, fu: fu.map((f) => f[0]), fa: fu.map((f) => f[1]) });

export const ITEMS = [
  /* ---------------- Multithreading ---------------- */
  q("conc", "lifecycle", {
    question: "What states can a Java thread be in, and how does it move between them?",
    short: "A thread starts as `NEW`, becomes `RUNNABLE` when you call `start()`, and ends as `TERMINATED`. While alive it can pause in three ways: `BLOCKED` (waiting for a `synchronized` lock), `WAITING` (waiting for another thread, e.g. `join()` or `wait()`) and `TIMED_WAITING` (the same with a time limit, e.g. `sleep()`).",
    why: "Think of a worker: hired, ready or working, queuing for the only key, waiting for a colleague to call, napping with an alarm, gone home. These names are what you read in a thread dump, so they tell you *why* a thread is stuck.",
    trap: "Saying there is a `RUNNING` state. Java has only `RUNNABLE`, which covers both running on a CPU and waiting for a turn.",
    code: `public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() ->
            System.out.println(Thread.currentThread().getState()));
        System.out.println(t.getState());
        t.start();
        t.join();
        System.out.println(t.getState());
    }
}`,
    out: ["NEW", "RUNNABLE", "TERMINATED"],
    fu: [
      ["What is the difference between a process and a thread?", "A process is a running program with its own memory. Threads live inside a process and share its heap, but each has its own stack. Sharing makes threads cheap to communicate and easy to break."],
      ["What happens if you call `run()` instead of `start()`?", "No new thread. `run()` is an ordinary method call on the current thread."],
      ["Can you start a thread twice?", "No. The second `start()` throws `IllegalThreadStateException`, even after the thread has finished."],
    ],
  }),
  q("conc", "synchronized", {
    question: "How does `synchronized` work? What exactly gets locked?",
    short: "Every Java object has a built-in lock called its **monitor**. `synchronized` means: take that object's monitor, run the block, release it, even if an exception is thrown. An instance method locks `this`; a static method locks the `Class` object.",
    why: "It is a toilet with one key. The key belongs to an object, not to the code, so two threads only wait for each other if they ask for the **same object's** key.",
    trap: "Thinking `synchronized` locks the method or the data. Two threads can run the same synchronized method at once on two different objects, and unsynchronized code can still touch the fields.",
    code: `public class Main {
    static int count = 0;
    static final Object lock = new Object();

    public static void main(String[] args) throws InterruptedException {
        Runnable r = () -> {
            for (int i = 0; i < 10_000; i++) {
                synchronized (lock) { count++; }
            }
        };
        Thread a = new Thread(r), b = new Thread(r);
        a.start(); b.start();
        a.join();  b.join();
        System.out.println(count);
    }
}`,
    out: ["20000"],
    fu: [
      ["Is the lock reentrant?", "Yes. A thread that holds a monitor can take it again, so one synchronized method can call another on the same object."],
      ["Can a `static synchronized` method and an instance one run at the same time?", "Yes. One locks the `Class` object, the other locks the instance. They are different monitors."],
      ["Why lock on a private final object instead of `this`?", "Nobody outside the class can take your lock, so outside code cannot block you or deadlock with you."],
    ],
  }),
  q("conc", "volatile", {
    question: "What does `volatile` do? When is it not enough?",
    short: "`volatile` guarantees **visibility**: when one thread writes the variable, other threads that read it afterwards see the new value, plus everything the writer did before it. It does **not** make `count++` safe, because that is three steps: read, add, write.",
    why: "Without it, a thread may keep using its own copy (the JIT can hold the value in a CPU register), like reading an old printout instead of the shared whiteboard. A loop on a plain `boolean stop` flag can then run forever.",
    trap: "Saying `volatile` makes a variable thread-safe. It fixes seeing stale values, not two threads updating at the same time.",
    code: `public class Main {
    static volatile boolean stop = false;

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            while (!stop) { }          // without volatile this may never exit
            System.out.println("worker stopped");
        });
        worker.start();
        stop = true;                   // the worker is guaranteed to see this
        worker.join();
        System.out.println("done");
    }
}`,
    out: ["worker stopped", "done"],
    fu: [
      ["What does happens-before mean?", "A guarantee that what one thread did is visible to another. A volatile write happens-before every later read of that variable; so does releasing a lock before the next thread takes it."],
      ["Why does double-checked locking need `volatile`?", "Without it, another thread can see the reference before the object's fields are written, and use a half-built object."],
      ["Does `synchronized` also give visibility?", "Yes, for threads that lock the same monitor. It gives visibility and mutual exclusion; `volatile` gives only visibility and ordering."],
    ],
  }),
  q("conc", "race-cas", {
    question: "What is a race condition, and how do atomic classes like `AtomicInteger` fix it without a lock?",
    short: "A race condition is when the result depends on which thread gets there first. `count++` is read, add, write, so two threads can both read 5 and both write 6. `AtomicInteger` uses **compare-and-swap** (CAS): \"set it to 6 only if it is still 5, otherwise tell me and I will retry\".",
    why: "It is like editing a shared document that rejects your save if someone else saved first: you reload and redo your change. Nobody waits for a lock, and no update is lost.",
    trap: "Using two atomic calls in a row, such as `if (a.get() < 10) a.incrementAndGet();`. Each call is atomic, the pair is not. Use `updateAndGet` or a lock.",
    code: `import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger count = new AtomicInteger();
        Runnable r = () -> {
            for (int i = 0; i < 10_000; i++) count.incrementAndGet();
        };
        Thread a = new Thread(r), b = new Thread(r);
        a.start(); b.start();
        a.join();  b.join();
        System.out.println(count.get());

        System.out.println(count.compareAndSet(5, 0));      // value is not 5
        System.out.println(count.compareAndSet(20000, 0));  // value matches
    }
}`,
    out: ["20000", "false", "true"],
    fu: [
      ["When is a lock better than CAS?", "When several variables must change together, or when contention is so high that threads keep failing and retrying."],
      ["What is `LongAdder` for?", "A counter that many threads update often. It spreads the count over several cells to reduce clashes, and adds them up when you call `sum()`."],
      ["What is the ABA problem?", "A value goes from A to B and back to A, so CAS thinks nothing changed. `AtomicStampedReference` adds a version number to catch it."],
    ],
  }),
  q("conc", "deadlock", {
    question: "What is a deadlock, and how do you prevent one?",
    short: "Two threads each hold a lock the other one needs, so both wait forever. The usual fix is **lock ordering**: every thread takes the locks in the same order. You can also use `tryLock` with a timeout, or hold only one lock at a time.",
    why: "Two people share one knife and one fork: one grabs the knife, the other the fork, and each waits for the other to put theirs down. In a bank transfer, A to B locks A then B while B to A locks B then A. Sorting by account id means both lock the smaller id first, so a cycle cannot form.",
    trap: "Saying you can fix it with `volatile` or by making methods `synchronized`. More locking usually creates more deadlocks; the fix is the **order** of locking.",
    code: `public class Main {
    static class Account {
        final int id; int balance = 100;
        Account(int id) { this.id = id; }
    }

    static void transfer(Account from, Account to, int amount) {
        Account first = from.id < to.id ? from : to;    // always lock
        Account second = first == from ? to : from;     // smaller id first
        synchronized (first) {
            synchronized (second) {
                from.balance -= amount;
                to.balance += amount;
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(1), b = new Account(2);
        Thread x = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(a, b, 1); });
        Thread y = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(b, a, 1); });
        x.start(); y.start(); x.join(); y.join();
        System.out.println(a.balance + " " + b.balance);
    }
}`,
    out: ["100 100"],
    fu: [
      ["How do you find a deadlock in production?", "Take a thread dump with `jstack <pid>` or `jcmd <pid> Thread.print`. It reports the deadlock and shows who holds and who wants each lock."],
      ["Which conditions must all be true for a deadlock?", "Exclusive locks, holding one while waiting for another, no way to take a lock away, and a circular wait. Break any one and it cannot happen."],
      ["What is the difference between deadlock and livelock?", "In a deadlock threads are stuck waiting. In a livelock they stay busy reacting to each other but make no progress."],
    ],
  }),
  q("conc", "wait-notify", {
    question: "How do `wait()` and `notify()` work, and what would you use instead today?",
    short: "Inside a `synchronized` block, `wait()` **releases the lock** and sleeps; another thread changes something and calls `notify()` or `notifyAll()` to wake it. Always call `wait()` in a `while` loop that rechecks the condition. In real code I use `BlockingQueue`, `CountDownLatch` or `CompletableFuture` instead.",
    why: "It is waiting at a restaurant: you step aside (release the counter) until your number is called, then check it really is yours. A `BlockingQueue` does all of this for you: `put` waits when it is full, `take` waits when it is empty.",
    trap: "Using `if` instead of `while` around `wait()`. A thread can wake up with the condition still false, either spuriously or because another thread got there first.",
    code: `import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < 3; i++) System.out.println("took " + queue.take());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        consumer.start();

        for (int i = 1; i <= 3; i++) queue.put(i);   // waits while full
        consumer.join();
    }
}`,
    out: ["took 1", "took 2", "took 3"],
    fu: [
      ["What is the difference between `sleep()` and `wait()`?", "`sleep` keeps any locks it holds and wakes after the time. `wait` releases the object's lock and must be called while holding it."],
      ["`notify` or `notifyAll`?", "`notifyAll` unless every waiter is waiting for the same thing and one is enough. `notify` can wake the wrong thread and leave the right one asleep."],
      ["`CountDownLatch` or `CyclicBarrier`?", "A latch lets threads wait until a count reaches zero, once. A barrier makes a group wait for each other and can be reused."],
    ],
  }),
  q("conc", "executor", {
    question: "Why use an `ExecutorService`, and how do you decide the thread pool size?",
    short: "It reuses a fixed set of threads for many tasks, so you don't pay to create a thread each time and you cap how many run at once. For **CPU-bound** work use about as many threads as cores. For **I/O-bound** work use more, because threads spend most of their time waiting, then confirm with a load test.",
    why: "A kitchen with 8 stoves gains nothing from 100 cooks who all need a stove. But if cooks mostly wait for deliveries, you can use more. A starting formula: `cores * (1 + wait time / compute time)`. With 8 cores, 90 ms waiting and 10 ms computing, that is 80.",
    trap: "Using `Executors.newFixedThreadPool` in a service without thinking: its queue is **unbounded**, so under overload tasks pile up until memory runs out.",
    code: `import java.util.List;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            List<Callable<Integer>> tasks = List.of(() -> 1, () -> 4, () -> 9);
            int sum = 0;
            for (Future<Integer> f : pool.invokeAll(tasks)) sum += f.get();
            System.out.println(sum);
        }   // close() waits for tasks to finish (Java 19+)
    }
}`,
    out: ["14"],
    fu: [
      ["`submit` or `execute`?", "`execute` returns nothing and an exception goes to the thread's uncaught handler. `submit` returns a `Future`, and the exception stays hidden until you call `get()`."],
      ["How do you shut a pool down?", "`shutdown()` finishes queued tasks and accepts no new ones; then `awaitTermination`. `shutdownNow()` interrupts running tasks and returns the queued ones."],
      ["Why can a bigger pool make things slower?", "More context switching and memory, and more pressure on whatever the threads share, such as a database with 20 connections."],
    ],
  }),
  q("conc", "pool-full", {
    question: "What happens when you submit a task to a thread pool and all its threads are busy?",
    short: "A `ThreadPoolExecutor` fills in this order: **core threads**, then the **queue**, then extra threads up to **max**, and then it **rejects** the task. The default policy, `AbortPolicy`, throws `RejectedExecutionException`.",
    why: "A restaurant seats you at a regular table, otherwise you wait in line; only when the line is full do they bring out extra tables; when those are full too, you are turned away. So with an unbounded queue, `max` is never used.",
    trap: "Believing the pool grows to `max` before queuing. It queues first.",
    code: `import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        var pool = new ThreadPoolExecutor(1, 2, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(1));     // core 1, max 2, queue 1
        var gate = new CountDownLatch(1);
        Runnable slow = () -> {
            try { gate.await(); } catch (InterruptedException e) { }
        };

        for (int i = 1; i <= 4; i++) {
            try {
                pool.execute(slow);
                System.out.println(i + ": threads=" + pool.getPoolSize()
                        + " queued=" + pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                System.out.println(i + ": rejected");
            }
        }
        gate.countDown();
        pool.shutdown();
    }
}`,
    out: ["1: threads=1 queued=0", "2: threads=1 queued=1", "3: threads=2 queued=1", "4: rejected"],
    fu: [
      ["What other rejection policies exist?", "`CallerRunsPolicy` runs the task on the submitting thread, `DiscardPolicy` drops it silently, `DiscardOldestPolicy` drops the oldest queued task."],
      ["Why is `CallerRunsPolicy` useful?", "It slows the producer down, because it is busy running the task instead of submitting more. That is simple back-pressure."],
      ["What is risky about `newCachedThreadPool`?", "It has no queue capacity and no practical thread limit, so a burst of slow tasks can create thousands of threads."],
    ],
  }),
  q("conc", "completablefuture", {
    question: "You need data from two services and then a third call that uses the result. How do you write that with `CompletableFuture`?",
    short: "Start both calls with `supplyAsync`, merge them with `thenCombine`, then chain the dependent call with `thenCompose`. Handle failures with `exceptionally`. Use `thenApply` for a plain transformation and `thenCompose` when the next step returns another future.",
    why: "It is a recipe card: \"when the rice and the curry are both ready, plate them, then call a courier\". You describe the steps, and no thread sits blocked between them. `thenApply` is like `map`, `thenCompose` is like `flatMap`.",
    trap: "Calling `get()` or `join()` after each step, which makes the calls run one after another. Also running blocking I/O on the default common pool; pass your own executor.",
    code: `import java.util.concurrent.CompletableFuture;

public class Main {
    static CompletableFuture<String> charge(int total) {
        return CompletableFuture.supplyAsync(() -> "paid " + total);
    }

    public static void main(String[] args) {
        var price = CompletableFuture.supplyAsync(() -> 100);
        var tax = CompletableFuture.supplyAsync(() -> 18);

        String result = price
                .thenCombine(tax, Integer::sum)   // needs both
                .thenCompose(Main::charge)        // next async call
                .exceptionally(e -> "failed")     // fallback
                .join();

        System.out.println(result);
    }
}`,
    out: ["paid 118"],
    fu: [
      ["How do you wait for many futures?", "`CompletableFuture.allOf(...)` completes when all do; `anyOf` when the first does. `allOf` returns no values, so you read them from the original futures."],
      ["Which thread runs `thenApply`?", "The thread that completed the previous stage, or the caller if it was already done. `thenApplyAsync` hands it to a pool."],
      ["How do you add a timeout?", "`orTimeout(2, TimeUnit.SECONDS)` fails the future; `completeOnTimeout(value, ...)` supplies a default. Both are Java 9+."],
    ],
  }),
  q("conc", "reentrantlock", {
    question: "When would you use `ReentrantLock` instead of `synchronized`?",
    short: "When I need something `synchronized` cannot do: **try** for the lock and give up (`tryLock`, with a timeout), stop waiting when interrupted (`lockInterruptibly`), fairness, or several wait conditions. Otherwise `synchronized` is simpler and releases the lock for you.",
    why: "`synchronized` is a door that closes itself, but if it is locked you must stand there until it opens. `ReentrantLock` lets you knock, wait five seconds and walk away. The price is that you must close it yourself.",
    trap: "Forgetting `unlock()` in a `finally` block. One exception and the lock is held forever.",
    code: `import java.util.concurrent.locks.ReentrantLock;

public class Main {
    static final ReentrantLock lock = new ReentrantLock();

    static void attempt() {
        if (lock.tryLock()) {
            try {
                System.out.println("got the lock");
            } finally {
                lock.unlock();
            }
        } else {
            System.out.println("busy, doing something else");
        }
    }

    public static void main(String[] args) throws InterruptedException {
        lock.lock();
        Thread t = new Thread(Main::attempt);
        t.start(); t.join();        // main still holds the lock
        lock.unlock();
        attempt();
    }
}`,
    out: ["busy, doing something else", "got the lock"],
    fu: [
      ["What does \"reentrant\" mean?", "The thread that holds the lock can take it again. It must unlock the same number of times."],
      ["What is a `ReadWriteLock`?", "Many readers can hold it together, a writer holds it alone. It helps when reads are far more common than writes."],
      ["What does a fair lock cost?", "It hands the lock to the longest-waiting thread, which prevents starvation but lowers throughput."],
    ],
  }),
  q("conc", "threadlocal", {
    question: "What is `ThreadLocal`, and what can go wrong with it in a web application?",
    short: "A `ThreadLocal` gives each thread its own copy of a value, often the current user or request id. In a server, threads come from a pool and are **reused**, so a value you don't `remove()` is still there for the next request. It also stays in memory as long as the thread lives.",
    why: "It is a locker assigned to a worker, not to a customer. If you leave your wallet in it, the next customer that worker serves can find it. So: set it, use it, and `remove()` it in `finally`.",
    trap: "Setting the value and never removing it. The symptom is nasty: user B occasionally sees user A's data.",
    code: `import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> USER = new ThreadLocal<>();

    public static void main(String[] args) throws Exception {
        try (var pool = Executors.newFixedThreadPool(1)) {
            pool.submit(() -> USER.set("alice")).get();   // request 1 forgets remove()
            pool.submit(() -> System.out.println("request 2 sees " + USER.get())).get();
            pool.submit(() -> USER.remove()).get();
            pool.submit(() -> System.out.println("request 3 sees " + USER.get())).get();
        }
    }
}`,
    out: ["request 2 sees alice", "request 3 sees null"],
    fu: [
      ["Where have you seen it used?", "Spring Security's `SecurityContextHolder`, logging's MDC, and Spring's current transaction are all thread-local by default."],
      ["Does the value follow a task into another thread, such as with `@Async`?", "No. The other thread has its own copy. You must pass it explicitly or copy it, for example with a Spring `TaskDecorator`."],
      ["What is the newer alternative?", "Scoped values (`ScopedValue`, final in Java 25): an immutable value visible only for the duration of one call, so there is nothing to forget to remove."],
    ],
  }),
  q("conc", "virtual-threads", {
    question: "What are virtual threads, and when would you use them?",
    short: "Virtual threads (Java 21) are very cheap threads managed by the JVM. When one blocks on I/O, it steps off its real OS thread (the **carrier**) so another can use it. They suit apps with many tasks that mostly **wait**; they do not make CPU work faster.",
    why: "A waiter who takes your order and then serves other tables while the kitchen cooks, instead of standing at yours. So you can write plain blocking code, one thread per request, and still handle thousands of requests.",
    trap: "Putting virtual threads in a pool to limit them. Create a new one per task; to limit access to a database or API, use a `Semaphore`.",
    code: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) {
        AtomicInteger done = new AtomicInteger();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                executor.submit(() -> {
                    try { Thread.sleep(10); } catch (InterruptedException e) { }
                    done.incrementAndGet();
                });
            }
        }   // waits for all of them
        System.out.println(done.get());
    }
}`,
    out: ["10000"],
    fu: [
      ["What is pinning?", "A virtual thread that cannot leave its carrier while blocked. In Java 21 to 23 this happened when blocking inside `synchronized`; Java 24 fixed that. Blocking inside native code can still pin."],
      ["How do you turn them on in Spring Boot?", "`spring.threads.virtual.enabled=true` (Spring Boot 3.2+, on Java 21+)."],
      ["What problem can appear after switching?", "The old thread pool was also a limit. Without it, thousands of requests hit the database at once and wait for connections."],
    ],
  }),

  /* ---------------- JVM & memory ---------------- */
  q("jvm", "class-loading", {
    question: "How does the JVM load a class?",
    short: "Three stages: **load** (find the `.class` bytes), **link** (verify them, give static fields default values, resolve references) and **initialize** (run static initializers). It happens lazily, on first real use. Class loaders ask their **parent first**: application, then platform, then bootstrap.",
    why: "Like a library that fetches a book only when someone asks for it, and checks head office before using its own copy. Parent-first means your own `java.lang.String` can never replace the real one.",
    trap: "Saying all classes are loaded at startup, or that static blocks run when you create the first object only. A static method call or static field access triggers them too.",
    code: `public class Main {
    static class Config {
        static final String NAME = "app";     // compile-time constant
        static int port = 8080;
        static { System.out.println("Config initialized"); }
    }

    public static void main(String[] args) {
        System.out.println("start");
        System.out.println(Config.NAME);      // copied in by the compiler
        System.out.println(Config.port);      // first real use
    }
}`,
    out: ["start", "app", "Config initialized", "8080"],
    fu: [
      ["`ClassNotFoundException` or `NoClassDefFoundError`?", "The first: you asked for a class by name (`Class.forName`) and it was not found. The second: the JVM needed a class that your code was compiled against and could not load it, often a missing jar or a failed static initializer."],
      ["Why is a Java app slow just after startup?", "Classes are still loading and code is interpreted. The JIT compiles the busy methods after they have run many times, so speed climbs during warm-up."],
      ["Can the same class be loaded twice?", "Yes, by two different class loaders. The JVM treats them as two different types. Application servers use this to isolate apps."],
    ],
  }),
  q("jvm", "gc-generations", {
    question: "How is the heap divided for garbage collection, and which collector would you choose?",
    short: "New objects go in the **young generation**, in an area called Eden; those that survive a few collections move to the **old generation**. I keep the default, **G1**, unless measurements say otherwise: **ZGC** when I need very short pauses, **Parallel** when only total throughput matters.",
    why: "Most objects die young, like takeaway cups. Emptying the bin by the counter often is cheap because almost everything in it is rubbish; you clear out the storeroom (old generation) much less often.",
    trap: "Tuning GC flags before measuring. Look at GC logs first; the problem is often code that allocates or holds too much.",
    fu: [
      ["What are survivor spaces for?", "Objects that survive a young collection are copied between two survivor areas. After surviving enough times they are promoted to old."],
      ["What is a stop-the-world pause?", "All application threads are paused so the collector can work safely. Collectors differ mainly in how long these pauses are."],
      ["Which flags do you actually set?", "Maximum heap (`-Xmx` or `-XX:MaxRAMPercentage` in a container), GC logging with `-Xlog:gc*`, and the collector, e.g. `-XX:+UseZGC`."],
    ],
  }),
  q("jvm", "memory-leak", {
    question: "Your service throws `OutOfMemoryError` in production. How do you find the cause?",
    short: "Read the error message to see **which** memory ran out. Check whether usage after each GC keeps climbing, which means a leak. Then take a **heap dump**, open it in a tool like Eclipse MAT, find what holds the most memory, and follow the chain of references back to the code that keeps it.",
    why: "Java cannot free an object that is still referenced, even if you will never use it again. A leak is a cupboard you keep adding to and never clear: typically a `static` map used as a cache, a `ThreadLocal` not removed, or listeners never unregistered.",
    trap: "Just raising `-Xmx`. With a leak that only delays the crash.",
    code: `# have the JVM save a dump when it crashes
java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp -jar app.jar

# or look at a running process
jcmd <pid> GC.class_histogram          # which classes use the most
jcmd <pid> GC.heap_dump /tmp/heap.hprof`,
    fu: [
      ["Leak or just too small a heap?", "Watch memory left after full GC. A flat line near the limit means the app needs more; a line that keeps rising means a leak."],
      ["What does `OutOfMemoryError: Metaspace` mean?", "Too much class metadata, usually from generating classes at run time or class loaders that are never released."],
      ["The container is killed but Java threw no error. Why?", "The whole process exceeded the container limit. The heap is only part of it: thread stacks, metaspace and direct buffers count too."],
    ],
  }),
  q("jvm", "stackoverflow-oom", {
    question: "What is the difference between `StackOverflowError` and `OutOfMemoryError`?",
    short: "`StackOverflowError` means **one thread's stack** is full, almost always because of recursion that never stops. `OutOfMemoryError` usually means the **heap** is full: the garbage collector cannot free enough room for a new object.",
    why: "The stack is a pile of plates, one per method call; stack too high and it tops out. The heap is the shared warehouse for objects; fill it with things you still hold and nothing new fits.",
    trap: "Fixing a stack overflow by increasing the heap (`-Xmx`). Stack size is `-Xss`, and the real fix is usually the recursion.",
    code: `public class Main {
    static void forever() { forever(); }      // no base case

    public static void main(String[] args) {
        try {
            forever();
        } catch (StackOverflowError e) {
            System.out.println("stack full");
        }
        try {
            var hoard = new java.util.ArrayList<long[]>();
            while (true) hoard.add(new long[1_000_000]);  // keep every one
        } catch (OutOfMemoryError e) {
            System.out.println("heap full");
        }
    }
}`,
    out: ["stack full", "heap full"],
    fu: [
      ["Can you catch these errors?", "Yes, they are `Throwable`s, but you normally shouldn't. After an `OutOfMemoryError` the application may be in a broken state; it is safer to restart."],
      ["How do you fix deep but legitimate recursion?", "Rewrite it as a loop with your own stack (`ArrayDeque`), which lives on the heap. Java does not optimise tail calls."],
      ["What does `unable to create native thread` mean?", "The OS refused a new thread: too many threads or no native memory for their stacks. Usually threads are being created without a limit."],
    ],
  }),
];

/* ---------------- diagrams ---------------- */
const E = (from, to, label, x = {}) => ({ from, to, label, ...x });
const G = (cols, rows, nodes, edges = []) => ({ grid: [cols, rows], nodes, edges });
const W = { w: 140 };
const lit = { lit: true, w: 140 };

const lifecycle = (() => {
  const nw = (x = W) => B("new", [0, 0], "NEW", "created", "neutral", x);
  const run = (x = W) => B("run", [1, 0], "RUNNABLE", "running or ready", "stack", x);
  const end = (x = W) => B("end", [2, 0], "TERMINATED", "run() finished", "dead", x);
  const blk = (x = W) => B("blk", [0, 1], "BLOCKED", "wants a lock", "engine", x);
  const wt = (x = W) => B("wt", [1, 1], "WAITING", "wait, join", "meta", x);
  const tw = (x = W) => B("tw", [2, 1], "TIMED_WAITING", "sleep(ms)", "meta", x);
  return {
    legend: [["stack", "Can run"], ["engine", "Waiting for lock"], ["meta", "Waiting"], ["dead", "Finished"]],
    steps: [
      S("Start", "start() makes it runnable", "A new thread object does nothing until `start()`.", G(3, 2, [nw(), run(lit)], [E("new", "run", "start()", { flow: true })])),
      S("Finish", "It ends when run() returns", "Once `TERMINATED`, it can never be started again.", G(3, 2, [nw(), run(), end(lit)], [E("new", "run", "start()"), E("run", "end", "done", { flow: true })])),
      S("Blocked", "Waiting for a synchronized lock", "Another thread holds the monitor. This one moves back to `RUNNABLE` when it gets the lock.", G(3, 2, [nw(), run(), end(), blk(lit)], [E("new", "run"), E("run", "end"), E("run", "blk", "no lock", { flow: true })])),
      S("Waiting", "Waiting for a signal or a timer", "`wait()` and `join()` wait for another thread. `sleep(ms)` and the timed versions wake by themselves.", G(3, 2, [nw(), run(), end(), blk(), wt(lit), tw(lit)], [E("new", "run"), E("run", "end"), E("run", "blk"), E("run", "wt", "wait()", { flow: true }), E("run", "tw", "sleep()", { flow: true })]), { key: "Only RUNNABLE can use a CPU." }),
    ],
  };
})();

const monitor = (() => {
  const t1 = (note, x) => B("t1", [0, 0], "Thread 1", note, "stack", x);
  const t2 = (note, x) => B("t2", [0, 1], "Thread 2", note, "stack", x);
  const obj = (owner) => B("obj", [1.5, 0.5], "account", "one monitor", "heap", { w: 170, rows: [R("", "owner", owner, { hot: true })] });
  return {
    legend: [["stack", "Thread"], ["heap", "Object + lock"]],
    steps: [
      S("Object", "Every object has one lock", "It is called the **monitor**. Right now nobody owns it.", G(3, 2, [obj("none")])),
      S("Enter", "Thread 1 takes the lock", "Entering `synchronized (account)` makes Thread 1 the owner.", G(3, 2, [t1("inside block", lit), obj("T1")], [E("t1", "obj", "holds", { flow: true })])),
      S("Wait", "Thread 2 must wait", "It asks for the same monitor, so it is `BLOCKED`.", G(3, 2, [t1("inside block", W), t2("BLOCKED", lit), obj("T1")], [E("t1", "obj", "holds"), E("t2", "obj", "waits", { flow: true })])),
      S("Release", "Leaving the block hands it over", "Thread 1 exits (normally or by exception), the lock is free, and Thread 2 gets it.", G(3, 2, [t1("left block", W), t2("inside block", lit), obj("T2")], [E("t2", "obj", "holds", { flow: true })]), { key: "Same object = same lock. Different objects = no waiting." }),
    ],
  };
})();

const visibility = (() => {
  const w = (x = W) => B("w", [0, 0], "Main thread", "stop = true", "stack", x);
  const r = (note, x = W) => B("r", [2, 0], "Worker", note, "stack", x);
  const mem = (v, x = {}) => B("mem", [1, 1], "Main memory", "shared", "heap", { w: 150, ...x, rows: [R("", "stop", v)] });
  const copy = (v, x = W) => B("copy", [2, 1], "Worker's copy", "register/cache", "dead", { ...x, rows: [R("", "stop", v)] });
  return {
    legend: [["stack", "Thread"], ["heap", "Shared memory"], ["dead", "Stale copy"]],
    steps: [
      S("Shared", "Both threads use one flag", "The worker loops `while (!stop)`.", G(3, 2, [w(), r("while (!stop)"), mem("false", { lit: true })], [E("r", "mem", "reads")])),
      S("Stale", "Without volatile, it may not look again", "The worker is allowed to keep its own copy. Main changes `stop`, the worker still sees `false` and loops forever.", G(3, 2, [w(lit), r("still looping", lit), mem("true"), copy("false", lit)], [E("w", "mem", "writes", { flow: true }), E("r", "copy", "reads")])),
      S("volatile", "volatile forces a fresh read", "Every read sees the latest write, so the loop ends.", G(3, 2, [w(), r("loop ends", lit), mem("true", { lit: true })], [E("w", "mem", "writes"), E("r", "mem", "reads", { flow: true })]), { key: "volatile = visibility, not atomicity." }),
    ],
  };
})();

const cas = (() => {
  const a = (note, x = W) => B("a", [0, 0], "Thread A", note, "stack", x);
  const b = (note, x = W) => B("b", [0, 1], "Thread B", note, "stack", x);
  const c = (v, x = {}) => B("c", [1.5, 0.5], "count", "shared", "heap", { w: 150, ...x, rows: [R("int", "value", v, { hot: true })] });
  const both = (la, lb) => [E("a", "c", la, { flow: true }), E("b", "c", lb, { flow: true })];
  return {
    legend: [["stack", "Thread"], ["heap", "Shared value"]],
    steps: [
      S("Read", "Both threads read 5", "`count++` starts with a read. Nothing stops both reading the same value.", G(3, 2, [a("read 5", lit), b("read 5", lit), c("5")], both("read", "read"))),
      S("Lost", "Both write 6: one update is lost", "Two increments ran, but the value only went up by one. That is a race condition.", G(3, 2, [a("writes 6", lit), b("writes 6", lit), c("6", { lit: true })], both("6", "6")), { key: "count++ is read, add, write." }),
      S("CAS wins", "CAS: A swaps 5 for 6", "Start again from 5. `compareAndSet(5, 6)` checks and writes in one CPU step. A succeeds.", G(3, 2, [a("CAS(5,6) ok", lit), b("read 5"), c("6", { lit: true })], [E("a", "c", "swap", { flow: true })])),
      S("Retry", "B fails, rereads and retries", "B expected 5 but found 6, so nothing is written. It reads 6 and writes 7.", G(3, 2, [a("done"), b("CAS(6,7) ok", lit), c("7", { lit: true })], [E("b", "c", "retry", { flow: true })]), { key: "Only write if nobody else changed it." }),
    ],
  };
})();

const deadlock = (() => {
  const t1 = (note, x = W) => B("t1", [0, 0], "Thread 1", note, "stack", x);
  const t2 = (note, x = W) => B("t2", [2, 1], "Thread 2", note, "stack", x);
  const a = (x = W) => B("a", [2, 0], "Lock A", "", "heap", x);
  const b = (x = W) => B("b", [0, 1], "Lock B", "", "heap", x);
  const holds = [E("t1", "a", "holds"), E("t2", "b", "holds")];
  return {
    legend: [["stack", "Thread"], ["heap", "Lock"]],
    steps: [
      S("Hold", "Each thread takes one lock", "Thread 1 locks A. Thread 2 locks B.", G(3, 2, [t1("has A", lit), a(), b(), t2("has B", lit)], holds)),
      S("Cycle", "Each now wants the other one", "Neither will let go until it gets the second lock. Draw the circle: that is the deadlock.", G(3, 2, [t1("wants B", lit), a(), b(), t2("wants A", lit)], [...holds, E("t1", "b", "wants", { flow: true }), E("t2", "a", "wants", { flow: true })]), { key: "A circle of waiting = deadlock." }),
      S("Order", "Fix: everyone locks A first", "Thread 2 now waits for A **before** taking anything, so Thread 1 can get B, finish and release both.", G(3, 2, [t1("has A and B", lit), a(), b(), t2("waits for A")], [E("t1", "a", "holds"), E("t1", "b", "holds"), E("t2", "a", "waits", { flow: true })]), { key: "Same lock order everywhere: no circle." }),
    ],
  };
})();

const poolFill = (() => {
  const task = B("task", [0, 0.5], "New task", "execute()", "neutral", W);
  const core = (note, x = W) => B("core", [1.2, 0], "1. Core threads", note, "pool", x);
  const queue = (note, x = W) => B("q", [2.4, 0], "2. Queue", note, "heap", x);
  const max = (note, x = W) => B("max", [1.2, 1], "3. Extra threads", note, "pool", x);
  const rej = (x = W) => B("rej", [2.4, 1], "4. Reject", "throws", "dead", x);
  return {
    legend: [["pool", "Threads"], ["heap", "Queue"], ["dead", "Rejected"]],
    steps: [
      S("Core", "First, use a core thread", "While fewer than `corePoolSize` threads exist, each task gets a new one.", G(3.4, 2, [task, core("core = 1", lit)], [E("task", "core", "first", { flow: true })])),
      S("Queue", "Core busy: wait in the queue", "No new thread yet. The task waits.", G(3.4, 2, [task, core("busy"), queue("size 1", lit)], [E("task", "core"), E("core", "q", "full", { flow: true })])),
      S("Grow", "Queue full: add threads up to max", "Only now does the pool grow beyond core.", G(3.4, 2, [task, core("busy"), queue("full"), max("max = 2", lit)], [E("task", "core"), E("core", "q"), E("q", "max", "full", { flow: true })]), { key: "Unbounded queue → never grows past core." }),
      S("Reject", "Everything full: the task is rejected", "By default `execute` throws `RejectedExecutionException`.", G(3.4, 2, [task, core("busy"), queue("full"), max("busy"), rej(lit)], [E("task", "core"), E("core", "q"), E("q", "max"), E("max", "rej", "full", { flow: true })]), { key: "Core → queue → max → reject." }),
    ],
  };
})();

const future = (() => {
  const p = (x = W) => B("p", [0, 0], "price", "supplyAsync", "pool", x);
  const t = (x = W) => B("t", [0, 1], "tax", "supplyAsync", "pool", x);
  const sum = (x = W) => B("sum", [1.2, 0.5], "thenCombine", "price + tax", "meta", x);
  const pay = (x = W) => B("pay", [2.4, 0.5], "thenCompose", "charge(total)", "meta", x);
  const ex = (x = W) => B("ex", [3.6, 0.5], "exceptionally", "fallback", "engine", x);
  const join = [E("p", "sum"), E("t", "sum")];
  return {
    legend: [["pool", "Async call"], ["meta", "Next step"], ["engine", "Error handling"]],
    steps: [
      S("Parallel", "Start two calls at once", "Both run at the same time, so the wait is the slower one, not the sum.", G(4.6, 2, [p(lit), t(lit)])),
      S("Combine", "thenCombine waits for both", "It runs when both results are ready.", G(4.6, 2, [p(), t(), sum(lit)], [E("p", "sum", "100", { flow: true }), E("t", "sum", "18", { flow: true })])),
      S("Compose", "thenCompose chains another call", "`charge` returns a future itself; `thenCompose` flattens it.", G(4.6, 2, [p(), t(), sum(), pay(lit)], [...join, E("sum", "pay", "118", { flow: true })])),
      S("Errors", "One fallback covers the whole chain", "A failure in any earlier step skips ahead to `exceptionally`.", G(4.6, 2, [p(), t(), sum(), pay(), ex(lit)], [...join, E("sum", "pay"), E("pay", "ex", "error?", { flow: true })]), { key: "Combine = both. Compose = then another." }),
    ],
  };
})();

const threadLocal = (() => {
  const req = (n, note, x = W) => B("req", [0, 0], `Request ${n}`, note, "neutral", x);
  const th = (x = W) => B("th", [1.3, 0], "Pool thread 1", "reused", "pool", x);
  const slot = (v, x = {}) => B("slot", [2.6, 0], "Its ThreadLocal", "per thread", "heap", { w: 160, ...x, rows: [R("", "user", v)] });
  const g = (nodes, edges) => G(3.6, 1, nodes, edges);
  return {
    legend: [["pool", "Thread"], ["heap", "Thread's own data"]],
    steps: [
      S("Set", "Request 1 stores the user", "The value belongs to the **thread**, not the request.", g([req(1, "from alice", lit), th(), slot("alice", { lit: true })], [E("req", "th", "runs on"), E("th", "slot", "set", { flow: true })])),
      S("Leak", "Request 2 gets the same thread", "Request 1 never removed the value, so request 2 reads alice.", g([req(2, "from bob", lit), th(lit), slot("alice", { lit: true })], [E("req", "th", "runs on"), E("th", "slot", "get", { flow: true })]), { key: "Pooled threads keep their ThreadLocals." }),
      S("Remove", "Fix: remove() in finally", "The thread goes back to the pool clean.", g([req(1, "finished"), th(), slot("empty", { lit: true })], [E("req", "th"), E("th", "slot", "remove", { flow: true })]), { key: "set → use → remove in finally." }),
    ],
  };
})();

const virtual = (() => {
  const v1 = (note, x = W) => B("v1", [0, 0], "Virtual 1", note, "meta", x);
  const v2 = (note, x = W) => B("v2", [0, 1], "Virtual 2", note, "meta", x);
  const c = (x = W) => B("c", [1.4, 0.5], "Carrier thread", "real OS thread", "pool", x);
  const cpu = B("cpu", [2.8, 0.5], "CPU core", "", "engine", W);
  const os = E("c", "cpu", "runs on");
  return {
    legend: [["meta", "Virtual thread"], ["pool", "OS thread"], ["engine", "CPU"]],
    steps: [
      S("Mount", "A virtual thread runs on a carrier", "To execute, it is mounted on a real thread.", G(3.8, 2, [v1("running", lit), c(), cpu], [E("v1", "c", "mounted", { flow: true }), os])),
      S("Block", "It blocks: it steps off", "Virtual 1 calls the database. It is parked on the heap and the carrier is free.", G(3.8, 2, [v1("waiting on DB", lit), v2("ready"), c(), cpu], [os])),
      S("Reuse", "Another one uses the carrier", "No OS thread sits idle while waiting.", G(3.8, 2, [v1("waiting on DB"), v2("running", lit), c(lit), cpu], [E("v2", "c", "mounted", { flow: true }), os]), { key: "Many virtual threads share a few OS threads." }),
    ],
  };
})();

const loaders = (() => {
  const app = (x = W) => B("app", [0, 0], "Application", "your classpath", "stack", x);
  const plat = (x = W) => B("plat", [1, 0], "Platform", "other JDK", "meta", x);
  const boot = (x = W) => B("boot", [2, 0], "Bootstrap", "java.lang etc.", "engine", x);
  const load = (x = W) => B("load", [0, 1], "1. Load", "read bytes", "heap", x);
  const link = (x = W) => B("link", [1, 1], "2. Link", "verify, prepare", "heap", x);
  const init = (x = W) => B("init", [2, 1], "3. Initialize", "static blocks", "heap", x);
  const up = [E("app", "plat", "ask"), E("plat", "boot", "ask")];
  return {
    legend: [["stack", "Your loader"], ["meta", "JDK loaders"], ["heap", "Stages"]],
    steps: [
      S("Ask up", "A loader asks its parent first", "A request starts at the application loader and goes up.", G(3, 2, [app(lit), plat(), boot()], [E("app", "plat", "ask", { flow: true }), E("plat", "boot", "ask", { flow: true })]), { key: "Parent first: core classes can't be replaced." }),
      S("Load", "If no parent has it, load it yourself", "For your own class, both parents fail, so the application loader reads the bytes.", G(3, 2, [app(lit), plat(), boot(), load(lit)], [...up, E("app", "load", "found", { flow: true })])),
      S("Link", "Check it and prepare it", "The bytecode is verified and static fields get default values (0, null).", G(3, 2, [app(), plat(), boot(), load(), link(lit)], [...up, E("app", "load"), E("load", "link", "then", { flow: true })])),
      S("Init", "Run the static initializers", "On first real use, static fields get their values and static blocks run, once.", G(3, 2, [app(), plat(), boot(), load(), link(), init(lit)], [...up, E("app", "load"), E("load", "link"), E("link", "init", "then", { flow: true })]), { key: "Load → link → initialize." }),
    ],
  };
})();

const generations = (() => {
  const eden = (note, x = W) => B("eden", [0, 0], "Eden", note, "stack", x);
  const surv = (note, x = W) => B("surv", [1.3, 0], "Survivor", note, "meta", x);
  const old = (note, x = W) => B("old", [2.6, 0], "Old generation", note, "heap", x);
  const dead = (x = W) => B("dead", [0, 1], "Freed", "most objects", "dead", x);
  return {
    legend: [["stack", "Young: new"], ["meta", "Young: survived"], ["heap", "Old"], ["dead", "Garbage"]],
    steps: [
      S("New", "Objects are born in Eden", "Allocation here is very fast.", G(3.6, 2, [eden("new objects", lit)])),
      S("Minor GC", "Eden fills: most objects are dead", "A young collection frees the unreachable ones. It is quick because few survive.", G(3.6, 2, [eden("full"), dead(lit)], [E("eden", "dead", "garbage", { flow: true })])),
      S("Survive", "Survivors are copied aside", "Objects still in use move to a survivor space.", G(3.6, 2, [eden("emptied"), surv("still in use", lit), dead()], [E("eden", "dead"), E("eden", "surv", "alive", { flow: true })])),
      S("Promote", "Long-lived objects move to old", "After surviving several rounds they are promoted. Old is collected far less often.", G(3.6, 2, [eden("emptied"), surv("ages"), old("caches, beans", lit), dead()], [E("eden", "dead"), E("eden", "surv"), E("surv", "old", "aged", { flow: true })]), { key: "Most objects die young." }),
    ],
  };
})();

const leak = (() => {
  const root = (x = W) => B("root", [0, 0], "static field", "GC root", "engine", x);
  const map = (n, x = W) => B("map", [1.3, 0], "cache (Map)", n, "heap", x);
  const objs = (n, x = W) => B("objs", [2.6, 0], "Old sessions", n, "dead", x);
  const g = (nodes, edges) => G(3.6, 1, nodes, edges);
  return {
    legend: [["engine", "GC root"], ["heap", "Collection"], ["dead", "Never used again"]],
    steps: [
      S("Root", "A static map is always reachable", "The collector starts from roots such as static fields.", g([root(lit), map("empty")], [E("root", "map", "holds")])),
      S("Grow", "Entries go in, none come out", "Each request adds an object that nobody removes.", g([root(), map("growing", lit), objs("10,000", lit)], [E("root", "map"), E("map", "objs", "holds", { flow: true })])),
      S("OOM", "GC can't free any of it", "Everything is still reachable from the root, so the heap fills up.", g([root(), map("huge"), objs("2,000,000", lit)], [E("root", "map"), E("map", "objs", "holds")]), { key: "Leak = reachable but never used." }),
      S("Find", "Heap dump: follow the chain back", "Start at the biggest group of objects and walk back to whoever holds it. That is the code to fix.", g([root(lit), map("evict here", lit), objs("biggest")], [E("objs", "map", "held by", { flow: true }), E("map", "root", "held by", { flow: true })])),
    ],
  };
})();

export const FIGS = {
  "java-conc-lifecycle": lifecycle,
  "java-conc-synchronized": monitor,
  "java-conc-volatile": visibility,
  "java-conc-race-cas": cas,
  "java-conc-deadlock": deadlock,
  "java-conc-pool-full": poolFill,
  "java-conc-completablefuture": future,
  "java-conc-threadlocal": threadLocal,
  "java-conc-virtual-threads": virtual,
  "java-jvm-class-loading": loaders,
  "java-jvm-gc-generations": generations,
  "java-jvm-memory-leak": leak,
};
