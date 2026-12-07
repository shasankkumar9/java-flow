// SQL with PostgreSQL. Tables are diagram boxes: each row is [first column, second, third].

const T = (id, at, title, note, rows = [], extra = {}) => ({
  id, at, w: extra.w || 210, title, note, color: extra.color || "heap", state: extra.state, sub: extra.sub,
  rows: rows.map((r) => ({ k: String(r[0]), n: String(r[1] ?? ""), v: r[2] != null ? String(r[2]) : undefined, hot: r.hot, dim: r.dim })),
});
const hot = (r) => Object.assign([...r], { hot: true });
const dim = (r) => Object.assign([...r], { dim: true });
const Q = (id, at, title, note, extra = {}) => ({ id, at, w: extra.w || 170, title, note, color: extra.color || "engine", state: extra.state ?? "active", rows: extra.rows });
const ERR = (id, at, text) => ({ id, at, w: 210, title: "Rejected", note: text, color: "dead", state: "active" });
const sql = (name, code) => ({ source: { name, lang: "sql", code } });

/* ---------- Databases, schemas & CRUD ---------- */

const users = (rows, extra) => T("users", [1, 0], "users", "id · name · age", rows, extra);

export const sqlCrud = {
  id: "sql-crud",
  tab: "Databases, schemas & CRUD",
  title: "Databases, schemas and CRUD",
  figure: "diagram",
  legend: [["stack", "Database / schema"], ["heap", "Table"], ["engine", "Query"], ["hot", "Changed rows"]],
  files: sql("crud.sql", `CREATE TABLE users (
  id   INT,
  name VARCHAR(50),
  age  INT
);

INSERT INTO users VALUES (1, 'Ada', 36), (2, 'Bo', 25);

SELECT name, age FROM users WHERE age > 30;

UPDATE users SET age = 26 WHERE id = 2;

DELETE FROM users WHERE id = 1;`),
  steps: [
    {
      short: "CREATE",
      lines: [1, 2, 3, 4, 5],
      title: "A database holds schemas; a schema holds tables",
      body: "PostgreSQL runs many **databases**. Each contains **schemas** (folders; the default is `public`), and each schema contains **tables**. `CREATE TABLE` defines the columns, but the table starts empty.",
      key: "Database → schema → table → rows.",
      state: { grid: [3, 1], regions: [{ id: "db", from: [0.35, 0], to: [2.65, 1], label: "database shop · schema public", color: "stack" }], nodes: [users([], { state: "active" })] },
    },
    {
      short: "INSERT",
      lines: [7],
      title: "INSERT adds rows",
      body: "`INSERT INTO ... VALUES` adds two rows. Each row is one record; each column holds one value of the declared type.",
      key: "C in CRUD: Create = INSERT.",
      output: ["INSERT 0 2"],
      state: { grid: [3, 1], regions: [{ id: "db", from: [0.35, 0], to: [2.65, 1], label: "database shop · schema public", color: "stack" }], nodes: [users([hot([1, "Ada", 36]), hot([2, "Bo", 25])])] },
    },
    {
      short: "SELECT",
      lines: [9],
      title: "SELECT reads rows without changing them",
      body: "`SELECT name, age ... WHERE age > 30` scans the table, keeps rows that match and returns only the requested columns. The table itself is untouched.",
      key: "R in CRUD: Read = SELECT.",
      output: [" name | age", "------+-----", " Ada  |  36", "(1 row)"],
      state: { grid: [3, 1], nodes: [users([hot([1, "Ada", 36]), dim([2, "Bo", 25])]), Q("q", [0.1, 0], "SELECT", "WHERE age > 30"), T("res", [2.05, 0], "result", "name · age", [["Ada", "", 36]], { color: "pool", w: 160 })], edges: [{ from: "q", to: "users" }, { from: "users", to: "res", flow: true }] },
    },
    {
      short: "UPDATE",
      lines: [11],
      title: "UPDATE changes values in place",
      body: "`UPDATE ... SET age = 26 WHERE id = 2` changes only the matching row. Forget the `WHERE` and **every** row is updated.",
      key: "U in CRUD: Update. Always double-check the WHERE.",
      output: ["UPDATE 1"],
      state: { grid: [3, 1], nodes: [Q("q", [0.1, 0], "UPDATE", "SET age = 26"), users([[1, "Ada", 36], hot([2, "Bo", 26])])], edges: [{ from: "q", to: "users", flow: true }] },
    },
    {
      short: "DELETE",
      lines: [13],
      title: "DELETE removes rows",
      body: "`DELETE FROM users WHERE id = 1` removes Ada's row. Like UPDATE, a DELETE without WHERE empties the whole table.",
      key: "D in CRUD: Delete.",
      output: ["DELETE 1"],
      state: { grid: [3, 1], nodes: [Q("q", [0.1, 0], "DELETE", "WHERE id = 1"), users([[2, "Bo", 26]])], edges: [{ from: "q", to: "users", flow: true }] },
    },
  ],
};

