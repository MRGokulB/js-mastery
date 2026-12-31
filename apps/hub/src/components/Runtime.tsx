import { type Frame } from "../data/traces";

function Cell({
  x,
  y,
  label,
  value,
  accent = true,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ")"} className={accent ? "amber" : "blue"}>
      <path d="M-74 74 0 33 74 74 0 115Z" fill="currentColor" opacity=".09" />
      <g stroke="currentColor" strokeWidth="1.2" fill="none">
        <path d="M-66 -25 0 -62 66 -25 66 49 0 86 -66 49Z" fill="url(#surface)" />
        <path d="M-66 -25 0 12 66 -25 0 -62Z" fill="currentColor" fillOpacity=".18" />
        <path d="M0 12V86L66 49V-25Z" fill="currentColor" fillOpacity=".11" />
        <path d="M-66 49 0 12 66 49 M0 -62V12" strokeDasharray="3 4" opacity=".43" />
        <path d="M-61 -28 0 -62 61 -28" strokeWidth="2" />
        <path d="M66 -25 91 -45h18" />
      </g>
      {[-66, 66].map((x) => (
        <circle key={x} cx={x} cy="-25" r="3.2" fill="currentColor" />
      ))}
      <circle cy="12" r="2.75" fill="currentColor" />
      <text x="116" y="-40" fill="currentColor" fontSize="19" fontWeight="600">
        {label}
      </text>
      <text
        x="-34"
        y="60"
        transform="skewY(29)"
        textAnchor="middle"
        fontSize="45"
        fontWeight="600"
        fill="currentColor"
      >
        {value}
      </text>
    </g>
  );
}

export default function Runtime({ id, frame, step }: { id: string; frame: Frame; step: number }) {
  const [first, second] = frame.state;
  const caption = frame.state.map(([name, v]) => name + " = " + v).join(", ");
  const dom = id === "dom-apis";
  return (
    <div className="runtime" role="img" aria-label={caption}>
      {id === "variables" ? (
        <svg className="diagram" viewBox="0 0 478 244" aria-hidden="true">
          <defs>
            <linearGradient id="surface" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="currentColor" stopOpacity=".36" />
              <stop offset=".53" stopColor="currentColor" stopOpacity=".02" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".25" />
            </linearGradient>
            <radialGradient id="faded">
              <stop stopColor="white" />
              <stop offset="1" stopColor="black" />
            </radialGradient>
            <mask id="floor">
              <ellipse cx="232" cy="185" rx="225" ry="80" fill="url(#faded)" />
            </mask>
          </defs>
          <g mask="url(#floor)" stroke="currentColor" strokeWidth=".85" opacity=".4">
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={"M0 " + (i * 32 - 150) + "l464 260 M0 " + (i * 32 + 110) + "l464 -260"} />
            ))}
          </g>
          <Cell x={second ? 106 : 220} y={112} label="x" value={first[1]} />
          {second && <Cell x={312} y={112} label="y" value={second[1]} accent={false} />}
        </svg>
      ) : id === "control-flow" ? (
        <div className="logic">
          <b>score = 8</b>
          <strong data-active={step >= 2}>score &gt;= 8 {step >= 2 ? "→ true" : ""}</strong>
          <div>
            <span data-active={step >= 3}>Win</span>
            <span data-active={step === 1}>Try again</span>
          </div>
        </div>
      ) : id === "functions-scope" ? (
        <div className="scope">
          <span>{step === 0 ? "counter()" : "counter scope"}</span>
          {step > 0 && <strong>n = {(second ?? first)[1]}</strong>}
          {step >= 2 && <small>next → () =&gt; ++n</small>}
        </div>
      ) : id === "arrays-iteration" ? (
        <div className="collections">
          {frame.state.map(([key, items]) => (
            <div key={key}>
              <b>{key}</b>
              {items
                .slice(1, -1)
                .split(", ")
                .map((n, i) => (
                  <span key={i}>{n}</span>
                ))}
            </div>
          ))}
        </div>
      ) : id === "objects-maps" ? (
        <div className="objectRef">
          <div>
            <b>a</b>
            {step >= 1 && <b>b</b>}
          </div>
          <svg
            viewBox="0 0 80 100"
            width="80"
            height="100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d={step ? "M0 20 C45 20 30 50 74 50 M0 80 C45 80 30 50 74 50" : "M0 50H74"} />
            <path d="m66 43 9 7-9 7" />
          </svg>
          <strong>{"{ x: " + (step >= 2 ? 7 : 2) + " }"}</strong>
        </div>
      ) : dom ? (
        <div className="miniBrowser">
          <div>
            <i />
            <i />
            <i />
            document.body
          </div>
          <p>{step >= 2 ? second[1] : ""}</p>
          {step < 2 && <strong>{first[1]} · detached</strong>}
        </div>
      ) : (
        <div className="queues">
          {[
            ["Script", step <= 2 ? "running" : "done"],
            ["Microtask", step === 2 || step === 3 ? "B" : "—"],
            ["Timer", step > 0 && step < 5 ? "A" : "—"],
          ].map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <b data-active={value !== "—" && value !== "done"}>{value}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
