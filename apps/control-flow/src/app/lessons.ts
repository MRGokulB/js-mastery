export const chapters = [
  ["branches", "If and else"],
  ["levels", "Else if"],
  ["tree", "Syntax tree"],
  ["truth", "Truthy and falsy"],
  ["equality", "Equality"],
  ["short", "Short-circuiting"],
  ["defaults", "Default values"],
  ["ternary", "Ternary"],
  ["switch", "Switch"],
  ["guards", "Early returns"],
  ["loops", "Loops"],
  ["sandbox", "Logic sandbox"],
  ["quiz", "Quiz"],
] as const;

export type Chapter = (typeof chapters)[number][0];
export type TicketState = {
  position: number;
  count: number;
  processed: number;
  stopped: boolean;
};
export type Frame = [line: number, note: string, output?: string, tickets?: TicketState];
export type Example = {
  title: string;
  goal: string;
  code: string[];
  test: string;
  pass: boolean;
  frames: Frame[];
};

// Each token represents a fresh literal, including separate array and object references.
export const literals = [
  "0",
  '"0"',
  '""',
  '"JS"',
  "false",
  "true",
  "null",
  "undefined",
  "NaN",
  "[]",
  "{}",
  "0n",
  "-0",
  "1",
  '"1"',
];
function value(token: string): unknown {
  if (token === "undefined") return undefined;
  if (token === "NaN") return NaN;
  if (token === "0n") return BigInt(0);
  return JSON.parse(token);
}
export const operators = ["===", "==", "!==", "&&", "||", "??"];
export function compare(a: string, op: string, b: string) {
  const left = value(a);
  const right = value(b);
  switch (op) {
    case "===":
      return left === right;
    case "==":
      return left == right;
    case "!==":
      return left !== right;
    default:
      throw new Error("Unknown comparison");
  }
}

export function expression(a: string, op: string, b: string): Example {
  const test = a + " " + op + " " + b;
  const title = "Wire your own gate";
  const goal = "Pick two values and an operator. Which value will JavaScript return?";
  const code = ["const result = " + test + ";", "console.log(result);"];
  if (["&&", "||", "??"].includes(op)) {
    const x = value(a);
    const keep = op === "??" ? x != null : op === "&&" ? !x : !!x;
    const result = keep ? a : b;
    const rule =
      op === "??"
        ? "Only null and undefined trigger the fallback."
        : op === "&&"
          ? "A falsy left operand stops &&."
          : "A truthy left operand stops ||.";
    return {
      title,
      goal,
      code,
      test,

      pass: keep,
      frames: [
        [
          0,
          rule +
            " " +
            (keep ? "JavaScript skips the right side." : "JavaScript evaluates the right side."),
        ],
        [
          1,
          "The result is the " + (keep ? "left" : "right") + " operand, with its original type.",
          result,
        ],
      ],
    };
  }
  const pass = compare(a, op, b);
  const rule =
    a === "NaN" || b === "NaN"
      ? "NaN compares unequal even to itself."
      : (a === "[]" || a === "{}") && a === b
        ? "Each literal creates a separate object."
        : op === "=="
          ? "Loose equality can convert types before comparing."
          : op === "!=="
            ? "Strict inequality checks whether the operands differ in type or value."
            : "Strict equality compares without converting types.";
  return {
    title,
    goal,
    code,
    test,

    pass,
    frames: [
      [0, rule],
      [1, "This comparison returns the Boolean " + pass + ".", String(pass)],
    ],
  };
}

export const settings: Record<Chapter, string[]> = {
  branches: [],
  levels: ["85", "50", "35"],
  loops: ["Collect all", "continue", "break"],
  tree: ["85", "62"],
  truth: literals,
  equality: ['"0" vs 0', "false vs 0", "null vs undefined", "[] vs []", "NaN vs NaN", "1 vs 1"],
  short: ["Signed out", "Signed in"],
  defaults: ["0", "1", "5", "null", "undefined", "10"],
  ternary: ["Free", "Plus"],
  switch: ["A", "B", "Other"],
  guards: ["Visitor", "Reader", "Editor"],
  sandbox: [],
  quiz: [],
};
export const medalRules = [
  { name: "Gold", minimum: 80 },
  { name: "Silver", minimum: 50 },
] as const;

