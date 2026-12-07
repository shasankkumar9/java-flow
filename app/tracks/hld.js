// High-level design: requirements, numbers, boxes, then what breaks at scale.
import { B, e, f, D, S, L } from "./make";

const n = (id, at, title, note, color, lit) => B(id, at, title, note, color, { lit });

/* ---------- Scaling a web system ---------- */
const users = (lit) => n("u", [0, 0.5], "Users", "browsers", "stack", lit);
const lb = (lit) => n("lb", [1, 0.5], "Load balancer", "health checks", "engine", lit);
const app = (id, row, title, lit) => n(id, [2, row], title, "stateless", "heap", lit);
const cache = (lit) => n("c", [3, 0], "Cache", "hot reads", "pool", lit);
const data = (lit) => n("db", [3, 1], "Database", "source of truth", "meta", lit);

export const hldScale = L("hld-scale", "Scaling a system", "HLD: from one server to many",
  [["stack", "Client"], ["engine", "Traffic"], ["heap", "App server"], ["pool", "Cache"], ["meta", "Database"]], "estimate.txt", "sh",
  `# Always state the numbers first
users per day     1,000,000
requests per user 20
average load      20,000,000 / 86,400 s  = ~230 req/s
peak (x5)         ~1,200 req/s
read : write      90 : 10`, [
    S("One box", [1], "Start with the simplest thing", "One server and one database. Say why it stops working: a single failure takes everything down, and it only grows by getting bigger.", "Start small, then justify each box.", D([4, 2], [users(true), app("a", 0.5, "App server", true), data(true)], [f("u", "a"), f("a", "db")])),
    S("Numbers", [2, 3, 4, 5], "Estimate before designing", "A million daily users at 20 requests is about 230 per second on average, perhaps 1,200 at peak. That is a few app servers, not hundreds.", "Rough numbers drive the design.", D([4, 2], [users(true), app("a", 0.5, "App server", true), data()], [f("u", "a", "1,200/s"), e("a", "db")])),
    S("Scale out", [5], "Add stateless app servers", "A load balancer spreads traffic. Sessions move to a token or a shared store, so any server can take any request.", "Stateless servers scale horizontally.", D([4, 2], [users(true), lb(true), app("a", 0, "App #1", true), app("b", 1, "App #2", true), data()], [f("u", "lb"), f("lb", "a"), f("lb", "b"), e("a", "db"), e("b", "db")])),
    S("Cache", [6], "Serve repeated reads from memory", "With 90% reads, a cache such as Redis removes most database load. Decide how long stale data is acceptable.", "Cache what is read often.", D([4, 2], [users(), lb(), app("a", 0, "App #1", true), app("b", 1, "App #2"), cache(true), data()], [e("u", "lb"), e("lb", "a"), e("lb", "b"), f("a", "c"), e("a", "db"), e("b", "db")])),
  ]);

/* ---------- URL shortener ---------- */
const cl = (lit) => n("cl", [0, 0], "Client", "browser", "stack", lit);
const api = (lit) => n("api", [1, 0], "Shortener API", "POST · GET", "heap", lit);
const gen = (lit) => n("gen", [2, 0], "ID generator", "unique number", "engine", lit);
const kv = (lit) => n("kv", [2, 1], "Store", "code → long URL", "meta", lit);
const hot = (lit) => n("hot", [0, 1], "Cache", "popular codes", "pool", lit);
const us = (nodes, edges) => D([3, 2], nodes, edges);

export const hldShortener = L("hld-shortener", "URL shortener", "HLD: design a URL shortener",
  [["stack", "Client"], ["heap", "Service"], ["engine", "IDs"], ["meta", "Storage"], ["pool", "Cache"]], "api.txt", "sh",
  `POST /links        { "url": "https://shop.dev/very/long/path" }
201                { "code": "q0V" }

GET /q0V
302                Location: https://shop.dev/very/long/path

# 100M new links a month = ~40 writes/s, reads 100x more
# 7 base62 characters   = 62^7 = ~3.5 trillion codes`, [
    S("API", [1, 2, 4, 5], "Two operations define it", "Create a short code, and redirect from a code. Writing these down fixes the data model: `code → url`.", "Define the API first.", us([cl(true), api(true)], [f("cl", "api")])),
    S("Size", [7, 8], "Estimate load and key space", "About 40 writes and 4,000 reads per second: read-heavy. Seven base62 characters cover trillions of links.", "Read-heavy changes everything.", us([cl(), api(true)], [f("cl", "api", "100:1")])),
    S("Create", [1, 2], "Turn a unique number into a code", "Take a number from a sequence or Snowflake-style generator and encode it in base62. No collision checks needed.", "Unique id in, unique code out.", us([cl(true), api(true), gen(true), kv(true)], [f("cl", "api"), f("api", "gen"), f("api", "kv", "save")])),
    S("Redirect", [4, 5], "Reads hit the cache first", "Popular codes are served from memory; misses go to the store and fill the cache.", "Optimise the common path.", us([cl(true), api(true), gen(), kv(true), hot(true)], [f("cl", "api"), f("api", "hot"), e("api", "kv")])),
    S("Trade-offs", [5], "Say what you chose and why", "`301` lets browsers cache the redirect and cuts load; `302` keeps every click visible for analytics. A key-value store fits because there are no joins.", "Every choice has a cost.", us([cl(), api(true), gen(), kv(true), hot()], [e("cl", "api"), e("api", "hot"), f("api", "kv")])),
  ]);

