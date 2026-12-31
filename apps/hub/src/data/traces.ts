import { V8_MODULE_SYSTEMS } from "./modules";

// Each frame is the observable state after the highlighted line runs.
// A callback may visit a line again or run long after it was registered.
export type Frame = {
  line: number;
  note: string;
  state: [string, string][];
  output?: string;
};
type Example = {
  name: string;
  topic: string;
  color: string;
  mark: string;
  goal: string;
  lines: string[];
  frames: Frame[];
  question: string;
  choices: string[];
  answer: number;
  deeper: string;
};

const examples: Record<string, Example> = {
  variables: {
    topic: "Variables & data types",
    name: "Variables",
    color: "#f97844",
    mark: "x = 2",
    goal: "What happens when you copy a number?",
    lines: ["let x = 2;", "let y = x;", "x = 5;", "console.log(y);"],
    frames: [
      {
        line: 1,
        note: "Give the number 2 a name. You can use x to read that number later.",
        state: [["x", "2"]],
      },
      {
        line: 2,
        note: "Read x and copy its current value into y. Each name now holds its own number.",
        state: [
          ["x", "2"],
          ["y", "2"],
        ],
      },
      {
        line: 3,
        note: "Assign a new number to x. Only the first box changes.",
        state: [
          ["x", "5"],
          ["y", "2"],
        ],
      },
      {
        line: 4,
        note: "The console prints 2. The assignment copied the value once. It didn’t create a lasting link between x and y.",
        state: [
          ["x", "5"],
          ["y", "2"],
        ],
        output: "2",
      },
    ],
    question: "What will console.log(y) print?",
    choices: ["5", "2", "undefined"],
    answer: 1,
    deeper: "Explore memory, declarations and type conversion.",
  },
  "control-flow": {
    topic: "Control flow & logic",
    name: "Control flow",
    color: "#ffbe38",
    mark: "if (…)",
    goal: "Is 8 enough to win?",
    lines: [
      "const score = 8;",
      "let result = 'Try again';",
      "if (score >= 8) {",
      "  result = 'Win';",
      "}",
      "console.log(result);",
    ],
    frames: [
      { line: 1, note: "The player scores 8 points.", state: [["score", "8"]] },
      {
        line: 2,
        note: "Start with a fallback result. It stays in place if the condition fails.",
        state: [
          ["score", "8"],
          ["result", "Try again"],
        ],
      },
      {
        line: 3,
        note: "The test asks whether 8 is greater than or equal to 8. Equality is enough.",
        state: [
          ["8 >= 8", "true"],
          ["result", "Try again"],
        ],
      },
      {
        line: 4,
        note: "The test passed, so the assignment inside the braces runs.",
        state: [
          ["branch", "taken"],
          ["result", "Win"],
        ],
      },
      {
        line: 6,
        note: "The winning message replaces the fallback. With a strict > check, a score of 8 would keep the fallback.",
        state: [
          ["score", "8"],
          ["result", "Win"],
        ],
        output: "Win",
      },
    ],
    question: "Which message reaches the console?",
    choices: ["Try again", "Both", "Win"],
    answer: 2,
    deeper: "Explore conditions, short circuits and equality.",
  },
  "functions-scope": {
    topic: "Functions & scope",
    name: "Closures",
    color: "#a796ed",
    mark: "fn()",
    goal: "How can a function remember a number?",
    lines: [
      "function counter() {",
      "  let n = 0;",
      "  return () => ++n;",
      "}",
      "const next = counter();",
      "next();",
      "console.log(next());",
    ],
    frames: [
      {
        line: 5,
        note: "Call counter once to make a new counter. The next two steps take place inside it.",
        state: [["call", "counter()"]],
      },
      { line: 2, note: "Create a local variable n, starting at zero.", state: [["n", "0"]] },
      {
        line: 3,
        note: "Return a function that can still reach n after counter finishes. This pairing is a closure.",
        state: [
          ["next", "() => ++n"],
          ["n", "0"],
        ],
      },
      {
        line: 6,
        note: "The first call to next increases n to 1. We ignore the return value, but the change sticks.",
        state: [
          ["next()", "1"],
          ["n", "1"],
        ],
      },
      {
        line: 7,
        note: "The second call updates the same n. Calling counter() again would create a separate counter.",
        state: [
          ["next()", "2"],
          ["n", "2"],
        ],
        output: "2",
      },
    ],
    question: "What does the second call return?",
    choices: ["2", "1", "0"],
    answer: 0,
    deeper: "Explore functions, hoisting and the scope chain.",
  },
  "arrays-iteration": {
    topic: "Arrays & iteration",
    name: "Arrays",
    color: "#62bcb5",
    mark: "[0, 1]",
    goal: "Does map change the original array?",
    lines: ["const a = [2, 3];", "const b = a.map(n => n * 2);", "a.push(4);", "console.log(b.length);"],
    frames: [
      { line: 1, note: "Start with two numbers in a.", state: [["a", "[2, 3]"]] },
      {
        line: 2,
        note: "map calls the function for each item. It puts the doubled numbers in a new array.",
        state: [
          ["a", "[2, 3]"],
          ["b", "[4, 6]"],
        ],
      },
      {
        line: 3,
        note: "push adds a third item to a. The array produced earlier is separate.",
        state: [
          ["a", "[2, 3, 4]"],
          ["b", "[4, 6]"],
        ],
      },
      {
        line: 4,
        note: "b still contains two numbers. To include the new item, run map again after the push.",
        state: [
          ["a", "[2, 3, 4]"],
          ["b", "[4, 6]"],
        ],
        output: "2",
      },
    ],
    question: "How many items are in b now?",
    choices: ["3", "2", "4"],
    answer: 1,
    deeper: "Explore array storage, iteration and transformations.",
  },
  "objects-maps": {
    topic: "Objects & maps",
    name: "Objects",
    color: "#ec91ab",
    mark: "{ id }",
    goal: "Can two names point to one object?",
    lines: ["const a = { x: 2 };", "const b = a;", "b.x = 7;", "console.log(a.x);"],
    frames: [
      {
        line: 1,
        note: "Create one object with a property named x.",
        state: [
          ["a", "→ object"],
          ["object", "{ x: 2 }"],
        ],
      },
      {
        line: 2,
        note: "Copy the reference. Both names now point to the same object.",
        state: [
          ["a, b", "→ object"],
          ["object", "{ x: 2 }"],
        ],
      },
      {
        line: 3,
        note: "Change the shared property through b. The names still refer to the original object.",
        state: [
          ["a, b", "→ object"],
          ["object", "{ x: 7 }"],
        ],
      },
      {
        line: 4,
        note: "Reading through a sees the change. A shallow copy such as { ...a } would give this example a separate object.",
        state: [
          ["a.x", "7"],
          ["b.x", "7"],
        ],
        output: "7",
      },
    ],
    question: "What will a.x read?",
    choices: ["2", "undefined", "7"],
    answer: 2,
    deeper: "Explore object references, copying and maps.",
  },
  "async-event-loop": {
    topic: "Async & the event loop",
    name: "Event loop",
    color: "#689fef",
    mark: "then()",
    goal: "Which runs first, a timer or a promise?",
    lines: [
      "const log = console.log;",
      "setTimeout(() => log('A'), 0);",
      "Promise.resolve()",
      "  .then(() => log('B'));",
      "log('C');",
    ],
    frames: [
      {
        line: 1,
        note: "Give console.log a shorter name so we can follow the order of the messages.",
        state: [["running", "script"]],
      },
      {
        line: 2,
        note: "A zero delay schedules A for a later task. It cannot interrupt this script.",
        state: [["timer", "A"]],
      },
      {
        line: 4,
        note: "The promise is already fulfilled. Its callback B joins the microtask queue.",
        state: [
          ["timer", "A"],
          ["microtask", "B"],
        ],
      },
      {
        line: 5,
        note: "The synchronous call prints C immediately. The script can now finish.",
        state: [
          ["timer", "A"],
          ["microtask", "B"],
        ],
        output: "C",
      },
      {
        line: 4,
        note: "At the end of the script the browser runs queued microtasks. B prints next.",
        state: [
          ["timer", "A"],
          ["microtask", "empty"],
        ],
        output: "C B",
      },
      {
        line: 2,
        note: "The timer callback runs in a later task, so A comes last even though it was scheduled first.",
        state: [
          ["timer", "done"],
          ["microtask", "empty"],
        ],
        output: "C B A",
      },
    ],
    question: "Which message comes last?",
    choices: ["A", "B", "C"],
    answer: 0,
    deeper: "Explore callback queues, promises and starvation.",
  },
  "dom-apis": {
    topic: "DOM & browser APIs",
    name: "The DOM",
    color: "#a0bf62",
    mark: "<div>",
    goal: "When does a change reach the page?",
    lines: [
      "const el = document",
      "  .createElement('p');",
      "el.textContent = 'Hello';",
      "document.body.append(el);",
      "el.textContent += '!';",
    ],
    frames: [
      {
        line: 2,
        note: "Create a paragraph in memory. It has no parent yet.",
        state: [
          ["element", "<p></p>"],
          ["page", "empty"],
        ],
      },
      {
        line: 3,
        note: "Set its text. The paragraph is still outside the page.",
        state: [
          ["element", "<p>Hello</p>"],
          ["page", "empty"],
        ],
      },
      {
        line: 4,
        note: "Attach it to the body. The text is now in the document, even if the browser hasn’t painted yet.",
        state: [
          ["element", "attached"],
          ["page", "Hello"],
        ],
      },
      {
        line: 5,
        note: "+= appends an exclamation mark. The browser can paint the final text in a single frame after the script finishes.",
        state: [
          ["element", "attached"],
          ["page", "Hello!"],
        ],
      },
    ],
    question: "What text is in the paragraph at the end?",
    choices: ["!", "Hello!", "Hello"],
    answer: 1,
    deeper: "Explore rendering, event bubbling and DOM updates.",
  },
};
export const lessons = V8_MODULE_SYSTEMS.map(({ id, index, url }) => ({
  id,
  index,
  url,
  ...examples[id],
}));
export type Lesson = (typeof lessons)[number];
