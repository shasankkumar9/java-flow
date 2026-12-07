// Git and Docker.
import { B, R, e, f, D, S, L } from "./make";

/* ---------- Git: commits & branches ---------- */
// commits point at their parent; branch names are just labels on a commit
const C = (id, at, note, x = {}) => B(id, at, id, note, x.color || "heap", { lit: x.lit, w: 130 });
const head = (text, at) => ({ id: "head", at, w: 140, label: text, mono: true, color: "hot", state: "active" });
const par = (a, b) => e(a, b, undefined, {});

export const gitCommits = L("git-commits", "Commits & branches", "A branch is a movable label on a commit",
  [["heap", "Commit"], ["meta", "Commit on a branch"], ["hot", "HEAD → current branch"]], "terminal", "sh",
  `git commit -m "init"           # C1
git commit -m "add login"      # C2

git switch -c feature          # new label, same commit
git commit -m "add search"     # C3 on feature

git switch main                # move HEAD back`, [
    S("Commit", [1], "A commit is a snapshot", "It records the whole project at one moment, plus author, message and a pointer to its **parent**. Its id is a hash of all that.", "Commits are immutable snapshots.", D([3, 2], [C("C1", [0, 0], "init", { lit: true }), head("HEAD → main", [0, 1])], [f("head", "C1")])),
    S("History", [2], "Each commit points back", "C2 points at C1. History is that chain of parent links, and `main` moves forward to the newest commit.", "The branch label moves with each commit.", D([3, 2], [C("C1", [0, 0], "init"), C("C2", [1, 0], "add login", { lit: true }), head("HEAD → main", [1, 1])], [par("C2", "C1"), f("head", "C2")])),
    S("Branch", [4], "Creating a branch copies nothing", "`switch -c feature` adds a second label on C2 and moves `HEAD` to it. It is instant, whatever the project size.", "A branch is one small file holding a commit id.", D([3, 2], [C("C1", [0, 0], "init"), C("C2", [1, 0], "main, feature", { lit: true }), head("HEAD → feature", [1, 1])], [par("C2", "C1"), f("head", "C2")])),
    S("Diverge", [5], "Only the current branch moves", "The new commit C3 advances `feature`. `main` stays on C2.", "HEAD decides which label moves.", D([3, 2], [C("C1", [0, 0], "init"), C("C2", [1, 0], "main"), C("C3", [2, 0], "feature", { lit: true, color: "meta" }), head("HEAD → feature", [2, 1])], [par("C2", "C1"), par("C3", "C2"), f("head", "C3")])),
    S("Switch", [7], "Switching changes your files", "`HEAD` goes back to `main` and Git rewrites the working folder to match C2. C3 is safe on `feature`.", "Switching moves HEAD, not commits.", D([3, 2], [C("C1", [0, 0], "init"), C("C2", [1, 0], "main", { lit: true }), C("C3", [2, 0], "feature", { color: "meta" }), head("HEAD → main", [1, 1])], [par("C2", "C1"), par("C3", "C2"), f("head", "C2")])),
  ]);

/* ---------- Git: merge vs rebase ---------- */
const base = (x = {}) => [C("C1", [0, 0], "shared"), C("C2", [1, 0], x.main || "main"), C("C3", [1, 1], x.feat || "feature", { color: "meta", lit: x.lit3 })];
const links = [par("C2", "C1"), e("C3", "C1")];

export const gitMerge = L("git-merge", "Merge vs rebase", "Two ways to bring branches together",
  [["heap", "main history"], ["meta", "feature work"], ["dead", "Replaced commit"]], "terminal", "sh",
  `# main and feature have both moved since C1

git switch main
git merge feature        # creates M with two parents

# or, instead of merging:
git switch feature
git rebase main          # replays C3 on top of C2`, [
    S("Diverged", [1], "Both branches have new work", "`main` added C2 and `feature` added C3 after their common ancestor C1.", "Diverged = each has commits the other lacks.", D([3, 2], base({ lit3: true }), links)),
    S("Merge", [3, 4], "Merge joins the histories", "Git combines both sets of changes into a new commit **M** with **two parents**. Nothing existing is rewritten.", "Merge keeps history as it happened.", D([3, 2], [...base(), B("M", [2, 0], "M", "main", "heap", { lit: true, w: 130 })], [...links, f("M", "C2"), f("M", "C3")])),
    S("Rebase", [7, 8], "Rebase replays your commits", "Git re-applies the change from C3 on top of C2, producing a **new** commit C3′ with a new id. The old C3 is left behind.", "Rebase rewrites; history becomes a straight line.", D([3, 2], [C("C1", [0, 0], "shared"), C("C2", [1, 0], "main"), B("C3", [1, 1], "C3", "replaced", "dead", { dim: true, w: 130 }), C("C3′", [2, 0], "feature", { color: "meta", lit: true })], [par("C2", "C1"), e("C3", "C1", undefined, { dim: true }), f("C3′", "C2")])),
    S("Which", [4, 8], "Choose by who has the commits", "Rebase your **own, unpushed** branch to keep it tidy. Never rebase commits others have pulled: their history still holds the old ids.", "Do not rewrite shared history.", D([3, 2], [B("m", [0.4, 0.5], "merge", "safe on shared branches", "heap", { lit: true, w: 210 }), B("r", [2, 0.5], "rebase", "local branches only", "meta", { lit: true, w: 210 })])),
  ]);

