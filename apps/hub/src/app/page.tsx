"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Check,
  CircleHelp,
  List,
  ChevronRight,
  CodeXml,
  RotateCcw,
} from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";
import { lessons } from "../data/traces";
import { useJourney, Overlay } from "../components/Journey";
import TracePlayer from "../components/TracePlayer";

const aliases = { workbench: "variables", archives: "topics", dossiers: "topics", syllabus: "topics" };
const demos = [
  { code: "console.log(2 + 3)", out: "5", explain: "Add two numbers" },
  { code: "console.log('2' + 3)", out: "'23'", explain: "Join as text" },
  { code: "console.log('2' * 3)", out: "6", explain: "Multiply as numbers" },
];

function Computer() {
  const [step, setStep] = useState(-1);
  const demo = demos[Math.max(0, Math.floor(step / 2))];
  return (
    <div className="machine">
      <button
        className="computer"
        aria-describedby="computer-output"
        aria-label={
          step < 0
            ? "Try the computer"
            : step === 5
              ? "Reset the computer"
              : step % 2 === 0
                ? "Run this line"
                : "Try another expression"
        }
        onClick={() => setStep(step === 5 ? -1 : step + 1)}
      >
        <picture>
          <source media="(max-width: 670px)" srcSet="/terminal-small.webp" />
          <Image
            src="/terminal.webp"
            width={1402}
            height={1122}
            alt=""
            loading="eager"
            fetchPriority="high"
            unoptimized
            draggable="false"
          />
        </picture>
        <span className="display" id="computer-output" aria-live="polite">
          {step === -1 ? (
            <>
              <svg className="face" viewBox="0 0 26 14" aria-hidden="true">
                <path className="eyes" fill="currentColor" d="M5 0h3v6H5zM18 0h3v6h-3z" />
                <path fill="currentColor" d="M4 8h2v2h3v2h8v-2h3V8h2v3h-2v1h-3v2H9v-2H6v-1H4z" />
                <path fill="#ff9766" d="M0 7h3v1H0zm23 0h3v1h-3z" />
              </svg>
              <span className="greeting">
                Hello, world!
                <span className="caret" />
              </span>
            </>
          ) : (
            <>
              <span className="crt-line">{demo.code}</span>
              <strong>{step % 2 === 0 ? "?" : demo.out}</strong>
              <span className="command">
                {step % 2 === 0 ? "▶ Run line" : demo.explain + (step < 5 ? " →" : " ↺")}
              </span>
            </>
          )}
        </span>
      </button>
      {step === -1 ? (
        <span className="annotation" aria-hidden="true">
          Try me!
          <svg viewBox="0 0 60 54">
            <path d="M5 4q35 2 43 43m-15-12 16 14 6-20" />
          </svg>
        </span>
      ) : (
        <button className="reset icon" onClick={() => setStep(-1)} aria-label="Reset computer">
          <RotateCcw size={18} />
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const j = useJourney(lessons, "javascript-universe.traces.v1", aliases);
  const active = lessons[j.index];
  const allDone = j.progress.length === lessons.length;
  return (
    <div className="studio">
      <header className="mast">
        <a href="#" className="brand">
          <Image src="/icon.svg" width={42} height={42} alt="" unoptimized loading="eager" />
          JavaScript Universe
        </a>
        <nav aria-label="Primary">
          <button aria-label="Lessons" className="catalog" onClick={() => j.open("topics")}>
            <List size={18} />
            <span>Lessons</span>
          </button>
          <button className="tour" aria-label="How it works" onClick={() => j.open("guide")}>
            <CircleHelp size={19} />
            <span>How it works</span>
          </button>
          <ThemeToggle />
        </nav>
      </header>
      <main>
        <section className="hero" aria-labelledby="title">
          <div className="intro">
            <p className="micro">
              <span className="stripes" />
              {j.progress.length
                ? j.progress.length + " of 7 lessons explored"
                : "Interactive learning series"}
            </p>
            <h1 id="title">
              JavaScript
              <br />
              <span>
                in motion.
                <svg aria-hidden="true" viewBox="0 0 394 27" preserveAspectRatio="none">
                  <path d="M4 20Q166 -1 386 11" />
                </svg>
              </span>
            </h1>
            <p className="lede">
              Step through real code, watch values change, and predict what happens next.
            </p>
            <div className="actions">
              <button className="primary" onClick={() => j.open(allDone ? "topics" : j.next.id)}>
                {allDone ? "Review lessons" : j.progress.length ? "Continue" : "Start learning"}
                <ArrowRight size={19} />
              </button>
              <a href="#lessons">
                Browse lessons
                <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <Computer />
        </section>
        <section className="library" id="lessons" aria-labelledby="pick">
          <div className="shelf-head">
            <h2 id="pick">Pick a lesson</h2>
            <button className="listview" onClick={() => j.open("topics")}>
              <List size={17} /> List view
            </button>
          </div>
          <div className="shelf">
            {lessons.map((l) => {
              const complete = j.progress.includes(l.id);
              return (
                <button
                  className="disk"
                  title={l.goal}
                  key={l.id}
                  style={{ "--plastic": l.color } as CSSProperties}
                  onClick={() => j.open(l.id)}
                  aria-label={l.index + " " + l.name + (complete ? ", explored" : "")}
                >
                  <span className="shutter">
                    <i />
                  </span>
                  <span className="sticker">
                    <span className="serial">
                      {l.index} {complete ? <Check size={16} /> : <span>{l.mark}</span>}
                    </span>
                    <strong>{l.name}</strong>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
      <footer>
        <span>{j.progress.length} of 7 examples explored</span>
        <a href="https://github.com/MRGokulB/js-mastery" target="_blank" rel="noopener noreferrer">
          <CodeXml size={17} />
          GitHub
        </a>
      </footer>
      {j.route && (
        <Overlay
          key={j.route}
          title={active?.name ?? (j.route === "guide" ? "How it works" : "All lessons")}
          onClose={j.close}
        >
          {active ? (
            <TracePlayer journey={j} lesson={active} />
          ) : j.route === "guide" ? (
            <>
              <p className="micro">Quick guide</p>
              <h2>How it works</h2>
              <ol className="tips">
                <li>
                  <strong>Pick a disk.</strong> Start with variables or jump straight to a topic you’re
                  curious about.
                </li>
                <li>
                  <strong>Follow the highlighted line.</strong> Use the arrow keys, press play, or select
                  a line to see its effect.
                </li>
                <li>
                  <strong>Predict the result.</strong> Choose an answer to see why it works. Open the
                  full lesson for more experiments.
                </li>
              </ol>
              <button className="primary" onClick={() => j.open(j.next.id)}>
                Try an example <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <>
              <p className="micro">{j.progress.length} of 7 explored</p>
              <h2>All lessons</h2>
              {lessons.map((l) => (
                <div className="row" key={l.id}>
                  <button onClick={() => j.open(l.id)}>
                    <span className="num" style={{ background: l.color }}>
                      {j.progress.includes(l.id) ? <Check size={17} /> : l.index}
                    </span>
                    <span>
                      {l.topic}
                      <small>{l.goal}</small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={"Open full lesson on " + l.topic}
                  >
                    Full lesson
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              ))}
            </>
          )}
        </Overlay>
      )}
    </div>
  );
}
