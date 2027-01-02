import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  Check,
  CircleSlash,
  DoorClosed,
  DoorOpen,
  KeyRound,
  Power,
  Ticket,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { MedalRun, TicketRun } from "./Prizes";
import { Arcade, Skyline } from "./Arcade";
import { settings, type Chapter, type Example } from "./lessons";

type Props = {
  slug: Exclude<Chapter, "quiz">;
  data: Example;
  score: number;
  step: number;
  mode: number;
  other: boolean;
  swap: () => void;
  jam: number;
  changeJam: (i: number) => void;
};
function tokenType(value: string) {
  if (value.startsWith('"')) return "string";
  if (["[]", "{}", "null"].includes(value)) return "object";
  if (["false", "true"].includes(value)) return "boolean";
  if (value === "undefined") return "undefined";
  if (value === "0n") return "bigint";
  return "number";
}
function Visual({ slug, data, mode, step, other, swap, jam, changeJam }: Props) {
  const { frames, pass, test } = data;
  const [line, , output] = frames[step];
  const value = settings[slug][mode];
  const done = step === frames.length - 1;
  switch (slug) {
    case "levels":
      return <MedalRun data={data} swapped={other} step={step} swap={swap} />;
    case "tree":
      return (
        <div className="treeArt">
          <b>IfStatement</b>
          <div className="fork">
            <div data-on={step === 1}>
              <small>test</small>
              <b>{test}</b>
            </div>
            <div data-on={done && pass}>
              <small>consequent</small>
              <b>Badge</b>
            </div>
            <div data-on={done && !pass}>
              <small>alternate</small>
              <b>Retry</b>
            </div>
          </div>
        </div>
      );
    case "truth":
      return (
        <div className="rowArt tokenSlot">
          <div className="token" key={value}>
            <b>{value}</b>
            <small>{tokenType(value)}</small>
          </div>
          <ArrowRight />
          <div className="slotGate" data-on={pass}>
            {pass ? <DoorOpen /> : <DoorClosed />}
            <b>{pass ? "Open" : "Closed"}</b>
            <small>{pass ? "truthy" : "falsy"}</small>
          </div>
        </div>
      );
    case "equality":
    case "sandbox": {
      const [a, op, b] = test.split(" ");
      const logical = ["&&", "||", "??"].includes(op);
      return (
        <div className="scanner">
          <div className="rowArt">
            <div key={"a" + a} className="token">
              <b>{a}</b>
              <small>{tokenType(a)}</small>
            </div>
            <b className="operator">{op}</b>
            <div key={"b" + b} className={"token " + (logical && pass ? "quiet" : "")}>
              <b>{b}</b>
              <small>{logical && pass ? "skipped" : tokenType(b)}</small>
            </div>
          </div>
          <b key={test + step} className="verdict">
            {done
              ? "→ " + output
              : slug === "equality" && other && mode < 2
                ? a + " becomes 0"
                : logical
                  ? pass
                    ? "Keep left"
                    : "Take right"
                  : op === "=="
                    ? "Compare values"
                    : "Check type and value"}
          </b>
        </div>
      );
    }
    case "short":
      return (
        <div className="rowArt sign">
          <div className="power">
            <Power />
            <b>{String(mode === 1)}</b>
          </div>
          <div className={"cable " + (pass ? "conduct" : "")}>
            <b>{other ? "||" : "&&"}</b>
          </div>
          <div className="neon" data-on={pass && step > 0}>
            <Zap />
            <b>{pass && step > 0 ? (other ? "Sign in" : "Welcome") : pass ? "Ready" : "Off"}</b>
            <small>{pass ? (step ? "show() ran" : "show() next") : "call skipped"}</small>
          </div>
        </div>
      );
    case "defaults": {
      const level = pass ? Number(value) || 0 : 10;
      return (
        <div className="mixer">
          <b>{test}</b>
          <div>
            {level ? <Volume2 /> : <VolumeX />}
            {Array.from({ length: 10 }, (_, i) => (
              <i
                key={i}
                style={{ height: 30 + i * 7, animationDelay: i * 45 + "ms" }}
                data-on={level > i}
              />
            ))}
          </div>
          <small>{!done ? "Selected value → " + (pass ? value : "10") : "Console → " + output}</small>
        </div>
      );
    }
    case "ternary":
      return (
        <div className="rowArt printer">
          <div>
            <b>plus</b>
            <small>{String(pass)}</small>
          </div>
          <ArrowRight />
          <div key={value + step} className={"paperPass " + (step ? "printed" : "")}>
            <Ticket />
            <strong>{step ? (pass ? "Premium" : "Basic") : "Printing…"}</strong>
            <span>Midnight Arcade</span>
          </div>
        </div>
      );
    case "switch":
      return (
        <div className="rowArt dispenser">
          <div className="arcadeKey" key={value}>
            {value === "Other" ? "?" : value}
          </div>
          <div className="chutes">
            {["A", "B", "default"].map((key, i) => (
              <div key={key} data-on={line === i + 1}>
                <b>{key}</b>
                <span>{!i && other ? "↓ fall through" : i === 2 ? "end" : "break"}</span>
              </div>
            ))}
          </div>
          <div className="prizes" aria-label="Output">
            {output ? (
              output
                .trim()
                .split(/\s+/)
                .map((n) => (
                  <b className="drop" key={n}>
                    {n}
                  </b>
                ))
            ) : (
              <ArrowDown />
            )}
          </div>
        </div>
      );
    case "guards": {
      const doors = ["Sign in", "Read", "Edit"];
      return (
        <div className="doors">
          {doors.map((d, i) => {
            const here = step === 0 ? 0 : step === 1 ? Math.min(mode, 1) : mode;
            return (
              <div key={d} className={i > here ? "quiet" : i === here ? "atDoor" : ""}>
                {i === here ? <KeyRound /> : i < here ? <Check /> : <CircleSlash />}
                {done && here === i ? <DoorOpen /> : <DoorClosed size={58} />}
                <b>{d}</b>
              </div>
            );
          })}
        </div>
      );
    }
    case "loops":
      return <TicketRun data={data} step={step} mode={mode} jam={jam} changeJam={changeJam} />;
    default:
      return <AudioLines />;
  }
}
export default function Stage(props: Props) {
  if (props.slug === "branches") return <Arcade score={props.score} step={props.step} />;
  return (
    <div className={"arcade visual " + props.slug}>
      <Skyline />
      <Visual {...props} />
    </div>
  );
}
