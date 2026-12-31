"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  Pause,
  Play,
  RotateCcw,
  List,
  Check,
} from "lucide-react";
import Runtime from "./Runtime";
import { lessons, type Lesson } from "../data/traces";
import type { Journey } from "./Journey";

function Syntax({ code }: { code: string }) {
  return code.split(/('[^']*'|\b(?:function|let|const|return|if)\b|\b\d+\b)/g).map((part, i) =>
    i % 2 ? (
      <span key={i} className={part.startsWith("'") ? "str" : /^\d/.test(part) ? "value" : "keyword"}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export default function TracePlayer({ journey, lesson }: { journey: Journey; lesson: Lesson }) {
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const last = lesson.frames.length - 1;
  const asking = cursor === last;
  const done = cursor > last;
  const frame = lesson.frames[asking ? last - 1 : done ? last : cursor];
  const next = lessons[journey.index + 1];

  const go = useCallback((step: number) => {
    setPlaying(false);
    setPick(null);
    setCursor(Math.max(0, Math.min(last, step)));
  }, [last]);
  function reveal(choice: number | null) {
    setPick(choice);
    setCursor(last + 1);
    journey.complete(lesson.id);
  }
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft" && cursor > 0) go(cursor - 1);
      if (e.key === "ArrowRight" && cursor < last) go(cursor + 1);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [cursor, last, go]);

  useEffect(() => {
    if (!playing || cursor >= last) return;
    const timer = setTimeout(() => {
      setCursor(cursor + 1);
      if (cursor + 1 === last) setPlaying(false);
    }, 2700);
    return () => clearTimeout(timer);
  }, [cursor, playing, last]);

  return (
    <>
      <button className="micro back" onClick={() => journey.open("topics")}>
        <List size={16} /> Lesson {lesson.index} / 07
      </button>
      <h2>{lesson.goal}</h2>
      <div className="demo">
        <div className="editor">
          <div className="editorName">
            <span aria-hidden="true">JS</span>
            {lesson.id}.js
          </div>
          <div className="lines">
            {lesson.lines.map((code, i) => {
              const to = lesson.frames.findIndex((f) => f.line === i + 1);
              const selected = (asking ? lesson.frames[last] : frame).line === i + 1;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={to === -1}
                  onClick={() => go(to)}
                  aria-current={selected ? "step" : undefined}
                  className={selected ? "hot" : ""}
                >
                  <span>{i + 1}</span>
                  <code>
                    <Syntax code={code} />
                  </code>
                </button>
              );
            })}
          </div>
          <Runtime id={lesson.id} frame={frame} step={asking ? last - 1 : done ? last : cursor} />
          <div className="console">
            <span>{lesson.id === "dom-apis" ? "Paragraph" : "Console"}</span>
            <output>{lesson.id === "dom-apis" ? frame.state[1][1] : frame.output || "—"}</output>
          </div>
        </div>
        <div className="traceText" aria-live="polite" aria-atomic="true">
          {asking ? (
            <>
              <p className="micro">Your turn</p>
              <h3>{lesson.question}</h3>
              <div className="choices">
                {lesson.choices.map((choice, i) => (
                  <button key={choice} onClick={() => reveal(i)}>
                    {choice}
                  </button>
                ))}
              </div>
              <button className="skip" onClick={() => reveal(null)}>
                Show me why
              </button>
            </>
          ) : (
            <>
              <div className="micro">
                {done
                  ? pick === null
                    ? "Result"
                    : pick === lesson.answer
                      ? "Correct!"
                      : "Answer · " + lesson.choices[lesson.answer]
                  : "Step " + (cursor + 1) + " of " + lesson.frames.length}
              </div>
              <div className="bindings" key={cursor}>
                {frame.state.map(([key, value]) => (
                  <div key={key}>
                    <span>{key}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <p>{frame.note}</p>
            </>
          )}
        </div>
      </div>
      <div className="transport">
        <button className="icon" title="Restart" aria-label="Restart" onClick={() => go(0)}>
          <RotateCcw size={16} />
        </button>
        <button
          className="icon"
          aria-label="Previous step"
          disabled={cursor === 0}
          onClick={() => go(cursor - 1)}
        >
          <ChevronLeft size={21} />
        </button>
        <div className="steps" aria-hidden="true">
          {lesson.frames.map((_, i) => (
            <i key={i} data-lit={i <= cursor} />
          ))}
        </div>
        {!done && !asking && (
          <>
            <button
              className="icon"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause" : "Play steps"}
              title={playing ? "Pause" : "Play steps"}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button className="primary" onClick={() => go(cursor + 1)}>
              {cursor === last - 1 ? "Predict" : "Next step"}
              <ArrowRight size={17} />
            </button>
          </>
        )}
        {asking && <span className="micro">Choose an answer</span>}
        {done && (
          <button className="primary" onClick={() => (next ? journey.open(next.id) : journey.close())}>
            {next ? "Next lesson" : "Finish"}
            <Check size={17} />
          </button>
        )}
      </div>
      <div className="deep">
        <span>{lesson.deeper}</span>
        <a href={lesson.url} target="_blank" rel="noopener noreferrer">
          Open full lesson <ArrowUpRight size={16} />
        </a>
      </div>
    </>
  );
}
