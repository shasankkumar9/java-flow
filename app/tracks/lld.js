// Low-level design: requirements, then classes, then how they cooperate.
import { B, R, e, f, D, S, L } from "./make";

const n = (id, at, title, note, color, lit, rows) => B(id, at, title, note, color, { lit, rows });

/* ---------- Parking lot ---------- */
const lot = (lit) => n("lot", [0, 0], "ParkingLot", "park() · leave()", "stack", lit);
const floor = (lit) => n("fl", [1, 0], "Floor", "has spots", "meta", lit);
const spot = (lit, note = "type · free?") => n("sp", [2, 0], "Spot", note, "heap", lit);
const ticket = (lit) => n("tk", [2, 1], "Ticket", "spot · entry time", "pool", lit);
const price = (lit) => n("pr", [0, 1], "PricingRule", "interface", "engine", lit);
const pl = (nodes, edges) => D([3, 2], nodes, edges);

export const lldParking = L("lld-parking", "Parking lot", "LLD: design a parking lot",
  [["stack", "Entry point"], ["meta", "Container"], ["heap", "Resource"], ["pool", "Record"], ["engine", "Policy"]], "ParkingLot.java", "java",
  `enum VehicleType { BIKE, CAR, TRUCK }
record Ticket(String id, Spot spot, Instant entry) {}
interface PricingRule { Money charge(Ticket t, Instant exit); }

class ParkingLot {
  private final Map<VehicleType, Queue<Spot>> free;   // concurrent queues
  private final PricingRule pricing;

  Ticket park(VehicleType type) {
    Spot spot = free.get(type).poll();               // atomic claim
    if (spot == null) throw new LotFullException(type);
    return new Ticket(newId(), spot, Instant.now());
  }
  Money leave(Ticket t) {
    free.get(t.spot().type()).add(t.spot());
    return pricing.charge(t, Instant.now());
  }
}`, [
    S("Scope", [1], "Agree the requirements first", "Several floors, three vehicle types, a ticket on entry, payment on exit. Ask what is **out** of scope (reservations, payment gateways).", "Requirements before classes.", pl([lot(true)])),
    S("Nouns", [2, 5], "Nouns become classes", "The lot has floors, floors have spots, and a ticket records one stay. Give each class one reason to change.", "Model what the problem names.", pl([lot(), floor(true), spot(true), ticket(true)], [e("lot", "fl"), e("fl", "sp"), e("tk", "sp")])),
    S("Policy", [3, 7], "Isolate what will change", "Pricing varies (hourly, flat, weekend), so it is an interface injected into the lot: the Strategy pattern.", "Hide change behind an interface.", pl([lot(true), floor(), spot(), ticket(), price(true)], [e("lot", "fl"), e("fl", "sp"), e("tk", "sp"), f("lot", "pr", "uses")])),
    S("Park", [10, 11, 12], "Claim a spot atomically", "Two gates must never get the same spot. `poll()` on a concurrent queue removes it in one step, with no search-then-mark race.", "Say how you handle concurrency.", pl([lot(true), floor(), spot(true, "taken"), ticket(true), price()], [f("lot", "fl"), f("fl", "sp", "poll"), e("tk", "sp")])),
    S("Leave", [15, 16], "Free the spot, charge the fee", "The spot goes back on its queue and the pricing rule computes the amount from the ticket.", "Walk through every use case.", pl([lot(true), floor(), spot(true, "free again"), ticket(true), price(true)], [e("lot", "fl"), e("fl", "sp"), f("lot", "pr", "charge")])),
  ]);

/* ---------- Rate limiter ---------- */
const reqs = (note, lit) => n("req", [0, 0], "Requests", note, "stack", lit);
const bucket = (tokens, hot) => n("bk", [1, 0], "Bucket", "capacity 3", "pool", true, [R("", "tokens", String(tokens), { hot })]);
const out = (title, note, color) => n("out", [2, 0], title, note, color, true);

