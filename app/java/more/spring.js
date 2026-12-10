// Spring Boot and SQL interview questions. Same item shape as ../questions.js.
import { B, R, S } from "./draw.js";

export const ITEMS = [
  /* ---------------- Spring Boot ---------------- */
  {
    id: "java-spring-ioc-di", track: "spring", lang: "java", src: "bank",
    question: "What are inversion of control and dependency injection?",
    short: "**Inversion of control** means Spring creates and wires your objects instead of your code calling `new`. **Dependency injection** is how it does that: a class declares what it needs, usually in its constructor, and the container passes it in. The objects Spring manages are called **beans**.",
    why: "Think of a restaurant: the chef asks for ingredients and does not go to the farm. Because `OrderService` only says it needs a `PaymentGateway`, you can hand it a real one in production and a fake one in a test without touching the class.",
    trap: "Giving only definitions. Say what you gain: swappable parts and easy testing. Also prefer constructor injection over `@Autowired` on fields.",
    code: `@Service
class OrderService {
    private final PaymentGateway gateway;   // an interface

    OrderService(PaymentGateway gateway) {  // Spring passes it in
        this.gateway = gateway;
    }
}

// in a unit test, no Spring needed
var service = new OrderService(new FakeGateway());`,
    fu: ["Why is constructor injection preferred?", "Two beans implement the same interface. What happens?", "What if two beans need each other in their constructors?"],
    fa: [
      "Fields can be `final`, the object is never half-built, and a test can create it with plain `new`.",
      "Startup fails with `NoUniqueBeanDefinitionException` unless Spring can choose: mark one `@Primary`, or name one with `@Qualifier`. A parameter name matching a bean name also works.",
      "Startup fails because of the circular dependency (Spring Boot forbids cycles by default). The real fix is to move the shared logic into a third class.",
    ],
  },
  {
    id: "java-spring-bean-lifecycle", track: "spring", lang: "java", src: "bank",
    question: "Walk me through the lifecycle of a Spring bean.",
    short: "Spring **creates** the object, **injects** its dependencies, runs **init** callbacks such as `@PostConstruct`, then the bean is **ready** for use. When the context shuts down, `@PreDestroy` runs. Proxies, for things like `@Transactional`, are wrapped around the bean just after init.",
    why: "It is like a new employee: hired, given a laptop, does onboarding, works, and hands things back on leaving. The order matters: in the constructor, field-injected dependencies are still `null`, so setup that needs them belongs in `@PostConstruct`.",
    trap: "Expecting `@Transactional` to work inside `@PostConstruct`. The proxy is not in place yet.",
    code: `@Component
class PriceCache {
    @PostConstruct
    void load() { /* dependencies are set: warm the cache */ }

    @PreDestroy
    void close() { /* flush, release connections */ }
}`,
    fu: ["What is a `BeanPostProcessor`?", "How do you run code once the whole application has started?"],
    fa: [
      "A hook that sees every bean before and after init and may replace it. This is how Spring swaps your object for a proxy.",
      "Use an `ApplicationRunner`, or an `@EventListener` for `ApplicationReadyEvent`. `@PostConstruct` runs while other beans may still be starting.",
    ],
  },
  {
    id: "java-spring-bean-scopes", track: "spring", lang: "java", src: "bank",
    question: "What bean scopes are there? What happens if you inject a prototype bean into a singleton?",
    short: "The default is **singleton**: one instance per application context. **Prototype** gives a new instance each time the container is asked, and web apps add **request** and **session**. A prototype injected into a singleton is created **once**, at wiring time, so it behaves like a singleton. Use `ObjectProvider` to get a fresh one on each call.",
    why: "Injection happens only when the singleton is built. It is like asking for a paper cup on your first day and then drinking from that same cup forever. To get a new cup you must go back to the dispenser each time.",
    trap: "Keeping per-request data in a field of a singleton. All request threads share that one object.",
    code: `@Component
@Scope("prototype")
class Report { }

@Service
class ReportService {
    private final ObjectProvider<Report> reports;

    ReportService(ObjectProvider<Report> reports) {
        this.reports = reports;
    }

    Report create() {
        return reports.getObject();   // a new Report every time
    }
}`,
    fu: ["Is a singleton bean thread-safe?", "How can a request-scoped bean be injected into a singleton?"],
    fa: [
      "Not automatically. It is safe if it has no mutable state; otherwise you have to protect that state yourself.",
      "Through a scoped proxy (`@RequestScope` sets one up). The singleton holds the proxy, and the proxy forwards each call to the current request's instance.",
    ],
  },
  {
    id: "java-spring-component-vs-bean", track: "spring", lang: "java", src: "bank",
    question: "What is the difference between @Component and @Bean?",
    short: "`@Component` goes on **your class**, and component scanning finds it and creates it. `@Bean` goes on a **method** in a `@Configuration` class, and you write the code that creates the object. Use `@Bean` for classes you cannot annotate, such as ones from a library.",
    why: "`@Component` says \"Spring, build me\". `@Bean` says \"Spring, here is how to build that thing\". You cannot add an annotation to a class inside someone else's jar, so you write a factory method for it.",
    trap: "Saying `@Service` and `@Repository` are something completely different. They are `@Component` with a clearer name; `@Repository` also adds translation of database exceptions.",
    code: `@Service                       // found by scanning
class InvoiceService { }

@Configuration
class AppConfig {
    @Bean                      // you build it
    Clock clock() {
        return Clock.systemUTC();
    }
}`,
    fu: ["What does `@Configuration` add over `@Component`?", "Where does component scanning look?"],
    fa: [
      "`@Configuration` classes are proxied, so calling one `@Bean` method from another returns the same singleton instead of building a second object.",
      "By default, the package of the `@SpringBootApplication` class and everything under it. A class outside that tree is silently not found.",
    ],
  },
  {
    id: "java-spring-autoconfiguration", track: "spring", lang: "java", src: "bank",
    question: "How does Spring Boot auto-configuration work?",
    short: "At startup Boot reads a list of **auto-configuration classes** shipped inside its jars. Each one is guarded by **conditions**, such as \"this class is on the classpath\" or \"you have not defined this bean yourself\". If the conditions pass, it creates sensible default beans; if you define your own, Boot backs off.",
    why: "It works like a hotel room that notices what you brought. Add the JDBC starter and a database URL, and a connection pool appears. Bring your own `DataSource` bean, and the default one is not created.",
    trap: "Calling it magic, or saying it scans your jars for classes to turn into beans. It is a fixed list of ordinary `@Configuration` classes with `@Conditional` annotations.",
    code: `@AutoConfiguration
@ConditionalOnClass(DataSource.class)          // library is present
class MyDataSourceAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean                  // you did not define one
    DataSource dataSource() {
        return new HikariDataSource();
    }
}`,
    fu: ["Where is that list of classes?", "How do you find out why a bean was or was not created?", "How do you switch one auto-configuration off?"],
    fa: [
      "In `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` inside the jar.",
      "Start with `--debug` to print the conditions report, or call the Actuator `conditions` endpoint.",
      "`@SpringBootApplication(exclude = ...)`, or the `spring.autoconfigure.exclude` property.",
    ],
  },
  {
    id: "java-spring-request-flow", track: "spring", lang: "java", src: "bank",
    question: "What happens from the moment an HTTP request reaches your Spring MVC app until the response goes back?",
    short: "The embedded server passes the request through the **filters** to the **DispatcherServlet**. It asks a **handler mapping** which controller method matches, then calls it, converting the JSON body into Java objects. The controller calls the service, and the returned object is turned back into JSON by a **message converter** (Jackson).",
    why: "The DispatcherServlet is a receptionist: every visitor goes to one desk, and the receptionist knows which office to send them to. That is why your controllers contain no code for reading the socket or writing JSON.",
    trap: "Jumping straight from the request to the controller. Name the DispatcherServlet and the handler mapping. For `@RestController` there is no view resolver step.",
    code: `@RestController
@RequestMapping("/orders")
class OrderController {
    private final OrderService service;

    OrderController(OrderService service) { this.service = service; }

    @GetMapping("/{id}")               // handler mapping matches this
    OrderDto get(@PathVariable long id) {
        return service.find(id);       // return value becomes JSON
    }
}`,
    fu: ["What is the difference between `@Controller` and `@RestController`?", "How is request validation done?"],
    fa: [
      "`@RestController` is `@Controller` plus `@ResponseBody`: return values are written to the response body instead of being treated as view names.",
      "Put `@Valid` on the `@RequestBody` parameter and constraints such as `@NotBlank` on the DTO. A failure produces a 400 before your method runs.",
    ],
  },
  {
    id: "java-spring-filter-vs-interceptor", track: "spring", lang: "java", src: "bank",
    question: "What is the difference between a filter and an interceptor?",
    short: "A **filter** is part of the Servlet API and runs **before the DispatcherServlet**, for any request. An **interceptor** is part of Spring MVC and runs **inside** it, around the controller, so it knows which method is about to be called. Use filters for raw request work (security, CORS, logging) and interceptors for logic that depends on the handler.",
    why: "A filter is the guard at the building entrance: he checks everyone but does not know whom you are visiting. An interceptor is the assistant outside a particular office: she knows exactly which meeting you are going into.",
    trap: "Saying they are interchangeable. Only the filter can wrap or replace the request and response objects; only the interceptor is told the handler method.",
    code: `class TimingInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest req,
            HttpServletResponse res, Object handler) {
        req.setAttribute("start", System.nanoTime());
        return true;                    // false stops the request
    }
}

@Configuration
class WebConfig implements WebMvcConfigurer {
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new TimingInterceptor());
    }
}`,
    fu: ["What are the three interceptor methods?", "Where would you put authentication?"],
    fa: [
      "`preHandle` before the controller, `postHandle` after it returns normally, and `afterCompletion` at the very end, even after an exception.",
      "In the Spring Security filter chain, so unauthenticated requests are rejected before they reach any MVC code.",
    ],
  },
  {
    id: "java-spring-exception-handling", track: "spring", lang: "java", src: "bank",
    question: "How do you handle exceptions globally in a REST API?",
    short: "Write one class annotated `@RestControllerAdvice` with an `@ExceptionHandler` method per exception type. Controllers and services just **throw**; the advice turns each exception into the right **status code** and a consistent error body, for example a `ProblemDetail`.",
    why: "It is a single complaints desk instead of every employee inventing their own apology. Without it you get repeated try/catch blocks and clients that must parse five different error formats.",
    trap: "Returning the exception message or stack trace for a 500. Log the details and send the client a generic message.",
    code: `@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {   // Spring's own 4xx stay 4xx

    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail notFound(OrderNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(Exception.class)          // safety net
    ProblemDetail unexpected(Exception e) {
        // log e here
        return ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    }
}`,
    fu: ["Two handlers match the same exception. Which one wins?", "Does the advice catch exceptions thrown in a filter?"],
    fa: [
      "The closest match to the thrown type. A handler inside the controller itself is checked before the global advice.",
      "No. Filters run outside the DispatcherServlet, so handle those in the filter, or for security use an `AuthenticationEntryPoint` and `AccessDeniedHandler`.",
    ],
  },
  {
    id: "java-spring-transactional", track: "spring", lang: "java", src: "bank",
    question: "How does @Transactional work under the hood? When does it silently not work?",
    short: "Spring wraps your bean in a **proxy**. A call from outside hits the proxy, which **begins** a transaction, runs your method, then **commits**, or **rolls back** on a `RuntimeException` or `Error`. A call from one method to another **inside the same class** skips the proxy, so its `@Transactional` is ignored.",
    why: "The proxy is a secretary who starts the recorder when a call comes in and stops it when the call ends. If you talk to yourself inside your office, the secretary never hears it, so nothing is recorded.",
    trap: "Forgetting that **checked exceptions do not roll back** by default. Add `rollbackFor = Exception.class` if they should.",
    code: `@Service
class OrderService {

    public void importAll(List<Order> orders) {
        orders.forEach(this::save);   // this.save: proxy is skipped!
    }

    @Transactional
    public void save(Order o) { }

    @Transactional(rollbackFor = Exception.class)  // checked too
    public void pay(Order o) throws PaymentException { }
}`,
    fu: ["How do you fix the self-invocation problem?", "Does it work on a private method?", "You catch the exception inside the method. Does it still roll back?"],
    fa: [
      "Move the inner method to another bean, or put `@Transactional` on the outer method that is called from outside.",
      "No. A proxy cannot intercept private methods, and the annotation is simply ignored.",
      "No. The proxy only sees exceptions that leave the method, so it commits. Rethrow, or mark the transaction rollback-only.",
    ],
  },
  {
    id: "java-spring-propagation", track: "spring", lang: "java", src: "bank",
    question: "What is transaction propagation? Explain REQUIRED and REQUIRES_NEW.",
    short: "Propagation says what happens when a transactional method is called while a transaction **already exists**. `REQUIRED`, the default, **joins** it, so both succeed or fail together. `REQUIRES_NEW` **pauses** it and runs in a separate transaction that commits or rolls back on its own.",
    why: "`REQUIRED` is adding your items to a friend's bill: if the bill is cancelled, yours are too. `REQUIRES_NEW` is paying separately. An audit log is the classic case: you want the record of a failed payment to survive the payment's rollback.",
    trap: "Catching an exception from an inner `REQUIRED` method and expecting the outer one to commit. The shared transaction is already marked rollback-only, so you get `UnexpectedRollbackException`.",
    code: `@Service
class PaymentService {
    private final AuditService audit;     // a different bean

    @Transactional                        // REQUIRED
    public void pay(Order order) {
        audit.record(order);              // commits on its own
        charge(order);                    // if this throws, audit stays
    }
}

@Service
class AuditService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(Order order) { }
}`,
    fu: ["What is the cost of `REQUIRES_NEW`?", "How is `NESTED` different?"],
    fa: [
      "It needs a second database connection while the first is still held. Under load this can exhaust the pool and stall the application.",
      "`NESTED` stays in the same transaction and uses a savepoint: the inner part can roll back alone, but nothing is committed until the outer transaction commits. Not every transaction manager supports it.",
    ],
  },
  {
    id: "java-spring-n-plus-one", track: "spring", lang: "java", src: "bank",
    question: "What is the N+1 query problem in JPA, and how do you fix it?",
    short: "You run **1** query to load a list, then Hibernate runs **1 more per row** to load a related entity, so 100 orders cost 101 queries. It usually comes from touching a **lazy** relation in a loop. Fix it by loading everything at once with `join fetch` or `@EntityGraph`, or in batches.",
    why: "It is going to the shop once for a list, then making a separate trip for every item on it. Each query is fast, so it looks fine with 5 rows in development and crawls with 5,000 in production.",
    trap: "\"Fixing\" it by switching the relation to `EAGER`. That loads the data everywhere, even when not needed, and can still cause N+1.",
    code: `interface OrderRepo extends JpaRepository<Order, Long> {

    // N+1: findAll(), then o.getItems() inside a loop

    @Query("select distinct o from Order o join fetch o.items")
    List<Order> findAllWithItems();

    @EntityGraph(attributePaths = "items")
    List<Order> findByStatus(String status);
}`,
    fu: ["Which relations are lazy by default?", "What is `LazyInitializationException`?", "Does `join fetch` work well with pagination?"],
    fa: [
      "`@OneToMany` and `@ManyToMany` are lazy. `@ManyToOne` and `@OneToOne` are eager, so many teams set them to `LAZY`.",
      "You touched a lazy relation after the session was closed. Load what you need inside the transaction, ideally into a DTO.",
      "Not with a collection: Hibernate has to page in memory. Page the parent ids first, then fetch the children, or use batch fetching.",
    ],
  },
  {
    id: "java-spring-security-jwt", track: "spring", lang: "java", src: "bank",
    question: "How does Spring Security authenticate a request that carries a JWT?",
    short: "Every request goes through a **chain of filters** before the controller. A bearer-token filter reads the JWT from the `Authorization` header, **verifies its signature and expiry**, and stores the user in the **SecurityContext**. Then the authorization filter checks the rules: no valid login gives **401**, not enough permission gives **403**.",
    why: "A JWT is a stamped wristband at a festival. The guard checks the stamp is genuine and still in date, without phoning the ticket office. That is why the server needs no session, and also why a token is hard to cancel before it expires.",
    trap: "Saying a JWT is encrypted. A normal JWT is only **signed**: anyone can read its contents, so never put secrets in it.",
    code: `@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http
        .csrf(csrf -> csrf.disable())     // token in header, no cookies
        .sessionManagement(s -> s.sessionCreationPolicy(
            SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/public/**").permitAll()
            .requestMatchers("/admin/**").hasAuthority("SCOPE_admin")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));
    return http.build();
}`,
    fu: ["How does the app know the signature is genuine?", "How do you log a user out when you use JWTs?"],
    fa: [
      "It checks it with the issuer's public key (or a shared secret). With `spring.security.oauth2.resourceserver.jwt.issuer-uri` set, Boot fetches the keys for you.",
      "Keep access tokens short-lived and revoke the refresh token. If you must cut access at once, keep a deny-list, which brings back some server state.",
    ],
  },
  {
    id: "java-spring-profiles-actuator", track: "spring", lang: "yml", src: "bank",
    question: "How do you run the same Spring Boot jar in dev and production, and how do you check it is healthy there?",
    short: "Put shared settings in `application.yml` and differences in `application-{profile}.yml`, then pick one with `SPRING_PROFILES_ACTIVE=prod`; environment variables can override any value. For health, add **Actuator**: `/actuator/health` says whether the app is up, and it can expose metrics too.",
    why: "A profile is like a phone's \"work\" and \"home\" mode: same phone, different settings. You build the jar once, so what you tested is exactly what you deploy. Actuator is the dashboard light that tells Kubernetes or a load balancer whether to send traffic.",
    trap: "Exposing every Actuator endpoint with `include: \"*\"` on a public port. Endpoints such as `env` and `heapdump` can leak sensitive data. Only `health` is exposed over HTTP by default.",
    code: `# application.yml
server:
  port: 8080
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
---
# application-prod.yml
spring:
  datasource:
    url: jdbc:postgresql://db.internal/shop
    password: \${DB_PASSWORD}     # from the environment`,
    fu: ["Which wins: the profile file or an environment variable?", "What is the difference between liveness and readiness?"],
    fa: [
      "The environment variable. Command-line arguments beat environment variables, which beat config files; a profile file beats the plain `application.yml`.",
      "Liveness: is the app broken and in need of a restart? Readiness: can it take traffic right now? They are at `/actuator/health/liveness` and `/actuator/health/readiness`.",
    ],
  },
  {
    id: "java-spring-test-slices", track: "spring", lang: "java", src: "bank",
    question: "How do you test a Spring Boot application? What are test slices?",
    short: "Mostly **plain unit tests** with Mockito and no Spring at all. A **slice** starts only one layer: `@WebMvcTest` for controllers, `@DataJpaTest` for repositories. `@SpringBootTest` starts the whole application, so keep it for a few end-to-end checks.",
    why: "To check a car's headlights you do not drive across the country. A smaller context starts faster and, when a test fails, tells you which layer broke.",
    trap: "Putting `@SpringBootTest` on every test. The suite becomes slow. In newer code use `@MockitoBean`; `@MockBean` is deprecated since Boot 3.4 and removed in Boot 4.",
    code: `@WebMvcTest(OrderController.class)     // web layer only
class OrderControllerTest {

    @Autowired MockMvc mvc;

    @MockitoBean OrderService service;   // replaces the real bean

    @Test
    void unknownOrderGives404() throws Exception {
        when(service.find(9)).thenThrow(new OrderNotFoundException());

        mvc.perform(get("/orders/9"))
           .andExpect(status().isNotFound());
    }
}`,
    fu: ["How do you test queries against a real database?", "What does `@DataJpaTest` do after each test?"],
    fa: [
      "Run the real database in Docker with **Testcontainers** and connect it with `@ServiceConnection`. An in-memory database can behave differently from PostgreSQL or MySQL.",
      "It rolls the transaction back, so tests do not leave data behind for each other.",
    ],
  },

  /* ---------------- SQL ---------------- */
  {
    id: "java-sql-btree-index", track: "sql", lang: "sql", src: "bank",
    question: "What is a database index, and how does a B-tree index work?",
    short: "An index is a separate, **sorted** structure that points to rows, so the database does not have to read the whole table. A **B-tree** is a shallow, wide tree: start at the root, follow the range that contains your value down to a leaf, then jump to the row. It speeds up reads but makes every write a little slower.",
    why: "It is the index at the back of a book: look up the word, get the page number, go straight there. Because each step throws away most of the data, millions of rows need only a few steps. And every new page means updating the index too.",
    trap: "\"Add an index on every column.\" Each index costs disk space and slows `INSERT`, `UPDATE` and `DELETE`.",
    code: `CREATE INDEX idx_orders_customer
    ON orders (customer_id, created_at);

-- uses the index (first column is in the filter)
SELECT * FROM orders WHERE customer_id = 7;
SELECT * FROM orders WHERE customer_id = 7 AND created_at > '2026-01-01';

-- usually cannot use it well (first column is missing)
SELECT * FROM orders WHERE created_at > '2026-01-01';`,
    fu: ["Why a B-tree and not a hash table?", "Why does column order matter in a composite index?", "What is a covering index?"],
    fa: [
      "A B-tree keeps keys in order, so it also serves ranges, `ORDER BY` and prefix searches. A hash only answers exact matches.",
      "It is sorted by the first column, then the second, like a phone book sorted by surname then first name. Searching by first name alone does not help.",
      "One that contains every column the query needs, so the database can often answer without reading the table at all.",
    ],
  },
  {
    id: "java-sql-query-plan", track: "sql", lang: "sql", src: "bank",
    question: "You added an index but the query is still slow. How do you find out why?",
    short: "Run it with `EXPLAIN ANALYZE` and read the **query plan**. Look for a **sequential scan** on a big table, and for places where the **estimated** row count is far from the **actual** one. Usually the index is ignored because the query cannot use its sort order, for example `lower(email)` or `LIKE '%x'`. Or so many rows match that scanning is cheaper.",
    why: "The plan is the route your satnav chose, with the real travel times. An index is sorted by the stored value, so asking for `lower(email)` is like looking up a phone book by the last letter of each name: the order no longer helps.",
    trap: "Assuming a sequential scan is always a bug. On a small table, or when most rows match, it is the fastest choice. Also, `EXPLAIN ANALYZE` really **runs** the statement, including a `DELETE`.",
    code: `EXPLAIN ANALYZE
SELECT * FROM users WHERE lower(email) = 'a@x.io';
-- Seq Scan on users      <- index on (email) is not used

-- fix: index the same expression you search by
CREATE INDEX idx_users_email_lower ON users (lower(email));
-- the plan can now use an index scan

-- also defeats a normal B-tree index:
SELECT * FROM users WHERE email LIKE '%@x.io';`,
    fu: ["Estimated rows are 10, actual rows are 100,000. What does that suggest?", "How do you read a plan with several steps?"],
    fa: [
      "The planner's statistics are stale or misleading, so it may pick a bad plan. In PostgreSQL, run `ANALYZE` on the table.",
      "It is a tree: the most indented steps run first and feed their rows to the step above. Find where the actual time jumps.",
    ],
  },
  {
    id: "java-sql-joins", track: "sql", lang: "sql", src: "bank",
    question: "Explain the types of joins.",
    short: "**INNER** keeps only rows that match on both sides. **LEFT** keeps every row from the left table, filling `NULL` where there is no match; **RIGHT** is the mirror image. **FULL** keeps unmatched rows from both sides, and **CROSS** pairs every row with every row.",
    why: "Take customers and orders. An inner join lists customers who have ordered. A left join lists **all** customers, with blanks for those who never ordered, which is how you find them.",
    trap: "Filtering the right table in `WHERE` after a `LEFT JOIN`. The `NULL` rows fail the test, so it turns into an inner join. Put that condition in `ON`.",
    code: `-- all customers, with their paid orders if any
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o
       ON o.customer_id = c.id
      AND o.status = 'PAID';

-- customers who never ordered
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
    fu: ["Why might a join return more rows than the left table has?", "How does the database actually perform a join?"],
    fa: [
      "One left row matched several right rows, so it is repeated once for each match.",
      "Usually a nested loop (good when one side is small and the other is indexed), a hash join, or a merge join of two sorted inputs. The planner picks.",
    ],
  },
  {
    id: "java-sql-isolation-levels", track: "sql", lang: "sql", src: "bank",
    question: "What are the isolation levels, and which problems does each one prevent?",
    short: "They control how much one transaction sees of others. **Read uncommitted** allows dirty reads: you see changes that are not committed yet. **Read committed** stops them, but reading a row twice can give two values. **Repeatable read** keeps rows you read stable, though new rows (phantoms) may appear. **Serializable** behaves as if transactions ran one at a time.",
    why: "It is a trade between privacy and speed. Higher levels give you a quieter room to work in, but transactions wait or get rejected more often. PostgreSQL defaults to read committed; MySQL InnoDB defaults to repeatable read.",
    trap: "Reciting the standard table as if every database follows it exactly. PostgreSQL never allows dirty reads, and its repeatable read also blocks phantoms.",
    code: `BEGIN ISOLATION LEVEL REPEATABLE READ;

SELECT balance FROM accounts WHERE id = 1;   -- 100
-- another transaction updates it to 50 and commits
SELECT balance FROM accounts WHERE id = 1;   -- still 100

COMMIT;`,
    fu: ["What is the difference between a non-repeatable read and a phantom read?", "What must your code do if it uses serializable?", "How do you set the level in Spring?"],
    fa: [
      "Non-repeatable: a row you already read has **changed**. Phantom: running the same query again returns **extra or missing rows**.",
      "Be ready to retry. The database aborts a transaction when it cannot keep the result equivalent to running them one by one.",
      "`@Transactional(isolation = Isolation.REPEATABLE_READ)`.",
    ],
  },
  {
    id: "java-sql-locking", track: "sql", lang: "java", src: "bank",
    question: "What is the difference between optimistic and pessimistic locking?",
    short: "**Optimistic** takes no lock: each row has a **version** number, and the update succeeds only if the version has not changed; otherwise you get an error and retry. **Pessimistic** locks the row up front with `SELECT ... FOR UPDATE`, so others wait. Use optimistic when conflicts are rare, pessimistic when they are frequent.",
    why: "Optimistic is editing a wiki page: you are told when you save if someone else got there first. Pessimistic is taking the only key to a meeting room: nobody else gets in until you give it back.",
    trap: "Believing `@Transactional` alone prevents lost updates. Under the usual default level, two transactions can both read stock 1 and both sell it.",
    code: `@Entity
class Product {
    @Id Long id;
    int stock;
    @Version long version;      // optimistic
}
// UPDATE product SET stock = 4, version = 8
//  WHERE id = 1 AND version = 7      -> 0 rows means conflict

interface ProductRepo extends JpaRepository<Product, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)       // FOR UPDATE
    @Query("select p from Product p where p.id = :id")
    Optional<Product> lockById(Long id);
}`,
    fu: ["What happens in Spring when the version check fails?", "Can you avoid both for a simple counter?"],
    fa: [
      "An `OptimisticLockingFailureException` is thrown and the transaction rolls back. Retry the whole operation, reading fresh data, or return a 409 to the client.",
      "Yes, do it in one statement: `UPDATE product SET stock = stock - 1 WHERE id = ? AND stock > 0`, then check that one row was updated.",
    ],
  },
  {
    id: "java-sql-deadlock", track: "sql", lang: "sql", src: "bank",
    question: "What is a database deadlock, and how do you prevent it?",
    short: "Two transactions each **hold a lock the other needs**, so neither can continue. The database detects it and **kills one** of them, which gets an error. Prevent it by locking rows in the **same order** everywhere and keeping transactions short, and **retry** the one that was killed.",
    why: "Two people meet in a narrow corridor and each waits for the other to step back. If everyone follows the rule \"lower account id first\", the second person waits at the door instead, and nobody gets stuck.",
    trap: "Thinking more timeouts or a bigger connection pool fixes it. The cause is the order in which locks are taken.",
    code: `-- T1: transfer 1 -> 2