/* ---------- Docker: images & containers ---------- */
const layers = (n, hot) => B("img", [1.1, 0.3], "Image", "read-only layers", "meta", { w: 210, lit: true, rows: ["base: JRE 21", "pom + dependencies", "your jar"].slice(0, n).map((t, i) => R(`L${i + 1}`, t, undefined, { hot: i === hot })) });
const df = (lit) => B("df", [0, 0.3], "Dockerfile", "the recipe", "src", { lit });
const cont = (id, row, port, ghost) => B(id, [2.3, row], id, port, "heap", { lit: !ghost, ghost, w: 160 });
const img = (nodes, edges) => D([3.3, 1.8], nodes, edges);

export const dockerImages = L("docker-images", "Images & containers", "Dockerfile → image → containers",
  [["src", "Recipe"], ["meta", "Image"], ["heap", "Running container"]], "Dockerfile", "sh",
  `FROM maven:3.9-eclipse-temurin-21 AS build
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre
COPY --from=build /target/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]

# docker build -t shop .
# docker run -d --name web1 shop`, [
    S("Recipe", [1, 7], "A Dockerfile describes the image", "Each instruction adds on top of the previous one. Two `FROM` lines make a **multi-stage** build: compile with Maven, ship only a small JRE.", "Build tools stay out of the final image.", img([df(true), layers(1, 0)], [f("df", "img", "build")])),
    S("Cache", [2, 3, 4], "Order decides what gets rebuilt", "Layers are cached until their inputs change. Dependencies are copied **before** the source, so editing code does not download them again.", "Put rarely changing steps first.", img([df(), layers(2, 1)], [f("df", "img")])),
    S("Image", [8, 9], "The image is the packaged app", "It is read-only: the runtime, your jar and the start command. The same image runs on your laptop and the server.", "Build once, run anywhere.", img([df(), layers(3, 2)], [e("df", "img")])),
    S("Run", [12], "A container is a running image", "`docker run` starts a process with its own filesystem view and adds a thin **writable layer** on top.", "Image is to container what class is to object.", img([df(), layers(3), cont("web1", 0, "running")], [e("df", "img"), f("img", "web1", "run")])),
    S("Many", [12], "Many containers, one image", "A second container shares the image layers and gets its own writable layer. Removing a container discards that layer, so keep data in a **volume**.", "Containers are disposable.", img([df(), layers(3), cont("web1", 0, "running"), cont("web2", 1, "running")], [e("df", "img"), e("img", "web1"), f("img", "web2", "run")])),
  ]);

/* ---------- Docker: networking ---------- */
const host = (lit) => B("host", [0, 0.5], "Browser", "localhost:8080", "stack", { lit });
const web = (lit, note = "port 8080") => B("web", [1.15, 0.5], "web", note, "heap", { lit, w: 170 });
const db = (lit, note = "port 5432") => B("db", [2.35, 0.5], "db", note, "meta", { lit, w: 170 });
const net = (nodes, edges) => D([3.4, 1.5], nodes, edges);

export const dockerNetwork = L("docker-network", "Container networking", "Containers find each other by name",
  [["stack", "Your machine"], ["heap", "App container"], ["meta", "Database container"]], "compose.yml", "yml",
  `services:
  web:
    build: .
    ports: ["8080:8080"]          # host:container
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:17
    environment: { POSTGRES_DB: shop, POSTGRES_PASSWORD: dev-only }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s`, [
    S("Bridge", [1, 2, 9], "Compose puts services on one network", "Each container gets its own IP on a private **bridge** network. Nothing outside the host can reach it yet.", "Containers are isolated by default.", net([web(true, "own IP"), db(true, "own IP")], [])),
    S("DNS", [6], "The service name is the hostname", "Docker's built-in DNS resolves `db` to the database container. `localhost` inside `web` would mean `web` itself.", "Connect to db:5432, not localhost.", net([web(true), db(true)], [f("web", "db", "db:5432")])),
    S("Publish", [4], "Publish a port to reach it from outside", "`8080:8080` forwards your machine's port to the container's. `db` publishes nothing, so only containers on this network can talk to it.", "Left of the colon is your machine.", net([host(true), web(true), db()], [f("host", "web", "8080"), e("web", "db")])),
    S("Ready", [7, 8, 12, 13, 14], "Started is not the same as ready", "A plain `depends_on` only orders start-up. The **healthcheck** plus `service_healthy` makes `web` wait until Postgres accepts connections.", "Wait for health, not just start.", net([host(), web(false, "waits"), db(true, "healthy")], [e("host", "web"), f("db", "web", "ready")])),
  ]);
