// Design patterns, each shown as the objects involved and who calls whom.
import { B, R, e, f, D, S, L } from "./make";

const n = (id, at, title, note, color, lit, rows) => B(id, at, title, note, color, { lit, rows });
const ghost = (id, at, title, note) => B(id, at, title, note, "neutral", { ghost: true });

/* ---------- Strategy ---------- */
const checkout = (lit) => n("ctx", [0, 0.5], "Checkout", "has a strategy", "stack", lit);
const iface = (lit) => n("if", [1, 0.5], "PaymentStrategy", "interface: pay()", "meta", lit);
const card = (lit) => n("card", [2, 0], "CardPayment", "implements", "heap", lit);
const upi = (lit) => n("upi", [2, 1], "UpiPayment", "implements", "heap", lit);
const st = (nodes, edges) => D([3, 2], nodes, edges);

export const patStrategy = L("pat-strategy", "Strategy", "Strategy: swap the algorithm, keep the caller",
  [["stack", "Caller"], ["meta", "Interface"], ["heap", "Implementation"]], "Checkout.java", "java",
  `interface PaymentStrategy { void pay(int amount); }

class CardPayment implements PaymentStrategy { public void pay(int a) { /* card */ } }
class UpiPayment  implements PaymentStrategy { public void pay(int a) { /* upi  */ } }

class Checkout {
  private final PaymentStrategy strategy;
  Checkout(PaymentStrategy strategy) { this.strategy = strategy; }
  void complete(int amount) { strategy.pay(amount); }
}

new Checkout(new UpiPayment()).complete(500);`, [
    S("Problem", [6, 9], "One job, several ways to do it", "Without a pattern, `complete` grows an `if` branch for every payment type, and each new type edits tested code.", "A growing if/switch on type is the smell.", st([checkout(true), card(), upi()], [])),
    S("Interface", [1], "Name the job as an interface", "`PaymentStrategy` says **what** must happen. `Checkout` depends only on this, not on any concrete class.", "Depend on the interface.", st([checkout(), iface(true), card(), upi()], [f("ctx", "if"), e("card", "if"), e("upi", "if")])),
    S("Inject", [8, 12], "Hand the choice in from outside", "The caller picks `UpiPayment` and passes it to the constructor. In Spring this is exactly what injecting a bean does.", "Composition, chosen at runtime.", st([checkout(true), iface(), card(), upi(true)], [e("ctx", "if"), e("card", "if"), f("upi", "if", "passed in")])),
    S("Extend", [9], "New behaviour, no edits", "Adding wallet payments means one new class. `Checkout` and the other strategies stay untouched: the **open/closed** principle.", "Open for extension, closed for change.", D([3, 3], [n("ctx", [0, 1], "Checkout", "unchanged", "stack"), n("if", [1, 1], "PaymentStrategy", "interface: pay()", "meta", true), card(), n("upi", [2, 1], "UpiPayment", "implements", "heap"), n("w", [2, 2], "WalletPayment", "new class", "pool", true)], [e("ctx", "if"), e("card", "if"), e("upi", "if"), f("w", "if")])),
  ]);

/* ---------- Factory ---------- */
const client = (lit) => n("c", [0, 0.5], "Client", "wants a sender", "stack", lit);
const factory = (lit) => n("fa", [1, 0.5], "NotifierFactory", "decides which", "engine", lit);
const email = (lit) => n("em", [2, 0], "EmailNotifier", "a Notifier", "heap", lit);
const sms = (lit) => n("sm", [2, 1], "SmsNotifier", "a Notifier", "heap", lit);

export const patFactory = L("pat-factory", "Factory", "Factory: one place decides what to create",
  [["stack", "Client"], ["engine", "Factory"], ["heap", "Product"]], "NotifierFactory.java", "java",
  `interface Notifier { void send(String msg); }

class NotifierFactory {
  static Notifier create(String channel) {
    return switch (channel) {
      case "email" -> new EmailNotifier();
      case "sms"   -> new SmsNotifier();
      default      -> throw new IllegalArgumentException(channel);
    };
  }
}

Notifier notifier = NotifierFactory.create("sms");
notifier.send("Order shipped");`, [
    S("Ask", [13], "The client asks for a capability", "It passes `\"sms\"` and receives a `Notifier`. It never writes `new SmsNotifier()`.", "Ask for what you need, not how to build it.", D([3, 2], [client(true), factory(true)], [f("c", "fa", "create")])),
    S("Decide", [4, 5, 7], "The factory picks the class", "All the `new` calls live here. If construction gets complicated, only this method changes.", "One place owns creation.", D([3, 2], [client(), factory(true), email(), sms(true)], [e("c", "fa"), e("fa", "em"), f("fa", "sm", "new")])),
    S("Use", [14], "The client uses the interface", "`send` runs the SMS code through the `Notifier` type. Swapping the channel changes no client code.", "Program to the interface.", D([3, 2], [client(true), factory(), email(), sms(true)], [e("c", "fa"), f("c", "sm", "send")])),
    S("Spring", [3], "In Spring, the container is the factory", "`@Bean` methods and `BeanFactory` do this job. Inject `Map<String, Notifier>` to pick an implementation by bean name.", "You often get this for free.", D([3, 2], [client(), n("fa", [1, 0.5], "ApplicationContext", "creates beans", "engine", true), email(true), sms(true)], [f("fa", "c", "inject"), e("fa", "em"), e("fa", "sm")])),
  ]);

