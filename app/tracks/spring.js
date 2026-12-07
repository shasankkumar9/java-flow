// Spring Boot lessons. Diagrams of containers, layers and requests.

const B = (id, at, title, note, color = "neutral", extra = {}) => ({ id, at, w: extra.w || 160, title, note, color, sub: extra.sub, state: extra.lit ? "active" : extra.ghost ? "ghost" : "", rows: extra.rows });
const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
const chip = (id, at, text, color = "pool", extra = {}) => ({ id, at, w: extra.w || 120, label: text, mono: true, color, state: extra.state });
const J = (name, code) => ({ source: { name, code } });
const X = (name, code) => ({ source: { name, lang: "xml", code } });
const P = (name, code) => ({ source: { name, lang: "props", code } });

/* ---------- Maven & Spring Initializr ---------- */

const mvn = (lit, extra = {}) => [
  B("pom", [0, 0.5], "pom.xml", "what to build", "src", { lit: lit === "pom", rows: [R("", "starter-web"), R("", "postgresql")], w: 170 }),
  B("maven", [1, 0.5], "Maven", "build tool", "meta", { lit: lit === "maven" }),
  B("central", [2, 0], "Maven Central", "online repository", "neutral", { lit: lit === "central" }),
  B("m2", [2, 1], "~/.m2", "local cache", "neutral", { lit: lit === "m2", rows: extra.cached ? [R("", "spring-web-6.x.jar"), R("", "tomcat-embed.jar")] : undefined }),
  B("jar", [3, 0.5], "app.jar", "runnable", "heap", { lit: lit === "jar", ghost: !extra.jar }),
];

export const springMaven = {
  id: "spring-maven",
  tab: "Maven & Spring Initializr",
  title: "Maven turns a pom.xml into a runnable app",
  figure: "diagram",
  legend: [["src", "Your project"], ["meta", "Build tool"], ["heap", "Output"]],
  files: X("pom.xml", `<project>
  <groupId>com.example</groupId>
  <artifactId>shop</artifactId>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
  </parent>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
  </dependencies>
</project>
<!-- mvn package  →  target/shop.jar -->`),
  steps: [
    {
      short: "Initializr",
      lines: [1, 2, 3],
      title: "Spring Initializr writes the starting project",
      body: "start.spring.io asks for a group, an artifact name and the starters you want, then generates a folder with `pom.xml`, a main class and the standard layout (`src/main/java`, `src/test/java`). The `pom.xml` is the project's recipe.",
      key: "pom.xml = coordinates + dependencies + build settings.",
      state: { grid: [4, 2], nodes: mvn("pom"), edges: [{ from: "pom", to: "maven" }] },
    },
    {
      short: "Dependencies",
      lines: [8, 9, 10, 11, 12],
      title: "Maven downloads every dependency",
      body: "Maven reads the `<dependencies>`, then downloads them **and their dependencies** (transitive ones) from **Maven Central**. One starter can pull in dozens of jars.",
      key: "You list what you need; Maven finds the rest.",
      state: { grid: [4, 2], nodes: mvn("central"), edges: [{ from: "pom", to: "maven" }, { from: "maven", to: "central", label: "download", flow: true }] },
    },
    {
      short: "Cache",
      lines: [8, 9, 10, 11, 12],
      title: "Jars are cached in ~/.m2",
      body: "Downloads are stored in your local repository `~/.m2`, so the next build is instant and works offline. Every project on your machine shares this cache.",
      key: "Download once, reuse everywhere.",
      state: { grid: [4, 2], nodes: mvn("m2", { cached: true }), edges: [{ from: "pom", to: "maven" }, { from: "central", to: "m2", flow: true }, { from: "m2", to: "maven" }] },
    },
    {
      short: "Lifecycle",
      lines: [15],
      title: "The lifecycle: compile → test → package",
      body: "`mvn package` runs the phases in order: **compile** your code, run the **tests**, then **package** everything into `target/shop.jar`. Spring Boot's jar includes an embedded web server, so `java -jar shop.jar` starts the whole app.",
      key: "Each phase runs all phases before it.",
      state: { grid: [4, 2], nodes: mvn("jar", { cached: true, jar: true }), edges: [{ from: "pom", to: "maven" }, { from: "m2", to: "maven" }, { from: "maven", to: "jar", label: "package", flow: true }] },
    },
  ],
};

/* ---------- IoC & dependency injection ---------- */

const iocCode = `// Without Spring: each class builds its own helpers
class OrderController {
  private final OrderService service = new OrderService(new OrderRepo());
}

// With Spring: ask for what you need
@RestController
class OrderController {
  private final OrderService service;
  OrderController(OrderService service) { this.service = service; }
}
@Service    class OrderService { OrderService(OrderRepo repo) { ... } }
@Repository class OrderRepo { }`;
const bean = (id, at, title, lit, extra = {}) => B(id, at, title, extra.note || "bean", "heap", { lit, ...extra });

export const springIoc = {
  id: "spring-ioc",
  tab: "IoC & dependency injection",
  title: "Inversion of control: Spring builds and connects your objects",
  figure: "diagram",
  legend: [["heap", "Bean"], ["stack", "Container"], ["dead", "Hard-wired"], ["ref", "Injected"]],
  files: J("Orders.java", iocCode),
  steps: [
    {
      short: "Hard-wired",
      lines: [1, 2, 3, 4],
      title: "Without IoC, classes create their own dependencies",
      body: "The controller calls `new OrderService(new OrderRepo())`. It is **glued** to those exact classes: you can't swap the repository for a test fake without editing the controller.",
      key: "new inside a class = a hard dependency.",
      state: { grid: [3, 1], nodes: [B("c", [0, 0], "OrderController", "calls new", "dead", { lit: true }), B("s", [1, 0], "OrderService", "calls new", "dead"), B("r", [2, 0], "OrderRepo", "", "dead")], edges: [{ from: "c", to: "s", label: "new", color: "dead" }, { from: "s", to: "r", label: "new", color: "dead" }] },
    },
    {
      short: "Container",
      lines: [7, 12, 13],
      title: "Spring's container creates the objects",
      body: "At startup Spring scans for `@RestController`, `@Service` and `@Repository`, and creates one instance of each inside the **ApplicationContext**. These managed objects are called **beans**. Control over creation is inverted: Spring does it, not you.",
      key: "IoC = the framework creates objects, not your code.",
      state: { grid: [3, 1], regions: [{ id: "ctx", from: [0, 0], to: [3, 1], label: "ApplicationContext", color: "stack" }], nodes: [bean("r", [2, 0], "OrderRepo", true), bean("s", [1, 0], "OrderService", false, { ghost: true }), bean("c", [0, 0], "OrderController", false, { ghost: true })] },
    },
    {
      short: "Inject",
      lines: [9, 10, 12],
      title: "Dependencies are passed in through the constructor",
      body: "To build `OrderService`, Spring sees its constructor needs an `OrderRepo`, takes the existing bean and **injects** it. Then it builds the controller and injects the service. Dependencies are created first.",
      key: "Dependency injection = Spring passes in what a class asks for.",
      state: { grid: [3, 1], regions: [{ id: "ctx", from: [0, 0], to: [3, 1], label: "ApplicationContext", color: "stack" }], nodes: [bean("r", [2, 0], "OrderRepo"), bean("s", [1, 0], "OrderService", true), bean("c", [0, 0], "OrderController", true)], edges: [{ from: "r", to: "s", label: "inject", flow: true }, { from: "s", to: "c", label: "inject", flow: true }] },
    },
    {
      short: "Swap",
      lines: [9, 10],
      title: "Loose coupling: swap parts without editing callers",
      body: "The controller only declares *what* it needs. In a test you can hand it a fake service; in production Spring hands it the real one. Constructor injection also makes dependencies `final` and obvious.",
      key: "Prefer constructor injection over field @Autowired.",
      state: { grid: [3, 1], regions: [{ id: "ctx", from: [0, 0], to: [3, 1], label: "ApplicationContext", color: "stack" }], nodes: [bean("r", [2, 0], "OrderRepo"), bean("s", [1, 0], "FakeOrderService", true, { note: "test double" }), bean("c", [0, 0], "OrderController")], edges: [{ from: "r", to: "s" }, { from: "s", to: "c", label: "inject" }] },
    },
  ],
};

