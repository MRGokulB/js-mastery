import { ArrowLeftRight, Check, X, CircleStop, SkipForward } from "lucide-react";
import { medalOrder, ticketCount, type Example } from "./lessons";

const metals = {
  Gold: ["#fff5a1", "#ffc334", "#ba631e"],
  Silver: ["#f4ffff", "#bfddfa", "#617cad"],
  Bronze: ["#ffe0ae", "#eb9853", "#993d2e"],
};
function Medal({ name }: { name: keyof typeof metals }) {
  const [shine, face, shadow] = metals[name];
  return (
    <svg className="medallion" viewBox="0 0 60 72" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#513376" d="M4 4h20l6 12 6-12h20L40 35H20z" />
      <path fill="#fb6a5e" d="M8 0h13l9 18-7 12zM39 0h13L37 30l-7-12z" />
      <path fill="#ffd7a3" d="M12 0h4l11 23-2 4zM44 0h4L35 27l-2-4z" />
      <path fill={shadow} d="M20 22h20v4h8v6h5v25h-5v6h-8v5H20v-5h-8v-6H7V32h5v-6h8z" />
      <path fill={face} d="M20 19h20v4h7v6h5v24h-5v6h-7v5H20v-5h-7v-6H8V29h5v-6h7z" />
      <path d="M13 43V30h5v-4h20" stroke={shine} strokeWidth="4" fill="none" />
      <path fill={shadow} d="M30 30l4 9 10 1-8 7 2 9-8-5-8 5 2-9-8-7 10-1Z" />
      <path fill={shine} d="M30 28l4 9 10 1-8 7 2 9-8-5-8 5 2-9-8-7 10-1Z" />
    </svg>
  );
}

export function MedalRun({
  data,
  swapped,
  step,
  swap,
}: {
  data: Example;
  swapped: boolean;
  step: number;
  swap: () => void;
}) {
  const [line, , output] = data.frames[step];
  const order = medalOrder(swapped);
  const checking = line === 1 ? 0 : 1;
  return (
    <div className="medalRun">
      <div className="medalTitle" aria-live="polite">
        {output ? output + " awarded" : "Score " + data.test + " · Gate " + (checking + 1)}
      </div>
      <div className="gateRail">
        {[...order, { name: "Bronze", minimum: 0 } as const].map(({ name, minimum }, index) => {
          const winner = name === output;
          const tested = index < checking || (output !== undefined && index < [2, 4, 6].indexOf(line));
          const active = !output && checking === index;
          const status = winner
            ? "Winner"
            : active
              ? Number(data.test) >= minimum
                ? "Pass"
                : "Miss"
              : tested
                ? "Miss"
                : output
                  ? "Skipped"
                  : "Waiting";
          return (
            <div key={name} data-status={status} className={"medalGate place-" + index}>
              <span>{index === 2 ? "else" : index === 0 ? "if" : "else if"}</span>
              <Medal name={name} />
              <strong>{name}</strong>
              <small>{minimum ? "≥ " + minimum : "fallback"}</small>
              <b>{status}</b>
            </div>
          );
        })}
      </div>
      <button className="swapOrder" onClick={swap}>
        <ArrowLeftRight size={18} />
        Swap gates
      </button>
    </div>
  );
}
export function TicketRun({
  data,
  step,
  mode,
  jam,
  changeJam,
}: {
  data: Example;
  step: number;
  mode: number;
  jam: number;
  changeJam: (i: number) => void;
}) {
  const state = data.frames[step][3]!;
  const done = step === data.frames.length - 1;
  return (
    <div className="ticketRun">
      <div className="ticketReadout">
        <span>
          {done
            ? "Finished"
            : state.stopped
              ? "Stopped"
              : state.position
                ? "i = " + state.position
                : "Ready"}
        </span>
        <b>
          Tray · {state.count}/{ticketCount}
        </b>
      </div>
      <div className="ticketFeed">
        {Array.from({ length: ticketCount }, (_, index) => {
          const i = index + 1;
          const broken = mode !== 0 && i === jam;
          const taken = i <= state.processed && !broken;
          const cursor = state.position === i && !done;
          const lost = state.stopped && i > state.processed;
          const label = taken
            ? "Taken"
            : lost
              ? "Unused"
              : broken
                ? i > state.processed
                  ? "Jam"
                  : mode === 1
                    ? "Skipped"
                    : "Stopped"
                : cursor
                  ? "Now"
                  : "Ready";
          return (
            <button
              key={i}
              className="stub"
              aria-label={"Jam ticket " + i}
              aria-pressed={broken}
              aria-current={cursor ? "step" : undefined}
              data-state={label}
              onClick={() => changeJam(i)}
            >
              <span>{i}</span>
              <b>
                {taken ? (
                  <Check />
                ) : lost ? (
                  <X />
                ) : broken && i <= state.processed ? (
                  mode === 1 ? (
                    <SkipForward />
                  ) : (
                    <CircleStop />
                  )
                ) : broken ? (
                  "!"
                ) : (
                  "★"
                )}
              </b>
              <small>{label}</small>
            </button>
          );
        })}
      </div>
      <div className="catchTray" aria-label="Collected tickets">
        {state.count === 0
          ? "Empty tray"
          : Array.from({ length: state.processed }, (_, i) => i + 1)
              .filter((n) => mode === 0 || n !== jam)
              .map((n) => <b key={n}>{n}</b>)}
      </div>
    </div>
  );
}