export function medalOrder(swapped: boolean) {
  const [gold, silver] = medalRules;
  return swapped ? [silver, gold] : [gold, silver];
}
function medals(score: number, swapped: boolean): Example {
  const [first, second] = medalOrder(swapped);
  const firstMatch = score >= first.minimum;
  const secondMatch = score >= second.minimum;
  const winner = firstMatch ? first.name : secondMatch ? second.name : "Bronze";
  const frames: Frame[] = [
    [
      1,
      score +
        " ≥ " +
        first.minimum +
        " is " +
        firstMatch +
        ". " +
        (firstMatch ? "Take " + first.name + " and skip the other checks." : "Try the next gate."),
    ],
  ];
  if (!firstMatch)
    frames.push([
      3,
      score +
        " ≥ " +
        second.minimum +
        " is " +
        secondMatch +
        ". " +
        (secondMatch ? "This gate wins." : "Neither gate opened. Use the final else."),
    ]);
  frames.push([
    firstMatch ? 2 : secondMatch ? 4 : 6,
    firstMatch && secondMatch
      ? score +
        " clears both gates. " +
        first.name +
        " wins because JavaScript stops at the first match."
      : winner === "Bronze"
        ? "Bronze is the fallback when both checks fail."
        : "Only the " + winner + " gate accepts this score.",
    winner,
  ]);
  return {
    title: "Pick a medal",
    goal: "Can 85 win Silver? Swap the gates to see which check runs first.",
    code: [
      "const score = " + score + ";",
      "if (score >= " + first.minimum + ")",
      '  console.log("' + first.name + '");',
      "else if (score >= " + second.minimum + ")",
      '  console.log("' + second.name + '");',
      "else",
      '  console.log("Bronze");',
    ],
    test: String(score),
    pass: firstMatch,
    frames,
  };
}

export const ticketCount = 5;
// Record the loop state beside each executed line so scrubbing never needs to
// guess which iteration is on screen from the text or the line number.
function ticketRun(mode: number, jam: number): Example {
  const hasJam = mode !== 0;
  const keyword = mode === 1 ? "continue" : "break";
  const code = [
    "let tickets = 0;",
    "for (let i = 1; i <= " + ticketCount + "; i++) {",
    ...(hasJam ? ["  if (i === " + jam + ") " + keyword + ";"] : []),
    "  tickets++;",
    "}",
    "console.log(tickets);",
  ];
  const frames: Frame[] = [];
  let count = 0,
    processed = 0,
    position = 0,
    stopped = false;
  function record(line: number, note: string, output?: string) {
    frames.push([line, note, output, { position, count, processed, stopped }]);
  }
  record(
    0,
    "Start with an empty tray. " +
      (hasJam ? "Ticket " + jam + " will jam." : "The machine will collect every ticket."),
  );
  for (position = 1; position <= ticketCount; position++) {
    record(
      1,
      (position === 1 ? "Start at i = 1. " : "i++ moves to ticket " + position + ". ") +
        position +
        " ≤ " +
        ticketCount +
        " is true.",
    );
    if (hasJam && position !== jam) {
      record(2, position + " === " + jam + " is false. This ticket can go through.");
    }
    processed = position;
    if (hasJam && position === jam) {
      stopped = mode === 2;
      record(
        2,
        stopped
          ? "break exits the loop at ticket " + jam + ". No more tickets can enter the tray."
          : "continue skips ticket " + jam + " and goes straight to i++.",
      );
      if (stopped) break;
      continue;
    }
    count++;
    record(
      hasJam ? 3 : 2,
      "Collect ticket " +
        position +
        ". The tray now holds " +
        count +
        (count === 1 ? " ticket." : " tickets."),
    );
  }
  if (!stopped) record(1, "i++ takes i to " + position + ". The test fails, so there’s no next pass.");
  record(
    code.length - 1,
    "Collected " +
      count +
      " of " +
      ticketCount +
      ". " +
      (hasJam
        ? "Move the jam or switch instructions to try another run."
        : "Tap a ticket to jam the machine."),
    String(count),
  );
  return {
    title: "The ticket run",
    goal: "Tap a ticket to jam it. Will the machine skip one ticket or stop the whole run?",
    code,
    test: "i <= " + ticketCount,
    pass: !stopped,
    frames,
  };
}