/* ---------- Data types & constraints ---------- */

const cUsers = (rows) => T("users", [1, 0], "users", "id · email · age", rows, { w: 230 });
const cOrders = (rows) => T("orders", [2.15, 0], "orders", "id · user_id", rows, { w: 150 });

export const sqlConstraints = {
  id: "sql-constraints",
  tab: "Data types & constraints",
  title: "Types and constraints: the database refuses bad data",
  figure: "diagram",
  legend: [["heap", "Table"], ["engine", "Statement"], ["dead", "Rejected"], ["hot", "Accepted row"]],
  files: sql("schema.sql", `CREATE TABLE users (
  id    SERIAL PRIMARY KEY,               -- unique, never null
  email VARCHAR(100) NOT NULL UNIQUE,
  age   INT CHECK (age >= 0)
);
CREATE TABLE orders (
  id      SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id)         -- foreign key
);

INSERT INTO users (email, age) VALUES ('ada@x.io', 36);
INSERT INTO users (email, age) VALUES ('ada@x.io', 20);
INSERT INTO users (email, age) VALUES ('bo@x.io', -5);
INSERT INTO orders (user_id) VALUES (9);`),
  steps: [
    {
      short: "Types",
      lines: [1, 2, 3, 4, 11],
      title: "Every column has a type and rules",
      body: "Types like `INT`, `VARCHAR(100)`, `NUMERIC`, `BOOLEAN`, `DATE` and `TIMESTAMP` decide what a column can hold. **Constraints** add rules: `PRIMARY KEY` (unique + not null), `NOT NULL`, `UNIQUE`, `CHECK`, and `REFERENCES` (foreign key). A valid row goes in.",
      key: "Constraints are rules the database enforces on every write.",
      output: ["INSERT 0 1"],
      state: { grid: [3, 1], nodes: [Q("q", [0.05, 0], "INSERT", "ada@x.io, 36", { state: "" }), cUsers([hot([1, "ada@x.io", 36])]), cOrders([])], edges: [{ from: "q", to: "users", flow: true }, { from: "orders", to: "users", label: "FK" }] },
    },
    {
      short: "UNIQUE",
      lines: [3, 12],
      title: "UNIQUE blocks a duplicate email",
      body: "The second insert uses an email that already exists. The `UNIQUE` constraint rejects the whole statement and the table is unchanged.",
      key: "UNIQUE: no two rows may share the value.",
      output: ["ERROR:  duplicate key value violates unique constraint \"users_email_key\""],
      state: { grid: [3, 1], nodes: [ERR("err", [0.05, 0], "duplicate email"), cUsers([[1, "ada@x.io", 36]]), cOrders([])], edges: [{ from: "err", to: "users", color: "dead" }, { from: "orders", to: "users", label: "FK" }] },
    },
    {
      short: "CHECK",
      lines: [4, 13],
      title: "CHECK enforces a condition",
      body: "`CHECK (age >= 0)` evaluates the condition for every new or changed row. An age of -5 fails it, so the row is refused.",
      key: "CHECK: any boolean rule you can write.",
      output: ["ERROR:  new row for relation \"users\" violates check constraint \"users_age_check\""],
      state: { grid: [3, 1], nodes: [ERR("err", [0.05, 0], "age -5 fails CHECK"), cUsers([[1, "ada@x.io", 36]]), cOrders([])], edges: [{ from: "err", to: "users", color: "dead" }, { from: "orders", to: "users", label: "FK" }] },
    },
    {
      short: "FOREIGN KEY",
      lines: [8, 14],
      title: "A foreign key must point at a real row",
      body: "`orders.user_id REFERENCES users(id)` means every order must belong to an existing user. There is no user 9, so the insert fails. This keeps relationships consistent.",
      key: "Foreign keys prevent orphaned rows.",
      output: ["ERROR:  insert or update on table \"orders\" violates foreign key constraint", "DETAIL:  Key (user_id)=(9) is not present in table \"users\"."],
      state: { grid: [3, 1], nodes: [cUsers([[1, "ada@x.io", 36]]), cOrders([]), ERR("err", [0.05, 0], "user_id 9 does not exist")], edges: [{ from: "orders", to: "users", label: "FK", color: "dead" }] },
    },
  ],
};