/* ---------- Observer ---------- */
const order = (lit) => n("o", [0, 1], "OrderService", "publisher", "stack", lit);
const bus = (lit) => n("b", [1, 1], "Event bus", "OrderPlaced", "meta", lit);
const sub = (id, row, title, lit) => n(id, [2, row], title, "listener", "heap", lit);
const obs = (x, edges) => D([3, 3], [order(x.o), bus(x.b), sub("m", 0, "Mailer", x.m), sub("s", 1, "Stock", x.s), ...(x.more || [])], edges);

export const patObserver = L("pat-observer", "Observer", "Observer: publish once, many react",
  [["stack", "Publisher"], ["meta", "Event"], ["heap", "Listener"]], "Orders.java", "java",
  `record OrderPlaced(long orderId) {}

@Service
class OrderService {
  private final ApplicationEventPublisher events;
  void place(Order order) {
    repository.save(order);
    events.publishEvent(new OrderPlaced(order.id()));
  }
}

@Component
class Mailer {
  @EventListener
  void on(OrderPlaced event) { /* send confirmation */ }
}`, [
    S("Publish", [7, 8], "The service announces what happened", "It saves the order and publishes `OrderPlaced`. It has no field for a mailer or a stock service.", "State facts; don't give orders.", obs({ o: true, b: true }, [f("o", "b")])),
    S("Listen", [14, 15], "Listeners subscribe by type", "Any bean with `@EventListener` for `OrderPlaced` is called. Each reacts independently.", "Subscribers register themselves.", obs({ b: true, m: true, s: true }, [e("o", "b"), f("b", "m"), f("b", "s")])),
    S("Extend", [14], "Add a reaction without touching the publisher", "A new analytics listener is one class. `OrderService` is not recompiled or retested.", "Loose coupling in one sentence.", obs({ b: true, more: [n("a", [2, 2], "Analytics", "new listener", "pool", true)] }, [e("o", "b"), e("b", "m"), e("b", "s"), f("b", "a")])),
    S("Caveat", [15], "By default it is synchronous", "Spring calls listeners on the publisher's thread, inside its transaction. Use `@TransactionalEventListener` or `@Async` when that is wrong.", "Know when listeners run.", obs({ o: true, m: true }, [f("o", "b"), f("b", "m"), e("b", "s")])),
  ]);

/* ---------- Builder ---------- */
const fields = (rows) => n("bd", [1, 0], "Request.Builder", "collects values", "engine", true, rows);
const result = (lit) => n("r", [2, 0], "Request", "immutable", "heap", lit);

export const patBuilder = L("pat-builder", "Builder", "Builder: readable construction of immutable objects",
  [["stack", "Caller"], ["engine", "Builder"], ["heap", "Finished object"]], "Request.java", "java",
  `Request request = new Request.Builder()
    .url("https://api.shop.dev/orders")
    .method("POST")
    .timeout(Duration.ofSeconds(2))
    .build();

// instead of:
new Request(url, "POST", null, null, 2000, true);`, [
    S("Problem", [8], "Long constructors are unreadable", "Which `null` is the body? What does `true` mean? Same-typed arguments are easy to swap without a compile error.", "Too many parameters hide meaning.", D([3, 1], [n("c", [0, 0], "Caller", "six arguments", "stack", true), ghost("r", [2, 0], "Request", "which is which?")], [e("c", "r", "new")])),
    S("Collect", [1, 2, 3, 4], "Each call names one value", "The builder holds the values. Optional ones are simply left out and keep their defaults.", "Named steps instead of positions.", D([3, 1], [n("c", [0, 0], "Caller", "chains calls", "stack", true), fields([R("", "url"), R("", "method"), R("", "timeout", undefined, { hot: true })])], [f("c", "bd")])),
    S("Build", [5], "build() validates and creates", "This is the one place to reject a missing URL. The object is created complete and never changes.", "Never hand out a half-built object.", D([3, 1], [n("c", [0, 0], "Caller", "build()", "stack"), fields([R("", "url"), R("", "method"), R("", "timeout")]), result(true)], [e("c", "bd"), f("bd", "r")])),
    S("Records", [1], "When you don't need one", "A `record` with three required fields is clearer than a builder. Reach for a builder when there are many **optional** values.", "Use it for optional fields.", D([3, 1], [n("a", [0.4, 0], "Few, required", "use a record", "heap", true), n("b", [1.7, 0], "Many, optional", "use a builder", "engine", true)])),
  ]);