export function example(
  chapter: Exclude<Chapter, "quiz" | "sandbox">,
  mode: number,
  alternate: boolean,
  score: number,
  jam = 3,
): Example {
  switch (chapter) {
    case "levels":
      return medals(Number(settings.levels[mode]), alternate);
    case "loops":
      return ticketRun(mode, jam);
    case "branches":
    case "tree": {
      const tree = chapter === "tree";
      const n = tree ? Number(settings.tree[mode]) : score;
      const pass = n >= 80;
      const output = pass ? "Badge" : "Retry";
      const test = n + " >= 80";
      const result: Frame = [
        pass ? 2 : 4,
        tree
          ? "Both branches exist in the syntax tree. Only the " +
            (pass ? "consequent" : "alternate") +
            " runs this time."
          : "Only the " +
            (pass ? "if" : "else") +
            " block runs. Try a score of " +
            (pass ? "79" : "80") +
            " to switch paths.",
        output,
      ];
      return {
        title: tree ? "Behind the gate" : "Midnight Arcade",
        goal: tree
          ? "Open the gate to see how a parser splits an if statement into a test and two possible actions."
          : "One last game. You need 80 points for a badge. Change the score and send it through the gate.",
        code: [
          "const score = " + n + ";",
          "if (score >= 80) {",
          '  console.log("Badge");',
          "} else {",
          '  console.log("Retry");',
          "}",
        ],
        test,

        pass,
        frames: [
          [
            0,
            tree
              ? "The declaration sets score before the if statement runs."
              : "The first line stores " + n + " in score. Now test it against the prize threshold.",
          ],
          [
            1,
            tree
              ? "The test is a comparison. Its result selects the consequent when true and the alternate when false."
              : test +
                " is " +
                pass +
                ". " +
                (pass ? "The if block runs next." : "Execution jumps past the if block to else."),
          ],
          result,
        ],
      };
    }
    case "truth": {
      const a = literals[mode];
      const pass = Boolean(value(a));
      return {
        title: "Token or trick?",
        goal: 'The slot only checks if (x). Can you get in with a zero? Try 0, then "0".',
        code: [
          "const x = " + a + ";",
          "if (x) {",
          '  console.log("Yes");',
          "} else {",
          '  console.log("No");',
          "}",
        ],
        test: "Boolean(" + a + ")",
        pass,

        frames: [
          [
            1,
            (a === "[]" || a === "{}"
              ? "Objects and arrays are truthy, even when empty."
              : a === '"0"'
                ? "A nonempty string is truthy, even if it contains a zero."
                : a + " is " + (pass ? "truthy." : "falsy.")) + " The test leaves x unchanged.",
          ],
          [
            pass ? 2 : 4,
            "The " + (pass ? "if" : "else") + " block runs. Try false, 0n, NaN or an empty string.",
            pass ? "Yes" : "No",
          ],
        ],
      };
    }
    case "equality": {
      const [a, b] = settings.equality[mode].split(" vs ");
      const op = alternate ? "==" : "===";
      const data = expression(a, op, b);
      const why = [
        "Loose equality converts the string to the number 0.",
        "Loose equality converts false to the number 0.",
        "Loose equality treats null and undefined as equal to each other.",
        "Two array literals always create distinct references.",
        "NaN compares unequal to itself with either operator.",
        "Both operands are the number 1.",
      ][mode];
      return {
        ...data,
        title: "Match the tokens",
        goal: "Two tokens look alike. Try both scanners and see which one accepts the pair.",
        frames: [
          [0, data.frames[0][1]],
          [
            1,
            !alternate && mode < 3
              ? "The types differ. Strict equality returns false without converting either operand."
              : why,
            String(data.pass),
          ],
        ],
      };
    }
    case "short": {
      const signed = mode === 1;
      const op = alternate ? "||" : "&&";
      const call = alternate ? !signed : signed;
      const label = alternate ? "Sign in" : "Welcome";
      const result = call ? label : String(signed);
      return {
        title: "Power the sign",
        goal: "The sign lights only if show() runs. Switch the operator or sign in to reroute the power.",
        code: [
          "const signedIn = " + signed + ";",
          'const show = () => "' + label + '";',
          "const text = signedIn " + op + " show();",
          "console.log(text);",
        ],
        test: String(signed) + " " + op + " show()",
        pass: call,

        frames: [
          [
            2,
            (alternate
              ? "|| stops at the first truthy operand."
              : "&& stops at the first falsy operand.") +
              " Here, signedIn is " +
              signed +
              ".",
          ],
          ...(call
            ? [
                [
                  1,
                  "The left value didn’t settle the result, so show() runs and returns a string.",
                ] as Frame,
              ]
            : []),
          [
            3,
            call
              ? "The result is the string returned by show()."
              : "The call was skipped. The expression kept the left operand.",
            result,
          ],
        ],
      };
    }
    case "defaults": {
      const a = settings.defaults[mode],
        op = alternate ? "||" : "??";
      const data = expression(a, op, "10");
      return {
        ...data,
        title: "The mute button",
        goal: "A volume of 0 means silence. Try both ways to supply a default of 10.",
        code: [
          "const volume = " + a + ";",
          "const level = volume " + op + " 10;",
          "console.log(level);",
        ],

        frames: [
          [1, data.frames[0][1]],
          [
            2,
            data.pass ? "The original value survives." : "The fallback replaces " + a + ".",
            data.pass ? a : "10",
          ],
        ],
      };
    }
    case "ternary": {
      const pass = mode === 1;
      const label = pass ? "Premium" : "Basic";
      return {
        title: "Print a pass",
        goal: "Pick a plan. Print the same pass with an if statement or a one-line choice.",
        code: alternate
          ? [
              "const plus = " + pass + ";",
              "let label;",
              "if (plus) {",
              '  label = "Premium";',
              "} else {",
              '  label = "Basic";',
              "}",
              "console.log(label);",
            ]
          : [
              "const plus = " + pass + ";",
              "const label = plus",
              '  ? "Premium"',
              '  : "Basic";',
              "console.log(label);",
            ],
        test: "plus → " + pass,

        pass,
        frames: [
          [
            alternate ? 2 : 1,
            "The input plus is " +
              pass +
              ". " +
              (alternate
                ? "A statement controls which assignment runs."
                : "The expression produces one value."),
          ],
          [
            alternate ? (pass ? 3 : 5) : pass ? 2 : 3,
            "Only the selected expression runs. Its value becomes label.",
          ],
          [alternate ? 7 : 4, "Both versions print the same label for the same input.", label],
        ],
      };
    }
    case "switch": {
      const key = settings.switch[mode];
      const pass = mode === 0;
      const first = pass ? 1 : mode === 1 ? 2 : 3;
      return {
        title: "One press, two prizes?",
        goal: "The prize dispenser has a faulty stop. Press A with and without break.",
        code: [
          'switch ("' + key + '") {',
          '  case "A": console.log(1);' + (alternate ? "" : " break;"),
          '  case "B": console.log(2); break;',
          "  default: console.log(0);",
          "}",
        ],
        test: '"' + key + '" === "A"',
        pass,

        frames: [
          [0, "A switch looks for a strict match. The matching case starts the dispenser."],
          [
            first,
            pass
              ? alternate
                ? "Case A prints 1. Without break, execution continues."
                : "Case A prints 1. The break exits the switch."
              : mode === 1
                ? "Case B matches and prints 2. Its break exits the switch."
                : "No case matched, so default runs.",
            String([1, 2, 0][mode]),
          ],
          ...(pass && alternate
            ? [
                [
                  2,
                  "Case B runs without another comparison. Its break stops the fall-through.",
                  "1  2",
                ] as Frame,
              ]
            : []),
        ],
      };
    }
    case "guards": {
      const isGuest = mode === 0,
        allowed = mode === 2;
      const role = ["null", '"reader"', '"editor"'][mode];
      const result = allowed ? "Edit" : isGuest ? "Sign in" : "Read";
      return {
        title: "Staff only",
        goal: "Who can edit the scoreboard? Each guard can end the check before the next door.",
        code: [
          "function open(role) {",
          '  if (!role) return "Sign in";',
          '  if (role !== "editor")',
          '    return "Read";',
          '  return "Edit";',
          "}",
          "console.log(open(" + role + "));",
        ],
        test: "!" + role,
        pass: isGuest,

        frames: [
          [
            1,
            isGuest
              ? "The role is null. This guard returns immediately."
              : "The role is present. Continue to the permission check.",
          ],
          ...(!isGuest
            ? [
                [
                  2,
                  allowed
                    ? "The editor passes the second guard."
                    : "The reader must return before the edit code.",
                ] as Frame,
                [allowed ? 4 : 3, "The function returns " + result + " to the caller."] as Frame,
              ]
            : []),
          [6, "The caller prints the returned string. No later return can overwrite it.", result],
        ],
      };
    }
  }
}