/* ---------- Beans & their lifecycle ---------- */

const life = (i) => ["Scan", "Instantiate", "Inject", "@PostConstruct", "Ready", "@PreDestroy"].map((t, j) => B(`l${j}`, [j % 3, Math.floor(j / 3)], t, ["find @Component", "call constructor", "set dependencies", "your init code", "serving requests", "your cleanup"][j], j === i ? "engine" : j < i ? "heap" : "neutral", { lit: j === i, w: 170 }));
const lifeEdges = [0, 1, 2, 3, 4].map((j) => ({ from: `l${j}`, to: `l${j + 1}` }));

export const springBeans = {
  id: "spring-beans",
  tab: "Beans & their lifecycle",
  title: "A bean's life: from scan to shutdown",
  figure: "diagram",
  legend: [["engine", "Current phase"], ["heap", "Done"]],
  files: J("CacheService.java", `@Service                      // 1. found by component scan
public class CacheService {
  private final DataSource ds;

  public CacheService(DataSource ds) {   // 2-3. constructor injection
    this.ds = ds;
  }

  @PostConstruct
  void warmUp() { /* load data */ }     // 4. after injection

  @PreDestroy
  void flush() { /* save data */ }      // 6. before shutdown
}
// @Scope("prototype") would create a new instance per request for it`),
  steps: [
    {
      short: "Scan",
      lines: [1],
      title: "Component scan finds candidate classes",
      body: "At startup Spring scans your package for `@Component` and its specialisations (`@Service`, `@Repository`, `@Controller`) and `@Bean` methods in `@Configuration` classes. Each becomes a **bean definition**: a recipe, not an object yet.",
      key: "Annotations mark classes Spring should manage.",
      state: { grid: [3, 2], nodes: life(0), edges: lifeEdges },
    },
    {
      short: "Create & inject",
      lines: [5, 6],
      title: "Spring calls the constructor and injects dependencies",
      body: "Spring instantiates the bean, supplying a `DataSource` bean for the constructor parameter. Field or setter injection (`@Autowired`) would happen right after.",
      key: "Dependencies are ready before your code runs.",
      state: { grid: [3, 2], nodes: life(2), edges: lifeEdges },
    },
    {
      short: "@PostConstruct",
      lines: [9, 10],
      title: "@PostConstruct runs once everything is wired",
      body: "Initialisation that needs the dependencies (opening connections, loading a cache) goes in a `@PostConstruct` method. The constructor is too early if you use field injection.",
      key: "Init logic: @PostConstruct.",
      state: { grid: [3, 2], nodes: life(3), edges: lifeEdges },
    },
    {
      short: "Singleton",
      lines: [2, 15],
      title: "One shared instance serves the whole app",
      body: "By default a bean is a **singleton**: one instance, shared by every class that injects it, so it must not keep per-user state in fields. `@Scope(\"prototype\")` creates a new instance each time one is requested.",
      key: "Default scope: singleton. Keep beans stateless.",
      state: { grid: [3, 2], nodes: life(4), edges: lifeEdges },
    },
    {
      short: "@PreDestroy",
      lines: [12, 13],
      title: "@PreDestroy runs at shutdown",
      body: "When the application context closes, Spring calls `@PreDestroy` methods so beans can flush data and release resources.",
      key: "Cleanup logic: @PreDestroy.",
      state: { grid: [3, 2], nodes: life(5), edges: lifeEdges },
    },
  ],
};

/* ---------- Configuration & starters ---------- */

export const springConfig = {
  id: "spring-config",
  tab: "Configuration & starters",
  title: "application.properties and starters",
  figure: "diagram",
  legend: [["src", "Config"], ["meta", "Spring Boot"], ["heap", "Beans"]],
  files: P("application.properties", `server.port=8081
spring.datasource.url=jdbc:postgresql://localhost:5432/shop
spring.datasource.username=shop
spring.jpa.hibernate.ddl-auto=update
logging.level.com.example=DEBUG
app.greeting=Hello`),
  steps: [
    {
      short: "Starters",
      lines: [],
      title: "A starter is a bundle of dependencies",
      body: "`spring-boot-starter-web` pulls in Spring MVC, an embedded **Tomcat** server and **Jackson** for JSON. `starter-data-jpa` brings Hibernate and Spring Data; `starter-jdbc` brings JDBC and a connection pool. One line, a working stack.",
      key: "Starters = curated, version-matched dependency sets.",
      state: { grid: [3, 2], nodes: [B("web", [0, 0.5], "starter-web", "1 dependency", "src", { lit: true }), B("mvc", [1.3, 0], "Spring MVC", "controllers", "heap"), B("tomcat", [1.3, 1], "Tomcat", "embedded server", "heap"), B("jackson", [2.4, 0.5], "Jackson", "JSON", "heap")], edges: [{ from: "web", to: "mvc" }, { from: "web", to: "tomcat" }, { from: "web", to: "jackson" }] },
    },
    {
      short: "Auto-config",
      lines: [1],
      title: "Auto-configuration reacts to what is on the classpath",
      body: "Spring Boot sees Tomcat on the classpath and starts it; sees a database driver and creates a `DataSource`. Properties tune these defaults: `server.port=8081` moves the server.",
      key: "Convention over configuration: sensible defaults, override with properties.",
      state: { grid: [3, 2], nodes: [B("props", [0, 0.5], "application.properties", "server.port=8081", "src", { lit: true, w: 190 }), B("auto", [1.2, 0.5], "Auto-configuration", "if Tomcat present…", "meta", { lit: true, w: 170 }), B("tomcat", [2.3, 0.5], "Tomcat", "listening on :8081", "heap")], edges: [{ from: "props", to: "auto" }, { from: "auto", to: "tomcat", flow: true }] },
    },
    {
      short: "DataSource",
      lines: [2, 3, 4],
      title: "Database settings become a DataSource bean",
      body: "The `spring.datasource.*` properties are read into an `Environment` and used to build a pooled `DataSource`. `ddl-auto=update` lets Hibernate adjust tables to match your entities (handy in development, risky in production).",
      key: "Change the environment, not the code.",
      state: { grid: [3, 2], nodes: [B("props", [0, 0.5], "application.properties", "spring.datasource.*", "src", { lit: true, w: 190 }), B("env", [1.2, 0.5], "Environment", "all settings", "meta", { w: 150 }), B("ds", [2.3, 0.5], "DataSource", "connection pool", "heap", { lit: true })], edges: [{ from: "props", to: "env" }, { from: "env", to: "ds", flow: true }] },
    },
    {
      short: "@Value",
      lines: [6],
      title: "Your own settings: @Value and profiles",
      body: "`@Value(\"${app.greeting}\")` injects `Hello` into a field. Profile files like `application-prod.properties` override values when `spring.profiles.active=prod`.",
      key: "Keep environment-specific values out of the code.",
      state: { grid: [3, 2], nodes: [B("props", [0, 0.5], "application.properties", "app.greeting=Hello", "src", { w: 190 }), B("env", [1.2, 0.5], "Environment", "", "meta", { w: 150 }), B("bean", [2.3, 0.5], "GreetingService", '@Value → "Hello"', "heap", { lit: true, w: 170 })], edges: [{ from: "props", to: "env" }, { from: "env", to: "bean", flow: true }] },
    },
  ],
};

