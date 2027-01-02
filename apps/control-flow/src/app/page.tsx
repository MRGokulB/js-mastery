"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  List,
  RotateCcw,
  Sun,
  Moon,
  X,
  Check,
  CornerDownLeft,
  Play,
  Pause,
  HelpCircle,
} from "lucide-react";
import { chapters, settings, example, expression, literals, operators, type Chapter } from "./lessons";
import Stage from "./Stage";
import { Challenge, RepairGate } from "./Challenge";
import { Quiz } from "./Quiz";
const hub = process.env.NEXT_PUBLIC_JS_HUB_URL || "https://hub-bay-six-16.vercel.app/";
const nextSite = "https://functions-scope.vercel.app/";
const id = (n: number) => "#scene-" + chapters[n][0];
const number = (n: number) => String(n + 1).padStart(2, "0");
const progressKey = "js-control-explored-v1";
function subscribe(fn: () => void) {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
}
function current() {
  return Math.max(
    0,
    chapters.findIndex(([key]) => ["#scene-" + key, "#" + key].includes(location.hash)),
  );
}
function Header({ active, seen }: { active: number; seen: string[] }) {
  const menu = useRef<HTMLDialogElement>(null),
    help = useRef<HTMLDialogElement>(null);
  function theme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }
  return (
    <header>
      <a className="brand" href={hub} title="Back to JavaScript Universe">
        <Image src="/icon.svg" alt="" width={39} height={39} unoptimized loading="eager" />
        JavaScript Universe
      </a>
      {active !== 0 && <span className="crumb">Control flow &amp; logic</span>}
      <nav aria-label="Lesson tools">
        <button className="menu" onClick={() => menu.current?.showModal()} aria-label="Chapters">
          <List size={19} />
          <span>Chapters</span>
        </button>
        <button onClick={() => help.current?.showModal()} aria-label="How to use">
          <HelpCircle size={20} />
        </button>
        <button onClick={theme} aria-label="Toggle theme">
          <Moon className="moon" size={20} />
          <Sun className="sun" size={20} />
        </button>
      </nav>
      <dialog ref={menu} aria-label="Chapters">
        <div className="dialogTitle">
          <h2>Control flow &amp; logic</h2>
          <button onClick={() => menu.current?.close()} aria-label="Close">
            <X />
          </button>
        </div>
        <p>
          {seen.length} of {chapters.length} explored
        </p>
        {chapters.map(([key, name], i) => (
          <a
            className="chapter"
            key={key}
            href={id(i)}
            aria-current={i === active ? "step" : undefined}
            onClick={() => menu.current?.close()}
          >
            <small>{number(i)}</small>
            {name}
            {seen.includes(key) ? <Check size={16} aria-label="Explored" /> : <ChevronRight size={16} />}
          </a>
        ))}
        <a className="chapter" href={nextSite}>
          Next lesson · Functions and scope <ArrowUpRight size={17} />
        </a>
      </dialog>
      <dialog ref={help} aria-label="How to use">
        <div className="dialogTitle">
          <h2>Playing the arcade</h2>
          <button aria-label="Close" onClick={() => help.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Change an input to see the rules in action. Press Play to run the example, or use the left and
          right arrows to step through it.
        </p>
        <p>
          Follow the highlighted line below the scene. The output shows what the program has printed so
          far.
        </p>
        <p>
          Open Chapters to jump straight to the logic sandbox or quiz. Your explored chapters are saved
          on this device when storage is available.
        </p>
        <button className="primary" onClick={() => help.current?.close()}>
          Got it <Check size={18} />
        </button>
      </dialog>
    </header>
  );
}
function syntax(line: string) {
  return line
    .split(
      /("[^"]*"|\b(?:if|else|let|const|true|false|null|undefined|NaN|console|log|for|continue|switch|case|break|default|return|function)\b|\b\d+n?\b)/g,
    )
    .map((token, i) =>
      i % 2 ? (
        <span key={i} className={/^\d/.test(token) ? "num" : token.startsWith('"') ? "str" : "kw"}>
          {token}
        </span>
      ) : (
        token
      ),
    );
}

