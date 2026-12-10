// The whole Java question bank: the PDF questions plus the topic files in more/. Plain data, so scripts can import it.
import { ITEMS as PDF } from "./questions.js";
import * as core from "./more/core.js";
import * as concurrency from "./more/concurrency.js";
import * as spring from "./more/spring.js";
import * as design from "./more/design.js";
import { LINES } from "./more/lines.js";

const more = [core, concurrency, spring, design];

// sidebar order
export const TRACKS = [
  { id: "jvm", title: "JVM & memory" },
  { id: "basics", title: "Java basics" },
  { id: "oop", title: "OOP" },
  { id: "str", title: "Strings" },
  { id: "coll", title: "Collections" },
  { id: "j8", title: "Java 8 and later" },
  { id: "exc", title: "Exceptions & final" },
  { id: "conc", title: "Multithreading" },
  { id: "spring", title: "Spring Boot" },
  { id: "sql", title: "SQL & transactions" },
  { id: "micro", title: "Microservices" },
  { id: "design", title: "Design patterns & LLD" },
  { id: "sysd", title: "System design" },
];

export const ITEMS = [...PDF, ...more.flatMap((m) => m.ITEMS)];
export const FIGS = Object.fromEntries(more.flatMap((m) => Object.entries(m.FIGS)).map(([id, fig]) =>
  [id, { ...fig, steps: fig.steps.map((s, i) => ({ ...s, lines: LINES[id]?.[i] ?? [] })) }]));