/* ---------- Sequences & auto-increment ---------- */

const seq = (last, state) => ({ id: "seq", at: [0, 0], w: 170, title: "users_id_seq", sub: "sequence", note: "nextval() + 1", color: "meta", state, rows: [{ k: "last", n: "value", v: String(last) }] });
const sUsers = (rows) => T("users", [1, 0], "users", "id · name", rows);

export const sqlSequences = {
  id: "sql-sequences",
  tab: "Sequences & auto-increment",
  title: "Sequences hand out ids",
  figure: "diagram",
  legend: [["meta", "Sequence"], ["heap", "Table"], ["hot", "New row"]],
  files: sql("ids.sql", `CREATE TABLE users (
  id   SERIAL PRIMARY KEY,     -- creates users_id_seq
  name TEXT
);

INSERT INTO users (name) VALUES ('Ada');
INSERT INTO users (name) VALUES ('Bo');
DELETE FROM users WHERE id = 2;
INSERT INTO users (name) VALUES ('Cy');

-- modern form:  id INT GENERATED ALWAYS AS IDENTITY`),
  steps: [
    {
      short: "SERIAL",
      lines: [1, 2],
      title: "SERIAL creates a sequence behind the scenes",
      body: "`SERIAL` is shorthand: PostgreSQL creates a **sequence** object `users_id_seq` and makes `id` default to `nextval('users_id_seq')`. A sequence is a counter that lives in the database.",
      key: "Auto-increment in PostgreSQL = a sequence + a default.",
      state: { grid: [2, 1], nodes: [seq(0, "active"), sUsers([])], edges: [{ from: "seq", to: "users", label: "DEFAULT" }] },
    },
    {
      short: "nextval",
      lines: [5, 6],
      title: "Each insert asks the sequence for the next number",
      body: "Inserting without an `id` calls `nextval()`: Ada gets **1**, Bo gets **2**. The sequence is safe even with many users inserting at the same moment.",
      key: "nextval() never hands out the same number twice.",
      output: ["INSERT 0 1", "INSERT 0 1"],
      state: { grid: [2, 1], nodes: [seq(2, "active"), sUsers([[1, "Ada"], hot([2, "Bo"])])], edges: [{ from: "seq", to: "users", label: "nextval()", flow: true }] },
    },
    {
      short: "Gaps",
      lines: [7, 8],
      title: "Deleted ids are never reused",
      body: "After deleting id 2, Cy still gets **3**. Sequences only move forward, so gaps are normal (rolled-back inserts leave gaps too). Never rely on ids being consecutive.",
      key: "Ids are unique, not gapless.",
      output: ["DELETE 1", "INSERT 0 1"],
      state: { grid: [2, 1], nodes: [seq(3, "active"), sUsers([[1, "Ada"], hot([3, "Cy"])])], edges: [{ from: "seq", to: "users", label: "nextval()", flow: true }] },
    },
    {
      short: "IDENTITY",
      lines: [10],
      title: "The standard way: IDENTITY columns",
      body: "`GENERATED ALWAYS AS IDENTITY` does the same job using the SQL standard, and stops anyone from inserting ids by hand. MySQL calls this `AUTO_INCREMENT`.",
      key: "Prefer IDENTITY in new PostgreSQL schemas.",
      state: { grid: [2, 1], nodes: [seq(3), sUsers([[1, "Ada"], [3, "Cy"]])], edges: [{ from: "seq", to: "users", label: "IDENTITY" }] },
    },
  ],
};

/* ---------- Filtering, sorting & grouping ---------- */

const EMP = [["Ada", "Eng", 90], ["Bo", "Ops", 40], ["Cy", "Eng", 60], ["Di", "Ops", 55], ["Eve", "Eng", 45]];
const emp = (mark = () => "", extra = {}) => T("emp", [0.75, 0], "employees", "name · dept · salary", EMP.map((r) => {
  const m = mark(r);
  return m === "hot" ? hot(r) : m === "dim" ? dim(r) : r;
}), { w: 220, ...extra });
const res = (rows, note, w = 200) => T("res", [2.25, 0], "result", note, rows, { color: "pool", w });