UPDATE accounts SET balance = balance - 10 WHERE id = 1;  -- locks 1
UPDATE accounts SET balance = balance + 10 WHERE id = 2;  -- waits for T2

-- T2: transfer 2 -> 1, at the same time
UPDATE accounts SET balance = balance - 5 WHERE id = 2;   -- locks 2
UPDATE accounts SET balance = balance + 5 WHERE id = 1;   -- waits for T1

-- fix: both lock the lower id first
SELECT * FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;`,
    fu: ["How would you investigate deadlocks in production?", "Can a missing index contribute?"],
    fa: [
      "Read the database log, which names the statements involved (in MySQL, also `SHOW ENGINE INNODB STATUS`). Then find the code paths that lock those rows in different orders.",
      "Yes, especially in MySQL: an update without a suitable index locks far more rows than it changes, and transactions stay open longer.",
    ],
  },
  {
    id: "java-sql-normalisation", track: "sql", lang: "sql", src: "bank",
    question: "What is normalisation, and when would you denormalise?",
    short: "**Normalisation** means storing each fact **once**, in the table it belongs to, and linking tables with keys, so an update cannot leave two copies disagreeing. **Denormalisation** deliberately copies data to avoid expensive joins on read-heavy paths. Start normalised, and denormalise only where you have measured a problem.",
    why: "If a customer's address is written on all 500 of their orders, changing it means 500 edits, and missing one leaves a lie in the database. But some copies are right: an invoice should keep the price as it was on the day.",
    trap: "Reciting 1NF, 2NF and 3NF without an example. Show the duplicated data and the bug it causes.",
    code: `-- repeated: customer data on every order
