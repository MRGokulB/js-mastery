import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Skyline } from "./Arcade";
type Props = { finish: () => void };
const questions: [string, string, string[], number, string][] = [
  [
    "Which branch wins?",
    'if (80 >= 80) console.log("Badge");\nelse console.log("Retry");',
    ["Badge", "Retry", "Both"],
    0,
    "The >= test includes the boundary value.",
  ],
  [
    "Which value is falsy?",
    'if (x) console.log("yes");',
    ['"false"', "[]", "0n"],
    2,
    "A zero BigInt is falsy. A nonempty string and an array are truthy.",
  ],
  [
    "What gets printed?",
    'console.log("0" === 0);',
    ["true", "false", "undefined"],
    1,
    "Strict equality keeps the string and number distinct.",
  ],
  [
    "Does save run?",
    "const ready = false;\nready && save();",
    ["Yes", "No"],
    1,
    "The left operand is falsy, so && skips the right side.",
  ],
  [
    "What is the volume?",
    "const volume = 0 ?? 10;",
    ["0", "10", "null"],
    0,
    "Only null or undefined would select 10.",
  ],
  [
    "Which numbers print?",
    'switch ("A") {\n  case "A": console.log(1);\n  case "B": console.log(2);\n}',
    ["2", "1", "1 then 2"],
    2,
    "With no break between cases, execution falls through into case B.",
  ],
  [
    "What does open return?",
    'function open(user) {\n  if (!user) return "Wait";\n  return "Go";\n}\nopen(null);',
    ["Go", "Wait", "undefined"],
    1,
    "The guard returns immediately because null is falsy.",
  ],
];
export function Quiz({ finish }: Props) {
  const [n, setN] = useState(0),
    [pick, setPick] = useState<number | null>(null),
    [score, setScore] = useState(0);
  const done = n === questions.length;
  const [title, code, answers, correct, why] = questions[done ? 0 : n];
  return (
    <>
      <section className="copy">
        <h1>{done ? "Final score" : title}</h1>
        {done ? (
          <p className="goal">
            You answered {score} of {n} correctly.{" "}
            {score === n ? "Ready for functions and scope?" : "Revisit a chapter or try another round."}
          </p>
        ) : (
          <>
            <pre>{code}</pre>
            <div className="choices">
              {answers.map((a, i) => (
                <button
                  key={a}
                  disabled={pick !== null}
                  data-result={
                    pick === null ? "" : i === correct ? "correct" : i === pick ? "wrong" : ""
                  }
                  onClick={() => {
                    setPick(i);
                    if (i === correct) setScore(score + 1);
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      <section className="arcade scoreboard" aria-label="Arcade scoreboard">
        <Skyline />
        <strong role="status">
          {done
            ? "Game over"
            : pick === null
              ? "Round " + (n + 1) + " / " + questions.length
              : pick === correct
                ? "Correct"
                : "Not quite"}
        </strong>
        <div className="strips" aria-label={score + " correct"}>
          {questions.map((_, i) => (
            <span key={i} className={i < score ? "earned" : ""}>
              ★
            </span>
          ))}
        </div>
        <b>
          {score} / {questions.length}
        </b>
        {done ? (
          <button
            className="primary"
            onClick={() => {
              setN(0);
              setScore(0);
              setPick(null);
            }}
          >
            Try again <RotateCcw size={17} />
          </button>
        ) : (
          <button
            className="primary"
            disabled={pick === null}
            onClick={() => {
              if (n + 1 === questions.length) finish();
              setN(n + 1);
              setPick(null);
            }}
          >
            {n === questions.length - 1 ? "See score" : "Next question"} <ArrowRight size={17} />
          </button>
        )}
      </section>
      <div className="note" role="status">
        <p>
          {done
            ? "You can return to any chapter from the menu."
            : pick === null
              ? "Pick an answer to see why it works."
              : (pick === correct ? "Correct. " : "The answer is " + answers[correct] + ". ") + why}
        </p>
      </div>
    </>
  );
}
