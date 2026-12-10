// Interview questions: microservices, design patterns & LLD, system design.
import { B, R, S } from "./draw.js";

// q(track, id, question, short, { why, trap, code, out, fu: [[question, answer], ...] })
const q = (track, id, question, short, { fu, ...o }) => ({
  id: `java-${track}-${id}`, track, lang: "java", src: "bank", question, short, ...o, fu: fu.map((f) => f[0]), fa: fu.map((f) => f[1]),
});

export const ITEMS = [
  /* ---------------- Microservices ---------------- */
  q("micro", "monolith", "Monolith or microservices: how do you decide, and when would you NOT split?",
    "A **monolith** is one deployable app; **microservices** are several, each owning one business area and its data. I start with a well-structured monolith and split only when teams block each other's releases, or one part needs to scale or fail separately. I would not split a small team, a new product or a domain whose boundaries are still unclear.",
    {
      why: "Think of one kitchen versus several food stalls. Stalls work independently, but now every shared order means someone walking between them. Splitting turns method calls into network calls, and one database transaction into several, so you pay in latency, failures and operations work to buy independent deployment.",
      trap: "Saying microservices are better because they are faster or more modern. A split usually adds latency; the gain is mainly team independence.",
      fu: [
        ["What is a distributed monolith?", "Services that must be deployed together, share a database or call each other in long chains. You pay the network cost and get no independence."],
        ["How would you break up an existing monolith?", "Gradually (the strangler fig approach): put a router in front, move one well-bounded feature and its data out, redirect its traffic, and repeat."],
        ["Why should services not share a database?", "A schema change by one team can break another, so the two can no longer be released independently."],
      ],
    }),
  q("micro", "gateway", "What is an API gateway, and how does it find the services behind it?",
    "An **API gateway** is the single front door: it checks authentication, applies rate limits and routes each request to the right service. Service instances come and go, so the gateway looks them up by **name** through **service discovery** (a registry such as Eureka, or Kubernetes DNS) and load-balances across them.",
    {
      why: "It is a hotel reception desk. Guests ask for 'room service', not for a person's mobile number; reception knows who is on duty. Clients stay simple, at the price of one more hop that must itself be redundant.",
      trap: "Putting business logic in the gateway. It then becomes a new monolith that every team has to change.",
      code: `spring.cloud.gateway.server.webflux.routes:\n  - id: orders\n    uri: lb://order-service      # a name, not an IP\n    predicates:\n      - Path=/api/orders/**`,
      fu: [
        ["Is the gateway a single point of failure?", "It would be, so you run several instances behind a load balancer and keep them stateless."],
        ["Client-side versus server-side discovery?", "Client-side: the caller asks the registry and picks an instance. Server-side: the caller hits one stable address and a load balancer picks, as a Kubernetes Service does."],
        ["Do services still need to check tokens if the gateway does?", "Yes for anything sensitive. The gateway authenticates, but each service should still check what that user is allowed to do."],
      ],
    }),
  q("micro", "sync-async", "When should one service call another synchronously, and when through a message broker?",
    "Call **synchronously** (REST, gRPC) when the user is waiting and I need the answer to continue, such as checking stock. Publish a **message** when the work can happen later, such as sending an email. Async keeps my service working when the other one is down, but the result is **eventually consistent**.",
    {
      why: "A phone call versus a text message. The call gets an answer now but fails if nobody picks up. The text waits until they are free, but you do not know when it was handled.",
      trap: "Chaining many synchronous calls. If five services in a row are each up 99.9% of the time, the chain is only about 99.5% available, and their latencies add up.",
      fu: [
        ["What is the difference between an event and a command?", "A command asks one service to do something (`SendEmail`). An event states what happened (`OrderPlaced`) and any number of services may react."],
        ["What new problems does async bring?", "Duplicate delivery, ordering, harder debugging, and users seeing data that has not caught up yet."],
      ],
    }),
  q("micro", "resilience", "A service you call has become very slow. How do you stop it taking your service down?",
    "First a **timeout**, so threads do not wait forever. Then a few **retries** with growing delays, only for operations that are safe to repeat. Then a **circuit breaker**: after too many failures it stops calling for a while and returns a fallback at once, then lets a few trial calls through to see if things recovered.",
    {
      why: "It works like the fuse box at home: cut the faulty circuit so the whole house does not burn. Without it, waiting requests pile up, your threads and connections run out, and the failure spreads upward. The trade-off is that you reject some calls that might have succeeded.",
      trap: "Retrying immediately and at every layer. Three layers making 3 attempts each can turn one request into 27, right when the service is struggling.",
      code: `public class Main {\n    static int failures = 0;\n\n    static String call() {\n        if (failures >= 3) return "fallback (circuit open)";\n        try {\n            throw new RuntimeException("timeout");   // the slow service\n        } catch (RuntimeException e) {\n            failures++;\n            return "failed: " + e.getMessage();\n        }\n    }\n\n    public static void main(String[] args) {\n        for (int i = 0; i < 5; i++) System.out.println(call());\n    }\n}`,
      out: ["failed: timeout", "failed: timeout", "failed: timeout", "fallback (circuit open)", "fallback (circuit open)"],
      fu: [
        ["What are the three states of a circuit breaker?", "**Closed**: calls pass and failures are counted. **Open**: calls are rejected immediately. **Half-open**: a few trial calls decide whether to close or open again."],
        ["Which calls are safe to retry?", "Idempotent ones, such as reads. A payment needs an idempotency key first, or a retry may charge twice."],
        ["What is a bulkhead?", "A separate limit of threads or connections per dependency, so one slow service cannot use them all."],
      ],
    }),
  q("micro", "saga", "An order needs payment and stock, each in a different service with its own database. How do you keep them consistent?",
    "I use a **saga**: a chain of local transactions, one per service. If a step fails, I run **compensating actions** that undo the earlier ones, for example refund the payment. It is either **orchestrated** (one coordinator tells each service what to do) or **choreographed** (each service reacts to the previous event).",
    {
      why: "Booking a trip: flight, then hotel. If the hotel is full you cannot rewind time, you cancel the flight. A saga gives up isolation, so others can briefly see a half-finished order, which is why the order carries a status such as `PENDING`. In exchange, no service holds locks while waiting for another.",
      trap: "Proposing one distributed transaction (two-phase commit) without mentioning that it holds locks, blocks if the coordinator fails, and is not supported by many brokers and APIs.",
      fu: [
        ["Orchestration or choreography?", "Choreography is fine for two or three steps. For longer flows an orchestrator is easier to follow, because the whole process is in one place."],
        ["What if the compensation itself fails?", "Retry it until it succeeds, so it must be idempotent; after repeated failure, alert a human."],
        ["Is a compensation the same as a rollback?", "No. The first change was already committed; the compensation is a new change that cancels its effect, and some things (a sent email) can only be followed by a correction."],
      ],
    }),
  q("micro", "outbox", "A service must save an order AND publish an event. What can go wrong, and how do you fix it?",
    "Writing to the database and to the broker are two separate steps, so a crash in between loses the event or publishes one for an order that was never saved. With the **outbox pattern** I save the order and an event row in **one transaction**, and a separate relay publishes those rows. The relay may publish twice, so consumers must be **idempotent**: remember processed event ids and skip repeats.",
    {
      why: "You put the letter in your own out-tray at the same moment you file the order; the mail clerk keeps trying until it is posted. Nothing is lost, but the clerk may post a copy twice, so the reader checks the reference number.",
      trap: "Wrapping the database save and the broker send in `@Transactional` and assuming both roll back together. A normal database transaction does not cover the broker.",
      code: `import java.util.*;\n\npublic class Main {\n    static Set<String> processed = new HashSet<>();\n    static int stock = 10;\n\n    static void onOrderPlaced(String eventId) {\n        if (!processed.add(eventId)) {        // already seen\n            System.out.println(eventId + " skipped");\n            return;\n        }\n        stock--;\n        System.out.println(eventId + " handled, stock " + stock);\n    }\n\n    public static void main(String[] args) {\n        onOrderPlaced("evt-1");\n        onOrderPlaced("evt-1");   // delivered again\n        onOrderPlaced("evt-2");\n    }\n}`,
      out: ["evt-1 handled, stock 9", "evt-1 skipped", "evt-2 handled, stock 8"],
      fu: [
        ["Where do you store the processed ids?", "In the consumer's database, with a unique constraint, written in the same transaction as the business change. An in-memory set is lost on restart."],
        ["How does the relay read the outbox?", "By polling the table, or by change data capture (for example Debezium), which reads the database's transaction log."],
        ["Does Kafka's exactly-once remove the need for this?", "Not for your database. Kafka transactions cover reads and writes inside Kafka, not an external database."],
      ],
    }),
  q("micro", "kafka", "Explain Kafka topics, partitions and consumer groups.",
    "A **topic** is a named log split into **partitions**. Messages with the same key go to the same partition, and order is guaranteed only **within** a partition. In a **consumer group** each partition is read by exactly one consumer, so the group shares the work; a different group gets its own full copy.",
    {
      why: "Partitions are checkout lanes. More lanes means more throughput, each lane is served in order, and one cashier can cover several lanes but two cashiers never share one. So the partition count caps how many consumers in a group can do useful work.",
      trap: "Saying Kafka keeps messages in order across a whole topic. It does not, unless the topic has only one partition.",
      code: `// same key -> same partition -> events of one order stay in order\nkafkaTemplate.send("orders", order.id(), event);\n\n@KafkaListener(topics = "orders", groupId = "billing")\nvoid on(OrderEvent event) { /* ... */ }`,
      fu: [
        ["What happens with 3 partitions and 5 consumers in one group?", "Three consumers get one partition each and two sit idle."],
        ["What is an offset?", "The position of a message in a partition. Each group commits how far it has read, so it can resume after a restart."],
        ["Why might a message be processed twice?", "The consumer did the work but crashed, or was rebalanced, before committing the offset. So handlers should be idempotent."],
      ],
    }),
  q("micro", "tracing", "A request passes through six services and is slow. How do you find where?",
    "With **distributed tracing**. The first service creates a **trace id**, every call passes it on in a header, and each service records a **span** with its start time and duration. A tracing tool joins the spans into one timeline, so the slow hop is obvious.",
    {
      why: "It is parcel tracking: one tracking number, scanned at every depot, shows where the parcel sat. In Spring Boot this is Micrometer Tracing with OpenTelemetry or Zipkin, and the trace id also goes into every log line. Tracing everything is expensive, so you usually keep only a sample.",
      trap: "Only saying 'check the logs'. Without a shared id you cannot tell which log lines across six services belong to the same request.",
      fu: [
        ["Difference between logs, metrics and traces?", "Metrics tell you **that** something is wrong (numbers over time), traces tell you **where**, logs tell you **why**."],
        ["How does the id travel between services?", "In HTTP or message headers; the W3C standard header is `traceparent`."],
        ["What breaks a trace?", "A hop that does not forward the header, often a hand-made HTTP client or work moved to another thread without copying the context."],
      ],
    }),

  /* ---------------- Design patterns & LLD ---------------- */
  q("design", "singleton", "How do you write a thread-safe singleton in Java?",
    "The simplest safe way is an **enum** with one constant: the JVM creates it once, and reflection or serialization cannot make a second. If I need lazy creation in a class, I use a **static holder class**. In Spring I just declare a bean, which is a singleton per container by default.",
    {
      why: "A singleton is the one office printer everyone shares. Class initialisation in Java is already thread-safe, so both techniques let the JVM do the locking for you. The cost of any singleton is hidden global state that makes tests harder, which is why injecting it is better than reaching for it.",
      trap: "Writing double-checked locking without `volatile`. Another thread can then see the reference before the object is fully built.",
      code: `public class Main {\n    static class Config {\n        private Config() { System.out.println("created"); }\n\n        private static class Holder {            // loaded on first use\n            static final Config INSTANCE = new Config();\n        }\n\n        static Config get() { return Holder.INSTANCE; }\n    }\n\n    public static void main(String[] args) {\n        System.out.println("start");\n        Config a = Config.get();\n        Config b = Config.get();\n        System.out.println(a == b);\n    }\n}`,
      out: ["start", "created", "true"],
      fu: [
        ["How can a normal singleton be broken?", "Reflection can call the private constructor, and deserializing creates a new copy unless you add `readResolve`. An enum is protected against both."],
        ["Is a singleton's state thread-safe?", "No. Only its creation is. Mutable fields still need synchronisation."],
      ],
    }),
  q("design", "factory-builder", "What is the difference between the Factory and Builder patterns?",
    "A **factory** decides **which** class to create: you pass a type and get back an object behind an interface. A **builder** controls **how** one complex object is put together, step by step, usually because it has many optional fields.",
    {
      why: "A factory is ordering 'a vehicle for 5 people' and being handed the right one. A builder is configuring a pizza topping by topping, then saying 'bake'. The builder costs extra code, so use it only when a constructor would be unreadable.",
      trap: "Using a builder for an object with two fields, or adding a factory when there is only one class to create. Both are extra code for no gain.",
      code: `public class Main {\n    interface Shape { String name(); }\n\n    static Shape create(String type) {          // factory: which class?\n        return switch (type) {\n            case "circle" -> () -> "Circle";\n            case "square" -> () -> "Square";\n            default -> throw new IllegalArgumentException(type);\n        };\n    }\n\n    public static void main(String[] args) {\n        System.out.println(create("circle").name());\n\n        String url = new StringBuilder()         // builder: step by step\n            .append("https://").append("shop.com")\n            .append("/cart").toString();\n        System.out.println(url);\n    }\n}`,
      out: ["Circle", "https://shop.com/cart"],
      fu: [
        ["Where have you seen these in Java or Spring?", "Factory: `List.of`, Spring's `BeanFactory`. Builder: `HttpRequest.newBuilder()`, Lombok's `@Builder`."],
        ["Why is a builder better than many constructors?", "Each value is named at the call site, optional ones can be skipped, and the final object can still be immutable."],
      ],
    }),
  q("design", "strategy-observer", "Explain the Strategy and Observer patterns with an example of each.",
    "**Strategy**: put interchangeable algorithms behind one interface and pass in the one you want, for example card or UPI payment. It replaces a growing `if/else`. **Observer**: an object keeps a list of subscribers and notifies them all when something happens, for example email and analytics reacting to a new order.",
    {
      why: "Strategy is choosing how to travel to work: the goal is the same, the method is swappable. Observer is a newsletter: the publisher does not care who subscribed. Both let you add behaviour without editing existing code, but observers make the flow harder to trace.",
      trap: "Mixing them up: with Strategy the caller uses **one** chosen implementation; with Observer **every** subscriber is called.",
      code: `import java.util.*;\nimport java.util.function.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Strategy: pick ONE behaviour\n        Map<String, IntUnaryOperator> fee = Map.of(\n            "card", amount -> amount + 2,\n            "upi",  amount -> amount);\n        System.out.println(fee.get("card").applyAsInt(100));\n\n        // Observer: tell ALL subscribers\n        List<Consumer<String>> listeners = new ArrayList<>();\n        listeners.add(id -> System.out.println("email " + id));\n        listeners.add(id -> System.out.println("audit " + id));\n        listeners.forEach(l -> l.accept("order-7"));\n    }\n}`,
      out: ["102", "email order-7", "audit order-7"],
      fu: [
        ["How would you pick a strategy in Spring?", "Inject a `Map<String, PaymentStrategy>`; Spring fills it with every implementation keyed by bean name."],
        ["Does a Spring event listener run on another thread?", "Not by default. `@EventListener` runs on the publisher's thread; add `@Async` (with async enabled) to move it."],
      ],
    }),
  q("design", "parking-lot", "Design a parking lot. How do you approach a low-level design question like this?",
    "I ask what it must do first: vehicle types, several floors, how fees are charged. Then I name the **classes** from the nouns (`ParkingLot`, `Floor`, `Spot`, `Ticket`) and the **methods** from the verbs (`park`, `unpark`). I put the parts likely to change, such as pricing and spot selection, behind interfaces, and finally handle two cars racing for one spot.",
    {
      why: "Like drawing a house plan: agree on the rooms before choosing the taps. The interviewer is watching how you split responsibility, not whether you finish. Keep it small and add a pattern only where a requirement is likely to change.",
      trap: "Starting to code immediately, or building one giant `ParkingLot` class that finds spots, prints tickets and calculates fees.",
      code: `enum Size { BIKE, CAR, TRUCK }\n\nclass Spot { Size size; Vehicle vehicle; }          // null = free\nclass Vehicle { String plate; Size size; }\nclass Ticket { String id; Spot spot; Instant entry; }\n\ninterface FeeStrategy { long fee(Ticket t, Instant exit); }\n\nclass ParkingLot {\n    List<Spot> spots;\n    FeeStrategy pricing;\n\n    synchronized Ticket park(Vehicle v) { /* find free spot, assign */ return null; }\n    synchronized long unpark(Ticket t)  { /* free spot, return fee */ return 0; }\n}`,
      fu: [
        ["Two cars arrive for the last spot at once. What happens?", "Finding and assigning must be one atomic step: lock it in memory, or in a database update the spot only `WHERE status = 'FREE'` and check that one row changed."],
        ["How would you add hourly and weekend pricing?", "Write new `FeeStrategy` implementations. `ParkingLot` does not change."],
        ["How do you find a free spot quickly?", "Keep a queue or set of free spots per size, instead of scanning every spot."],
      ],
    }),
  q("design", "rate-limiter", "Design a rate limiter that allows each user 100 requests per minute.",
    "I use a **token bucket**: each user has a bucket that holds up to 100 tokens and refills steadily. Every request takes one token; if the bucket is empty, I return **429 Too Many Requests**. With several servers I keep the buckets in **Redis** and update them atomically.",
    {
      why: "It is a roll of ride tickets that is slowly topped up: you can use a few at once, but not more than you have saved. Token bucket allows short bursts while holding the average rate, and needs only two numbers per user: tokens left and last refill time. The trade-off: it is not a strict cap, since a full bucket plus the refill can pass almost 200 in one minute. If the limit must be exact, use a sliding window.",
      trap: "Counting in each server's memory. With 5 servers a user can then get up to 500 requests per minute.",
      code: `public class Main {\n    static class Bucket {\n        final int capacity;\n        final long msPerToken;\n        long tokens, last;\n\n        Bucket(int capacity, long msPerToken) {\n            this.capacity = capacity;\n            this.msPerToken = msPerToken;\n            tokens = capacity;\n        }\n\n        synchronized boolean allow(long now) {\n            long refill = (now - last) / msPerToken;\n            tokens = Math.min(capacity, tokens + refill);\n            last += refill * msPerToken;\n            if (tokens == 0) return false;\n            tokens--;\n            return true;\n        }\n    }\n\n    public static void main(String[] args) {\n        Bucket b = new Bucket(2, 1000);   // burst 2, then 1 per second\n        for (long t : new long[] {0, 10, 20, 1100}) System.out.println(b.allow(t));\n    }\n}`,
      out: ["true", "true", "false", "true"],
      fu: [
        ["What is wrong with a fixed one-minute counter?", "A user can send 100 at the end of one minute and 100 at the start of the next: 200 in a few seconds."],
        ["How do you make the Redis update atomic?", "Run the read, refill and take as one Lua script, which Redis executes without interleaving other commands."],
        ["If Redis is down, do you allow or block?", "A product choice: usually allow (fail open) for a normal API, block (fail closed) for something sensitive such as login attempts."],
      ],
    }),
  q("design", "lru-cache", "Design an LRU cache with O(1) get and put.",
    "I combine a **HashMap** with a **doubly linked list**. The map finds a node by key in O(1); the list keeps nodes in order of use. On every get or put I move the node to the front, and when the cache is full I remove the node at the back.",
    {
      why: "Think of a small desk with a pile of files: whatever you touch goes on top, and when the desk is full you throw out the bottom one. The map alone has no order, and the list alone is slow to search; together each covers the other's weakness. It must be doubly linked so a node can be unlinked without walking the list.",
      trap: "Using an array or `ArrayList` for the order, which makes moving an item O(n). Or forgetting that `get` also changes the order.",
      code: `import java.util.*;\n\npublic class Main {\n    static class Lru<K, V> extends LinkedHashMap<K, V> {\n        final int max;\n        Lru(int max) {\n            super(16, 0.75f, true);   // true = order by access\n            this.max = max;\n        }\n        @Override\n        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {\n            return size() > max;\n        }\n    }\n\n    public static void main(String[] args) {\n        var cache = new Lru<String, Integer>(2);\n        cache.put("a", 1);\n        cache.put("b", 2);\n        cache.get("a");          // a is now the most recent\n        cache.put("c", 3);       // evicts b\n        System.out.println(cache.keySet());\n    }\n}`,
      out: ["[a, c]"],
      fu: [
        ["Is this thread-safe?", "No. Even `get` rewires the list, so guard every access with a lock, or use a library such as Caffeine."],
        ["How would you add expiry?", "Store an expiry time with each value and treat an expired entry as missing when read, optionally with a background clean-up."],
        ["How is LFU different?", "LFU evicts the entry used least **often**; LRU evicts the one used least **recently**."],
      ],
    }),

  /* ---------------- System design ---------------- */
  q("sysd", "approach", "You have 45 minutes to design a system. How do you structure your answer?",
    "I go in five steps. First the **requirements**: what it must do. Then **rough numbers**: requests per second and storage. Then the **API and data model**, then a simple **high-level diagram**. I spend the last third on a **deep dive** into the hardest part, saying the trade-off of each choice.",
    {
      why: "It is how an architect works: ask what the client needs, sketch the floor plan, then detail the difficult room. The interviewer cannot see your thinking unless you say it, so narrate, and check in before going deep. The timings are a guide, not a rule.",
      trap: "Drawing Kafka, Redis and sharding in the first two minutes, before knowing whether the system has 10 users or 10 million.",
      fu: [
        ["How do you estimate requests per second?", "Daily requests divided by about 100,000 (a day has 86,400 seconds), then multiply by 2 or 3 for the peak. 10 million a day is about 100 per second on average."],
        ["What are non-functional requirements?", "How well it must work rather than what it does: latency, availability, consistency, durability and cost."],
      ],
    }),
  q("sysd", "scaling", "What is the difference between vertical and horizontal scaling, and what does a load balancer do?",
    "**Vertical** scaling means a bigger machine; **horizontal** means more machines. A **load balancer** sits in front of them, spreads requests and stops sending to unhealthy ones. For horizontal scaling the app servers should be **stateless**, with sessions kept in a shared store or in a token.",
    {
      why: "One faster cashier versus opening more checkouts with someone directing the queue. A bigger machine is simple but has a ceiling and is still one point of failure. More machines scale further and survive a crash, but you have to deal with shared state.",
      trap: "Adding app servers when the database is the bottleneck. That only sends it more load.",
      fu: [
        ["How does a load balancer choose a server?", "Commonly round-robin, least connections, or a hash of the client or key."],
        ["Layer 4 versus layer 7?", "Layer 4 forwards by IP and port. Layer 7 reads the HTTP request, so it can route by path or header."],
        ["What is a sticky session and why avoid it?", "The same user is always sent to the same server. Load becomes uneven and the session is lost if that server dies."],
      ],
    }),
  q("sysd", "caching", "How would you add caching, and how do you keep the cache from going stale?",
    "I use **cache-aside**: read from the cache; on a miss, read the database and store the result with a **TTL**. On a write, update the database and then **delete** the cache key, so the next read reloads it. The TTL is the safety net if a delete is missed.",
    {
      why: "A cache is a sticky note of a phone number on your desk: quick to read, but wrong once the number changes. So you throw the note away when you learn of a change, and replace old notes now and then anyway. You trade some freshness for a lot of speed; do not cache what must always be exact.",
      trap: "Saying the cache and database stay perfectly in sync. There is always a short window of stale data, and you should say how long is acceptable.",
      code: `@Cacheable(value = "products", key = "#id")\npublic Product find(long id) { return repo.findById(id).orElseThrow(); }\n\n@CacheEvict(value = "products", key = "#product.id")\npublic void update(Product product) { repo.save(product); }`,
      fu: [
        ["What is a cache stampede?", "A popular key expires and thousands of requests hit the database at once. Let only one reload it, or add random variation to expiry times."],
        ["Write-through versus write-behind?", "Write-through updates cache and database before replying. Write-behind updates the cache and saves to the database later: faster, but data can be lost."],
        ["Local cache or Redis?", "Local is fastest but each server has its own copy that can differ. Redis is shared, at the cost of a network call."],
      ],
    }),
  q("sysd", "replication-sharding", "Your database is the bottleneck. Explain replication and sharding.",
    "**Replication** keeps full copies: writes go to the **primary**, reads can go to **replicas**. It helps read load and failover. **Sharding** splits the rows across several databases by a **shard key**, which helps write load and size. I try indexes, caching and replicas before sharding.",
    {
      why: "Replication is photocopying a book so more people can read it. Sharding is splitting it into volumes A-M and N-Z so no shelf holds it all. Replicas lag slightly behind; shards make cross-shard joins and transactions hard.",
      trap: "Saying replicas speed up writes. Every replica still has to apply every write.",
      fu: [
        ["A user saves and immediately does not see the change. Why?", "The read went to a replica that has not caught up. Read your own recent writes from the primary."],
        ["How do you choose a shard key?", "One that spreads load evenly and appears in most queries, such as user id. A date key sends all new writes to one shard."],
        ["What is consistent hashing for?", "Adding or removing a shard moves only a small share of the keys, instead of reshuffling almost all of them."],
      ],
    }),
  q("sysd", "cap", "Explain the CAP theorem in plain words.",
    "When data is copied across machines and the network between them breaks (a **partition**), you must choose: stay **consistent** by refusing some requests, or stay **available** by answering with possibly old data. When there is no partition, you can have both.",
    {
      why: "Two bank branches lose their phone line. Either they stop withdrawals (consistent, not available) or keep serving and risk the same money being taken twice (available, not consistent). Choose per feature: payments usually pick consistency, a like counter picks availability.",
      trap: "Saying 'pick any two of three'. Partitions will happen in a distributed system, so the real choice is C or A while one lasts.",
      fu: [
        ["What is eventual consistency?", "Copies may differ for a while, but once writes stop they all end up with the same value."],
        ["What trade-off exists when there is no partition?", "Latency against consistency: waiting for replicas to confirm is safer but slower. This is the extension called PACELC."],
      ],
    }),
  q("sysd", "url-shortener", "Design a URL shortener.",
    "Two operations: create a short code, and redirect from it. I generate a unique number and encode it in **base62**, using digits and upper and lower case letters (7 characters give about 3.5 trillion codes), then store code to long URL in a key-value table. Reads far outnumber writes, so I put a **cache** in front and run several stateless servers behind a load balancer.",
    {
      why: "It is a cloakroom: hand over a long coat, get a small numbered tag, and the tag gets the coat back. Using a counter means two links can never get the same code; the downside is that codes are guessable, so scramble them if that matters.",
      trap: "Hashing the URL, cutting it to 7 characters and ignoring collisions.",
      code: `public class Main {\n    static final String CHARS =\n        "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";\n\n    static String encode(long id) {\n        var code = new StringBuilder();\n        do {\n            code.append(CHARS.charAt((int) (id % 62)));\n            id /= 62;\n        } while (id > 0);\n        return code.reverse().toString();\n    }\n\n    public static void main(String[] args) {\n        System.out.println(encode(125));\n        System.out.println(encode(1_000_000));\n    }\n}`,
      out: ["21", "4c92"],
      fu: [
        ["301 or 302 redirect?", "301 is permanent, so browsers cache it and you carry less load. 302 brings every click back to you, which you need for analytics or for changing the target."],
        ["How do many servers get unique numbers?", "Each server reserves a block of ids, say 1,000, from a central counter and hands them out locally."],
        ["How would you count clicks without slowing redirects?", "Publish a click event to a queue and aggregate it later."],
      ],
    }),
  q("sysd", "notifications", "Design a notification system for email, SMS and push. What happens when a provider is slow?",
    "The API validates the request, saves it and puts it on a **queue**, one per channel, then replies at once. **Workers** take messages and call the email, SMS or push provider, retrying with delays and moving repeated failures to a **dead-letter queue**. If a provider is slow, only its queue grows. I add workers up to the provider's limit, and if that is not enough I slow the senders down. That is **back-pressure**.",
    {
      why: "A restaurant's order rail: waiters pin up orders and walk away, cooks take them at their own pace. If orders pile up too high you add a cook or stop taking more. The queue absorbs spikes and isolates failures, but delivery is no longer instant and may happen twice, so each message needs an id.",
      trap: "Calling the provider directly inside the API request, or treating the queue as infinite. A backlog that only grows needs a limit and a plan.",
      fu: [
        ["How do you avoid sending the same notification twice?", "Give each one an id and record it when sent; workers skip ids already marked. A crash between sending and recording can still duplicate unless the provider accepts an idempotency key."],
        ["How do you stop a marketing blast from delaying OTP codes?", "Separate queues and workers by priority."],
        ["What is back-pressure?", "A way for a slow consumer to make the producer slow down: a bounded queue that blocks or rejects, or a 429 to the caller."],
      ],
    }),
];

