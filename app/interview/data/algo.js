import { T } from "../schema.js";

const q = T("algo");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "code", "dedupe", "Remove duplicates from an array.",
    "Fastest to write: `[...new Set(arr)]` (keeps first occurrence, O(n)). Interview alternatives: `filter((x, i) => arr.indexOf(x) === i)` (O(n²)) or a loop with a `seen` Set/object. For arrays of objects, dedupe by a key.",
    { ...P("Problem 1 + 16"), hint: "A Set stores unique values and preserves insertion order.", code: `const arr = [1, 2, 1, 3, 4, 2, 2, 1, 5, 6];\nconsole.log([...new Set(arr)]);\nconsole.log(arr.filter((x, i) => arr.indexOf(x) === i));\nconst users = [{ name: "sai" }, { name: "Nang" }, { name: "sai" }];\nconst seen = new Set();\nconsole.log(users.filter((u) => !seen.has(u.name) && seen.add(u.name)));`, out: ["[ 1, 2, 3, 4, 5, 6 ]", "[ 1, 2, 3, 4, 5, 6 ]", "[ { name: 'sai' }, { name: 'Nang' } ]"], trap: "`new Set(objects)` compares by reference, so it can't dedupe objects by content. The PDF's object version used a plain object as `seen`; that works but conflates keys like `\"__proto__\"`; a `Set` is safer.", fu: ["Time complexity of each approach?", "Keep the *last* occurrence instead?"], tags: ["arrays", "set"], prio: 1 }),

  q("e", "code", "evens", "Return only the even numbers from an array.",
    "`arr.filter((n) => n % 2 === 0)`: O(n), no mutation. Negative numbers work too, because `-8 % 2` is `-0`, which `=== 0`.",
    { ...P("Problem 2"), code: `const nums = [1, 2, 3, 4, 5, 6, 7, 8, -8, 19, 9, 10];\nconsole.log(nums.filter((n) => n % 2 === 0));\nconsole.log(-8 % 2, -7 % 2, -7 % 2 === 1);`, out: ["[ 2, 4, 6, 8, -8, 10 ]", "-0 -1 false"], trap: "`n % 2 === 1` misses negative odd numbers (`-7 % 2` is `-1`); test `!== 0` for odd.", tags: ["arrays"] }),

  q("e", "code", "palindrome", "Check whether a string is a palindrome.",
    "Compare characters from both ends moving inward (two pointers), O(n) time and O(1) extra space. Normalise first if the question says to ignore case, spaces and punctuation: `s.toLowerCase().replace(/[^a-z0-9]/g, \"\")`.",
    { ...P("Problem 3"), code: `const isPal = (s) => {\n  s = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  for (let i = 0, j = s.length - 1; i < j; i++, j--) if (s[i] !== s[j]) return false;\n  return true;\n};\nconsole.log(isPal("madam"), isPal("A man, a plan, a canal: Panama"), isPal("hello"));`, out: ["true true false"], trap: "Comparing `s === [...s].reverse().join(\"\")` is simpler but allocates. Surrogate pairs (emoji) need `[...s]`, not `s[i]`.", tags: ["strings", "two-pointers"], prio: 1 }),

  q("e", "code", "factorial", "Find the factorial of a number.",
    "Recursive: `n <= 1 ? 1 : n * fact(n - 1)`; iterative multiplies in a loop. Mention the base case, negative/non-integer input, and that results above `170!` overflow to `Infinity` (use `BigInt` beyond that).",
    { ...P("Problem 4"), code: `const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));\nconsole.log(fact(5), fact(0), fact(20));\nconst factBig = (n) => (n <= 1n ? 1n : n * factBig(n - 1n));\nconsole.log(factBig(25n), fact(171));`, out: ["120 1 2432902008176640000", "15511210043330985984000000n Infinity"], trap: "Recursion depth is O(n); a loop avoids stack overflow for large n. `fact(-1)` recurses forever in the PDF version only if its base case is `=== 0 || === 1`.", tags: ["recursion", "math"] }),

  q("e", "code", "longest-word", "Find the longest and the smallest word in a sentence.",
    "Split on whitespace, then scan once keeping the best so far (or `reduce`). Decide how to treat ties (first wins with `>`), punctuation, and multiple spaces (`split(/\\s+/)`).",
    { ...P("Problem 5 + 9"), code: `const words = "Hi Iam Saikrishna Iam a UI Developer".split(/\\s+/);\nconst longest = words.reduce((a, w) => (w.length > a.length ? w : a));\nconst shortest = words.reduce((a, w) => (w.length < a.length ? w : a));\nconsole.log(longest, shortest);`, out: ["Saikrishna a"], trap: "Ties: `>` keeps the first, `>=` the last. Start the accumulator from `words[0]`, not `\"\"`, when looking for the shortest.", tags: ["strings"] }),

  q("e", "code", "max-array", "Find the maximum number in an array.",
    "One pass keeping the largest seen: O(n). `Math.max(...arr)` is shortest but spreads every element as an argument, which can throw `RangeError` for very large arrays (~100k+). Handle the empty array explicitly.",
    { ...P("Problem 6"), code: `const findMax = (arr) => {\n  if (!arr.length) return undefined;\n  let max = arr[0];\n  for (let i = 1; i < arr.length; i++) if (arr[i] > max) max = arr[i];\n  return max;\n};\nconsole.log(findMax([1, 6, -33, 9, 4, 8, 2]), Math.max(...[1, 6, 9]), Math.max());`, out: ["9 9 -Infinity"], tags: ["arrays"] }),

  q("e", "code", "reverse-string", "Reverse a string without using reverse().",
    "Loop from the last index to 0 appending characters (O(n), but repeated concatenation builds many strings; collecting into an array and `join` is the efficient version). `[...s]` iterates by code point, so emoji survive.",
    { ...P("Problem 8"), code: `const rev = (s) => { let out = ""; for (let i = s.length - 1; i >= 0; i--) out += s[i]; return out; };\nconsole.log(rev("Hello Iam"));\nconsole.log([..."ab😀"].reverse().join(""));`, out: ["maI olleH", "😀ba"], trap: "`s[i]` splits a surrogate pair (emoji) into broken halves.", tags: ["strings"] }),

  q("e", "code", "sum-of-thirds", "Sum every third number in an array, starting from the first.",
    "Step the index by 3: `for (let i = 0; i < arr.length; i += 3) sum += arr[i]`. An empty (or short) array naturally gives the right result; with fewer than 3 items the PDF's own rule says return `0`.",
    { ...P("Problem 10"), code: `const sumOfThirds = (arr) => {\n  if (arr.length < 3) return 0;\n  let sum = 0;\n  for (let i = 0; i < arr.length; i += 3) sum += arr[i];\n  return sum;\n};\nconsole.log(sumOfThirds([1, 2, 3, 4, 5, 6, 7]), sumOfThirds([5, 6]), sumOfThirds([]));`, out: ["12 0 0"], fix: "The PDF's code returns `arr[0]` for arrays shorter than 3 even though its own rules say \"return 0\".", tags: ["arrays"] }),

  q("e", "code", "fizzbuzz", "FizzBuzz.",
    "For 1..n print `Fizz` for multiples of 3, `Buzz` for 5, `FizzBuzz` for both, else the number. Check the **15 case first** (or build the string by concatenation).",
    { src: "research", code: `const fb = (n) => Array.from({ length: n }, (_, i) => {\n  const k = i + 1;\n  return (k % 3 ? "" : "Fizz") + (k % 5 ? "" : "Buzz") || k;\n});\nconsole.log(fb(15).join(" "));`, out: ["1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz"], trap: "Testing `% 3` before `% 15` never reaches the FizzBuzz case.", tags: ["basics"] }),

  /* ---------------- Level 2 ---------------- */
  q("m", "code", "prime", "Check whether a number is prime.",
    "Reject `n < 2`; test divisors only up to `√n`. Skip even numbers after 2 for a 2× speedup. Time O(√n). For many numbers use a **sieve of Eratosthenes**.",
    { ...P("Problem 7", { fix: "The PDF labels the time complexity O(N); it is O(√N)." }), code: `const isPrime = (n) => {\n  if (n < 2) return false;\n  if (n % 2 === 0) return n === 2;\n  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;\n  return true;\n};\nconsole.log([1, 2, 17, 19, 21, 97].map(isPrime));`, out: ["[ false, true, true, true, false, true ]"], trap: "The PDF's own example comment says `isPrime(19)` is `false`; 19 is prime.", tags: ["math"], prio: 1 }),

  q("m", "code", "fibonacci", "Return the first n Fibonacci numbers.",
    "Iterate keeping the last two values: O(n) time. The naive recursion `fib(n-1) + fib(n-2)` is O(2ⁿ) unless **memoised**. Handle `n <= 0` and `n === 1`.",
    { ...P("Problem 11"), code: `const fib = (n) => {\n  const s = [0, 1].slice(0, Math.max(n, 0));\n  for (let i = 2; i < n; i++) s.push(s[i - 1] + s[i - 2]);\n  return s;\n};\nconsole.log(fib(10).join(" "), fib(1), fib(0));`, out: ["0 1 1 2 3 5 8 13 21 34 [ 0 ] []"], trap: "The recursive version recomputes the same subproblems exponentially many times.", fu: ["Memoise the recursive version.", "O(1)-space version?"], tags: ["dp", "recursion"], prio: 1 }),

  q("m", "code", "consecutive-ones", "Find the longest run of consecutive 1s in an array.",
    "Single pass with a running count that **resets on a non-1** and a `max` updated as you go. O(n) time, O(1) space.",
    { ...P("Problem 12"), code: `const longestOnes = (a) => {\n  let run = 0, best = 0;\n  for (const x of a) {\n    run = x === 1 ? run + 1 : 0;\n    best = Math.max(best, run);\n  }\n  return best;\n};\nconsole.log(longestOnes([1, 1, 9, 1, 9, 19, 7, 1, 1, 1, 2, 5, 1]));`, out: ["3"], tags: ["arrays"] }),

  q("m", "code", "same-frequency", "Do two arrays hold the same values where each in arr2 is the square of one in arr1 (same frequency)?",
    "Count frequencies of `arr2` in a map, then for each value in `arr1` decrement the count of its **square**; fail if it's missing or hits zero. O(n) time versus O(n²) for nested `indexOf`. Check equal lengths first.",
    { ...P("Problem 14", { fix: "The PDF's line `if(!key*key in arrFreq2)` has an operator-precedence bug (`!key * key in …` parses as `((!key) * key) in …`) and never does what it intends; the later frequency comparison is what actually makes it work." }), code: `function sameSquares(a, b) {\n  if (a.length !== b.length) return false;\n  const freq = {};\n  for (const v of b) freq[v] = (freq[v] || 0) + 1;\n  for (const v of a) {\n    if (!freq[v * v]) return false;\n    freq[v * v]--;\n  }\n  return true;\n}\nconsole.log(sameSquares([1, 2, 3], [4, 1, 9]), sameSquares([1, 2, 3], [1, 9]), sameSquares([1, 2, 1], [4, 4, 1]));`, out: ["true false false"], tags: ["hash-map", "frequency"] }),

  q("m", "code", "anagram", "Are two strings anagrams?",
    "Same length and same character frequencies. Count one string's letters up, the other's down; any negative or zero-missing count means \"no\". O(n). Sorting both strings works too (O(n log n)).",
    { ...P("Problem 15"), code: `const isAnagram = (a, b) => {\n  if (a.length !== b.length) return false;\n  const f = {};\n  for (const c of a) f[c] = (f[c] || 0) + 1;\n  for (const c of b) { if (!f[c]) return false; f[c]--; }\n  return true;\n};\nconsole.log(isAnagram("anagram", "nagaram"), isAnagram("aaz", "zza"), isAnagram("qwerty", "qeywrt"));`, out: ["true false true"], tags: ["strings", "hash-map"], prio: 1 }),

  q("m", "code", "unique-objects", "Return unique objects from an array by a key.",
    "Track seen keys in a `Set` and keep an object only the first time its key appears: O(n). Or `Map` keyed by `obj.key` and take `.values()` (keeps the *last* duplicate).",
    { ...P("Problem 16"), code: `const uniqueBy = (arr, key) => { const seen = new Set(); return arr.filter((o) => !seen.has(o[key]) && seen.add(o[key])); };\nconsole.log(uniqueBy([{ name: "sai" }, { name: "Nang" }, { name: "sai" }, { name: "111111" }], "name"));\nconsole.log([...new Map([{ id: 1, v: "a" }, { id: 1, v: "b" }].map((o) => [o.id, o])).values()]);`, out: ["[ { name: 'sai' }, { name: 'Nang' }, { name: '111111' } ]", "[ { id: 1, v: 'b' } ]"], tags: ["arrays", "set"] }),

  q("m", "code", "nested-max", "Find the largest element in a nested array.",
    "Recurse into sub-arrays and keep a running max; or flatten with `arr.flat(Infinity)` and take `Math.max`. Start from `-Infinity` so negative numbers work. O(n).",
    { ...P("Problem 17"), code: `const nestedMax = (arr) => arr.reduce((m, x) => Math.max(m, Array.isArray(x) ? nestedMax(x) : x), -Infinity);\nconsole.log(nestedMax([[3, 4, 58], [709, 8, 9, [10, 11]], [111, 2]]));\nconsole.log(Math.max(...[[1, [2]], [-5]].flat(Infinity)));`, out: ["709", "2"], tags: ["recursion", "arrays"] }),

  q("m", "code", "char-count", "Count how many times each character appears in a string.",
    "One pass building a frequency object or `Map`: `freq[c] = (freq[c] || 0) + 1`. O(n) time. Use a `Map` (or `Object.create(null)`) if keys might collide with `__proto__`.",
    { ...P("Problem 18"), code: `const count = (s) => { const f = {}; for (const c of s) f[c] = (f[c] || 0) + 1; return f; };\nconsole.log(count("helaalo"));\nconst first = (s) => [...s].find((c) => s.indexOf(c) === s.lastIndexOf(c));\nconsole.log(first("swiss"), first("aabb"));`, out: ["{ h: 1, e: 1, l: 2, a: 2, o: 1 }", "w undefined"], fix: "The PDF's expected output shows `{ h: 1, e: 1, l: 2, o: 1 }`, which omits the two `a`s of \"helaalo\".", tags: ["hash-map", "frequency"], prio: 1 }),

  q("m", "code", "reverse-words", "Reverse the order of words in a sentence (without reverse()).",
    "Walk the string building words; each finished word is **prepended** to the result (or collect words and read them back from the end). Mention trimming and multiple spaces.",
    { ...P("Problem 21"), code: `function reverseWords(s) {\n  let out = "", word = "";\n  for (const ch of s) {\n    if (ch !== " ") word += ch;\n    else { out = word + " " + out; word = ""; }\n  }\n  return (word + " " + out).trim();\n}\nconsole.log(reverseWords("ChatGPT is awesome"));\nconsole.log("ChatGPT is awesome".split(" ").reverse().join(" "));`, out: ["awesome is ChatGPT", "awesome is ChatGPT"], trap: "Two consecutive spaces produce an empty word and extra spaces; `split(/\\s+/)` avoids that.", tags: ["strings"] }),

  q("m", "code", "string-to-object", "Convert \"a.b.c\" and a value into a nested object {a:{b:{c:value}}}.",
    "Split on `.`, then walk down creating an object per key and assign the value to the **last** key. Mirrors lodash `set`. Reduce from the right is a one-liner: `keys.reduceRight((acc, k) => ({ [k]: acc }), value)`.",
    { ...P("Problem 23"), code: `const toObj = (path, value) => path.split(".").reduceRight((acc, k) => ({ [k]: acc }), value);\nconsole.log(JSON.stringify(toObj("a.b.c", "someValue")));\nfunction set(obj, path, value) {\n  const keys = path.split(".");\n  keys.slice(0, -1).reduce((o, k) => (o[k] ??= {}), obj)[keys.at(-1)] = value;\n  return obj;\n}\nconsole.log(JSON.stringify(set({ a: { x: 1 } }, "a.b.c", 2)));`, out: ["{\"a\":{\"b\":{\"c\":\"someValue\"}}}", "{\"a\":{\"x\":1,\"b\":{\"c\":2}}}"], trap: "Paths like `__proto__.polluted` in a `set` helper cause prototype pollution; validate keys.", tags: ["objects", "recursion"] }),

  q("m", "code", "second-largest", "Find the second largest element.",
    "One pass tracking `largest` and `second`: a new max pushes the old max into `second`; a value strictly between updates `second`. O(n), O(1) space, **no sorting**. Throw or return `undefined` if there are fewer than two distinct values.",
    { ...P("Problem 25"), code: `function secondLargest(a) {\n  let first = -Infinity, second = -Infinity;\n  for (const x of a) {\n    if (x > first) { second = first; first = x; }\n    else if (x < first && x > second) second = x;\n  }\n  return second === -Infinity ? undefined : second;\n}\nconsole.log(secondLargest([100, 20, 112, 22]), secondLargest([5, 5, 5]), secondLargest([3, 3, 2]));`, out: ["100 undefined 2"], trap: "`x < first` ignores duplicates of the maximum: `[5, 5, 3]` has second largest `3`.", tags: ["arrays"], prio: 1 }),

  q("m", "code", "pair-sum", "Find all pairs in an array that add up to a target.",
    "Walk the array keeping a `Set` of numbers seen; for each `n`, if `target - n` is already seen it forms a pair. O(n) time, O(n) space (vs O(n²) nested loops).",
    { ...P("Problem 26", { fix: "The PDF's code produces [[4,6],[3,7],[2,8],[1,9]]. Its final comment, which lists [1,9] first and adds [5,5], does not match what the code does (5 + 5 would need two 5s)." }), code: `function findPairs(nums, target) {\n  const seen = new Set(), pairs = [];\n  for (const n of nums) {\n    if (seen.has(target - n)) pairs.push([target - n, n]);\n    seen.add(n);\n  }\n  return pairs;\n}\nconsole.log(findPairs([1, 2, 3, 4, 5, 6, 7, 8, 9], 10));\nconsole.log(findPairs([5, 5, 5], 10));`, out: ["[ [ 4, 6 ], [ 3, 7 ], [ 2, 8 ], [ 1, 9 ] ]", "[ [ 5, 5 ], [ 5, 5 ] ]"], trap: "Decide what to do with duplicates and with a number paired with itself.", fu: ["Return indices instead (Two Sum)?", "Sorted array → two pointers, O(1) space."], tags: ["hash-map", "two-pointers"], prio: 1 }),

  q("m", "code", "run-length", "Compress \"abbcccddddeea\" to \"1a2b3c4d2e1a\" (run-length encoding).",
    "Scan once with a `count` for the current run; when the next character differs (or the string ends) append `count + char` and reset. O(n) time.",
    { ...P("Problem 27"), code: `function rle(s) {\n  let out = "", count = 0;\n  for (let i = 0; i < s.length; i++) {\n    count++;\n    if (s[i] !== s[i + 1]) { out += count + s[i]; count = 0; }\n  }\n  return out;\n}\nconsole.log(rle("abbcccddddeea"), JSON.stringify(rle("")));`, out: ["1a2b3c4d2e1a \"\""], trap: "Forgetting to flush the **last** run is the common bug (the check against `s[i+1]` handles it here).", tags: ["strings"] }),

  q("m", "code", "two-sum", "Two Sum: return the indices of two numbers that add up to a target.",
    "Hash map from value → index: for each `n` check whether `target - n` is already in the map; if so return `[map.get(target - n), i]`. O(n) time. Sorting loses the original indices.",
    { src: "research", code: `function twoSum(nums, target) {\n  const idx = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (idx.has(target - nums[i])) return [idx.get(target - nums[i]), i];\n    idx.set(nums[i], i);\n  }\n  return [];\n}\nconsole.log(twoSum([2, 7, 11, 15], 9), twoSum([3, 3], 6), twoSum([1], 5));`, out: ["[ 0, 1 ] [ 0, 1 ] []"], trap: "Set the map **after** checking, so an element can't pair with itself.", tags: ["hash-map"], prio: 1 }),

  q("m", "code", "valid-parens", "Check if brackets are balanced: ()[]{}.",
    "Push opening brackets on a **stack**; on a closing bracket the stack's top must be its match. At the end the stack must be empty. O(n).",
    { src: "research", code: `function balanced(s) {\n  const pair = { ")": "(", "]": "[", "}": "{" }, st = [];\n  for (const c of s) {\n    if ("([{".includes(c)) st.push(c);\n    else if (c in pair && st.pop() !== pair[c]) return false;\n  }\n  return st.length === 0;\n}\nconsole.log(balanced("{[()]}"), balanced("([)]"), balanced("(("), balanced(""));`, out: ["true false false true"], tags: ["stack"], prio: 1 }),

  q("m", "code", "chunk-array", "Split an array into chunks of size n.",
    "Loop with step `n` and `slice(i, i + n)`. The last chunk may be shorter. Validate `n > 0`.",
    { src: "research", code: `const chunk = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };\nconsole.log(chunk([1, 2, 3, 4, 5], 2));`, out: ["[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]"], tags: ["arrays"] }),

  /* ---------------- Level 3 ---------------- */
  q("h", "code", "merge-sorted", "Merge two sorted arrays into one sorted array.",
    "Two pointers, one per array: push the smaller front element and advance that pointer; when one array is exhausted, append the rest of the other. O(n + m) time: do **not** concatenate and sort (O(n log n)).",
    { ...P("Problem 13", { fix: "The PDF's loop is `while (array1 || array2)`. That stops early or misbehaves when an element is the **falsy value `0`** (and compares against `undefined`). Use explicit indices instead." }), code: `function mergeSorted(a, b) {\n  const out = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);\n  return out.concat(a.slice(i), b.slice(j));\n}\nconsole.log(mergeSorted([0, 3, 4, 31], [4, 6, 30]).join(" "));\nconsole.log(mergeSorted([], [0, 0]), mergeSorted([1, 2], []));`, out: ["0 3 4 4 6 30 31", "[ 0, 0 ] [ 1, 2 ]"], trap: "Truthiness checks on values (`while (x)`) break on `0`; compare indices to lengths.", fu: ["Merge k sorted arrays? (heap)", "Merge in place?"], tags: ["two-pointers", "sorting"], prio: 1 }),

  q("h", "code", "quicksort", "Sort an array of numbers (quick sort), ascending and descending.",
    "Pick a pivot, partition the rest into `< pivot` and `>= pivot`, recursively sort both, concatenate. Average **O(n log n)**, worst case **O(n²)** (already-sorted input with a first-element pivot). For descending, flip the comparison. In practice use `arr.sort((a, b) => a - b)`.",
    { ...P("Problem 19 + 20"), code: `function quickSort(arr, desc = false) {\n  if (arr.length <= 1) return arr;\n  const [pivot, ...rest] = arr;\n  const before = (x) => (desc ? x > pivot : x < pivot);\n  const left = rest.filter(before), right = rest.filter((x) => !before(x));\n  return [...quickSort(left, desc), pivot, ...quickSort(right, desc)];\n}\nconsole.log(quickSort([5, 2, 9, 1, 3, 6]).join(" "));\nconsole.log(quickSort([3, 1, 4, 1, 5, 9, 2, 6, 5], true).join(" "));`, out: ["1 2 3 5 6 9", "9 6 5 5 4 3 2 1 1"], trap: "The default `sort()` sorts as strings. This version isn't in place and isn't stable-by-design; choose a random/median pivot to avoid the worst case.", fu: ["Merge sort vs quick sort?", "Which `Array.prototype.sort` algorithm do engines use? (TimSort, stable)"], tags: ["sorting", "recursion"], prio: 1 }),

  q("h", "code", "flatten-stack", "Flatten a nested array iteratively (no recursion).",
    "Push the input onto a **stack**; pop items: arrays are pushed back (spread), non-arrays are collected. Popping reverses order, so reverse once at the end (or iterate from the end). Avoids call-stack overflow on very deep nesting.",
    { ...P("Problem 22"), code: `function flatten(arr) {\n  const stack = [...arr], out = [];\n  while (stack.length) {\n    const next = stack.pop();\n    if (Array.isArray(next)) stack.push(...next);\n    else out.push(next);\n  }\n  return out.reverse();\n}\nconsole.log(flatten([1, [2, [3, 4], [7, 5]], 6]).join(" "));`, out: ["1 2 3 4 7 5 6"], fix: "The PDF's printed output [1, 2, 3, 4, 5, 6] omits the 7 present in its input.", tags: ["arrays", "stack"] }),

  q("h", "code", "product-next-two", "Given [3,4,5] return [20,15,12]: each value is the product of the next two (wrapping around).",
    "For index `i` multiply `arr[(i + 1) % n]` and `arr[(i + 2) % n]`: the modulo makes the sequence **circular**. O(n).",
    { ...P("Problem 24", { fix: "The PDF's code only wraps for the last index; for i = 1 it computes `arr[2] * arr[3]` = `5 * undefined` = NaN, so it does not produce [20, 15, 12]." }), code: `const nextTwo = (a) => a.map((_, i) => a[(i + 1) % a.length] * a[(i + 2) % a.length]);\nconsole.log(nextTwo([3, 4, 5]));\nconsole.log(nextTwo([1, 2, 3, 4]));`, out: ["[ 20, 15, 12 ]", "[ 6, 12, 4, 2 ]"], trap: "Special-casing only the last element misses the second-to-last wrap.", tags: ["arrays", "modulo"] }),

  q("h", "code", "binary-search", "Implement binary search.",
    "On a **sorted** array keep `lo`/`hi`; compare the middle element with the target and discard the half that cannot contain it. O(log n). Use `mid = lo + ((hi - lo) >> 1)` to avoid overflow in other languages, and be careful with `<=` and `mid ± 1` to avoid infinite loops.",
    { src: "research", code: `function bsearch(a, t) {\n  let lo = 0, hi = a.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (a[mid] === t) return mid;\n    a[mid] < t ? (lo = mid + 1) : (hi = mid - 1);\n  }\n  return -1;\n}\nconsole.log(bsearch([1, 3, 5, 7, 9, 11], 7), bsearch([1, 3, 5], 4), bsearch([], 1));`, out: ["3 -1 -1"], trap: "Off-by-one errors: `lo < hi` vs `lo <= hi`, `mid` vs `mid ± 1`.", tags: ["search"], prio: 1 }),

  q("h", "code", "group-anagrams", "Group a list of words into anagram groups.",
    "Build a canonical key per word (sorted letters, or a 26-count signature) and push each word into a map of key → words. O(n · k log k).",
    { src: "research", code: `const group = (words) => Object.values(words.reduce((m, w) => {\n  const k = [...w].sort().join("");\n  (m[k] ||= []).push(w);\n  return m;\n}, {}));\nconsole.log(group(["eat", "tea", "tan", "ate", "nat", "bat"]));`, out: ["[ [ 'eat', 'tea', 'ate' ], [ 'tan', 'nat' ], [ 'bat' ] ]"], tags: ["hash-map", "strings"] }),

  q("h", "code", "longest-unique-substring", "Longest substring without repeating characters.",
    "**Sliding window**: expand the right edge, and when a character repeats, move the left edge just past its previous position (kept in a map). Track the best window. O(n).",
    { src: "research", code: `function longestUnique(s) {\n  const last = new Map();\n  let start = 0, best = 0;\n  for (let i = 0; i < s.length; i++) {\n    if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;\n    last.set(s[i], i);\n    best = Math.max(best, i - start + 1);\n  }\n  return best;\n}\nconsole.log(longestUnique("abcabcbb"), longestUnique("bbbbb"), longestUnique("pwwkew"), longestUnique(""));`, out: ["3 1 3 0"], trap: "Moving `start` backwards when the repeated character is *before* the window.", tags: ["sliding-window"] }),

  q("h", "design", "lru-cache", "Design an LRU cache with O(1) get and put.",
    "Combine a hash map with a recency order. In JavaScript a `Map` already remembers **insertion order**: on `get`, delete and re-insert the key to mark it most-recent; on `put` over capacity, evict the **first** key (`map.keys().next().value`). The classic answer is a hash map + doubly linked list.",
    { src: "research", code: `class LRU {\n  constructor(cap) { this.cap = cap; this.m = new Map(); }\n  get(k) {\n    if (!this.m.has(k)) return -1;\n    const v = this.m.get(k);\n    this.m.delete(k); this.m.set(k, v);\n    return v;\n  }\n  put(k, v) {\n    this.m.delete(k);\n    this.m.set(k, v);\n    if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value);\n  }\n}\nconst c = new LRU(2);\nc.put(1, "a"); c.put(2, "b"); c.get(1); c.put(3, "c");\nconsole.log(c.get(2), c.get(1), c.get(3));`, out: ["-1 a c"], trap: "Forgetting to refresh recency on `get`. This is the structure behind `useMemo` caches and HTTP caches.", fu: ["Why is a doubly linked list needed in other languages?"], tags: ["design", "cache"], prio: 1 }),
];