/* ---------- Decorator ---------- */
const caller = (lit) => n("c", [0, 0], "Caller", "wants a price", "stack", lit);
const layer = (id, col, title, note, lit) => n(id, [col, 0], title, note, "meta", lit);
const real = (lit) => n("db", [3, 0], "DbPrices", "real work", "heap", lit);
const chain = (nodes, edges) => D([4, 1], nodes, edges);

export const patDecorator = L("pat-decorator", "Decorator", "Decorator: add behaviour by wrapping",
  [["stack", "Caller"], ["meta", "Wrapper"], ["heap", "Real object"]], "Prices.java", "java",
  `interface PriceService { Money priceOf(String sku); }

class CachingPrices implements PriceService {
  private final PriceService next;
  private final Map<String, Money> cache = new ConcurrentHashMap<>();
  CachingPrices(PriceService next) { this.next = next; }
  public Money priceOf(String sku) {
    return cache.computeIfAbsent(sku, next::priceOf);
  }
}

PriceService prices =
    new LoggingPrices(new CachingPrices(new DbPrices()));`, [
    S("Wrap", [12, 13], "Same interface, nested objects", "Each wrapper **is a** `PriceService` and **holds a** `PriceService`, so they stack in any order.", "Wrappers look like what they wrap.", chain([caller(), layer("log", 1, "Logging", "wrapper", true), layer("cache", 2, "Caching", "wrapper", true), real(true)], [e("c", "log"), e("log", "cache"), e("cache", "db")])),
    S("Miss", [8], "First call goes all the way down", "Logging records it, the cache has nothing, so the call reaches the database.", "Each layer does its part, then delegates.", chain([caller(true), layer("log", 1, "Logging", "logs call", true), layer("cache", 2, "Caching", "miss", true), real(true)], [f("c", "log"), f("log", "cache"), f("cache", "db")])),
    S("Hit", [8], "Next call stops at the cache", "The same SKU is answered from the map. `DbPrices` is not called and knows nothing about caching.", "Add behaviour without editing the class.", chain([caller(true), layer("log", 1, "Logging", "logs call", true), layer("cache", 2, "Caching", "hit", true), real()], [f("c", "log"), f("log", "cache"), e("cache", "db")])),
    S("Proxy", [3], "Spring does this with proxies", "`@Transactional` and `@Cacheable` wrap your bean the same way. That is why a call from **inside** the same class skips them.", "Self-invocation bypasses the wrapper.", chain([caller(), layer("log", 1, "Proxy", "begins tx", true), layer("cache", 2, "Your bean", "this.save()", true), real()], [f("c", "log"), f("log", "cache")])),
  ]);

/* ---------- Singleton ---------- */
const th = (id, row, title, lit) => n(id, [0, row], title, "calls get()", "stack", lit);
const holder = (note, lit) => n("h", [1, 0.5], "Holder", note, "meta", lit);
const inst = (lit) => (lit == null ? ghost("i", [2, 0.5], "Registry", "not created") : n("i", [2, 0.5], "Registry", "one instance", "heap", lit));

export const patSingleton = L("pat-singleton", "Singleton", "Singleton: exactly one instance, created safely",
  [["stack", "Thread"], ["meta", "Holder class"], ["heap", "The instance"]], "Registry.java", "java",
  `public class Registry {
  private Registry() {}

  private static class Holder {
    static final Registry INSTANCE = new Registry();
  }

  public static Registry get() { return Holder.INSTANCE; }
}`, [
    S("Closed", [2], "Nobody else can call new", "A private constructor means the class controls how many objects exist.", "Private constructor, static access.", D([3, 2], [th("a", 0, "Thread A"), holder("not loaded"), inst()], [])),
    S("First call", [8, 4, 5], "Loading the holder creates it", "The first `get()` loads `Holder`, and the JVM runs its static initialiser **once**, under a class-loading lock.", "The JVM does the locking.", D([3, 2], [th("a", 0, "Thread A", true), th("b", 1, "Thread B", true), holder("loading once", true), inst(false)], [f("a", "h"), f("b", "h"), f("h", "i", "new")])),
    S("Later", [8], "Every caller gets the same object", "No `synchronized` block and no double-checked locking: reads are free after initialisation.", "Lazy and thread-safe.", D([3, 2], [th("a", 0, "Thread A", true), th("b", 1, "Thread B", true), holder("loaded"), inst(true)], [f("a", "h"), f("b", "h"), f("h", "i")])),
    S("Prefer", [1], "Usually let Spring do it", "A Spring bean is a singleton **per container** and can be replaced in tests. A static singleton is hidden global state.", "Prefer an injected singleton bean.", D([3, 2], [n("a", [0.4, 0.5], "static get()", "hard to test", "dead", true), n("b", [1.8, 0.5], "@Service bean", "injected, mockable", "heap", true)])),
  ]);
