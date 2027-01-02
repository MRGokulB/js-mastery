import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Chapter } from "./lessons";

const tasks: Record<Exclude<Chapter, "quiz" | "branches">, [string, string[], number, string]> = {
  levels: [
    "What if the Silver test came first at 85?",
    ["Gold", "Silver", "Both"],
    1,
    "85 already passes the first check for 50. The rest of the chain gets skipped.",
  ],
  tree: [
    "Change the score. What stays the same?",
    ["The result", "The tree’s shape"],
    1,
    "The syntax describes both paths. Changing a value can change the path without changing the structure.",
  ],
  truth: [
    "Will an empty array open the gate?",
    ["Yes", "No"],
    0,
    "Even an empty array is an object. It counts as true in a condition.",
  ],
  equality: [
    "Can two fresh arrays match with ==?",
    ["Yes", "No"],
    1,
    "Each array has its own identity. Neither equality operator compares the contents of two objects.",
  ],
  short: [
    "Which operator skips show() when signed out?",
    ["||", "&&"],
    1,
    "false already settles the && expression. JavaScript returns it and skips the call.",
  ],
  defaults: [
    "Which operator keeps a volume of 0?",
    ["??", "||"],
    0,
    "?? falls back only for null or undefined. || also replaces 0, false and an empty string.",
  ],
  ternary: [
    "With plus set to false, which side prints?",
    ["After ?", "After :"],
    1,
    "The expression after the colon is chosen when the condition is falsy.",
  ],
  switch: [
    "No break after A. What does pressing B print?",
    ["1 then 2", "2", "0"],
    1,
    "Execution starts at B. Fall-through only goes forward.",
  ],
  guards: [
    "Can a visitor reach the editor check?",
    ["Yes", "No"],
    1,
    "The first return ends the call. No later check runs.",
  ],
  loops: [
    "Which instruction skips just the jammed ticket?",
    ["break", "continue"],
    1,
    "continue skips one pass and checks for another ticket. break stops the whole loop.",
  ],
  sandbox: [
    'What does "" || "JS" return?',
    ['""', "true", '"JS"'],
    2,
    "An empty string is falsy. The right operand becomes the result, with its original type.",
  ],
};
export function Challenge({
  slug,
  next,
}: {
  slug: Exclude<Chapter, "quiz" | "branches">;
  next: string;
}) {
  const [pick, set] = useState<number>();
  const [question, options, answer, why] = tasks[slug];
  return (
    <div className="try">
      <h2>{question}</h2>
      <div className="choices">
        {options.map((o, i) => (
          <button
            key={o}
            aria-pressed={pick === i}
            onClick={() => set(i)}
            data-result={pick === i ? (i === answer ? "correct" : "wrong") : ""}
          >
            {o}
          </button>
        ))}
      </div>
      <p role="status">
        {pick === undefined
          ? "Make a prediction, then try it above."
          : (pick === answer ? "Correct. " : "Try again. ") + why}
      </p>
      {pick === answer && (
        <a href={next}>
          Keep playing <ArrowRight size={18} />
        </a>
      )}
    </div>
  );
}

export function RepairGate({ next }: { next: string }) {
  const [rule, change] = useState(">");
  const cases = [79, 80, 81].map((n) => ({
    n,
    pass: rule === ">" ? n > 80 : rule === "===" ? n === 80 : n >= 80,
  }));
  const fixed = cases.every(({ n, pass }) => pass === n >= 80);
  return (
    <div className="try repair">
      <h2>Fix a faulty gate</h2>
      <p>This spare gate rejects a score of 80. Make it award a badge for every score from 80 up.</p>
      <label className="rule">
        score{" "}
        <select aria-label="Prize rule" value={rule} onChange={(e) => change(e.target.value)}>
          {[">", "===", ">="].map((op) => (
            <option key={op}>{op}</option>
          ))}
        </select>{" "}
        80
      </label>
      <div className="trials" key={rule}>
        {cases.map(({ n, pass }) => (
          <div key={n} data-ok={pass === n >= 80}>
            <small>{n} points</small>
            <b>{pass ? "Badge" : "Retry"}</b>
            <span>{pass === n >= 80 ? "✓" : "✕"}</span>
          </div>
        ))}
      </div>
      <p role="status">
        {fixed
          ? "Fixed. The equals sign includes 80 and the greater-than sign covers every higher score."
          : rule === ">"
            ? "80 is equal to 80. It can’t pass a strict greater-than test."
            : "Exactly 80 works now. What about 81?"}
      </p>
      {fixed && (
        <a href={next}>
          Keep playing <ArrowRight size={18} />
        </a>
      )}
    </div>
  );
}
