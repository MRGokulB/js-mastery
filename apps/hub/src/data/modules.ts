export type ModuleTrackId = "memory" | "execution" | "runtime";

export interface V8StepMeta {
  lineIndex: number;
  title: string;
  description: string;
  output?: string;
}

export interface V8ModuleMeta {
  id: string;
  index: string;
  name: string;
  shortTitle: string;
  category: string;
  track: ModuleTrackId;
  subsystem: string;
  tagline: string;
  detail: string;
  url: string;
  tokenAccent: string;
  tokenBg: string;
  codeLines: string[];
  explanationSteps: V8StepMeta[];
}

export const V8_TRACKS: {
  id: ModuleTrackId;
  label: string;
  summary: string;
}[] = [
  {
    id: "memory",
    label: "Memory & Types",
    summary: "Stack primitives, packed SMI arrays, and hidden class transitions.",
  },
  {
    id: "execution",
    label: "Control & Closures",
    summary: "Ignition bytecode branching and heap-retained lexical scope frames.",
  },
  {
    id: "runtime",
    label: "Async & Browser",
    summary: "Microtask queue starvation rules and GPU-composited DOM updates.",
  },
];

export const V8_MODULE_SYSTEMS: V8ModuleMeta[] = [
  {
    id: "variables",
    index: "01",
    name: "Variables, Stack & Heap",
    shortTitle: "Variables & Memory",
    category: "Memory",
    track: "memory",
    subsystem: "Call Stack vs Heap Allocation",
    tagline: "Numbers live directly on the stack while objects resolve through heap pointers.",
    detail: "31-bit Smi tags vs heap refs",
    url: "https://variables-pi.vercel.app/",
    tokenAccent: "var(--color-mod-variables)",
    tokenBg: "var(--color-mod-variables-bg)",
    codeLines: [
      "let count = 42;",
      "let user = { id: 100, name: 'Alex' };",
      "count = count + 1;",
      "user.id = 101;",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Primitive pushed to Stack",
        description: "count stores 42 directly inside the fast Call Stack frame as an inline tagged integer.",
        output: "stack[count] = 42",
      },
      {
        lineIndex: 1,
        title: "Object allocated on Heap",
        description: "The user object allocates block 0x7A40 on the Heap while the stack keeps a pointer reference.",
        output: "stack[user] -> @0x7A40",
      },
      {
        lineIndex: 2,
        title: "In-place Stack mutation",
        description: "Updating count modifies the local stack slot in one cycle without touching the heap.",
        output: "stack[count] = 43",
      },
      {
        lineIndex: 3,
        title: "Pointer dereference write",
        description: "Mutating user.id follows the 0x7A40 reference to patch the property field on the heap.",
        output: "heap[@0x7A40].id = 101",
      },
    ],
  },
  {
    id: "control-flow",
    index: "02",
    name: "Control Flow & Logic",
    shortTitle: "Control Flow",
    category: "Logic",
    track: "execution",
    subsystem: "Ignition Bytecode Branching",
    tagline: "Condition evaluations drive Ignition jump offsets in the accumulator register.",
    detail: "JumpIfFalse bytecode offsets",
    url: "https://control-flow-ruby.vercel.app",
    tokenAccent: "var(--color-mod-control)",
    tokenBg: "var(--color-mod-control-bg)",
    codeLines: [
      "const score = 85;",
      "if (score >= 80) {",
      "  awardBadge('Mastery');",
      "} else {",
      "  retryExam();",
      "}",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Load register value",
        description: "V8 loads constant 85 into score inside the active bytecode frame.",
        output: "acc = 85",
      },
      {
        lineIndex: 1,
        title: "Evaluate TestGreaterThanOrEqual",
        description: "Ignition compares 85 >= 80 in the accumulator and yields true without jumping to else.",
        output: "branch: true (enter if)",
      },
      {
        lineIndex: 2,
        title: "Execute hot true path",
        description: "Execution enters the consequent block and invokes awardBadge('Mastery').",
        output: "call awardBadge('Mastery')",
      },
      {
        lineIndex: 5,
        title: "Skip dead else branch",
        description: "Control jumps over lines 4–5 directly to the closing instruction.",
        output: "retryExam skipped",
      },
    ],
  },
  {
    id: "functions-scope",
    index: "03",
    name: "Functions & Scope Chains",
    shortTitle: "Closures",
    category: "Scope",
    track: "execution",
    subsystem: "Lexical Scope Environments",
    tagline: "Inner functions capture outer bindings into heap-persisted closure contexts.",
    detail: "Retained lexical contexts",
    url: "https://functions-scope.vercel.app/",
    tokenAccent: "var(--color-mod-closures)",
    tokenBg: "var(--color-mod-closures-bg)",
    codeLines: [
      "function createCounter() {",
      "  let total = 0;",
      "  return () => ++total;",
      "}",
      "const next = createCounter();",
      "next(); next();",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Define factory scope",
        description: "Declaring createCounter registers a callable function object with outer Global reference.",
        output: "scope[Global].createCounter",
      },
      {
        lineIndex: 1,
        title: "Promote captured binding",
        description: "Because the arrow closure captures total, V8 allocates total inside a heap Context cell.",
        output: "context[@0x3C08].total = 0",
      },
      {
        lineIndex: 4,
        title: "Pop outer frame, retain state",
        description: "createCounter() returns and pops its stack frame while next retains the heap link.",
        output: "next.[[Scope]] -> @0x3C08",
      },
      {
        lineIndex: 5,
        title: "Mutate preserved counter",
        description: "Two successive calls resolve total through [[Scope]], advancing 0 to 1 and then 2.",
        output: "total: 0 -> 1 -> 2",
      },
    ],
  },
  {
    id: "arrays-iteration",
    index: "04",
    name: "Arrays & Iteration",
    shortTitle: "Packed Arrays",
    category: "Data",
    track: "memory",
    subsystem: "V8 Packed Smi Elements",
    tagline: "Dense integer arrays execute inside contiguous slots without unboxing overhead.",
    detail: "PACKED_SMI_ELEMENTS",
    url: "https://arrays-iteration.vercel.app/",
    tokenAccent: "var(--color-mod-arrays)",
    tokenBg: "var(--color-mod-arrays-bg)",
    codeLines: [
      "const scores = [10, 20, 30];",
      "const doubled = scores.map((n) => n * 2);",
      "scores.push(40);",
      "doubled.length;",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Allocate contiguous buffer",
        description: "scores occupies three adjacent 32-bit slots tagged as PACKED_SMI_ELEMENTS.",
        output: "scores = [10, 20, 30]",
      },
      {
        lineIndex: 1,
        title: "Allocate transformed array",
        description: "Mapping emits a parallel dense array [20, 40, 60] without mutating source indices.",
        output: "doubled = [20, 40, 60]",
      },
      {
        lineIndex: 2,
        title: "Amortized push append",
        description: "push(40) appends into spare backing capacity at index 3 while preserving SMI kind.",
        output: "scores = [10, 20, 30, 40]",
      },
      {
        lineIndex: 3,
        title: "Constant-time header read",
        description: "doubled.length reads the array descriptor directly in O(1) time.",
        output: "length => 3",
      },
    ],
  },
  {
    id: "objects-maps",
    index: "05",
    name: "Objects & Hidden Classes",
    shortTitle: "Hidden Maps",
    category: "Objects",
    track: "memory",
    subsystem: "TurboFan Shapes & Inline Caches",
    tagline: "Deterministic property order lets V8 reuse hidden classes and inline caches.",
    detail: "Map transition tree & IC",
    url: "https://objects-maps.vercel.app/",
    tokenAccent: "var(--color-mod-objects)",
    tokenBg: "var(--color-mod-objects-bg)",
    codeLines: [
      "const point = {};",
      "point.x = 10;",
      "point.y = 20;",
      "const sum = point.x + point.y;",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Root Map0 initialized",
        description: "Empty literal starts at Map0 with zero property descriptors.",
        output: "point.[[Map]] = Map0 {}",
      },
      {
        lineIndex: 1,
        title: "Transition to Map1 {x}",
        description: "Adding x forks Map1 storing x at field offset 0.",
        output: "Map0 -> Map1 { x: @0 }",
      },
      {
        lineIndex: 2,
        title: "Transition to Map2 {x, y}",
        description: "Adding y transitions to Map2 so sibling points in the same order hit one monomorphic IC.",
        output: "Map1 -> Map2 { x: @0, y: @1 }",
      },
      {
        lineIndex: 3,
        title: "Monomorphic IC offset read",
        description: "Reading point.x and point.y skips hash lookup and reads offsets @0 + @1 directly.",
        output: "IC hit => 10 + 20 = 30",
      },
    ],
  },
  {
    id: "async-event-loop",
    index: "06",
    name: "The Event Loop & Concurrency",
    shortTitle: "Event Loop",
    category: "Async",
    track: "runtime",
    subsystem: "Microtask Drain vs Task Queue",
    tagline: "Microtasks drain completely after every call stack turn before any timer runs.",
    detail: "Promise checkpoint priority",
    url: "https://async-event-loop.vercel.app/",
    tokenAccent: "var(--color-mod-async)",
    tokenBg: "var(--color-mod-async-bg)",
    codeLines: [
      "log('1: sync start');",
      "setTimeout(() => log('2: timeout'), 0);",
      "Promise.resolve().then(() => log('3: microtask'));",
      "log('4: stack empty');",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Execute synchronous frame",
        description: "log('1: sync start') runs immediately on the Call Stack.",
        output: "stdout: 1: sync start",
      },
      {
        lineIndex: 1,
        title: "Queue macrotask timer",
        description: "setTimeout hands its callback to host timers, enqueueing inside the Task Queue.",
        output: "macrotask <= [log('2')]",
      },
      {
        lineIndex: 2,
        title: "Queue high-priority microtask",
        description: "Promise.then enters the Microtask checkpoint queue ahead of pending timers.",
        output: "microtask <= [log('3')]",
      },
      {
        lineIndex: 3,
        title: "Drain microtasks before next tick",
        description: "After line 4 finishes the stack, log('3') drains completely before setTimeout log('2').",
        output: "order: 1 -> 4 -> 3 -> 2",
      },
    ],
  },
  {
    id: "dom-apis",
    index: "07",
    name: "DOM & Browser Rendering",
    shortTitle: "DOM Pipeline",
    category: "Browser",
    track: "runtime",
    subsystem: "Blink Style, Layout & Compositor",
    tagline: "Compositor transforms move layers on the GPU while skipping layout reflow.",
    detail: "GPU layer vs full reflow",
    url: "https://dom-apis.vercel.app/",
    tokenAccent: "var(--color-mod-dom)",
    tokenBg: "var(--color-mod-dom-bg)",
    codeLines: [
      "const card = querySelector('#card');",
      "card.classList.add('active');",
      "card.style.transform = 'translateY(-4px)';",
      "requestAnimationFrame(flushPaint);",
    ],
    explanationSteps: [
      {
        lineIndex: 0,
        title: "Resolve C++ DOM wrapper",
        description: "V8 fetches the Blink Node handle wrapped across the DOM binding layer.",
        output: "wrapper -> DOMNode(#card)",
      },
      {
        lineIndex: 1,
        title: "Flag style invalidation",
        description: "Mutating classList schedules a scoped CSS rule match before the next frame.",
        output: "blink: StyleDirty",
      },
      {
        lineIndex: 2,
        title: "Promote to GPU compositor",
        description: "Updating transform skips geometric Layout and Paint, compositing straight on the GPU.",
        output: "skip Layout & Paint (GPU)",
      },
      {
        lineIndex: 3,
        title: "Commit synced v-sync frame",
        description: "Changes flush cleanly inside the 16.6ms v-sync budget before display scanout.",
        output: "frame committed < 4ms",
      },
    ],
  },
];