export const sqlFilter = {
  id: "sql-filter",
  tab: "Filtering, sorting & grouping",
  title: "WHERE, ORDER BY and GROUP BY",
  figure: "diagram",
  legend: [["heap", "Table"], ["hot", "Kept rows"], ["pool", "Result"]],
  files: sql("query.sql", `SELECT name, salary FROM employees
WHERE dept = 'Eng' AND salary > 50;

SELECT name FROM employees
WHERE dept = 'Ops' OR NOT salary < 60;

SELECT name, salary FROM employees
ORDER BY salary DESC;

SELECT dept, COUNT(*) FROM employees
GROUP BY dept;`),
  steps: [
    {
      short: "AND",
      lines: [1, 2],
      title: "WHERE keeps rows where the condition is true",
      body: "The database tests every row: `dept = 'Eng' AND salary > 50`. Both parts must be true, so only Ada and Cy survive.",
      key: "AND: both true. Rows that fail are skipped, not deleted.",
      state: { grid: [3, 1], nodes: [emp((r) => (r[1] === "Eng" && r[2] > 50 ? "hot" : "dim")), res([["Ada", "", 90], ["Cy", "", 60]], "name · salary")], edges: [{ from: "emp", to: "res", flow: true }] },
    },
    {
      short: "OR · NOT",
      lines: [4, 5],
      title: "OR needs one side; NOT flips a condition",
      body: "`dept = 'Ops' OR NOT salary < 60` keeps a row if it is in Ops **or** earns 60 or more. That keeps Ada, Bo, Cy and Di. Use parentheses when mixing AND and OR.",
      key: "OR: at least one true. NOT: reverse it.",
      state: { grid: [3, 1], nodes: [emp((r) => (r[1] === "Ops" || !(r[2] < 60) ? "hot" : "dim")), res([["Ada"], ["Bo"], ["Cy"], ["Di"]], "name", 150)], edges: [{ from: "emp", to: "res", flow: true }] },
    },
    {
      short: "ORDER BY",
      lines: [7, 8],
      title: "ORDER BY sorts the result",
      body: "Without `ORDER BY`, row order is **not guaranteed**. `ORDER BY salary DESC` sorts highest first; `ASC` (the default) is lowest first.",
      key: "Need an order? Ask for it explicitly.",
      state: { grid: [3, 1], nodes: [emp(), res([...EMP].sort((a, b) => b[2] - a[2]).map((r) => [r[0], "", r[2]]), "name · salary ↓")], edges: [{ from: "emp", to: "res", flow: true }] },
    },
    {
      short: "GROUP BY",
      lines: [10, 11],
      title: "GROUP BY folds rows into one per group",
      body: "`GROUP BY dept` puts rows with the same department into a bucket, and `COUNT(*)` counts each bucket: Eng has 3, Ops has 2. Every selected column must be grouped or aggregated.",
      key: "GROUP BY + aggregate = one row per group.",
      state: { grid: [3, 1], nodes: [emp((r) => (r[1] === "Eng" ? "hot" : "")), res([["Eng", "", 3], ["Ops", "", 2]], "dept · count", 160)], edges: [{ from: "emp", to: "res", flow: true }] },
    },
  ],
};

/* ---------- Aggregates & nested queries ---------- */

