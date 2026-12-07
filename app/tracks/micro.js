// Microservices with Spring Boot / Spring Cloud.
import { B, e, f, D, S, L } from "./make";

const n = (id, at, title, note, color, lit) => B(id, at, title, note, color, { lit });

/* ---------- API gateway ---------- */
const app = (lit) => n("app", [0, 1], "Client", "web or mobile", "stack", lit);
const gw = (lit, note = "one entry point") => n("gw", [1, 1], "API gateway", note, "engine", lit);
const svc = (id, row, title, lit) => n(id, [2, row], title, "own process", "heap", lit);
const db = (id, row, title, lit) => n(id, [3, row], title, "private data", "meta", lit);
const all = (x = {}) => [app(x.app), gw(x.gw, x.note), svc("o", 0, "Orders", x.o), svc("p", 1, "Payments", x.p), svc("u", 2, "Users", x.u), db("od", 0, "orders db", x.od), db("pd", 1, "payments db", x.pd), db("ud", 2, "users db", x.ud)];
const owns = [e("o", "od"), e("p", "pd"), e("u", "ud")];

export const msGateway = L("ms-gateway", "Services & API gateway", "Many services behind one front door",
  [["stack", "Client"], ["engine", "Gateway"], ["heap", "Service"], ["meta", "Its database"]], "application.yml", "yml",
  `spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: orders
              uri: lb://order-service
              predicates:
                - Path=/api/orders/**
            - id: users
              uri: lb://user-service
              predicates:
                - Path=/api/users/**`, [
    S("Split", [8, 12], "Split by business capability", "Orders, payments and users are separate deployable apps. Each can be released and scaled on its own.", "A service owns one business area.", D([4, 3], [svc("o", 0, "Orders", true), svc("p", 1, "Payments", true), svc("u", 2, "Users", true)])),
    S("Data", [8], "Each service owns its data", "No service reads another's tables. They ask through an API or react to events, so schemas can change safely.", "Database per service.", D([4, 3], [svc("o", 0, "Orders"), svc("p", 1, "Payments"), svc("u", 2, "Users"), db("od", 0, "orders db", true), db("pd", 1, "payments db", true), db("ud", 2, "users db", true)], owns)),
    S("Front door", [7, 8, 10], "The gateway routes by path", "Clients know one address. `/api/orders/**` is forwarded to a running instance of `order-service`.", "Clients never call services directly.", D([4, 3], all({ app: true, gw: true, o: true, od: true }), [f("app", "gw"), f("gw", "o"), e("gw", "p"), e("gw", "u"), ...owns])),
    S("Shared", [3], "Shared concerns live at the edge", "Authentication, rate limits, CORS and request logging are applied once here instead of in every service.", "But keep business logic out of it.", D([4, 3], all({ gw: true, note: "auth · limits" }), [f("app", "gw"), e("gw", "o"), e("gw", "p"), e("gw", "u"), ...owns])),
  ]);

/* ---------- Discovery ---------- */
const reg = (lit) => n("reg", [1, 0], "Registry", "Eureka / DNS", "meta", lit);
const call = (lit) => n("c", [0, 1], "order-service", "caller", "stack", lit);
const i1 = (lit) => n("i1", [2, 0.5], "payment #1", "10.0.0.7", "heap", lit);
const i2 = (lit) => n("i2", [2, 1.6], "payment #2", "10.0.0.9", "heap", lit);