/* ---------- JDBC API ---------- */

const jdbc = (lit, extra = {}) => [
  B("ds", [0, 0.5], "DataSource", "pool of connections", "meta", { lit: lit === "ds" }),
  B("conn", [1, 0.5], "Connection", "one session", "meta", { lit: lit === "conn", ghost: extra.closed }),
  B("ps", [2, 0.5], "PreparedStatement", "SQL + ? params", "engine", { lit: lit === "ps", w: 170, rows: extra.param ? [R("?1", "36", undefined)] : undefined }),
  B("db", [3, 0], "PostgreSQL", "database", "src", { lit: lit === "db" }),
  B("rs", [3, 1], "ResultSet", "row cursor", "pool", { lit: lit === "rs", rows: extra.rows }),
];

export const springJdbc = {
  id: "spring-jdbc",
  tab: "JDBC API",
  title: "JDBC: the low-level way Java talks to a database",
  figure: "diagram",
  legend: [["meta", "Connection"], ["engine", "Statement"], ["src", "Database"], ["pool", "Results"]],
  files: J("UserDao.java", `try (Connection c = dataSource.getConnection();
     PreparedStatement ps = c.prepareStatement(
         "SELECT id, name FROM users WHERE age > ?")) {
  ps.setInt(1, 36);
  try (ResultSet rs = ps.executeQuery()) {
    while (rs.next()) {
      users.add(new User(rs.getLong("id"), rs.getString("name")));
    }
  }
}   // connection returned to the pool`),
  steps: [
    {
      short: "Connection",
      lines: [1],
      title: "Borrow a connection from the pool",
      body: "Opening a database connection is slow, so a **DataSource** keeps a pool of open connections (HikariCP in Spring Boot). `getConnection()` borrows one.",
      key: "Pools reuse expensive connections.",
      state: { grid: [4, 2], nodes: jdbc("conn"), edges: [{ from: "ds", to: "conn", flow: true }] },
    },
    {
      short: "Prepare",
      lines: [2, 3, 4],
      title: "A PreparedStatement keeps SQL and data apart",
      body: "The SQL has a `?` placeholder and the value is set with `setInt`. Values are sent separately from the query text, which makes **SQL injection impossible** for those parameters.",
      key: "Never build SQL by concatenating user input.",
      state: { grid: [4, 2], nodes: jdbc("ps", { param: true }), edges: [{ from: "ds", to: "conn" }, { from: "conn", to: "ps" }] },
    },
    {
      short: "Execute",
      lines: [5, 6, 7],
      title: "executeQuery() returns a ResultSet cursor",
      body: "The database runs the query and streams back rows. `rs.next()` moves the cursor one row forward; `getLong`/`getString` read columns, and you build objects by hand.",
      key: "JDBC: you map every column yourself.",
      state: { grid: [4, 2], nodes: jdbc("rs", { param: true, rows: [R("1", "Ada"), R("3", "Cy")] }), edges: [{ from: "ds", to: "conn" }, { from: "conn", to: "ps" }, { from: "ps", to: "db", flow: true }, { from: "db", to: "rs", flow: true }] },
    },
    {
      short: "Close",
      lines: [10],
      title: "try-with-resources gives the connection back",
      body: "Closing the `Connection` returns it to the pool instead of really closing it. Forgetting to close leaks connections until the pool runs dry. Spring's `JdbcTemplate` and JPA hide all of this boilerplate.",
      key: "Always close JDBC resources (or let Spring do it).",
      state: { grid: [4, 2], nodes: jdbc("ds", { closed: true, rows: [R("1", "Ada"), R("3", "Cy")] }), edges: [{ from: "conn", to: "ds", label: "returned", flow: true }] },
    },
  ],
};

/* ---------- ORM, JPA & Hibernate ---------- */

const entity = (state, rows) => B("entity", [0, 0.5], "User", "@Entity object", "heap", { lit: state === "entity", rows });
const pc = (lit, rows) => B("pc", [1.1, 0.5], "Persistence context", "Hibernate session", "meta", { lit, w: 180, rows });
const table = (rows, lit) => B("table", [2.3, 0.5], "users", "table", "src", { lit, rows });

export const springOrm = {
  id: "spring-orm",
  tab: "ORM, JPA & Hibernate",
  title: "ORM: objects in, SQL out",
  figure: "diagram",
  legend: [["heap", "Java object"], ["meta", "Hibernate"], ["src", "Table"], ["engine", "Generated SQL"]],
  files: J("User.java", `@Entity
@Table(name = "users")
public class User {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String name;
}

@Transactional
public void rename(Long id) {
  User u = em.find(User.class, id);   // SELECT ...
  u.setName("Ada L.");                // no SQL yet
}                                     // UPDATE at commit`),
  steps: [
    {
      short: "Mapping",
      lines: [1, 2, 3, 4, 5, 6],
      title: "An @Entity class maps to a table",
      body: "**ORM** (object-relational mapping) lets you work with objects instead of rows. `@Entity` marks the class, `@Table` names the table, `@Id` marks the primary key. **JPA** is the standard API; **Hibernate** is the implementation Spring Boot uses.",
      key: "Class ↔ table, field ↔ column, object ↔ row.",
      state: { grid: [3, 1], nodes: [entity("entity", [R("Long", "id", "1"), R("String", "name", '"Ada"')]), table([R("1", "Ada")])], edges: [{ from: "entity", to: "table", label: "@Entity" }] },
    },
    {
      short: "find",
      lines: [11],
      title: "find() loads a row and remembers the object",
      body: "`em.find` runs a SELECT, builds a `User` from the row, and stores it in the **persistence context**, a first-level cache. Asking again in the same transaction returns the same object without SQL.",
      key: "Within a transaction, one row = one object.",
      state: { grid: [3, 1], nodes: [entity("", [R("Long", "id", "1"), R("String", "name", '"Ada"')]), pc(true, [R("User", "#1", "managed")]), table([R("1", "Ada")], true)], edges: [{ from: "table", to: "pc", label: "SELECT", flow: true }, { from: "pc", to: "entity" }] },
    },
    {
      short: "Dirty check",
      lines: [12],
      title: "Changing a field runs no SQL… yet",
      body: "`u.setName(...)` only changes the Java object. Hibernate kept a snapshot of the original values, so it can tell the object is now **dirty**.",
      key: "Managed objects are tracked automatically.",
      state: { grid: [3, 1], nodes: [entity("entity", [R("Long", "id", "1"), R("String", "name", '"Ada L."', { hot: true })]), pc(true, [R("User", "#1", "dirty", { hot: true })]), table([R("1", "Ada")])], edges: [{ from: "pc", to: "entity" }] },
    },
    {
      short: "Flush",
      lines: [13],
      title: "At commit, Hibernate writes the changes",
      body: "When the `@Transactional` method ends, Hibernate **flushes**: it compares objects with their snapshots and generates `UPDATE users SET name = ? WHERE id = ?` for you. Then the transaction commits.",
      key: "You change objects; Hibernate writes the SQL.",
      state: { grid: [3, 1], nodes: [entity("", [R("Long", "id", "1"), R("String", "name", '"Ada L."')]), pc(true, [R("User", "#1", "clean")]), table([R("1", "Ada L.", undefined, { hot: true })], true)], edges: [{ from: "pc", to: "table", label: "UPDATE", flow: true }] },
    },
  ],
};