/* ---------- Cache-aside ---------- */
const svc = (lit) => n("s", [0, 0.5], "Service", "reads & writes", "stack", lit);
const rd = (note, color, lit) => n("c", [1.4, 0], "Redis", note, color, lit);
const pg = (note, lit) => n("d", [1.4, 1], "PostgreSQL", note, "meta", lit);

export const hldCache = L("hld-cache", "Caching", "HLD: the cache-aside pattern",
  [["stack", "Service"], ["pool", "Cache"], ["meta", "Database"], ["dead", "Stale"]], "ProductService.java", "java",
  `@Cacheable(value = "product", key = "#id")
public Product find(long id) {
  return repository.findById(id).orElseThrow();
}

@CacheEvict(value = "product", key = "#product.id")
public Product update(Product product) {
  return repository.save(product);
}`, [
    S("Miss", [1, 3], "First read goes to the database", "Redis has nothing for this id, so the method runs and loads the row.", "A miss costs one extra hop.", D([2.4, 2], [svc(true), rd("empty", "pool", true), pg("row 42", true)], [f("s", "c", "get"), f("s", "d", "load")])),
    S("Fill", [1], "The result is stored for next time", "Spring puts the returned product in Redis under its id. Set a time-to-live so mistakes expire.", "Always set a TTL.", D([2.4, 2], [svc(true), rd("product 42", "pool", true), pg("row 42")], [f("s", "c", "put"), e("s", "d")])),
    S("Hit", [1], "Later reads skip the database", "The method body does not run at all; the value comes from memory.", "Hits are the whole point.", D([2.4, 2], [svc(true), rd("hit", "pool", true), pg("idle")], [f("s", "c", "get"), e("s", "d")])),
    S("Write", [6, 8], "Update the database, then evict", "Remove the cached copy instead of rewriting it, so the next read loads fresh data. A short window of staleness can remain.", "Evict on write.", D([2.4, 2], [svc(true), B("c", [1.4, 0], "Redis", "evicted", "dead", { lit: true }), pg("row 42 updated", true)], [f("s", "c", "evict"), f("s", "d", "save")])),
  ]);

/* ---------- Replication & sharding ---------- */
const w = (lit) => n("a", [0, 0.5], "App", "reads & writes", "stack", lit);
const primary = (lit) => n("p", [1, 0.5], "Primary", "all writes", "heap", lit);
const replica = (id, row, lit) => n(id, [2, row], "Replica", "reads only", "meta", lit);
const shard = (id, row, title, note) => n(id, [2, row], title, note, "heap", true);

export const hldData = L("hld-data", "Replication & sharding", "HLD: scaling the database",
  [["stack", "Application"], ["heap", "Takes writes"], ["meta", "Read copy"], ["engine", "Router"]], "order-of-work.txt", "sh",
  `# try in this order
1. indexes and better queries
2. a bigger machine
3. cache hot reads
4. read replicas        (scales reads)
5. sharding             (scales writes and storage)`, [
    S("First", [2, 3, 4], "Exhaust the cheap fixes", "A missing index is a far more common problem than a database that is too small.", "Don't shard early.", D([3, 2], [w(true), primary(true)], [f("a", "p")])),
    S("Replicas", [5], "Copies take the reads", "The primary streams its changes to replicas. Writes still go to one place.", "Replication scales reads, not writes.", D([3, 2], [w(true), primary(true), replica("r1", 0, true), replica("r2", 1, true)], [f("a", "p"), f("p", "r1"), f("p", "r2")])),
    S("Lag", [5], "Replicas can be behind", "A user may not see their own update if it is read from a replica. Read from the primary right after a write when that matters.", "Replication is usually asynchronous.", D([3, 2], [w(true), primary(), replica("r1", 0, true), replica("r2", 1)], [e("a", "p"), f("p", "r1", "delay"), e("p", "r2")])),
    S("Shard", [6], "Split rows across primaries", "A router sends each customer to one shard by hashing the key. Queries across shards and re-balancing become hard.", "Choose the shard key carefully.", D([3, 2], [w(true), n("p", [1, 0.5], "Router", "hash(customerId)", "engine", true), shard("r1", 0, "Shard A", "half the customers"), shard("r2", 1, "Shard B", "the other half")], [f("a", "p"), f("p", "r1"), f("p", "r2")])),
  ]);