-- orders(id, customer_name, customer_email, total)

-- normalised
CREATE TABLE customers (
  id    BIGINT PRIMARY KEY,
  name  TEXT,
  email TEXT
);
CREATE TABLE orders (
  id          BIGINT PRIMARY KEY,
  customer_id BIGINT REFERENCES customers(id),
  total       NUMERIC(10,2)
);`,
    fu: ["Explain the first three normal forms briefly.", "What is the cost of denormalising?"],
    fa: [
      "1NF: one value per cell, no lists. 2NF: every non-key column depends on the whole key. 3NF: non-key columns do not depend on other non-key columns.",
      "You now have to keep the copies in sync on every write, through application code, triggers or a scheduled rebuild.",
    ],
  },
  {
    id: "java-sql-where-having-window", track: "sql", lang: "sql", src: "bank",
    question: "What is the difference between WHERE and HAVING? And how is a window function different from GROUP BY?",
    short: "`WHERE` filters **rows before** grouping; `HAVING` filters **groups after** it, so it can use `count` or `sum`. `GROUP BY` collapses each group into **one row**. A **window function** calculates across a group but **keeps every row**, which is how you get things like the top order per customer.",
    why: "With exam scores: `WHERE` drops absent students before averaging, `HAVING` drops classes whose average is too low. A window function writes each student's rank next to their name without removing anyone.",
    trap: "Putting a window function in `WHERE`. It is calculated after filtering, so wrap the query and filter outside.",
    code: `-- customers who spent over 1000 this year