export const msDiscovery = L("ms-discovery", "Discovery & load balancing", "Find instances by name, spread the calls",
  [["stack", "Caller"], ["meta", "Registry"], ["heap", "Instance"], ["dead", "Failed"]], "PaymentClient.java", "java",
  `@Bean
@LoadBalanced
RestClient.Builder restClientBuilder() { return RestClient.builder(); }

Receipt pay(RestClient.Builder builder, Payment payment) {
  return builder.build().post()
      .uri("http://payment-service/payments")
      .body(payment)
      .retrieve()
      .body(Receipt.class);
}`, [
    S("Register", [7], "Instances announce themselves", "On start-up each payment instance registers its address under the name `payment-service`, then keeps sending heartbeats.", "Addresses change; names don't.", D([3, 2.4], [reg(true), call(), i1(true), i2(true)], [f("i1", "reg"), f("i2", "reg")])),
    S("Look up", [2, 7], "The caller asks for the name", "`@LoadBalanced` makes the client resolve `payment-service` through the registry (and cache the answer).", "Call a name, not an IP.", D([3, 2.4], [reg(true), call(true), i1(), i2()], [f("c", "reg", "who?")])),
    S("Balance", [6], "Calls rotate across instances", "The client picks one instance, round-robin by default. Adding a third instance needs no config change.", "Balancing happens in the caller.", D([3, 2.4], [reg(), call(true), i1(true), i2()], [f("c", "i1"), e("c", "i2")])),
    S("Fail", [6], "Dead instances drop out", "Missed heartbeats remove an instance. Until then a call can still fail, so add timeouts and retry on another instance.", "On Kubernetes, DNS and Services do this job.", D([3, 2.4], [reg(true), call(true), B("i1", [2, 0.5], "payment #1", "no heartbeat", "dead", { dim: true }), i2(true)], [f("c", "i2", "retry")])),
  ]);

/* ---------- Circuit breaker ---------- */
const os = (lit) => n("o", [0, 0], "order-service", "caller", "stack", lit);
const cb = (note, color, lit) => n("cb", [1, 0], "Breaker", note, color, lit);
const pay = (note, color, lit) => n("p", [2, 0], "payment-service", note, color, lit);
const fb = (lit) => n("fb", [1, 1], "Fallback", "queue for later", "pool", lit);

export const msBreaker = L("ms-breaker", "Circuit breaker", "Stop calling a service that is failing",
  [["stack", "Caller"], ["heap", "Closed: calls pass"], ["dead", "Open: calls blocked"], ["pool", "Fallback"]], "PaymentGateway.java", "java",
  `@CircuitBreaker(name = "payment", fallbackMethod = "later")
Receipt charge(Order order) {
  return client.charge(order);
}

Receipt later(Order order, Throwable cause) {
  return Receipt.pending(order.id());
}

# application.yml
resilience4j.circuitbreaker.instances.payment:
  slidingWindowSize: 10
  failureRateThreshold: 50
  waitDurationInOpenState: 10s`, [
    S("Closed", [1, 3], "Normally calls pass straight through", "The breaker counts results of the last 10 calls while the payment service is healthy.", "Closed means working.", D([3, 2], [os(true), cb("closed", "heap", true), pay("healthy", "heap", true)], [f("o", "cb"), f("cb", "p")])),
    S("Trip", [12, 13], "Too many failures open it", "At 50% failures it trips. Without this, threads pile up waiting on a dead service and the failure spreads upstream.", "Fail fast to protect the caller.", D([3, 2], [os(true), cb("open", "dead", true), pay("timing out", "dead")], [f("o", "cb"), e("cb", "p")])),
    S("Fallback", [6, 7], "Answer without the dependency", "While open, the call goes to `later`, which returns a **pending** receipt. Only offer a fallback that is honest for the business.", "Degrade, don't pretend.", D([3, 2], [os(true), cb("open", "dead", true), pay("recovering", "neutral"), fb(true)], [f("o", "cb"), f("cb", "fb")])),
    S("Half-open", [14], "Test before trusting again", "After 10 seconds a few trial calls are allowed. Success closes the breaker; failure opens it again.", "Closed → open → half-open → closed.", D([3, 2], [os(), cb("half-open", "pool", true), pay("healthy", "heap", true), fb()], [e("o", "cb"), f("cb", "p", "trial")])),
  ]);

/* ---------- Saga ---------- */
const step = (id, col, title, note, color, lit) => n(id, [col, 0], title, note, color, lit);
const comp = (id, col, title, lit) => n(id, [col, 1], title, "compensation", "dead", lit);