/* ---------------- Diagrams ---------------- */
// Each step adds boxes to the picture, in the order you would draw them on a whiteboard.
// nodes: { id: [col, row, title, note, color] }; steps: [short, title, body, "new ids", [[from, to, label]], extra]
// Naming an arrow again re-lights it with the new label; a label of null removes it.
const fig = (grid, legend, nodes, steps) => {
  const shown = [], edges = [];
  return {
    legend,
    steps: steps.map(([short, title, body, add, links = [], extra]) => {
      const fresh = add.split(" ");
      shown.push(...fresh.filter((id) => !shown.includes(id))); // naming a shown box again just highlights it
      const lit = new Set();
      for (const [from, to, label] of links) {
        const i = edges.findIndex((e) => e.from === from && e.to === to);
        if (label === null) edges.splice(i, 1);
        else if (i < 0) lit.add(edges.push({ from, to, label }) - 1);
        else { edges[i] = { from, to, label }; lit.add(i); }
      }
      return S(short, title, body, {
        grid,
        nodes: shown.map((id) => {
          const [c, r, name, note, color, rows] = nodes[id];
          return B(id, [c, r], name, note, color, { lit: fresh.includes(id), rows });
        }),
        edges: edges.map((e, i) => ({ ...e, flow: lit.has(i) })),
      }, extra);
    }),
  };
};