export const sqlAggregates = {
  id: "sql-aggregates",
  tab: "Aggregates & nested queries",
  title: "Aggregates, HAVING, subqueries and EXCEPT",
  figure: "diagram",
  legend: [["heap", "Table"], ["engine", "Inner query"], ["pool", "Result"], ["hot", "Kept rows"]],
  files: sql("reports.sql", `SELECT COUNT(*), SUM(salary), AVG(salary), MAX(salary)
FROM employees;

SELECT dept, AVG(salary) FROM employees
GROUP BY dept HAVING AVG(salary) > 50;

SELECT name FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

SELECT name FROM employees
EXCEPT
SELECT name FROM employees WHERE dept = 'Ops';`),
  steps: [
    {
      short: "Aggregates",
      lines: [1, 2],
      title: "Aggregate functions summarise many rows into one",
      body: "`COUNT`, `SUM`, `AVG`, `MIN` and `MAX` read a whole column and return a single value: 5 people, 290 total, 58 average, 90 highest.",
      key: "Aggregates turn a column into one number.",
      output: [" count | sum | avg | max", "-------+-----+-----+-----", "     5 | 290 |  58 |  90"],
      state: { grid: [3, 1], nodes: [emp(), res([["count", "", 5], ["sum", "", 290], ["avg", "", 58], ["max", "", 90]], "one row", 150)], edges: [{ from: "emp", to: "res", flow: true }] },
    },
    {
      short: "HAVING",
      lines: [4, 5],
      title: "HAVING filters groups, WHERE filters rows",
      body: "Group averages are Eng 65 and Ops 47.5. `HAVING AVG(salary) > 50` runs **after** grouping and keeps only Eng. WHERE could not do this: it runs before groups exist.",
      key: "WHERE → GROUP BY → HAVING → ORDER BY.",
      state: { grid: [3, 1], nodes: [emp(), res([["Eng", "", 65], dim(["Ops", "", 47.5])], "dept · avg", 160)], edges: [{ from: "emp", to: "res", flow: true }] },
    },
    {
      short: "Subquery",
      lines: [7, 8],
      title: "A nested query runs first and feeds the outer one",
      body: "The inner `SELECT AVG(salary)` produces **58**. The outer query then becomes `WHERE salary > 58`, which keeps Ada and Cy.",
      key: "Subquery = a query used as a value.",
      state: { grid: [3, 2], nodes: [Q("inner", [0.75, 0], "inner query", "AVG(salary) = 58"), emp((r) => (r[2] > 58 ? "hot" : "dim")), res([["Ada"], ["Cy"]], "name", 140)].map((n) => (n.id === "emp" ? { ...n, at: [0.75, 1] } : n.id === "res" ? { ...n, at: [2.25, 1] } : n)), edges: [{ from: "inner", to: "emp", label: "58" }, { from: "emp", to: "res", flow: true }] },
    },
    {
      short: "EXCEPT",
      lines: [10, 11, 12],
      title: "EXCEPT subtracts one result from another",
      body: "The first query lists everyone; the second lists Ops people. `EXCEPT` returns names in the first but not the second: Ada, Cy, Eve. Both sides must return the same columns.",
      key: "EXCEPT = set difference.",
      state: { grid: [3, 1], nodes: [emp((r) => (r[1] === "Ops" ? "dim" : "hot")), res([["Ada"], ["Cy"], ["Eve"]], "name", 140)], edges: [{ from: "emp", to: "res", flow: true }] },
    },
  ],
};


/* ---------- Transactions & isolation ---------- */

const acct = (ada, bo, note, x = {}) => T("acct", [1, 0], "accounts", note, [x.ada ? hot(["Ada", ada]) : ["Ada", ada], x.bo ? hot(["Bo", bo]) : ["Bo", bo]], { w: 180 });
const tx = (id, col, note, color = "engine") => Q(id, [col, 0], id === "t1" ? "Transaction 1" : "Transaction 2", note, { color, state: note === "idle" ? "" : "active" });
const txState = (nodes, edges = []) => ({ grid: [3, 1], height: 320, nodes, edges });

export const sqlTransactions = {
  id: "sql-transactions",
  tab: "Transactions",
  title: "BEGIN, COMMIT, ROLLBACK: all or nothing",
  figure: "diagram",
  legend: [["engine", "Transaction"], ["heap", "Table"], ["dead", "Failed"]],
  files: sql("transfer.sql", `BEGIN;
UPDATE accounts SET balance = balance - 50 WHERE name = 'Ada';
UPDATE accounts SET balance = balance + 50 WHERE name = 'Bo';
COMMIT;

-- if anything fails in between:
ROLLBACK;`),
  steps: [
    { short: "Begin", lines: [1], title: "Group statements into one unit", body: "Moving money takes two updates. A **transaction** makes them succeed or fail together.", key: "Atomic = all or nothing.", state: txState([tx("t1", 0, "BEGIN"), acct(100, 20, "committed data")], [{ from: "t1", to: "acct" }]) },
    { short: "Debit", lines: [2], title: "Changes are private until commit", body: "Transaction 1 sees Ada at 50, but others still see **100**. PostgreSQL never shows uncommitted data.", key: "No dirty reads.", state: txState([tx("t1", 0, "sees Ada = 50"), acct(100, 20, "others see this"), tx("t2", 2, "sees Ada = 100", "pool")], [{ from: "t1", to: "acct", flow: true }, { from: "t2", to: "acct" }]) },
    { short: "Commit", lines: [3, 4], title: "COMMIT publishes both at once", body: "Both balances change in the same instant for everyone else, and the change survives a crash.", key: "Durable once committed.", state: txState([tx("t1", 0, "COMMIT"), acct(50, 70, "committed data", { ada: true, bo: true }), tx("t2", 2, "now sees 50 / 70", "pool")], [{ from: "t1", to: "acct", flow: true }, { from: "t2", to: "acct" }]) },
    { short: "Rollback", lines: [7], title: "ROLLBACK undoes everything", body: "If the second update fails, rolling back discards the first one too. No money vanishes.", key: "A half-done transfer never exists.", state: txState([tx("t1", 0, "ROLLBACK", "dead"), acct(100, 20, "unchanged")], [{ from: "t1", to: "acct", color: "dead" }]) },
  ],
};