export const msSaga = L("ms-saga", "Saga", "A business transaction across services",
  [["heap", "Done"], ["engine", "Running"], ["dead", "Failed / undo"]], "OrderSaga.java", "java",
  `// each step is a local transaction in one service
void placeOrder(Order order) {
  orders.create(order);              // 1. PENDING
  inventory.reserve(order);          // 2.
  try {
    payments.charge(order);          // 3.
    orders.approve(order);
  } catch (PaymentDeclined e) {
    inventory.release(order);        // undo 2
    orders.reject(order);            // undo 1
  }
}`, [
    S("Why", [1], "There is no shared transaction", "Orders, stock and payments have separate databases, so one `@Transactional` cannot cover them. A saga is a chain of local commits.", "Each step commits on its own.", D([3, 2], [step("a", 0, "Order", "own database", "meta", true), step("b", 1, "Inventory", "own database", "meta", true), step("c", 2, "Payment", "own database", "meta", true)])),
    S("Forward", [3, 4], "Run the steps in order", "The order is saved as `PENDING`, then stock is reserved. Other users can already see these changes.", "Sagas are not isolated.", D([3, 2], [step("a", 0, "Order", "PENDING", "heap", true), step("b", 1, "Inventory", "reserved", "heap", true), step("c", 2, "Payment", "next", "engine")], [f("a", "b"), e("b", "c")])),
    S("Fail", [6, 8], "A later step fails", "The card is declined. The earlier commits cannot be rolled back by the database.", "Rollback is your code now.", D([3, 2], [step("a", 0, "Order", "PENDING", "heap"), step("b", 1, "Inventory", "reserved", "heap"), step("c", 2, "Payment", "declined", "dead", true)], [e("a", "b"), f("b", "c")])),
    S("Undo", [9, 10], "Compensate with new transactions", "Release the stock, then mark the order `REJECTED`, in reverse order. Compensations must be safe to run twice.", "Make every step idempotent.", D([3, 2], [step("a", 0, "Order", "REJECTED", "neutral"), step("b", 1, "Inventory", "released", "neutral"), step("c", 2, "Payment", "declined", "dead"), comp("cb", 1, "release()", true), comp("ca", 0, "reject()", true)], [f("c", "cb"), f("cb", "ca")])),
  ]);

/* ---------- Outbox ---------- */
const os2 = (lit) => n("s", [0, 0], "order-service", "writes", "stack", lit);
const odb = (note, lit) => n("db", [1, 0], "orders db", note, "meta", lit);
const relay = (lit) => n("r", [2, 0], "Relay", "polls outbox", "engine", lit);
const topic = (lit) => n("t", [2, 1], "Kafka topic", "order-events", "pool", lit);
const consumer = (lit) => n("c", [1, 1], "email-service", "idempotent", "heap", lit);

export const msOutbox = L("ms-outbox", "Events & outbox", "Publish events without losing any",
  [["stack", "Producer"], ["meta", "Database"], ["pool", "Broker"], ["heap", "Consumer"]], "OrderService.java", "java",
  `@Transactional
public void place(Order order) {
  orders.save(order);
  outbox.save(new OutboxEvent("OrderPlaced", order.id()));
}

@KafkaListener(topics = "order-events")
public void on(OrderPlaced event) {
  if (seen.add(event.id())) mailer.confirm(event);
}`, [
    S("Dual write", [2], "Two systems, no shared commit", "Saving to the database and then sending to Kafka can half-fail: an order with no event, or an event for an order that rolled back.", "Never write to two systems and hope.", D([3, 2], [os2(true), odb("saved", true), B("t", [2, 1], "Kafka topic", "send failed", "dead", { lit: true })], [f("s", "db"), e("s", "t")])),
    S("Outbox", [3, 4], "Write the event beside the data", "The order and an `outbox` row commit in **one** local transaction. Both happen or neither does.", "One transaction, one database.", D([3, 2], [os2(true), odb("order + event", true)], [f("s", "db", "one tx")])),
    S("Relay", [4], "A relay publishes later", "It reads unsent rows, publishes them and marks them sent. A change-data-capture tool such as Debezium can do this.", "Delivery is at least once.", D([3, 2], [os2(), odb("order + event"), relay(true), topic(true)], [e("s", "db"), f("db", "r"), f("r", "t")])),
    S("Consume", [7, 9], "Consumers must ignore repeats", "The relay may publish twice after a crash. Record handled event ids (in real code, a unique key in the database).", "At least once + idempotent = correct.", D([3, 2], [os2(), odb("order + event"), relay(), topic(true), consumer(true)], [e("s", "db"), e("db", "r"), e("r", "t"), f("t", "c")])),
  ]);