export const FIGS = {
  "java-micro-monolith": fig([3, 3], [["heap", "Code"], ["meta", "Database"], ["engine", "Router"]], {
    app: [0, 1, "Monolith", "one deployable", "heap"],
    db: [0, 2, "One database", "one transaction", "meta"],
    router: [1, 0, "Router", "sends traffic", "engine"],
    pay: [2, 1, "Payment service", "split out", "heap"],
    paydb: [2, 2, "Payment DB", "private", "meta"],
  }, [
    ["Start", "Start with one app", "All features in one codebase and one database. Method calls and transactions are simple.", "app db", [["app", "db"]]],
    ["Router", "Put a router in front", "When one area really needs to be separate, first add a router so traffic can be moved without clients noticing.", "router", [["router", "app"]]],
    ["Extract", "Move one feature out", "Payments becomes its own service. The router sends payment requests there.", "pay", [["router", "pay"]]],
    ["Own data", "Give it its own data", "Only the payment service touches its tables. Now it can be released alone.", "paydb", [["pay", "paydb"]], { key: "Split for independence, not for fashion." }],
  ]),

  "java-micro-gateway": fig([3, 3], [["stack", "Client"], ["engine", "Gateway"], ["meta", "Registry"], ["heap", "Service"]], {
    c: [0, 1, "Client", "web or mobile", "stack"],
    gw: [1, 1, "API gateway", "auth, limits", "engine"],
    reg: [1, 0, "Registry", "name → addresses", "meta"],
    o: [2, 0.5, "Order service", "2 instances", "heap"],
    p: [2, 1.8, "Payment service", "3 instances", "heap"],
  }, [
    ["Door", "One front door", "The client knows one address. The gateway checks the token and rate limit.", "c gw", [["c", "gw", "HTTPS"]]],
    ["Services", "Services behind it", "Each service runs as several instances whose addresses change.", "o p"],
    ["Register", "Instances register", "On start-up each instance records its address under its service name.", "reg", [["o", "reg"]]],
    ["Route", "Look up and route", "The gateway asks the registry for `order-service` and picks one instance.", "gw", [["gw", "reg", "where?"], ["gw", "o", "call"]], { key: "Call a name, not an IP address." }],
  ]),

  "java-micro-sync-async": fig([3, 2], [["stack", "Caller"], ["heap", "Service"], ["pool", "Broker"]], {
    o: [0, 0.5, "Order service", "handles checkout", "stack"],
    s: [1, 0, "Stock service", "must answer now", "heap"],
    k: [1, 1, "Broker", "holds messages", "pool"],
    e: [2, 1, "Email service", "can run later", "heap"],
  }, [
    ["Caller", "Start with the request", "A user presses Buy and waits for a reply.", "o"],
    ["Sync", "Ask and wait", "Without stock there is no order, so call and wait for the answer.", "s", [["o", "s", "REST"]]],
    ["Publish", "Publish and move on", "The confirmation email can wait, so publish `OrderPlaced` and reply to the user.", "k", [["o", "k", "event"]]],
    ["Consume", "Processed when ready", "If the email service is down, the message stays in the broker until it returns.", "e", [["k", "e"]], { key: "Waiting user: sync. Can happen later: async." }],
  ]),

  "java-micro-resilience": fig([3, 2], [["stack", "Caller"], ["engine", "Breaker"], ["dead", "Slow service"], ["neutral", "Fallback"]], {
    a: [0, 0, "Your service", "timeout 2s", "stack"],
    b: [1, 0, "Circuit breaker", "counts failures", "engine"],
    p: [2, 0, "Payment service", "very slow", "dead"],
    f: [1, 1, "Fallback", "try again later", "neutral"],
  }, [
    ["Timeout", "Never wait forever", "Set a timeout on the call. Without it, threads pile up waiting.", "a p", [["a", "p", "2s max"]]],
    ["Breaker", "Put a breaker in between", "**Closed**: calls pass through and failures are counted. Retries with backoff handle brief errors.", "b", [["a", "p", null], ["a", "b", "call"], ["b", "p", "closed"]]],
    ["Open", "Too many failures: open", "Calls are rejected at once and a fallback is returned. The slow service gets time to recover.", "f", [["b", "f", "open"]]],
    ["Half-open", "Test, then close", "After a wait, a few trial calls go through. Success closes the breaker; failure opens it again.", "b", [], { key: "Closed → Open → Half-open → Closed or Open." }],
  ]),

  "java-micro-saga": fig([3, 2], [["engine", "Coordinator"], ["heap", "Service"], ["dead", "Failed step"]], {
    o: [1, 0, "Orchestrator", "drives the steps", "engine"],
    a: [0, 1, "Order service", "order PENDING", "heap"],
    p: [1, 1, "Payment service", "charge, or refund", "heap"],
    s: [2, 1, "Stock service", "out of stock", "dead"],
  }, [
    ["Create", "1. Create the order", "The coordinator tells the order service to save the order as `PENDING`. That is a local transaction.", "o a", [["o", "a", "1 create"]]],
    ["Pay", "2. Take payment", "The payment service commits its own transaction.", "p", [["o", "p", "2 pay"]]],
    ["Reserve", "3. Reserve stock fails", "No stock. Nothing can be rolled back automatically because the payment is already committed.", "s", [["o", "s", "3 stock"]]],
    ["Undo", "4. Compensate backwards", "The coordinator tells payment to **refund**, then marks the order `CANCELLED`.", "p a", [["o", "p", "4 refund"], ["o", "a", "5 cancel"]], { key: "A saga undoes with new actions, not rollback." }],
  ]),

  "java-micro-outbox": fig([3, 2], [["stack", "Service"], ["meta", "Table"], ["engine", "Relay"], ["pool", "Broker"], ["heap", "Consumer"]], {
    o: [0, 0, "Order service", "one transaction", "stack"],
    db: [0, 1, "Database", "same commit", "meta", [R("", "orders"), R("", "outbox")]],
    r: [1, 1, "Relay", "reads outbox", "engine"],
    k: [1, 0, "Broker", "e.g. Kafka", "pool"],
    c: [2, 0, "Consumer", "skips seen ids", "heap"],
  }, [
    ["Save", "Save both together", "The order row and the event row are committed in one database transaction: both or neither.", "o db", [["o", "db", "write"]]],
    ["Relay", "A relay reads the outbox", "A separate process picks up unsent event rows.", "r", [["db", "r", "read"]]],
    ["Publish", "Publish to the broker", "It sends the event, then marks the row sent. A crash in between means it sends again.", "k", [["r", "k", "publish"]]],
    ["Consume", "Consumer ignores repeats", "The consumer records each event id with its change and skips ids it has seen.", "c", [["k", "c"]], { key: "At-least-once delivery + idempotent consumer." }],
  ]),

  "java-micro-kafka": fig([3, 3], [["stack", "Producer"], ["pool", "Partition"], ["heap", "Consumer"]], {
    pr: [0, 1, "Producer", "key = order id", "stack"],
    p0: [1, 0, "Partition 0", "in order", "pool"],
    p1: [1, 1, "Partition 1", "in order", "pool"],
    p2: [1, 2, "Partition 2", "in order", "pool"],
    c1: [2, 0.4, "Consumer A", "group: billing", "heap"],
    c2: [2, 1.8, "Consumer B", "group: billing", "heap"],
  }, [
    ["Topic", "A topic is split up", "The `orders` topic has three partitions, each an append-only log.", "p0 p1 p2"],
    ["Key", "The key picks the partition", "All events of one order have the same key, so they land in the same partition and stay in order.", "pr", [["pr", "p0"], ["pr", "p1"], ["pr", "p2"]]],
    ["Group", "A group shares the partitions", "Each partition goes to exactly one consumer in the group. A gets two, B gets one.", "c1 c2", [["p0", "c1"], ["p1", "c1"], ["p2", "c2"]], { key: "Order per partition. One consumer per partition per group." }],
  ]),

  "java-micro-tracing": fig([3, 2], [["stack", "Entry"], ["heap", "Service"], ["dead", "Slow hop"], ["meta", "Trace store"]], {
    g: [0, 0, "Gateway", "own time 20 ms", "stack"],
    o: [1, 0, "Order service", "own time 40 ms", "heap"],
    p: [2, 0, "Payment service", "own time 900 ms", "dead"],
    t: [1, 1, "Trace tool", "one timeline", "meta"],
  }, [
    ["Create", "The first hop creates an id", "The gateway gives the request a trace id, say `abc`.", "g"],
    ["Pass on", "Every call forwards it", "The id travels in a header to each next service.", "o p", [["g", "o", "id abc"], ["o", "p", "id abc"]]],
    ["Report", "Each service reports a span", "A span says: for trace `abc`, I started here and took this long.", "t", [["g", "t"], ["o", "t"], ["p", "t"]]],
    ["Find", "Read the timeline", "Payment took 900 ms of its own. That is where to look.", "p", [], { key: "One id across all services." }],
  ]),

  "java-design-singleton": fig([3, 1], [["stack", "Caller"], ["meta", "Holder"], ["heap", "Instance"]], {
    c: [0, 0, "Callers", "any thread", "stack"],
    h: [1, 0, "Holder class", "loaded on 1st use", "meta"],
    i: [2, 0, "INSTANCE", "only one", "heap"],
  }, [
    ["Ask", "Threads call get()", "Nothing has been created yet.", "c"],
    ["Load", "First call loads the holder", "The JVM initialises a class only once, even if many threads arrive together.", "h", [["c", "h", "get()"]]],
    ["Create", "The instance is created once", "Every later call returns the same object, with no locking in your code.", "i", [["h", "i", "creates"]], { key: "Let class loading do the locking." }],
  ]),

  "java-design-factory-builder": fig([3, 2], [["stack", "Caller"], ["engine", "Pattern"], ["heap", "Object"]], {
    c: [0, 0, "Caller", "asks for a type", "stack"],
    f: [1, 0, "Factory", "chooses a class", "engine"],
    o: [2, 0, "Circle", "is a Shape", "heap"],
    c2: [0, 1, "Caller", "sets options", "stack"],
    b: [1, 1, "Builder", "collects values", "engine"],
    r: [2, 1, "HttpRequest", "built once", "heap"],
  }, [
    ["Factory", "Factory: which one?", "The caller says `circle` and does not know the class behind it.", "c f", [["c", "f", "type"]]],
    ["Product", "It returns the interface", "Adding a new shape changes the factory, not the callers.", "o", [["f", "o", "new"]]],
    ["Builder", "Builder: how to assemble?", "The caller sets only the values it cares about, one named step at a time.", "c2 b", [["c2", "b", "steps"]]],
    ["Build", "build() makes the object", "The finished object can be immutable.", "r", [["b", "r", "build()"]], { key: "Factory picks. Builder assembles." }],
  ]),

  "java-design-strategy-observer": fig([3, 3], [["stack", "Caller"], ["engine", "Interface"], ["heap", "Implementation"]], {
    s: [0, 0, "OrderService", "checkout", "stack"],
    i: [1, 0, "PayStrategy", "interface", "engine"],
    card: [2, 0, "CardPay", "one is chosen", "heap"],
    ev: [0, 1.5, "OrderPlaced", "event", "engine"],
    mail: [1, 1, "Email listener", "subscriber", "heap"],
    audit: [1, 2, "Audit listener", "subscriber", "heap"],
  }, [
    ["Interface", "Strategy: depend on an interface", "`OrderService` only knows `PayStrategy`.", "s i", [["s", "i", "uses"]]],
    ["Plug in", "Plug in one implementation", "Card today, UPI tomorrow, without editing `OrderService`.", "card", [["card", "i"]]],
    ["Event", "Observer: announce", "After the order, the service announces that it happened.", "ev", [["s", "ev", "emits"]]],
    ["Listen", "All subscribers react", "Add a listener and the publisher does not change.", "mail audit", [["ev", "mail"], ["ev", "audit"]], { key: "Strategy: one of many. Observer: all of many." }],
  ]),

  "java-design-parking-lot": fig([3, 2], [["engine", "Coordinator"], ["heap", "Class"], ["meta", "Interface"]], {
    lot: [1, 0, "ParkingLot", "park, unpark", "engine"],
    spot: [0, 0, "Spot", "size, vehicle", "heap"],
    v: [0, 1, "Vehicle", "plate, size", "heap"],
    t: [1, 1, "Ticket", "spot, entry time", "heap"],
    fee: [2, 0, "FeeStrategy", "interface", "meta"],
  }, [
    ["Core", "Draw the main class", "After agreeing the requirements, start with the class that offers `park` and `unpark`.", "lot"],
    ["Things", "Add the nouns", "A lot has spots; a spot holds at most one vehicle.", "spot v", [["lot", "spot", "has"], ["spot", "v", "holds"]]],
    ["Ticket", "Record each visit", "`park` returns a ticket with the spot and entry time; `unpark` uses it to charge.", "t", [["lot", "t", "issues"]]],
    ["Pricing", "Isolate what changes", "Pricing rules change often, so they sit behind an interface.", "fee", [["lot", "fee", "uses"]], { key: "Requirements, classes, relationships, then edge cases." }],
  ]),

  "java-design-rate-limiter": fig([3, 2], [["stack", "Client"], ["engine", "Limiter"], ["meta", "Redis"], ["heap", "API"], ["dead", "Rejected"]], {
    c: [0, 0, "Client", "sends requests", "stack"],
    l: [1, 0, "Rate limiter", "take 1 token", "engine"],
    r: [1, 1, "Redis", "bucket per user", "meta"],
    a: [2, 0, "API server", "does the work", "heap"],
    x: [0, 1, "429", "bucket empty", "dead"],
  }, [
    ["Place", "Limiter sits in front", "Every request passes through it, usually in the gateway.", "c l a", [["c", "l"]]],
    ["Bucket", "A bucket per user", "Redis stores tokens left and last refill time, shared by all servers.", "r", [["l", "r", "take"]]],
    ["Allow", "Token available: pass", "One token is removed and the request continues.", "a", [["l", "a", "yes"]]],
    ["Reject", "Empty: reject", "Reply 429 with a `Retry-After` header.", "x", [["l", "x", "no"]], { key: "Refill steadily, spend one per request." }],
  ]),

  "java-design-lru-cache": fig([3, 2], [["meta", "HashMap"], ["heap", "List node"], ["dead", "Evicted next"]], {
    m: [1, 0, "HashMap", "key → node", "meta"],
    h: [0, 1, "Node C", "newest (head)", "heap"],
    n: [1, 1, "Node A", "middle", "heap"],
    t: [2, 1, "Node B", "oldest (tail)", "dead"],
  }, [
    ["Map", "A map for speed", "Look up any key in O(1).", "m"],
    ["List", "A list for order", "A doubly linked list: most recently used at the head, least at the tail.", "h n t", [["h", "n"], ["n", "t"]]],
    ["Link", "The map points into the list", "So you can jump straight to a node and unlink it without searching.", "m", [["m", "h"], ["m", "n"], ["m", "t"]]],
    ["Evict", "Full: drop the tail", "A new key goes to the head; node B is removed from both the list and the map.", "t", [], { key: "HashMap finds, linked list orders." }],
  ]),

  "java-sysd-approach": fig([3, 2], [["stack", "Understand"], ["engine", "Design"], ["heap", "Go deep"]], {
    a: [0, 0, "1 Requirements", "5 min", "stack"],
    b: [1, 0, "2 Numbers", "5 min", "stack"],
    c: [2, 0, "3 API and data", "5-10 min", "engine"],
    d: [2, 1, "4 Diagram", "10 min", "engine"],
    e: [1, 1, "5 Deep dive", "15 min", "heap"],
  }, [
    ["Ask", "Ask what it must do", "Agree the two or three core features and what is out of scope.", "a"],
    ["Size", "Estimate the size", "Requests per second, read/write ratio, storage.", "b", [["a", "b"]]],
    ["Define", "Define API and data", "The main endpoints and tables.", "c", [["b", "c"]]],
    ["Draw", "Draw the simple version", "Client, load balancer, service, database. Make it work end to end.", "d", [["c", "d"]]],
    ["Deepen", "Fix the weak spot", "Find the bottleneck, fix it, and say what the fix costs.", "e", [["d", "e"]], { key: "Requirements first, boxes later." }],
  ]),

  "java-sysd-scaling": fig([3, 3], [["stack", "Client"], ["engine", "Balancer"], ["heap", "App server"], ["meta", "Shared store"]], {
    c: [0, 0, "Clients", "many users", "stack"],
    lb: [1, 0, "Load balancer", "health checks", "engine"],
    a: [0.4, 1, "App server 1", "stateless", "heap"],
    b: [1.6, 1, "App server 2", "stateless", "heap"],
    s: [1, 2, "Shared store", "sessions, data", "meta"],
  }, [
    ["One", "One server", "Vertical scaling means making this one machine bigger, up to a limit.", "c a"],
    ["Balancer", "Add a load balancer", "Clients now talk to one address.", "lb", [["c", "lb"], ["lb", "a"]]],
    ["More", "Add more servers", "Horizontal scaling: add copies. A failed one is taken out of rotation.", "b", [["lb", "b"]]],
    ["State", "Move state out", "Sessions and data live outside the app, so any server can handle any request.", "s", [["a", "s"], ["b", "s"]], { key: "Stateless servers scale by adding copies." }],
  ]),

  "java-sysd-caching": fig([3, 2], [["stack", "App"], ["pool", "Cache"], ["meta", "Database"]], {
    a: [0, 0.5, "App", "your service", "stack"],
    c: [1.5, 0, "Cache", "Redis, with TTL", "pool"],
    d: [1.5, 1, "Database", "source of truth", "meta"],
  }, [
    ["Base", "The database holds the truth", "Every read goes to it, which gets slow under load.", "a d", [["a", "d"]]],
    ["Read", "Check the cache first", "A hit returns straight away.", "c", [["a", "c", "1 get"]]],
    ["Miss", "On a miss, fill it", "Read from the database, put the value in the cache with an expiry, return it.", "c d", [["a", "d", "2 read"], ["a", "c", "3 fill"]]],
    ["Write", "On a write, delete the key", "Update the database, then delete the cached entry. The next read fetches fresh data.", "c", [["a", "d", "update"], ["a", "c", "delete"]], { key: "Cache-aside: check the cache first, delete on write." }],
  ]),

  "java-sysd-replication-sharding": fig([3, 2], [["stack", "App"], ["meta", "Primary"], ["heap", "Replica"], ["pool", "Shard"]], {
    a: [0, 0, "App", "reads and writes", "stack"],
    p: [1, 0, "Primary", "takes writes", "meta"],
    r: [2, 0, "Replica", "reads", "heap"],
    s2: [1, 1, "Shard 2", "users N-Z", "pool"],
  }, [
    ["One", "One database", "It takes every read and write.", "a p", [["a", "p", "write"]]],
    ["Replicate", "Add a read replica", "The primary streams changes to a copy. Reads move there; it can take over if the primary dies.", "r", [["p", "r", "copy"]]],
    ["Shard", "Split the writes", "When one primary cannot keep up, split rows by key. The primary you already have becomes shard 1 (users A-M); a second primary, shard 2, takes N-Z.", "s2", [["a", "s2"]], { key: "Replicas copy data. Shards divide it." }],
  ]),

  "java-sysd-cap": fig([3, 2], [["stack", "Client"], ["meta", "Copy of data"], ["dead", "Broken link"]], {
    c: [0, 0, "Client", "writes x = 2", "stack"],
    a: [1, 0, "Node A", "x = 2", "meta"],
    x: [1.9, 0.5, "Network cut", "no sync", "dead"],
    b: [1, 1, "Node B", "x = 1 (old)", "meta"],
    c2: [0, 1, "Client 2", "reads x", "stack"],
  }, [
    ["Copies", "Two copies of the data", "Normally they stay in step.", "a b"],
    ["Cut", "The network between them breaks", "A write reaches node A but cannot be copied to node B.", "c x", [["c", "a", "write"]]],
    ["Read", "Someone reads from B", "B must now choose what to do.", "c2", [["c2", "b", "read"]]],
    ["Choose", "Error, or old value?", "**CP**: B refuses to answer. **AP**: B answers `x = 1`, which is out of date.", "b", [], { key: "During a partition: consistency or availability." }],
  ]),

  "java-sysd-url-shortener": fig([3, 2], [["stack", "Client"], ["engine", "Service"], ["pool", "Cache"], ["meta", "Storage"]], {
    c: [0, 0, "Client", "create or click", "stack"],
    s: [1, 0, "URL service", "behind a balancer", "engine"],
    d: [2, 0, "Database", "code → long URL", "meta"],
    id: [1, 1, "ID generator", "next number", "neutral"],
    ca: [2, 1, "Cache", "popular codes", "pool"],
  }, [
    ["API", "Two endpoints", "`POST /urls` returns a short code. `GET /{code}` redirects.", "c s", [["c", "s"]]],
    ["Number", "Get a unique number", "Encode it in base62 to make a short code with no collisions.", "id", [["s", "id", "next"]]],
    ["Store", "Save the mapping", "One row per code. A key-value lookup is all you need.", "d", [["s", "d"]]],
    ["Cache", "Cache the popular ones", "Most traffic is redirects of a few links, so check the cache before the database.", "ca", [["s", "ca"]], { key: "Read-heavy: cache it." }],
  ]),

  "java-sysd-notifications": fig([4, 2], [["stack", "Caller"], ["engine", "Service"], ["pool", "Queue"], ["heap", "Worker"], ["dead", "Failures"]], {
    c: [0, 0, "Order service", "asks to notify", "stack"],
    a: [1, 0, "Notify API", "saves, replies", "engine"],
    q: [2, 0, "Queue", "one per channel", "pool"],
    w: [3, 0, "Workers", "retry, back off", "heap"],
    p: [3, 1, "Provider", "email, SMS, push", "neutral"],
    d: [2, 1, "Dead-letter", "gave up", "dead"],
  }, [
    ["Accept", "Accept the request", "Validate, save with an id, and reply immediately.", "c a", [["c", "a"]]],
    ["Queue", "Put it on a queue", "The queue absorbs bursts. Each channel has its own, so slow SMS does not delay email.", "q", [["a", "q"]]],
    ["Work", "Workers pull messages", "They take only as many as they can handle.", "w", [["q", "w"]]],
    ["Send", "Call the provider", "With a timeout, retries and respect for the provider's rate limit.", "p", [["w", "p"]]],
    ["Fail", "Park the failures", "After several tries the message goes to a dead-letter queue to inspect.", "d", [["w", "d"]], { key: "Queue between you and anything slow." }],
  ]),
};