/* ---------- Controller, service & repository ---------- */

const layers = (lit, req) => [
  B("client", [0, 0], "Browser", "GET /users/1", "src", { lit: lit === "client", w: 140 }),
  B("ds", [1, 0], "DispatcherServlet", "routes requests", "meta", { lit: lit === "ds", w: 170 }),
  B("ctrl", [2, 0], "UserController", "@RestController", "stack", { lit: lit === "ctrl", w: 160 }),
  B("svc", [2, 1], "UserService", "@Service", "heap", { lit: lit === "svc" }),
  B("repo", [1, 1], "UserRepository", "@Repository", "pool", { lit: lit === "repo" }),
  B("db", [0, 1], "PostgreSQL", "users table", "neutral", { lit: lit === "db", w: 140 }),
  ...(req ? [chip("req", req, req === "json" ? "{...}" : "request", "hot")] : []),
];
const layerEdges = (flow) => [["client", "ds"], ["ds", "ctrl"], ["ctrl", "svc"], ["svc", "repo"], ["repo", "db"]].map(([from, to]) => ({ from, to, flow: flow === from }));

export const springLayers = {
  id: "spring-layers",
  tab: "Controller, service & repository",
  title: "One request through the three layers",
  figure: "diagram",
  legend: [["stack", "Web layer"], ["heap", "Business layer"], ["pool", "Data layer"], ["meta", "Spring MVC"]],
  files: J("UserController.java", `@RestController
@RequestMapping("/users")
class UserController {
  private final UserService service;
  @GetMapping("/{id}")
  UserDto get(@PathVariable Long id) { return service.find(id); }
}

@Service
class UserService {
  private final UserRepository repo;
  UserDto find(Long id) {
    User u = repo.findById(id).orElseThrow();
    return new UserDto(u.getId(), u.getName());
  }
}

interface UserRepository extends JpaRepository<User, Long> { }`),
  steps: [
    {
      short: "Dispatch",
      lines: [2, 5],
      title: "DispatcherServlet routes the request",
      body: "Every HTTP request first reaches Spring's **DispatcherServlet**. It matches `GET /users/1` against `@RequestMapping`/`@GetMapping` and picks the controller method.",
      key: "One front door for all requests.",
      state: { grid: [3, 2], nodes: layers("ds"), edges: layerEdges("client") },
    },
    {
      short: "Controller",
      lines: [5, 6],
      title: "The controller handles HTTP details only",
      body: "`@PathVariable` turns `1` into a `Long`. The controller's job is the web layer: parameters, status codes, request and response bodies. It delegates the real work to the service.",
      key: "Controllers stay thin.",
      state: { grid: [3, 2], nodes: layers("ctrl"), edges: layerEdges("ds") },
    },
    {
      short: "Service",
      lines: [10, 11, 12, 13, 14],
      title: "The service holds the business logic",
      body: "Rules, calculations and transactions live in `@Service` classes. It asks the repository for data and turns the **entity** into a **DTO**, so internal fields never leak to clients.",
      key: "Business rules belong in services, not controllers.",
      state: { grid: [3, 2], nodes: layers("svc"), edges: layerEdges("ctrl") },
    },
    {
      short: "Repository",
      lines: [13, 18],
      title: "The repository talks to the database",
      body: "`repo.findById(1)` becomes `SELECT ... WHERE id = 1`. The `User` entity class maps the row; the repository is the only layer that knows about storage.",
      key: "Repositories isolate data access.",
      state: { grid: [3, 2], nodes: layers("db"), edges: layerEdges("repo") },
    },
    {
      short: "Response",
      lines: [6],
      title: "The answer travels back as JSON",
      body: "The DTO returns up the chain, and Jackson serialises it into JSON with status **200**. Each layer only knows the one below it, so each can be tested and changed on its own.",
      key: "Controller → Service → Repository → DB, and back.",
      output: ['HTTP/1.1 200', '{"id":1,"name":"Ada"}'],
      state: { grid: [3, 2], nodes: layers("client"), edges: layerEdges("ds").map((e) => ({ ...e, flow: true })) },
    },
  ],
};

/* ---------- JpaRepository ---------- */

export const springJpaRepo = {
  id: "spring-jpa-repo",
  tab: "JpaRepository",
  title: "JpaRepository: write an interface, get an implementation",
  figure: "diagram",
  legend: [["stack", "Your interface"], ["meta", "Generated by Spring"], ["engine", "SQL"], ["src", "Database"]],
  files: J("UserRepository.java", `public interface UserRepository extends JpaRepository<User, Long> {

  List<User> findByEmail(String email);              // derived from the name

  List<User> findByAgeGreaterThanOrderByNameAsc(int age);

  @Query("select u from User u where u.name like %:part%")
  List<User> search(@Param("part") String part);
}

repo.save(user);  repo.findById(1L);  repo.findAll();  repo.deleteById(1L);`),
  steps: [
    {
      short: "Interface",
      lines: [1],
      title: "You write only an interface",
      body: "Extending `JpaRepository<User, Long>` (entity type, id type) gives you `save`, `findById`, `findAll`, `deleteById`, paging and sorting, without writing a class.",
      key: "CRUD for free.",
      state: { grid: [3, 1], nodes: [B("i", [0, 0], "UserRepository", "interface", "stack", { lit: true, rows: [R("", "save()"), R("", "findById()"), R("", "findAll()")] })] },
    },
    {
      short: "Proxy",
      lines: [1, 11],
      title: "Spring generates the implementation at startup",
      body: "Spring creates a **proxy** class implementing your interface and registers it as a bean. Injecting `UserRepository` gives you that proxy; calling a method turns into JPA calls.",
      key: "The implementation exists only at runtime.",
      state: { grid: [3, 1], nodes: [B("i", [0, 0], "UserRepository", "interface", "stack", { rows: [R("", "save()"), R("", "findById()"), R("", "findAll()")] }), B("p", [1, 0], "Proxy", "SimpleJpaRepository", "meta", { lit: true, w: 170 }), B("db", [2, 0], "PostgreSQL", "", "src")], edges: [{ from: "p", to: "i", label: "implements" }, { from: "p", to: "db", flow: true }] },
    },
    {
      short: "Derived",
      lines: [3, 5],
      title: "Method names become queries",
      body: "`findByEmail` is parsed into `WHERE email = ?`. `findByAgeGreaterThanOrderByNameAsc` becomes `WHERE age > ? ORDER BY name ASC`. Misspell a field name and the app fails at startup, which is a good thing.",
      key: "Derived queries: the method name is the query.",
      state: { grid: [3, 1], nodes: [B("i", [0, 0], "findByEmail(email)", "derived query", "stack", { w: 170 }), B("sql", [1, 0], "Generated SQL", "WHERE email = ?", "engine", { lit: true, w: 170 }), B("db", [2, 0], "PostgreSQL", "", "src")], edges: [{ from: "i", to: "sql", label: "parse" }, { from: "sql", to: "db", flow: true }] },
    },
    {
      short: "@Query",
      lines: [7, 8],
      title: "@Query for anything more complex",
      body: "When the name would get silly, write the query yourself in **JPQL** (which talks about entities and fields, not tables and columns) with `@Query`. `nativeQuery = true` allows plain SQL.",
      key: "Simple → derived. Complex → @Query.",
      state: { grid: [3, 1], nodes: [B("i", [0, 0], "search(part)", "@Query", "stack", { w: 160 }), B("sql", [1, 0], "JPQL → SQL", "like %:part%", "engine", { lit: true, w: 170 }), B("db", [2, 0], "PostgreSQL", "", "src")], edges: [{ from: "i", to: "sql" }, { from: "sql", to: "db", flow: true }] },
    },
  ],
};