export const sqlIsolation = {
  id: "sql-isolation",
  tab: "Isolation & lost updates",
  title: "Two transactions, one row",
  figure: "diagram",
  legend: [["engine", "Transaction 1"], ["pool", "Transaction 2"], ["heap", "Table"], ["dead", "Update lost"]],
  files: sql("withdraw.sql", `-- default level in PostgreSQL: READ COMMITTED
SELECT balance FROM accounts WHERE name = 'Ada';     -- both read 100
UPDATE accounts SET balance = 90 WHERE name = 'Ada'; -- T1: 100 - 10
UPDATE accounts SET balance = 70 WHERE name = 'Ada'; -- T2: 100 - 30

-- safe: let the database do the maths
UPDATE accounts SET balance = balance - 30 WHERE name = 'Ada';

-- or lock the row while you decide
SELECT balance FROM accounts WHERE name = 'Ada' FOR UPDATE;`),
  steps: [
    { short: "Both read", lines: [2], title: "Both read the same value", body: "Two withdrawals run at once and each reads a balance of 100 into the application.", key: "The read is already stale-prone.", state: txState([tx("t1", 0, "read 100"), acct(100, 20, "committed data"), tx("t2", 2, "read 100", "pool")], [{ from: "t1", to: "acct", flow: true }, { from: "t2", to: "acct", flow: true }]) },
    { short: "T1 writes", lines: [3], title: "Transaction 1 saves 90", body: "It computed `100 - 10` in application code and commits.", key: "Read, calculate, write.", state: txState([tx("t1", 0, "writes 90"), acct(90, 20, "after T1", { ada: true }), tx("t2", 2, "still holds 100", "pool")], [{ from: "t1", to: "acct", flow: true }, { from: "t2", to: "acct" }]) },
    { short: "Lost", lines: [4], title: "Transaction 2 overwrites it", body: "T2 writes `100 - 30 = 70`. The balance should be 60: T1's withdrawal has disappeared. This is a **lost update**.", key: "READ COMMITTED does not stop this.", state: txState([tx("t1", 0, "its -10 is gone", "dead"), acct(70, 20, "should be 60", { ada: true }), tx("t2", 2, "writes 70", "pool")], [{ from: "t2", to: "acct", flow: true, color: "dead" }]) },
    { short: "Atomic", lines: [7], title: "Fix 1: update relative to the current value", body: "`balance = balance - 30` makes the second writer wait for the row, then apply its change to the **new** value.", key: "Do the arithmetic in SQL.", state: txState([tx("t1", 0, "balance - 10"), acct(60, 20, "correct", { ada: true }), tx("t2", 2, "balance - 30", "pool")], [{ from: "t1", to: "acct" }, { from: "t2", to: "acct", flow: true }]) },
    { short: "Lock", lines: [10], title: "Fix 2: lock the row", body: "`FOR UPDATE` blocks other writers until you commit. Alternatively use `REPEATABLE READ` and retry when PostgreSQL reports a serialization failure.", key: "Lock, or detect and retry.", state: txState([tx("t1", 0, "holds row lock"), acct(100, 20, "Ada locked", { ada: true }), tx("t2", 2, "waits", "pool")], [{ from: "t1", to: "acct", flow: true, label: "lock" }, { from: "t2", to: "acct" }]) },
  ],
};