SELECT customer_id, sum(total)
FROM orders
WHERE created_at >= '2026-01-01'     -- rows
GROUP BY customer_id
HAVING sum(total) > 1000;            -- groups

-- the biggest order of each customer
SELECT * FROM (
  SELECT o.*, row_number() OVER (
           PARTITION BY customer_id ORDER BY total DESC) AS rn
  FROM orders o
) t
WHERE rn = 1;`,
    fu: ["In what order are the clauses logically evaluated?", "What is the difference between `row_number`, `rank` and `dense_rank`?"],
    fa: [
      "`FROM` and joins, `WHERE`, `GROUP BY`, `HAVING`, `SELECT` (including window functions), `ORDER BY`, then `LIMIT`.",
      "For a tie: `row_number` still gives 1, 2, 3; `rank` gives 1, 1, 3; `dense_rank` gives 1, 1, 2.",
    ],
  },
];

/* ---------------- diagrams ---------------- */

const fig = (legend, ...steps) => ({ legend, steps });
const D = (grid, nodes, edges = [], extra = {}) => ({ grid, nodes, edges, ...extra });
const E = (from, to, label, x = {}) => ({ from, to, label, ...x });
const lit = { lit: true };

const ioc = (() => {
  const svc = (x) => B("s", [1, 0], "OrderService", "needs a gateway", "heap", x);
  const gw = (x) => B("g", [2, 0], "StripeGateway", "payment class", "heap", x);
  return fig([["heap", "Bean"], ["engine", "Spring container"], ["dead", "Hard-wired"]],
    S("new", "Without Spring, the class builds its own helper", "`OrderService` calls `new StripeGateway()`. It is stuck with that class, even in a test.",
      D([3, 2], [svc({ lit: true }), gw()], [E("s", "g", "new", { color: "dead" })])),
    S("Container", "The container creates the objects", "At startup Spring finds your classes and creates them. These managed objects are **beans**.",
      D([3, 2], [B("c", [0, 1], "Spring container", "creates beans", "engine", lit), svc(), gw()], [E("c", "s", "creates", { flow: true }), E("c", "g")])),
    S("Inject", "It passes each bean what it asks for", "The constructor says it needs a gateway, so Spring passes one in.",
      D([3, 2], [B("c", [0, 1], "Spring container", "wires beans", "engine"), svc(lit), gw()], [E("g", "s", "inject", { flow: true }), E("c", "s")]), { key: "You declare what you need. Spring supplies it." }),
    S("Swap", "In a test, pass a fake instead", "Nothing in `OrderService` changes.",
      D([3, 2], [svc(), B("g", [2, 0], "FakeGateway", "for tests", "pool", lit)], [E("g", "s", "inject", { flow: true })])));
})();

const lifecycle = (() => {
  const all = [["new", "constructor"], ["Inject", "dependencies set"], ["@PostConstruct", "your setup"], ["Ready", "maybe proxied"], ["@PreDestroy", "your cleanup"]];
  const at = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1]];
  const upto = (n) => D([3, 2], all.slice(0, n).map(([t, note], i) => B(`n${i}`, at[i], t, note, i === n - 1 ? "engine" : "heap", { lit: i === n - 1 })),
    at.slice(1, n).map((_, i) => E(`n${i}`, `n${i + 1}`, undefined, { flow: i === n - 2 })));
  return fig([["engine", "Current stage"], ["heap", "Done"]],
    S("Create", "Create, then inject", "Spring calls the constructor and sets the dependencies.", upto(2)),
    S("Init", "Then your setup code runs", "`@PostConstruct` runs once, with every dependency available.", upto(3)),
    S("Ready", "The bean serves requests", "Just after init, Spring may wrap it in a proxy (for `@Transactional` and the like). Others receive the proxy.", upto(4), { key: "create → inject → init → use → destroy" }),
    S("Shutdown", "On shutdown, cleanup runs", "`@PreDestroy` is called when the context closes. Prototype beans do not get this call.", upto(5)));
})();

const scopes = (() => {
  const single = (x) => B("s", [0, 0.5], "ReportService", "singleton", "heap", x);
  return fig([["heap", "Singleton"], ["pool", "Prototype"], ["engine", "Provider"]],
    S("Singleton", "A singleton is built once", "Every caller shares this one object.",
      D([3, 2], [single(lit)])),
    S("Stuck", "An injected prototype is created once too", "Injection happens only while the singleton is built, so it holds the same `Report` forever.",
      D([3, 2], [single(), B("a", [2, 0.5], "Report #1", "reused always", "pool", lit)], [E("s", "a", "holds", { flow: true })]), { key: "Injected once means created once." }),
    S("Provider", "Inject a provider instead", "The singleton holds an `ObjectProvider`, not the object.",
      D([3, 2], [single(), B("p", [1, 0.5], "ObjectProvider", "getObject()", "engine", lit)], [E("s", "p", "asks", { flow: true })])),
    S("Fresh", "Each call gets a new object", "Every `getObject()` builds another `Report`.",
      D([3, 2], [single(), B("p", [1, 0.5], "ObjectProvider", "getObject()", "engine"), B("a", [2, 0], "Report #1", "call 1", "pool", lit), B("b", [2, 1], "Report #2", "call 2", "pool", lit)], [E("s", "p"), E("p", "a", undefined, { flow: true }), E("p", "b", undefined, { flow: true })])));
})();

const autoconfig = (() => {
  const jar = (x) => B("j", [0, 0], "Classpath", "your starters", "neutral", x);
  const list = (x) => B("l", [1, 0], "Config list", "inside the jars", "meta", x);
  const cond = (x) => B("c", [2, 0], "Conditions", "do they pass?", "engine", x);
  return fig([["meta", "Auto-config"], ["engine", "Check"], ["heap", "Bean"], ["dead", "Skipped"]],
    S("List", "Boot reads a list of config classes", "Each jar can ship a file naming its auto-configuration classes.",
      D([3, 2], [jar(), list(lit)], [E("j", "l", "ships", { flow: true })])),
    S("Check", "Each class has conditions", "Is the library on the classpath? Is a property set? Is the bean still missing?",
      D([3, 2], [jar(), list(), cond(lit)], [E("j", "l"), E("l", "c", "check", { flow: true })])),
    S("Create", "Pass: you get a default bean", "For example a `DataSource` connection pool, without writing any code.",
      D([3, 2], [list(), cond(), B("d", [2, 1], "Default bean", "created for you", "heap", lit)], [E("l", "c"), E("c", "d", "yes", { flow: true })])),
    S("Back off", "You defined your own: Boot steps aside", "`@ConditionalOnMissingBean` fails, so the default is not created.",
      D([3, 2], [list(), cond(), B("d", [2, 1], "Default bean", "skipped", "dead"), B("y", [1, 1], "Your bean", "wins", "heap", lit)], [E("l", "c"), E("c", "d", "no", { color: "dead" })]), { key: "Your beans beat the defaults." }));
})();

const mvc = (() => {
  const cl = (x) => B("cl", [0, 0], "Client", "HTTP request", "neutral", x);
  const fl = (x) => B("f", [1, 0], "Filters", "security, logs", "meta", x);
  const ds = (x) => B("d", [2, 0], "DispatcherServlet", "front desk", "engine", x);
  const hm = (x) => B("h", [2, 1], "HandlerMapping", "which method?", "meta", x);
  const ct = (x) => B("c", [1, 1], "Controller", "your method", "heap", x);
  const sv = (x) => B("s", [0, 1], "Service", "business logic", "heap", x);
  return fig([["meta", "Plumbing"], ["engine", "DispatcherServlet"], ["heap", "Your code"]],
    S("Arrive", "The request passes the filters", "Filters run first, for every request.",
      D([3, 2], [cl(), fl(lit), ds()], [E("cl", "f", undefined, { flow: true }), E("f", "d", undefined, { flow: true })])),
    S("Route", "The DispatcherServlet finds the method", "It asks the handler mapping which controller method matches the URL and HTTP verb.",
      D([3, 2], [cl(), fl(), ds(lit), hm(lit)], [E("cl", "f"), E("f", "d"), E("d", "h", "asks", { flow: true })])),
    S("Call", "It calls your controller", "The JSON body and path variables are converted into method arguments.",
      D([3, 2], [fl(), ds(), hm(), ct(lit), sv()], [E("f", "d"), E("d", "h"), E("d", "c", "invoke", { flow: true }), E("c", "s")])),
    S("Respond", "The return value becomes JSON", "Jackson writes the object into the response, which goes back out through the filters.",
      D([3, 2], [cl(lit), fl(), ds(lit), ct()], [E("c", "d", "object", { flow: true }), E("d", "f", undefined, { flow: true }), E("f", "cl", undefined, { flow: true })]), { key: "Filters → DispatcherServlet → controller → JSON back." }));
})();

const filterInt = (() => {
  const fl = (x) => B("f", [0, 0], "Filter", "servlet level", "meta", x);
  const ds = (x) => B("d", [1, 0], "DispatcherServlet", "Spring MVC", "engine", x);
  const ic = (x) => B("i", [2, 0], "Interceptor", "knows handler", "pool", x);
  const ct = (x) => B("c", [3, 0], "Controller", "your method", "heap", x);
  return fig([["meta", "Filter"], ["engine", "Spring MVC"], ["pool", "Interceptor"], ["heap", "Your code"]],
    S("Filter", "Filters stand at the door", "They run before Spring MVC and see only the raw request and response.",
      D([4, 1], [fl(lit), ds()], [E("f", "d", undefined, { flow: true })])),
    S("Interceptor", "Interceptors run inside MVC", "By now the target method is chosen, so the interceptor can read its annotations.",
      D([4, 1], [fl(), ds(), ic(lit), ct()], [E("f", "d"), E("d", "i", undefined, { flow: true }), E("i", "c", undefined, { flow: true })]), { key: "Filter → DispatcherServlet → interceptor → controller." }),
    S("Block", "Either one can stop the request", "A filter stops it by not calling `chain.doFilter`; an interceptor by returning `false` from `preHandle`.",
      D([4, 1], [fl(lit), ds({ dim: true }), ic(lit), ct({ dim: true })], [E("f", "d"), E("d", "i"), E("i", "c")])));
})();

const errors = (() => {
  const ct = (x) => B("c", [0, 0], "Controller", "calls service", "heap", x);
  const sv = (x) => B("s", [1, 0], "Service", "throws", "heap", x);
  const ad = (x) => B("a", [0, 1], "Advice", "one for all", "engine", x);
  const cl = (x) => B("cl", [1, 1], "Client", "clean error", "neutral", x);
  return fig([["heap", "Your code"], ["dead", "Exception"], ["engine", "@RestControllerAdvice"]],
    S("Throw", "The service just throws", "No try/catch here: `OrderNotFoundException` is thrown.",
      D([2, 2], [ct(), sv(lit)], [E("c", "s", "call")])),
    S("Bubble", "It travels up", "The controller does not catch it either.",
      D([2, 2], [ct(lit), sv()], [E("s", "c", "throws", { color: "dead", flow: true })])),
    S("Catch", "One advice class catches it", "Spring finds the `@ExceptionHandler` that matches the type.",
      D([2, 2], [ct(), sv(), ad(lit)], [E("s", "c", "throws", { color: "dead" }), E("c", "a", "handled", { flow: true })])),
    S("Reply", "It becomes a proper response", "Status 404 and the same error shape as every other endpoint.",
      D([2, 2], [ct(), ad(), cl(lit)], [E("c", "a"), E("a", "cl", "404", { flow: true })]), { key: "Throw anywhere, translate in one place." }));
})();

const tx = (() => {
  const caller = (x) => B("c", [0, 0], "Caller", "another bean", "neutral", x);
  const proxy = (note, x) => B("p", [1, 0], "Proxy", note, "engine", x);
  const target = (x) => B("t", [2, 0], "OrderService", "your object", "heap", x);
  const db = (note, color, x) => B("d", [1, 1], "Database", note, color, x);
  return fig([["engine", "Proxy"], ["heap", "Your bean"], ["dead", "Skips proxy"]],
    S("Proxy", "Callers get a proxy, not your object", "Spring wraps the bean. Every outside call goes through the wrapper.",
      D([3, 2], [caller(), proxy("wraps bean", lit), target()], [E("c", "p", "save()", { flow: true }), E("p", "t")])),
    S("Begin", "The proxy begins a transaction", "Then it calls your real method.",
      D([3, 2], [caller(), proxy("1. BEGIN", lit), target(), db("tx open", "pool")], [E("c", "p"), E("p", "t", "2. run", { flow: true }), E("p", "d", undefined, { flow: true })])),
    S("End", "Then it commits or rolls back", "Normal return: **commit**. `RuntimeException` or `Error`: **rollback**. Checked exception: commit.",
      D([3, 2], [caller(), proxy("3. decide", lit), target(), db("commit/rollback", "pool", lit)], [E("c", "p"), E("p", "t"), E("p", "d", undefined, { flow: true })]), { key: "BEGIN → your method → COMMIT or ROLLBACK." }),
    S("Self-call", "this.save() never reaches the proxy", "A method calling its neighbour goes straight to the object, so no transaction starts.",
      D([3, 2], [caller(), proxy("not involved", { dim: true }), target(lit), B("n", [2, 1], "this.save()", "no transaction", "dead", lit)], [E("t", "n", undefined, { color: "dead", flow: true })])));
})();

const propagation = (() => {
  const pay = (note, color, x) => B("a", [0, 0.5], "pay()", note, color, x);
  return fig([["pool", "Transaction 1"], ["meta", "Transaction 2"], ["dead", "Rolled back"]],
    S("Outer", "pay() opens a transaction", "Call it T1.",
      D([2, 2], [pay("in T1", "pool", lit)])),
    S("REQUIRED", "REQUIRED joins it", "The inner method works inside T1. One fails, both roll back.",
      D([2, 2], [pay("in T1", "pool"), B("b", [1, 0], "reserve()", "joins T1", "pool", lit)], [E("a", "b", "calls", { flow: true })])),
    S("NEW", "REQUIRES_NEW starts another", "T1 pauses while `audit()` runs and commits in T2.",
      D([2, 2], [pay("T1 paused", "pool"), B("b", [1, 0], "reserve()", "joins T1", "pool"), B("c", [1, 1], "audit()", "own T2", "meta", lit)], [E("a", "b"), E("a", "c", "calls", { flow: true })])),
    S("Failure", "pay() fails afterwards", "Everything in T1 is undone. The audit row stays, because T2 already committed.",
      D([2, 2], [pay("fails", "dead", lit), B("b", [1, 0], "reserve()", "rolled back", "dead"), B("c", [1, 1], "audit()", "stays saved", "meta", lit)], [E("a", "b"), E("a", "c")]), { key: "REQUIRED shares one fate. REQUIRES_NEW has its own." }));
})();

const nPlusOne = (() => {
  const app = (x) => B("a", [0, 0.5], "App", "needs orders", "heap", x);
  const db = (rows, x) => B("d", [1.5, 0.5], "Database", undefined, "pool", { w: 180, rows, ...x });
  const q = (n, text, hot) => R("", `${n}. ${text}`, undefined, { hot });
  return fig([["heap", "Application"], ["pool", "Queries run"]],
    S("One", "One query loads the orders", "It returns 3 orders. Their items are not loaded yet (lazy).",
      D([2.5, 2], [app(), db([q(1, "orders", true)])], [E("a", "d", "query", { flow: true })])),
    S("Plus N", "Then one more query per order", "Looping and calling `getItems()` fires a query each time.",
      D([2.5, 2], [app(lit), db([q(1, "orders"), q(2, "items of #1", true), q(3, "items of #2", true), q(4, "items of #3", true)])], [E("a", "d", "loop", { flow: true })]), { key: "1 query for the list + N for the children." }),
    S("Fix", "join fetch gets it all at once", "One query joins orders to items.",
      D([2.5, 2], [app(), db([q(1, "orders+items", true)], lit)], [E("a", "d", "1 query", { flow: true })])));
})();

const security = (() => {
  const req = (x) => B("r", [0, 0], "Request", "Bearer token", "neutral", x);
  const jwt = (x) => B("j", [1, 0], "JWT filter", "verify token", "meta", x);
  const az = (x) => B("a", [2, 0], "Authorization", "allowed?", "engine", x);
  const ct = (x) => B("c", [3, 0], "Controller", "your method", "heap", x);
  return fig([["meta", "Authentication"], ["engine", "Authorization"], ["heap", "Your code"], ["dead", "Rejected"]],
    S("Token", "The request carries a token", "It arrives as `Authorization: Bearer <jwt>`.",
      D([4, 2], [req(lit), jwt()], [E("r", "j", undefined, { flow: true })])),
    S("Who", "The filter verifies it", "Signature and expiry are checked. A bad token gets **401**.",
      D([4, 2], [req(), jwt(lit), B("x", [1, 1], "401", "who are you?", "dead")], [E("r", "j"), E("j", "x", "bad", { color: "dead" })])),
    S("Allowed", "Next, may this user do this?", "The user is now in the `SecurityContext`. Missing permission gets **403**.",
      D([4, 2], [req(), jwt(), az(lit), B("y", [2, 1], "403", "not allowed", "dead")], [E("r", "j"), E("j", "a", undefined, { flow: true }), E("a", "y", "no", { color: "dead" })])),
    S("Through", "Only then does the controller run", "All of this happens in filters, before Spring MVC.",
      D([4, 2], [req(), jwt(), az(), ct(lit)], [E("r", "j"), E("j", "a"), E("a", "c", undefined, { flow: true })]), { key: "401 = unknown user. 403 = known, but not allowed." }));
})();

const btree = (() => {
  const root = (x) => B("r", [1, 0], "Root", "50 | 100", "meta", x);
  const l = (x) => B("a", [0, 1], "Leaf", "10, 20, 40", "heap", x);
  const m = (x) => B("b", [1, 1], "Leaf", "50, 70, 90", "heap", x);
  const h = (x) => B("c", [2, 1], "Leaf", "100, 130", "heap", x);
  const edges = (hot) => [E("r", "a"), E("r", "b", undefined, { flow: hot }), E("r", "c")];
  return fig([["meta", "Index node"], ["heap", "Leaf (sorted)"], ["pool", "Table row"]],
    S("Tree", "Keys are kept sorted in a tree", "The root says which leaf holds which range.",
      D([3, 3], [root(lit), l(), m(), h()], edges())),
    S("Search", "Find 70: follow one branch", "70 is between 50 and 100, so go to the middle leaf and ignore the rest.",
      D([3, 3], [root(), l({ dim: true }), m(lit), h({ dim: true })], edges(true))),
    S("Row", "The leaf points to the row", "One more jump reads the row from the table.",
      D([3, 3], [root(), l(), m(), h(), B("t", [1, 2], "Table row", "id 70", "pool", lit)], [...edges(), E("b", "t", "points", { flow: true })]), { key: "A few hops instead of reading every row." }));
})();

const joins = (() => {
  const c = B("c", [0, 0], "customers", undefined, "heap", { rows: [R("", "1 Asha"), R("", "2 Ravi")] });
  const o = B("o", [1.5, 0], "orders", undefined, "meta", { rows: [R("", "#10 cust 1")] });
  const result = (title, rows) => B("r", [0.75, 1], title, undefined, "pool", { w: 180, lit: true, rows });
  const edges = [E("c", "r", undefined, { flow: true }), E("o", "r", undefined, { flow: true })];
  return fig([["heap", "Left table"], ["meta", "Right table"], ["pool", "Result"]],
    S("Tables", "Two tables, one customer without orders", "Asha has an order. Ravi has none.",
      D([2.5, 2], [c, o], [E("o", "c", "cust id")])),
    S("INNER", "INNER JOIN: matches only", "Ravi disappears.",
      D([2.5, 2], [c, o, result("INNER JOIN", [R("", "Asha #10")])], edges)),
    S("LEFT", "LEFT JOIN: keep every left row", "Ravi stays, with `NULL` for the order.",
      D([2.5, 2], [c, o, result("LEFT JOIN", [R("", "Asha #10"), R("", "Ravi NULL", undefined, { hot: true })])], edges), { key: "LEFT = all of the left table, matched or not." }));
})();

const isolation = (() => {
  const levels = [["Uncommitted", "dirty reads"], ["Committed", "values change"], ["Repeatable", "new rows"], ["Serializable", "none"]];
  const t1 = (v, x) => B("a", [0, 0], "T1 reads", v, "heap", x);
  const t2 = (v, x) => B("b", [1.5, 0], "T2", v, "meta", x);
  return fig([["heap", "Reader"], ["meta", "Writer"], ["dead", "Anomaly"]],
    S("Dirty", "Dirty read: seeing uncommitted data", "T1 reads a value that T2 may still roll back.",
      D([2.5, 1], [t1("sees 50", lit), t2("writes 50, open")], [E("b", "a", "leaks", { color: "dead", flow: true })])),
    S("Changed", "Non-repeatable read: a value changes", "T1 reads 100, T2 commits an update, T1 reads again and gets 50.",
      D([2.5, 1], [t1("100, then 50", lit), t2("updates, commits")], [E("b", "a", "changes", { color: "dead", flow: true })])),
    S("Phantom", "Phantom read: new rows appear", "The same query returns more rows the second time.",
      D([2.5, 1], [t1("3 rows, then 4", lit), t2("inserts, commits")], [E("b", "a", "adds", { color: "dead", flow: true })])),
    S("Levels", "Each level up removes one problem", "Each box shows the worst thing that level still allows.",
      D([2, 2], levels.map(([t, n], i) => B(`l${i}`, [i % 2, Math.floor(i / 2)], `${i + 1}. ${t}`, `allows: ${n}`, i === 3 ? "pool" : "neutral", { w: 190 }))), { key: "dirty → changed value → new rows → nothing" }));
})();

const locking = (() => {
  const row = (note, x) => B("r", [1, 0.5], "Product row", note, "pool", x);
  const a = (note, color = "heap", x) => B("a", [0, 0], "User A", note, color, x);
  const b = (note, color = "meta", x) => B("b", [0, 1], "User B", note, color, x);
  const edges = (la, lb, x = {}) => [E("a", "r", la, { flow: true }), E("b", "r", lb, x)];
  return fig([["heap", "User A"], ["meta", "User B"], ["dead", "Rejected"]],
    S("Both read", "Optimistic: both read version 7", "Nobody is locked.",
      D([2, 2], [a("has v7"), b("has v7"), row("version 7", lit)], edges("read", "read", { flow: true }))),
    S("A wins", "A saves first", "The update says `WHERE version = 7`, and the row moves to version 8.",
      D([2, 2], [a("saved", "heap", lit), b("has v7"), row("version 8", lit)], edges("write", undefined))),
    S("B fails", "B's save matches nothing", "There is no version 7 any more, so B gets an error and must retry.",
      D([2, 2], [a("done"), b("conflict", "dead", lit), row("version 8")], edges(undefined, "v7?", { color: "dead", flow: true })), { key: "Optimistic: detect the clash when saving." }),
    S("Pessimistic", "Pessimistic: lock first", "A runs `SELECT ... FOR UPDATE`. B's attempt waits until A commits.",
      D([2, 2], [a("holds lock", "heap", lit), b("waiting"), row("locked", lit)], edges("lock", "waits")), { key: "Pessimistic: prevent the clash by making others wait." }));
})();

const deadlock = (() => {
  const t1 = (note, color = "heap", x) => B("a", [0, 0], "T1", note, color, x);
  const t2 = (note, color = "meta", x) => B("b", [1, 0], "T2", note, color, x);
  const r1 = B("x", [0, 1], "Account 1", "row", "pool");
  const r2 = B("y", [1, 1], "Account 2", "row", "pool");
  return fig([["heap", "Transaction 1"], ["meta", "Transaction 2"], ["pool", "Row"], ["dead", "Waiting"]],
    S("Lock", "Each locks one row", "T1 takes account 1, T2 takes account 2.",
      D([2, 2], [t1("running"), t2("running"), r1, r2], [E("a", "x", "locks", { flow: true }), E("b", "y", "locks", { flow: true })])),
    S("Cycle", "Each now wants the other's row", "T1 waits for T2, and T2 waits for T1. Neither can move.",
      D([2, 2], [t1("waits for 2", "heap", lit), t2("waits for 1", "meta", lit), r1, r2], [E("a", "x"), E("b", "y"), E("a", "y", undefined, { color: "dead", flow: true }), E("b", "x", undefined, { color: "dead", flow: true })]), { key: "Deadlock = a circle of waiting." }),
    S("Kill", "The database kills one", "T2 is rolled back, which frees account 2, and T1 finishes.",
      D([2, 2], [t1("continues", "heap", lit), t2("rolled back", "dead"), r1, r2], [E("a", "x"), E("a", "y", "gets it", { flow: true })])),
    S("Order", "Prevention: same order for everyone", "Both ask for account 1 first. T2 simply waits its turn, so no circle can form.",
      D([2, 2], [t1("goes first", "heap", lit), t2("waits"), r1, r2], [E("a", "x", "1st", { flow: true }), E("a", "y", "2nd", { flow: true }), E("b", "x", undefined, { color: "dead" })])));
})();

export const FIGS = {
  "java-spring-ioc-di": ioc,
  "java-spring-bean-lifecycle": lifecycle,
  "java-spring-bean-scopes": scopes,
  "java-spring-autoconfiguration": autoconfig,
  "java-spring-request-flow": mvc,
  "java-spring-filter-vs-interceptor": filterInt,
  "java-spring-exception-handling": errors,
  "java-spring-transactional": tx,
  "java-spring-propagation": propagation,
  "java-spring-n-plus-one": nPlusOne,
  "java-spring-security-jwt": security,
  "java-sql-btree-index": btree,
  "java-sql-joins": joins,
  "java-sql-isolation-levels": isolation,
  "java-sql-locking": locking,
  "java-sql-deadlock": deadlock,
};