/* ---------- Entity relationships ---------- */

const ent = (id, at, title, rows, lit) => B(id, at, title, "@Entity", "heap", { lit, rows, w: 170 });
const tbl = (id, at, title, rows, lit) => B(id, at, title, "table", "src", { lit, rows, w: 170 });

export const springRelations = {
  id: "spring-relations",
  tab: "Entity relationships",
  title: "@OneToOne, @OneToMany, @ManyToMany",
  figure: "diagram",
  legend: [["heap", "Entity"], ["src", "Table"], ["hot", "Foreign key"]],
  files: J("Relations.java", `@Entity class User {
  @OneToOne(mappedBy = "user") Profile profile;
  @OneToMany(mappedBy = "user") List<Order> orders;
}
@Entity class Profile {
  @OneToOne @JoinColumn(name = "user_id") User user;
}
@Entity class Order {
  @ManyToOne @JoinColumn(name = "user_id") User user;   // owning side
}
@Entity class Student {
  @ManyToMany @JoinTable(name = "enrollment") Set<Course> courses;
}`),
  steps: [
    {
      short: "One-to-one",
      lines: [2, 5, 6],
      title: "@OneToOne: each user has one profile",
      body: "The `profiles` table holds a `user_id` foreign key (unique). In Java, both objects can point at each other; `mappedBy` says which side owns the column.",
      key: "The side with @JoinColumn owns the foreign key.",
      state: { grid: [2, 2], nodes: [ent("u", [0, 0], "User", [R("", "profile →")]), ent("p", [1, 0], "Profile", [R("", "user →")], true), tbl("tu", [0, 1], "users", [R("id", "1")]), tbl("tp", [1, 1], "profiles", [R("user_id", "1", undefined, { hot: true })], true)], edges: [{ from: "u", to: "p" }, { from: "tp", to: "tu", label: "FK unique" }] },
    },
    {
      short: "One-to-many",
      lines: [3, 8, 9],
      title: "@OneToMany / @ManyToOne: one user, many orders",
      body: "The foreign key always lives on the **many** side: each order row stores `user_id`. In Java, `Order.user` is the owning `@ManyToOne` and `User.orders` is the inverse list.",
      key: "Foreign key on the 'many' table.",
      state: { grid: [2, 2], nodes: [ent("u", [0, 0], "User", [R("", "orders →")]), ent("o", [1, 0], "Order", [R("", "user →")], true), tbl("tu", [0, 1], "users", [R("id", "1")]), tbl("to", [1, 1], "orders", [R("user_id", "1", "#10", { hot: true }), R("user_id", "1", "#11", { hot: true })], true)], edges: [{ from: "u", to: "o", label: "1 → N" }, { from: "to", to: "tu", label: "FK" }] },
    },
    {
      short: "Many-to-many",
      lines: [11, 12],
      title: "@ManyToMany needs a join table",
      body: "A student takes many courses and a course has many students. Neither table can hold the link, so a third table `enrollment(student_id, course_id)` stores one row per pair.",
      key: "Many-to-many = join table.",
      state: { grid: [3, 2], nodes: [ent("s", [0, 0], "Student", [R("", "courses →")]), ent("c", [2, 0], "Course", []), tbl("ts", [0, 1], "students", [R("id", "1")]), tbl("te", [1, 1], "enrollment", [R("1", "7"), R("1", "8")], true), tbl("tc", [2, 1], "courses", [R("id", "7"), R("id", "8")])], edges: [{ from: "s", to: "c", label: "N ↔ M" }, { from: "te", to: "ts" }, { from: "te", to: "tc" }] },
    },
    {
      short: "Lazy",
      lines: [3],
      title: "Collections load lazily",
      body: "By default `@OneToMany` and `@ManyToMany` are **LAZY**: `user.getOrders()` runs its SELECT only when first used. Looping over 100 users and touching each one's orders fires 101 queries: the **N+1 problem**. Fetch joins fix it.",
      key: "Watch for N+1 queries with lazy collections.",
      state: { grid: [2, 2], nodes: [ent("u", [0, 0], "User", [R("", "orders: not loaded")]), ent("o", [1, 0], "Order", [], false), tbl("tu", [0, 1], "users", [R("id", "1")]), tbl("to", [1, 1], "orders", [R("user_id", "1")], true)], edges: [{ from: "u", to: "to", label: "SELECT on access", flow: true }] },
    },
  ],
};

/* ---------- Conditional beans & DataSource config ---------- */

export const springConditional = {
  id: "spring-conditional",
  tab: "Conditional beans & DataSource config",
  title: "Beans that appear only when conditions hold",
  figure: "diagram",
  legend: [["src", "Condition"], ["heap", "Created bean"], ["muted", "Skipped"]],
  files: J("Config.java", `@Configuration
class MailConfig {
  @Bean
  @ConditionalOnProperty(name = "mail.enabled", havingValue = "true")
  MailSender smtp() { return new SmtpMailSender(); }

  @Bean
  @ConditionalOnMissingBean(MailSender.class)
  MailSender noop() { return new LoggingMailSender(); }
}

@Bean @Profile("dev")
DataSource devDb() { return new EmbeddedDatabaseBuilder().build(); }`),
  steps: [
    {
      short: "Property",
      lines: [3, 4, 5],
      title: "@ConditionalOnProperty checks a setting",
      body: "`mail.enabled=true` in the properties makes Spring create the SMTP sender. If the property is missing or false, the method is skipped entirely.",
      key: "Feature flags via configuration.",
      state: { grid: [3, 2], nodes: [B("prop", [0, 0.5], "mail.enabled", "= true", "src", { lit: true }), B("smtp", [1.5, 0], "SmtpMailSender", "created", "heap", { lit: true, w: 170 }), B("noop", [1.5, 1], "LoggingMailSender", "skipped", "muted", { ghost: true, w: 170 })], edges: [{ from: "prop", to: "smtp", flow: true }] },
    },
    {
      short: "Missing bean",
      lines: [7, 8, 9],
      title: "@ConditionalOnMissingBean provides a fallback",
      body: "With `mail.enabled=false`, no `MailSender` exists, so the fallback bean is created instead. Spring Boot's own auto-configuration is built from exactly these conditions, which is why your own bean always wins.",
      key: "Defaults that step aside when you define your own.",
      state: { grid: [3, 2], nodes: [B("prop", [0, 0.5], "mail.enabled", "= false", "src"), B("smtp", [1.5, 0], "SmtpMailSender", "skipped", "muted", { ghost: true, w: 170 }), B("noop", [1.5, 1], "LoggingMailSender", "created", "heap", { lit: true, w: 170 })], edges: [{ from: "prop", to: "noop", flow: true }] },
    },
    {
      short: "Profiles",
      lines: [12, 13],
      title: "@Profile switches whole groups of beans",
      body: "With `spring.profiles.active=dev`, the embedded in-memory database is used; in `prod`, the PostgreSQL `DataSource` from properties is used instead.",
      key: "Profiles = per-environment wiring.",
      state: { grid: [3, 2], nodes: [B("prof", [0, 0.5], "profile", "dev", "src", { lit: true }), B("dev", [1.5, 0], "Embedded H2", "dev DataSource", "heap", { lit: true, w: 170 }), B("prod", [1.5, 1], "PostgreSQL pool", "prod DataSource", "muted", { ghost: true, w: 170 })], edges: [{ from: "prof", to: "dev", flow: true }] },
    },
    {
      short: "DataSource",
      lines: [],
      title: "How Boot configures the DataSource",
      body: "If no `DataSource` bean is defined, Boot's auto-configuration reads `spring.datasource.url/username/password`, picks the driver, and builds a **HikariCP** pool (default 10 connections; tune with `spring.datasource.hikari.maximum-pool-size`).",
      key: "Define your own DataSource bean only when properties aren't enough.",
      state: { grid: [3, 2], nodes: [B("prop", [0, 0.5], "spring.datasource.*", "url · user · pass", "src", { w: 180 }), B("auto", [1, 0.5], "DataSource auto-config", "only if none defined", "meta", { lit: true, w: 190 }), B("pool", [2, 0.5], "HikariCP", "10 connections", "heap", { lit: true, w: 150 })], edges: [{ from: "prop", to: "auto" }, { from: "auto", to: "pool", flow: true }] },
    },
  ],
};

