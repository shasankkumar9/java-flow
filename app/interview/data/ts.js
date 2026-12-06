import { T } from "../schema.js";

const q = T("ts");
const TS = { env: "browser", check: "skip" }; // TypeScript syntax: not executed by the Node verifier

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "concept", "ts-vs-js", "What is TypeScript and why use it over JavaScript?",
    "A **typed superset of JavaScript** that compiles to plain JS. Types are checked at **compile time only** and erased at runtime. Benefits: catch mistakes before running, better autocomplete/refactoring, self-documenting contracts between modules, and safer large-team changes.",
    { hint: "Types don't exist at runtime, so they can't validate API responses by themselves.", trap: "`as User` on `res.json()` is a lie to the compiler, not validation. Use a runtime validator (zod) at boundaries.", fu: ["Does TS make your code faster?", "What is `strict` mode?"], tags: ["basics"], prio: 1 }),

  q("e", "code", "ts-interface-type", "interface vs type alias: what's the difference?",
    "Both describe object shapes. **`interface`** can be **extended and merged** (declaration merging) and reads well for object contracts/classes. **`type`** can also name **unions, intersections, tuples, primitives, mapped and conditional types**. Use `interface` for public object shapes you may extend, `type` for everything else; consistency within a project matters more.",
    { ...TS, code: `interface User { id: number; name: string }\ninterface Admin extends User { role: "admin" }\n\ntype Id = string | number;                 // only a type can be a union\ntype Result = { ok: true; data: User } | { ok: false; error: string };`, trap: "Interfaces with the same name in the same scope merge silently; types with the same name error.", tags: ["types"], prio: 1 }),

  q("e", "code", "ts-props", "How do you type React props, state and events?",
    "Declare a props `interface`/`type` and annotate the component's parameter; give `useState` a generic when the initial value doesn't reveal the type; use React's event types for handlers.",
    { ...TS, code: `type ButtonProps = { label: string; onClick?: () => void; variant?: "primary" | "ghost" };\nfunction Button({ label, onClick, variant = "primary" }: ButtonProps) { /* … */ }\n\nconst [user, setUser] = useState<User | null>(null);\nconst onChange = (e: React.ChangeEvent<HTMLInputElement>) => setText(e.target.value);\nconst ref = useRef<HTMLInputElement>(null);`, trap: "Avoid `React.FC` out of habit; plain function components with a typed parameter are simpler and type children explicitly.", tags: ["react", "types"], prio: 1 }),

  /* ---------------- Level 2 ---------------- */
  q("m", "concept", "ts-any-unknown", "any vs unknown vs never?",
    "**`any`** turns off type checking (anything goes, spreads unsafely). **`unknown`** is the safe top type: you can hold anything but must **narrow** (`typeof`, `instanceof`, a type guard) before using it. **`never`** is the empty type: a function that never returns, or an impossible branch (used for exhaustiveness checks).",
    { ...TS, code: `function parse(input: unknown) {\n  if (typeof input === "string") return input.toUpperCase();   // narrowed\n  if (Array.isArray(input)) return input.length;\n  throw new Error("unsupported");\n}\n\nfunction assertNever(x: never): never { throw new Error("unhandled " + x); }`, trap: "Catch clause variables are `unknown` under `useUnknownInCatchVariables`; narrow before reading `.message`.", tags: ["types", "safety"], prio: 1 }),

  q("m", "code", "ts-generics", "What are generics? Write a generic function and constraint.",
    "Generics are **type parameters** that let one function/type work over many types while keeping them related, so the output type depends on the input type. Constrain with `extends`.",
    { ...TS, code: `function first<T>(arr: T[]): T | undefined { return arr[0]; }\nconst n = first([1, 2, 3]);          // number | undefined\n\nfunction pluck<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }\npluck({ id: 1, name: "a" }, "name");  // string\n\ninterface ApiResponse<T> { data: T; error?: string }`, trap: "Don't add generics that appear only once in a signature: they add no safety.", fu: ["`keyof` and indexed access types?", "Default type parameters?"], tags: ["generics"], prio: 1 }),

  q("m", "code", "ts-utility-types", "Name common utility types and what they do.",
    "**`Partial<T>`** all optional; **`Required<T>`** all required; **`Readonly<T>`**; **`Pick<T, K>`** subset of keys; **`Omit<T, K>`** all but keys; **`Record<K, V>`** object with keys K and values V; **`ReturnType<F>`**, **`Parameters<F>`**; **`NonNullable<T>`**; **`Awaited<T>`** the resolved type of a promise.",
    { ...TS, code: `type User = { id: number; name: string; email: string };\ntype Draft = Partial<User>;\ntype Preview = Pick<User, "id" | "name">;\ntype NoEmail = Omit<User, "email">;\ntype Roles = Record<"admin" | "user", string[]>;\ntype Data = Awaited<ReturnType<typeof fetchUser>>;`, tags: ["types", "utility"], prio: 1 }),

  q("m", "code", "ts-union-narrowing", "What are union types and discriminated unions, and how does narrowing work?",
    "A **union** (`A | B`) is one of several types. TS **narrows** it inside `if`/`switch` using `typeof`, `in`, `instanceof`, equality, or a shared **literal discriminant** field. Discriminated unions model states (loading/success/error) and give **exhaustive** `switch` checks via `never`.",
    { ...TS, code: `type State =\n  | { status: "loading" }\n  | { status: "success"; data: User[] }\n  | { status: "error"; error: string };\n\nfunction render(s: State) {\n  switch (s.status) {\n    case "loading": return "…";\n    case "success": return s.data.length;      // data is available here\n    case "error": return s.error;\n    default: { const _x: never = s; return _x; }   // fails to compile if a case is missing\n  }\n}`, trap: "Model UI async state as a discriminated union instead of `{ loading, data, error }` booleans that can contradict each other.", tags: ["unions", "narrowing"], prio: 1 }),

  q("m", "concept", "ts-enum-literal", "enum vs union of string literals?",
    "A TS `enum` generates **runtime code** (an object) and numeric enums are loosely typed; a **union of string literals** (`\"a\" | \"b\"`) or an `as const` object has **no runtime cost**, works with plain JS values (JSON), and narrows nicely. Most modern codebases prefer literal unions / `as const`.",
    { ...TS, code: `const Role = { Admin: "admin", User: "user" } as const;\ntype Role = typeof Role[keyof typeof Role];   // "admin" | "user"`, trap: "`const enum` and `isolatedModules`/Babel don't always mix; check your build tool.", tags: ["types"] }),

  /* ---------------- Level 3 ---------------- */
  q("h", "code", "ts-type-guard", "How do you write a custom type guard, and when do you need one?",
    "A **type predicate** (`x is T`) function tells the compiler that, when it returns true, the value has type `T`. Use it to validate `unknown` data (API payloads) and to narrow unions in `filter`. For assertion-style code use `asserts x is T`.",
    { ...TS, code: `function isUser(x: unknown): x is User {\n  return typeof x === "object" && x !== null && typeof (x as any).id === "number";\n}\nconst users = items.filter((i): i is User => isUser(i));   // User[]`, trap: "The compiler trusts your predicate; a wrong guard silently breaks type safety. Prefer a schema library for complex shapes.", tags: ["narrowing", "safety"] }),

  q("h", "code", "ts-mapped-conditional", "What are mapped and conditional types?",
    "**Mapped types** transform every key of a type (`{ [K in keyof T]: … }`) and power `Partial`, `Readonly`, `Pick`. **Conditional types** (`T extends U ? X : Y`) choose a type based on a relationship, and `infer` extracts parts (`ReturnType`). They're how utility types are built.",
    { ...TS, code: `type Nullable<T> = { [K in keyof T]: T[K] | null };\ntype ElementType<T> = T extends (infer U)[] ? U : T;\ntype A = ElementType<string[]>;   // string\ntype B = ElementType<number>;     // number`, trap: "Conditional types distribute over unions when the checked type is a naked parameter: wrap in `[T]` to prevent it.", tags: ["advanced-types"] }),

  q("h", "concept", "ts-strict-config", "What does strict mode enable and what does tsconfig control?",
    "`\"strict\": true` turns on a family of checks: `strictNullChecks` (null/undefined are separate types), `noImplicitAny`, `strictFunctionTypes`, `strictPropertyInitialization`, `useUnknownInCatchVariables`, and more. `tsconfig.json` also sets the target/lib, module resolution, JSX mode, path aliases and `include`/`exclude`. Add `noUncheckedIndexedAccess` for safer array/record access.",
    { src: "research", trap: "Turning on `strict` in a big JS-to-TS migration at once is painful; migrate file by file with `allowJs` and tighten gradually.", tags: ["config"] }),

  q("h", "design", "ts-api-types", "How do you keep API types in sync with the backend?",
    "Prefer a **single source of truth**: generate types from an **OpenAPI/GraphQL schema** (openapi-typescript, GraphQL codegen) or share a contract (tRPC). At runtime validate responses with a schema library (zod/valibot) and infer the TS type from it (`z.infer`). Hand-written interfaces drift, and TS cannot check what the server actually sends.",
    { src: "research", ...TS, code: `const User = z.object({ id: z.number(), name: z.string() });\ntype User = z.infer<typeof User>;\nconst user = User.parse(await res.json());   // throws if the shape is wrong`, trap: "Types describe what you *expect*; validation checks what you *got*.", tags: ["api", "validation"], prio: 1 }),

  /* ---------------- Level 4 ---------------- */
  q("t", "debug", "ts-obj-keys", "Why does Object.keys(obj).forEach(k => obj[k]) cause a type error?",
    "`Object.keys` returns `string[]`, not `(keyof T)[]`, because an object may have extra properties at runtime (structural typing), so indexing with a plain `string` fails under `noImplicitAny`. Fix with a typed key cast when you know the shape (`as (keyof T)[]`), `Object.entries`, or iterate a typed list of keys.",
    { ...TS, code: `const o = { a: 1, b: 2 };\nfor (const k of Object.keys(o) as (keyof typeof o)[]) console.log(o[k]);\n// or\nfor (const [k, v] of Object.entries(o)) console.log(k, v);`, trap: "The cast is an assertion; it's safe only if you know the object has no extra keys.", tags: ["pitfall"] }),

  q("t", "concept", "ts-assertion-vs-annotation", "Type assertion (as) vs type annotation vs satisfies?",
    "An **annotation** (`const x: T = …`) checks the value against `T` and widens the variable to `T`. An **assertion** (`x as T`) tells the compiler \"trust me\" and can hide errors. **`satisfies T`** checks the value against `T` but **keeps the narrower inferred type**, giving both validation and precise autocomplete.",
    { ...TS, code: `type Colors = Record<string, string | number[]>;\nconst palette = { red: [255, 0, 0], green: "#0f0" } satisfies Colors;\npalette.red.map((n) => n);       // still number[] (an annotation would widen it)`, trap: "Reach for `as` last; every assertion is a place where the compiler stops protecting you.", tags: ["types"] }),
];