export const lldLimiter = L("lld-limiter", "Rate limiter", "LLD: a token bucket rate limiter",
  [["stack", "Caller"], ["pool", "Bucket"], ["heap", "Allowed"], ["dead", "Rejected"]], "TokenBucket.java", "java",
  `class TokenBucket {
  private final int capacity;
  private final double perNano;              // refill rate
  private double tokens;
  private long last = System.nanoTime();

  synchronized boolean tryAcquire() {
    long now = System.nanoTime();
    tokens = Math.min(capacity, tokens + (now - last) * perNano);
    last = now;
    if (tokens < 1) return false;            // respond 429
    tokens--;
    return true;
  }
}`, [
    S("Full", [2, 4], "The bucket holds spare capacity", "It starts with 3 tokens. Capacity is the largest **burst** you accept; the refill rate is the long-term limit.", "Two numbers define the limit.", D([3, 1], [reqs("none yet"), bucket(3)], [])),
    S("Spend", [11, 12, 13], "Each request takes a token", "Three quick requests pass, and the bucket empties.", "Bursts are allowed up to capacity.", D([3, 1], [reqs("3 arrive", true), bucket(0, true), out("Allowed", "200 OK", "heap")], [f("req", "bk"), f("bk", "out")])),
    S("Reject", [11], "No token, no service", "The fourth request is refused. Return `429 Too Many Requests` with a `Retry-After` header.", "Reject early and cheaply.", D([3, 1], [reqs("4th arrives", true), bucket(0), out("Rejected", "429", "dead")], [f("req", "bk"), e("bk", "out")])),
    S("Refill", [8, 9, 10], "Refill is computed, not scheduled", "On each call add `elapsed × rate`, capped at capacity. No background timer is needed per user.", "Lazy refill scales to many keys.", D([3, 1], [reqs("later", true), bucket(2, true), out("Allowed", "200 OK", "heap")], [f("req", "bk"), f("bk", "out")])),
    S("Cluster", [7], "One bucket per server is not a global limit", "`synchronized` protects one JVM. For a cluster keep the bucket in Redis and update it atomically with a script.", "A shared limit needs shared state.", D([3, 2], [n("a", [0, 0], "app #1", "own memory", "stack", true), n("b", [0, 1], "app #2", "own memory", "stack", true), n("r", [2, 0.5], "Redis", "one bucket per user", "meta", true)], [f("a", "r"), f("b", "r")])),
  ]);

/* ---------- LRU cache ---------- */
const map = (keys, lit) => n("map", [0, 0], "HashMap", "key → node", "meta", lit, keys.map((k) => R("", k, "→")));
const list = (keys, hot, lit) => n("list", [1.6, 0], "Linked list", "newest on top", "heap", lit, keys.map((k) => R("", k, undefined, { hot: k === hot })));
const lru = (m, l, edges = []) => D([2.6, 1], [m, l], edges);

export const lldLru = L("lld-lru", "LRU cache", "LLD: O(1) least-recently-used cache",
  [["meta", "Index"], ["heap", "Usage order"], ["hot", "Just touched"]], "LruCache.java", "java",
  `class LruCache<K, V> extends LinkedHashMap<K, V> {
  private final int capacity;

  LruCache(int capacity) {
    super(16, 0.75f, true);        // true = order by access
    this.capacity = capacity;
  }

  @Override
  protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
    return size() > capacity;      // evict the least recent
  }
}`, [
    S("Two needs", [1], "Fast lookup and fast reordering", "A hash map finds a key in O(1). A doubly linked list moves a node or drops the oldest in O(1). You need both.", "Map + doubly linked list.", lru(map(["A", "B", "C"], true), list(["C", "B", "A"], "", true), [e("map", "list")])),
    S("Read", [5], "A read moves the entry to the front", "`get(A)` finds A through the map, then relinks it as the newest. `accessOrder = true` does this for you.", "Reading counts as using.", lru(map(["A", "B", "C"], true), list(["A", "C", "B"], "A", true), [f("map", "list", "get(A)")])),
    S("Evict", [10, 11], "Over capacity, drop the oldest", "With capacity 3, `put(D)` makes four entries, so B, the least recently used, is removed from both structures.", "Evict from the tail.", lru(map(["A", "C", "D"], true), list(["D", "A", "C"], "D", true), [f("map", "list", "put(D)")])),
    S("Threads", [1], "This version is not thread-safe", "Even `get` changes the order. Wrap it with `Collections.synchronizedMap`, or use a library such as Caffeine in production.", "In production, use a real cache.", lru(map(["A", "C", "D"]), list(["D", "A", "C"], "", true), [e("map", "list")])),
  ]);