/* ---------- Spring Security basics ---------- */

const sec = (lit, verdict) => [
  B("client", [0, 0.5], "Request", "GET /admin", "src", { lit: lit === "client", w: 130 }),
  B("auth", [1, 0], "Authentication", "who are you?", "meta", { lit: lit === "auth" }),
  B("authz", [1, 1], "Authorization", "are you allowed?", "meta", { lit: lit === "authz" }),
  B("ctrl", [2, 0.5], "Controller", verdict === "pass" ? "runs" : "never reached", verdict === "pass" ? "heap" : "muted", { lit: verdict === "pass", ghost: verdict && verdict !== "pass" }),
  ...(verdict && verdict !== "pass" ? [B("deny", [2, 1.25], verdict, verdict === "401" ? "not logged in" : "logged in, wrong role", "dead", { lit: true, w: 150 })] : []),
];

export const springSecurity = {
  id: "spring-security",
  tab: "Spring Security basics",
  title: "Spring Security: filters in front of your controllers",
  figure: "diagram",
  legend: [["meta", "Security filter chain"], ["heap", "Allowed"], ["dead", "Rejected"]],
  files: J("SecurityConfig.java", `@Configuration
class SecurityConfig {
  @Bean
  SecurityFilterChain chain(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(a -> a
          .requestMatchers("/public/**").permitAll()
          .requestMatchers("/admin/**").hasRole("ADMIN")
          .anyRequest().authenticated())
        .httpBasic(Customizer.withDefaults());
    return http.build();
  }
  @Bean PasswordEncoder encoder() { return new BCryptPasswordEncoder(); }
}`),
  steps: [
    {
      short: "Filter chain",
      lines: [4, 5],
      title: "Every request passes a chain of filters first",
      body: "Security runs as servlet **filters** before the DispatcherServlet. Your controllers never see a request that fails the checks.",
      key: "Security happens before your code.",
      state: { grid: [3, 2], regions: [{ id: "chain", from: [0.55, 0], to: [1.45, 2], label: "SecurityFilterChain", color: "meta" }], nodes: sec("client"), edges: [{ from: "client", to: "auth", flow: true }, { from: "auth", to: "authz" }, { from: "authz", to: "ctrl" }] },
    },
    {
      short: "401",
      lines: [8, 9],
      title: "Authentication: no valid credentials → 401",
      body: "The authentication filter looks for credentials (HTTP Basic, a session, a JWT). None found for a protected URL means **401 Unauthorized**.",
      key: "401 = we don't know who you are.",
      state: { grid: [3, 2], regions: [{ id: "chain", from: [0.55, 0], to: [1.45, 2], label: "SecurityFilterChain", color: "meta" }], nodes: sec("auth", "401"), edges: [{ from: "client", to: "auth" }, { from: "auth", to: "deny", color: "dead", flow: true }] },
    },
    {
      short: "403",
      lines: [7],
      title: "Authorization: logged in but wrong role → 403",
      body: "A logged-in user without `ROLE_ADMIN` asking for `/admin` passes authentication but fails `hasRole(\"ADMIN\")`: **403 Forbidden**.",
      key: "403 = we know you, but no.",
      state: { grid: [3, 2], regions: [{ id: "chain", from: [0.55, 0], to: [1.45, 2], label: "SecurityFilterChain", color: "meta" }], nodes: sec("authz", "403"), edges: [{ from: "client", to: "auth" }, { from: "auth", to: "authz", flow: true }, { from: "authz", to: "deny", color: "dead" }] },
    },
    {
      short: "Allowed",
      lines: [7, 12],
      title: "An admin passes; passwords are stored hashed",
      body: "An admin passes both checks and the controller runs. Passwords are compared using **BCrypt** hashes, never stored in plain text: even the database owner can't read them.",
      key: "Hash passwords with BCrypt; never store them as text.",
      state: { grid: [3, 2], regions: [{ id: "chain", from: [0.55, 0], to: [1.45, 2], label: "SecurityFilterChain", color: "meta" }], nodes: sec("authz", "pass"), edges: [{ from: "client", to: "auth" }, { from: "auth", to: "authz" }, { from: "authz", to: "ctrl", flow: true }] },
    },
  ],
};

/* ---------- Logging & debugging ---------- */

const LEVELS = ["TRACE", "DEBUG", "INFO", "WARN", "ERROR"];
const levels = (threshold, hotL) => ({ id: "levels", at: [0, 0.5], w: 160, title: "Log levels", note: `showing ${threshold}+`, color: "meta", state: "active", rows: LEVELS.map((l) => ({ n: l, dim: LEVELS.indexOf(l) < LEVELS.indexOf(threshold), hot: l === hotL })) });