const toggles: Partial<Record<Chapter, string[]>> = {
  equality: ["===", "=="],
  short: ["&&", "||"],
  defaults: ["??", "||"],
  ternary: ["Ternary", "If / else"],
  switch: ["With break", "No break"],
};
function Select({
  name,
  values,
  selected,
  change,
}: {
  name: string;
  values: string[];
  selected: string;
  change: (v: string) => void;
}) {
  return (
    <select aria-label={name} value={selected} onChange={(e) => change(e.target.value)}>
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}

function Trace({
  slug,
  finish,
  next,
}: {
  slug: Exclude<Chapter, "quiz">;
  finish: () => void;
  next: string;
}) {
  const start = slug === "branches" ? 1 : 0;
  const [step, setStep] = useState(start);
  const [playing, play] = useState(false);
  const [delay, speed] = useState(2050);
  const [score, setScore] = useState(85);
  const [mode, setMode] = useState(0);
  const [jam, setJam] = useState(3);
  const [other, setOther] = useState(false);
  const [a, left] = useState('"0"'),
    [b, right] = useState("0"),
    [op, operator] = useState("===");
  const data = slug === "sandbox" ? expression(a, op, b) : example(slug, mode, other, score, jam);
  const { title, goal, code, frames } = data;
  const [line, note, output, ticket] = frames[step];
  // Linger on the jam, then let the remaining tickets move through the machine.
  const interval = ticket && !(mode && ticket.position === jam && line === 2) ? delay * 0.36 : delay;
  const last = frames.length - 1;
  const options = settings[slug],
    pair = toggles[slug];
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const following = Math.min(step + 1, last);
      setStep(following);
      if (following === last) {
        play(false);
        finish();
      }
    }, interval);
    return () => clearTimeout(timer);
  }, [interval, playing, step, last, finish, jam, mode]);
  function go(i: number) {
    play(false);
    setStep(i);
    if (i === last) finish();
  }
  function selectMode(i: number) {
    if (slug === "loops" && step === last) {
      // Preserve the finished run so break and continue can be compared instantly.
      setMode(i);
      setStep(example("loops", i, other, score, jam).frames.length - 1);
      play(false);
      return;
    }
    change(() => setMode(i));
  }
  function change(action: () => void) {
    play(false);
    action();
    setStep(start);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const n = Math.min(last, Math.max(0, step + (e.key === "ArrowLeft" ? -1 : 1)));
      play(false);
      setStep(n);
      if (n === last) finish();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [finish, last, step]);
  return (
    <>
      <div className="game">
        <div className="mast">
          <div>
            <h1>{title}</h1>
            <p className="goal">{goal}</p>
          </div>
          <div className="modes">
            {slug === "branches" && (
              <label className="score">
                Score
                <input
                  aria-label="Score"
                  type="range"
                  min={0}
                  max={100}
                  value={score}
                  onChange={(e) => change(() => setScore(+e.target.value))}
                />
                <output>{score}</output>
              </label>
            )}
            {slug === "sandbox" && (
              <>
                <Select
                  name="Left operand"
                  values={literals}
                  selected={a}
                  change={(v) => change(() => left(v))}
                />
                <Select
                  name="Operator"
                  values={operators}
                  selected={op}
                  change={(v) => change(() => operator(v))}
                />
                <Select
                  name="Right operand"
                  values={literals}
                  selected={b}
                  change={(v) => change(() => right(v))}
                />
              </>
            )}
            {slug === "branches" && (
              <div className="presets">
                {[79, 80, 100].map((v) => (
                  <button key={v} aria-pressed={v === score} onClick={() => change(() => setScore(v))}>
                    {v}
                  </button>
                ))}
              </div>
            )}
            {(slug === "tree" || slug === "levels") && <span>Score</span>}
            {options.length > 4 ? (
              <Select
                name="Example value"
                values={options}
                selected={options[mode]}
                change={(v) => change(() => setMode(options.indexOf(v)))}
              />
            ) : (
              options.map((v, i) => (
                <button key={v} aria-pressed={mode === i} onClick={() => selectMode(i)}>
                  {v}
                </button>
              ))
            )}
            {pair && (
              <div className="toggle">
                {pair.map((key, i) => (
                  <button
                    key={key}
                    aria-pressed={other === (i === 1)}
                    onClick={() => change(() => setOther(i === 1))}
                  >
                    {key}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <Stage
          jam={jam}
          swap={() => {
            setOther(!other);
            setStep(0);
            play(true);
          }}
          changeJam={(i) => {
            const instruction = mode || 1;
            const run = example("loops", instruction, other, score, i);
            const jammed = run.frames.findIndex(
              ([line, , , state]) => line === 2 && state?.position === i,
            );
            setJam(i);
            setMode(instruction);
            setStep(Math.max(0, jammed));
            play(true);
          }}
          slug={slug}
          data={data}
          score={score}
          step={step}
          mode={mode}
          other={other}
        />
        <div className="transport">
          <div className="actions">
            <button
              className="primary"
              onClick={() => {
                if (!playing && step === last) setStep(0);
                play(!playing);
              }}
            >
              {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
              {playing ? "Pause" : step === last ? "Replay" : "Play"}
            </button>
            <button title="Restart" aria-label="Restart example" disabled={!step} onClick={() => go(0)}>
              <RotateCcw size={18} />
            </button>
            <button
              title="Previous step"
              aria-label="Previous step"
              disabled={!step}
              onClick={() => go(step - 1)}
            >
              <ChevronLeft size={20} />
            </button>
            <span>
              {step + 1} / {frames.length}
            </span>
            <button
              title="Next step"
              aria-label="Next step"
              disabled={step === last}
              onClick={() => go(step + 1)}
            >
              <ChevronRight size={20} />
            </button>
            <select aria-label="Playback speed" value={delay} onChange={(e) => speed(+e.target.value)}>
              <option value="4100">0.5×</option>
              <option value="2050">1×</option>
              <option value="1025">2×</option>
            </select>
          </div>
          <div className="note" role="status">
            <CornerDownLeft size={19} />
            <p>{note}</p>
          </div>
        </div>
        {slug === "loops" && (
          <label className="scrubber">
            <span>Scrub the loop</span>
            <input
              aria-label="Scrub the loop"
              type="range"
              min={0}
              max={last}
              value={step}
              onChange={(e) => go(+e.target.value)}
            />
          </label>
        )}
        <section className="under">
          <div>
            <h2>Follow the code</h2>
            <div className="listing" aria-label="JavaScript code">
              {code.map((source, i) => {
                // A loop can execute the same line more than once. Move to the next visit.
                const following = frames.findIndex((f, n) => n > step && f[0] === i);
                const j = following >= 0 ? following : frames.findIndex((f) => f[0] === i);
                return (
                  <button
                    key={i}
                    disabled={j < 0}
                    onClick={() => go(j)}
                    aria-current={i === line ? "step" : undefined}
                    title={slug === "loops" && j !== -1 ? "Go to step " + (j + 1) : undefined}
                  >
                    <span className="ln">{i + 1}</span>
                    <code>{syntax(source)}</code>
                  </button>
                );
              })}
            </div>
            <div className="resultLine">
              <span>Console</span>
              <code>{output ?? "—"}</code>
            </div>
          </div>
          {slug === "branches" ? (
            <RepairGate next={next} />
          ) : (
            <Challenge key={slug} slug={slug} next={next} />
          )}
        </section>
      </div>
    </>
  );
}
export default function Page() {
  const active = useSyncExternalStore(subscribe, current, () => 0);
  const [seen, setSeen] = useState<string[]>([]);
  const [slug, name] = chapters[active],
    next = active === chapters.length - 1 ? nextSite : id(active + 1);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    function onNav() {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", onNav);
    return () => window.removeEventListener("hashchange", onNav);
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
      if (Array.isArray(saved))
        queueMicrotask(() => setSeen(chapters.map(([s]) => s).filter((s) => saved.includes(s))));
    } catch {}
  }, []);
  function finish() {
    if (seen.includes(slug)) return;
    const updated = [...seen, slug];
    setSeen(updated);
    try {
      localStorage.setItem(progressKey, JSON.stringify(updated));
    } catch {}
  }
  return (
    <div className="shell">
      <Header active={active} seen={seen} />
      <main tabIndex={-1} ref={main}>
        <div className="location">
          <span>
            <i className="stripes" />
            Lesson 02 <span className="sep">/</span>{" "}
            <b>{active === 0 ? "Control flow & logic" : name}</b>
          </span>
          <span className="count">
            {number(active)} / {chapters.length}
          </span>
        </div>
        <div className={slug === "quiz" ? "workspace" : "story"} key={slug}>
          {slug === "quiz" ? (
            <Quiz finish={finish} />
          ) : (
            <Trace slug={slug} finish={finish} next={next} />
          )}
        </div>
      </main>
      <footer>
        <a className="prev" href={active ? id(active - 1) : hub}>
          <ArrowLeft size={18} />
          {active ? "Previous" : "All lessons"}
        </a>
        <div className="track">
          {chapters.map(([key, n], i) => (
            <a
              key={key}
              aria-label={n}
              title={n}
              href={id(i)}
              aria-current={i === active ? "step" : undefined}
              data-seen={seen.includes(key)}
            />
          ))}
        </div>
        <a className="primary" href={next}>
          {chapters[active + 1]?.[1] ?? "Functions"} <ArrowRight size={18} />
        </a>
      </footer>
    </div>
  );
}