export const springLogging = {
  id: "spring-logging",
  tab: "Logging & debugging",
  title: "Logging levels and debugging",
  figure: "diagram",
  legend: [["meta", "Logging"], ["heap", "Output"], ["src", "Your code"]],
  files: J("OrderService.java", `private static final Logger log = LoggerFactory.getLogger(OrderService.class);

public Order place(Order o) {
  log.debug("Placing order {}", o.getId());     // dev detail
  log.info("Order {} placed", o.getId());       // normal event
  if (o.total() > 10_000) log.warn("Large order {}", o.getId());
  return repo.save(o);
}
// application.properties:  logging.level.com.example=DEBUG`),
  steps: [
    {
      short: "SLF4J",
      lines: [1],
      title: "Code talks to SLF4J; Logback writes the lines",
      body: "You call the **SLF4J** API; Spring Boot ships **Logback** as the implementation that formats and writes the lines. `{}` placeholders avoid building strings when a level is turned off.",
      key: "Logging API (SLF4J) + implementation (Logback).",
      state: { grid: [3, 1], nodes: [B("code", [0, 0], "OrderService", "log.info(...)", "src", { lit: true }), B("slf", [1, 0], "SLF4J", "API", "meta"), B("lb", [2, 0], "Logback", "console / file", "heap")], edges: [{ from: "code", to: "slf", flow: true }, { from: "slf", to: "lb", flow: true }] },
    },
    {
      short: "Levels",
      lines: [4, 5, 6],
      title: "Levels say how important a message is",
      body: "From quietest to loudest: **TRACE, DEBUG, INFO, WARN, ERROR**. The default threshold is INFO, so `log.debug` lines are dropped and `info` and `warn` appear.",
      key: "Messages below the threshold are discarded cheaply.",
      output: ["INFO  OrderService : Order 42 placed", "WARN  OrderService : Large order 42"],
      state: { grid: [3, 1], nodes: [levels("INFO", "INFO"), B("out", [1.6, 0], "Console", "INFO and above", "heap", { lit: true, w: 180 })], edges: [{ from: "levels", to: "out", flow: true }] },
    },
    {
      short: "Configure",
      lines: [9],
      title: "Turn detail on per package",
      body: "`logging.level.com.example=DEBUG` lowers the threshold for your package only, so debug lines appear without drowning in framework logs. `logging.level.org.hibernate.SQL=DEBUG` shows generated SQL.",
      key: "Tune levels per package in application.properties.",
      output: ["DEBUG OrderService : Placing order 42", "INFO  OrderService : Order 42 placed", "WARN  OrderService : Large order 42"],
      state: { grid: [3, 1], nodes: [levels("DEBUG", "DEBUG"), B("out", [1.6, 0], "Console", "DEBUG and above", "heap", { lit: true, w: 180 })], edges: [{ from: "levels", to: "out", flow: true }] },
    },
    {
      short: "Debugger",
      lines: [4, 7],
      title: "When logs aren't enough: breakpoints",
      body: "Run the app in **debug mode** in your IDE, set a breakpoint on a line, and execution pauses there. You can inspect every variable in every frame of the call stack (exactly the stack from the first lessons), then step over or into calls.",
      key: "Logs for production, breakpoints for investigation.",
      state: { grid: [3, 1], nodes: [B("bp", [0, 0], "Breakpoint", "line 7 paused", "dead", { lit: true }), B("frames", [1, 0], "Call stack", "place() ← controller", "stack", { w: 200, rows: [R("Order", "o", "#42"), R("int", "total", "12000")] }), B("step", [2, 0], "Step over / into", "F8 · F7", "meta")], edges: [{ from: "bp", to: "frames" }, { from: "frames", to: "step" }] },
    },
  ],
};

/* ---------- Dependency tree, scopes & Gradle ---------- */

const dep = (id, at, title, note, color, lit, ghost) => B(id, at, title, note, color, { lit, ghost, w: 170 });
const tree = (lit, notes = {}) => ({ grid: [3, 2], nodes: [
  dep("app", [0, 0.5], "shop", "your project", "src", lit === "app"),
  dep("web", [1.1, 0], "starter-web", notes.web || "you declared", "meta", lit === "web"),
  dep("test", [1.1, 1], "starter-test", notes.test || "you declared", "neutral", lit === "test", lit === "package"),
  dep("jack", [2.3, 0], "jackson", notes.jack || "came with web", "heap", lit === "jack"),
], edges: [{ from: "app", to: "web", flow: lit === "web" }, { from: "app", to: "test", flow: lit === "test" }, { from: "web", to: "jack", flow: lit === "jack" }] });

export const springDeps = {
  id: "spring-deps",
  tab: "Dependency tree, scopes & Gradle",
  title: "What your two dependencies really pull in",
  figure: "diagram",
  legend: [["src", "Your project"], ["meta", "Direct"], ["heap", "Transitive"]],
  files: X("pom.xml", `<dependency>
  <artifactId>spring-boot-starter-web</artifactId>      <!-- scope: compile -->
</dependency>
<dependency>
  <artifactId>spring-boot-starter-test</artifactId>
  <scope>test</scope>
</dependency>

<!-- mvn dependency:tree -->
<!-- Gradle:  implementation 'org.springframework.boot:spring-boot-starter-web'
              testImplementation 'org.springframework.boot:spring-boot-starter-test' -->`),
  steps: [
    { short: "Direct", lines: [1, 2, 3], title: "You declare a few dependencies", body: "(`groupId` lines are left out here for space.) These are the **direct** dependencies of the project.", key: "Direct = written in your build file.", state: tree("web") },
    { short: "Transitive", lines: [9], title: "They bring their own", body: "The web starter pulls in Spring MVC, Tomcat, Jackson and more. `mvn dependency:tree` prints the whole tree. If two paths ask for different versions, Maven picks the one **nearest** the root.", key: "Check the tree when versions clash.", state: tree("jack") },
    { short: "Scopes", lines: [5, 6], title: "Scope says when a jar is available", body: "`compile` (the default) is there always. `test` only for tests, `runtime` is not needed to compile (a JDBC driver), and `provided` is supplied by the environment.", key: "Scope = which classpath gets it.", state: tree("test", { test: "scope: test" }) },
    { short: "Package", lines: [6], title: "Test libraries stay out of the jar", body: "The packaged application contains compile and runtime dependencies. JUnit and Mockito are left behind.", key: "Ship only what runs.", state: tree("package", { test: "not packaged" }) },
    { short: "Gradle", lines: [10, 11], title: "Gradle says the same in fewer lines", body: "`implementation` ≈ compile, `testImplementation` ≈ test, `runtimeOnly` ≈ runtime, `compileOnly` ≈ provided. One difference: on a version clash Gradle picks the **newest**.", key: "Same ideas, different words.", state: tree("app", { web: "implementation", test: "testImplementation" }) },
  ],
};

/* ---------- JUnit 5 & Mockito ---------- */

const ut = (lit, extra = {}) => ({ grid: [3, 1.4], nodes: [
  B("test", [0, 0.2], "Test", extra.test || "JUnit 5", "src", { lit: lit === "test" }),
  B("svc", [1.1, 0.2], "OrderService", "real object", "heap", { lit: lit === "svc", w: 170 }),
  B("repo", [2.3, 0.2], "OrderRepository", extra.repo || "mock", extra.real ? "heap" : "meta", { lit: lit === "repo", w: 180, rows: extra.rows }),
], edges: [{ from: "test", to: "svc", flow: lit === "svc" }, { from: "svc", to: "repo", flow: lit === "repo" }] });

export const springTesting = {
  id: "spring-testing",
  tab: "JUnit 5 & Mockito",
  title: "Unit tests replace the neighbours with mocks",
  figure: "diagram",
  legend: [["src", "Test"], ["heap", "Real code"], ["meta", "Mock"]],
  files: J("OrderServiceTest.java", `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
  @Mock OrderRepository repo;
  @InjectMocks OrderService service;

  @Test
  void totalAddsTax() {
    when(repo.findById(1L)).thenReturn(Optional.of(new Order(100)));

    int total = service.total(1L);

    assertEquals(118, total);
    verify(repo).findById(1L);
  }
}`),
  steps: [
    { short: "Mock", lines: [1, 3, 4], title: "A real service, a fake repository", body: "Mockito creates a stand-in for the repository and injects it into the service. No Spring context and no database, so the test takes milliseconds.", key: "Unit test = one class, neighbours faked.", state: ut("repo") },
    { short: "Arrange", lines: [8], title: "Tell the mock what to answer", body: "`when(...).thenReturn(...)` scripts the repository. Without it the mock returns an empty value (`null`, `0` or an empty `Optional`).", key: "Arrange.", state: ut("repo", { rows: [R("1", "Order(100)", undefined, { hot: true })] }) },
    { short: "Act", lines: [10], title: "Call the code under test", body: "The service runs its real logic, asks the mock for the order and adds tax.", key: "Act.", state: ut("svc", { rows: [R("1", "Order(100)")] }) },
    { short: "Assert", lines: [12, 13], title: "Check the result and the interaction", body: "`assertEquals` checks the returned value. `verify` checks the service really asked the repository.", key: "Assert.", state: ut("test", { test: "118 ✓", rows: [R("1", "Order(100)")] }) },
    { short: "Integration", lines: [1], title: "Integration tests use the real wiring", body: "`@SpringBootTest` starts the application context with real beans, often against a real database in a container. Slower, but it catches mapping, SQL and configuration mistakes that mocks hide.", key: "Many unit tests, fewer integration tests.", state: ut("repo", { test: "@SpringBootTest", repo: "real bean + DB", real: true }) },
  ],
};

/* ---------- Request lifecycle ---------- */

const STOPS = [["tomcat", "Tomcat", "gives it a thread", "neutral"], ["filters", "Filters", "security, logging", "meta"], ["ds", "DispatcherServlet", "finds the handler", "meta"], ["conv", "Converters", "JSON ⇄ object", "pool"], ["ctrl", "Controller", "your method", "heap"]];
const cycle = (lit, back) => ({ grid: [3, 2], pgrid: [2, 3], pch: 120,
  nodes: STOPS.map(([id, t, n, c], i) => ({ ...B(id, i < 3 ? [i, 0] : [i === 3 ? 2 : 1, 1], t, n, c, { lit: id === lit }), pat: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2]][i] })),
  edges: STOPS.slice(1).map(([id], i) => (back ? { from: id, to: STOPS[i][0], flow: STOPS[i][0] === lit } : { from: STOPS[i][0], to: id, flow: id === lit })) });

export const springRequest = {
  id: "spring-request",
  tab: "Request lifecycle",
  title: "From socket to controller and back",
  figure: "diagram",
  legend: [["neutral", "Servlet container"], ["meta", "Spring web"], ["pool", "Conversion"], ["heap", "Your code"]],
  files: J("UserController.java", `@RestController
class UserController {

  @PostMapping("/users")
  UserDto create(@Valid @RequestBody NewUser body) {
    return service.create(body);
  }
}
// POST /users   {"name":"Ada"}`),
  steps: [
    { short: "Tomcat", lines: [9], title: "The server accepts the connection", body: "Embedded **Tomcat** parses the HTTP request and runs it on a thread from its pool (200 by default).", key: "One request, one thread.", state: cycle("tomcat") },
    { short: "Filters", lines: [9], title: "Filters run first", body: "The filter chain sees every request: Spring Security, CORS, request logging. A filter can reject it here and Spring MVC never runs.", key: "Filters wrap everything.", state: cycle("filters") },
    { short: "Dispatch", lines: [4], title: "DispatcherServlet picks the method", body: "It matches `POST /users` to `create` using the handler mappings, then runs any interceptors.", key: "One front door routes all requests.", state: cycle("ds") },
    { short: "Convert", lines: [5], title: "JSON becomes a Java object", body: "A message converter (Jackson) reads the body into `NewUser`, then `@Valid` checks it. Failures become a `400` before your method runs.", key: "@RequestBody = converter + validation.", state: cycle("conv") },
    { short: "Controller", lines: [6], title: "Your code runs", body: "The controller calls the service and returns a plain object. Exceptions can be turned into responses by `@ExceptionHandler`.", key: "Keep controllers thin.", state: cycle("ctrl") },
    { short: "Response", lines: [5, 6], title: "And all the way back", body: "The return value is converted to JSON, then the response passes out through the filters and Tomcat writes it to the socket.", key: "Out the way it came in.", state: cycle("conv", true) },
  ],
};

/* ---------- JWT ---------- */

const jwt = (lit, extra = {}) => ({ grid: [3, 1.8], nodes: [
  B("client", [0, 0.4], "Client", extra.client || "browser", "stack", { lit: lit === "client", rows: extra.token ? [R("", "token")] : undefined }),
  B("token", [1.15, 0.4], "JWT", "signed, not encrypted", "pool", { lit: lit === "token", ghost: !extra.token, w: 190, rows: [R("1", "header: alg"), R("2", "claims: sub, exp"), R("3", "signature", undefined, { hot: extra.sig })] }),
  B("api", [2.35, 0.4], "API", extra.api || "holds the keys", "meta", { lit: lit === "api", w: 170 }),
], edges: extra.edges || [] });

export const springJwt = {
  id: "spring-jwt",
  tab: "JWT authentication",
  title: "JWT: the server checks a signature, not a session",
  figure: "diagram",
  legend: [["stack", "Client"], ["pool", "Token"], ["meta", "Server"], ["dead", "Rejected"]],
  files: J("Auth.java", `// login: issue a short-lived token
var claims = JwtClaimsSet.builder()
    .subject(user.getName())
    .expiresAt(Instant.now().plus(15, ChronoUnit.MINUTES))
    .build();
String token = encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();

// every other request: verify it
http.authorizeHttpRequests(a -> a.anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));

// client sends:  Authorization: Bearer <token>`),
  steps: [
    { short: "Login", lines: [1], title: "Credentials are checked once", body: "The client sends a username and password over HTTPS. This is the only request that carries the password.", key: "Password in, token out.", state: jwt("client", { edges: [{ from: "client", to: "api", flow: true }] }) },
    { short: "Sign", lines: [2, 3, 4, 5, 6], title: "The server signs a token", body: "Three Base64URL parts: header, claims and **signature**. Anyone holding it can read the claims, so never put secrets in them.", key: "Signed means tamper-proof, not hidden.", state: jwt("token", { token: true, sig: true, edges: [{ from: "api", to: "token", flow: true }, { from: "token", to: "client" }] }) },
    { short: "Send", lines: [12], title: "The client sends it every time", body: "Each request carries `Authorization: Bearer …`. The server stores no session, so any instance can handle it.", key: "Stateless authentication.", state: jwt("client", { token: true, edges: [{ from: "client", to: "api", flow: true }] }) },
    { short: "Verify", lines: [9, 10], title: "Verify signature and expiry", body: "Spring recomputes or checks the signature with its key and rejects expired tokens. Change one character of the claims and the result is `401`.", key: "Trust the signature, not the sender.", state: jwt("api", { token: true, sig: true, api: "signature ✓ exp ✓", edges: [{ from: "token", to: "api", flow: true }] }) },
    { short: "Expiry", lines: [4], title: "The catch: you cannot easily revoke it", body: "A stolen token works until it expires. Keep access tokens short-lived and use a revocable **refresh token** to get new ones.", key: "Short expiry limits the damage.", state: jwt("api", { token: true, client: "15 min later", api: "401 expired", edges: [{ from: "client", to: "api", flow: true, color: "dead" }] }) },
  ],
};
