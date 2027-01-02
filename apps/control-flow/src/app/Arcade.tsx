import { useId } from "react";

export function Skyline() {
  const id = useId();
  return (
    <svg
      className="sky"
      aria-hidden="true"
      viewBox="0 0 1120 336"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#101730" />
          <stop offset=".5" stopColor="#343270" />
          <stop offset=".88" stopColor="#be5686" />
          <stop offset="1" stopColor="#ffac68" />
        </linearGradient>
        <pattern id={id + "windows"} width="16" height="17" patternUnits="userSpaceOnUse">
          <rect x="2" y="6" width="6" height="5" fill="#9781db" opacity=".34" />
        </pattern>
      </defs>
      <path fill={"url(#" + id + ")"} d="M0 0H1120V336H0Z" />
      {Array.from({ length: 67 }, (_, i) => (
        <g
          key={i}
          fill={i % 4 ? "#bebdef" : "#fffabc"}
          opacity={0.45 + (i % 5) * 0.1}
          transform={`translate(${(i * 233 + 39) % 1120} ${(i * 61 + 19) % 217})`}
        >
          {i % 8 ? <rect width="3" height="3" /> : <path d="M-1 -6h3v4h4v3H2v4h-3V1h-4v-3h4Z" />}
        </g>
      ))}
      <g fill="#fcafa4" opacity=".5">
        <path d="M0 218h120v6h30v4H0ZM702 200h138v5H712v4h-60v-4h50ZM210 173h80v6h31v5H184v-4h26Z" />
      </g>
      {[0, 1].map((layer) => (
        <g key={layer}>
          {Array.from({ length: 34 }, (_, i) => {
            const x = i * 36 - layer * 22,
              y = layer ? 293 - ((i * 53) % 44) : 263 - ((i * 37) % 57);
            const color = layer ? "#121930" : "#382b62";
            return (
              <g key={i} fill={color}>
                <rect x={x} y={y} width={39} height={336 - y} />
                {i % 3 === 0 && <path d={`M${x + 6} ${y}v-9h9v-20h3v20h9v9`} />}
                <rect
                  x={x + 5}
                  y={y + 6}
                  width="31"
                  height={336 - y - 6}
                  fill={"url(#" + id + "windows)"}
                />
                {i % 3 !== 1 && (
                  <rect x={x + 9} y={y + 11} width="6" height="5" fill={i % 2 ? "#ffb87d" : "#b6ecff"} />
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path d="M0 329H1120V336H0Z" fill="#0b1128" />
    </svg>
  );
}

function Prize({ retry }: { retry: boolean }) {
  return (
    <g shapeRendering="crispEdges" transform="translate(-38 -36) scale(4)">
      {retry ? (
        <>
          <path fill="#301e50" d="M0 5h15v1h2v2h2v8h-2v2h-5v-3H7v3H2v-2H0Z" />
          <path fill="#fe9678" d="M2 4h15v2h2v9h-4v-2H4v2H0V6h2Z" />
          <path fill="#ffd7ab" d="M2 4h15v2H2ZM0 6h2v4H0Z" />
          <path d="M4 7h2v2h2v2H6v2H4v-2H2V9h2ZM12 9h2v2h-2ZM15 7h2v2h-2Z" fill="#472346" />
        </>
      ) : (
        <>
          <path d="M0 2h19v6h-2v2h-4v2H6v-2H2V8H0Z" fill="#ffa52d" />
          <path d="M2 4h15v3h-2v1H4V7H2Z" fill="#452555" />
          <path d="M4 0h11v9h-2v2h-2v4h4v3H4v-3h4v-4H6V9H4Z" fill="#ffb228" />
          <path d="M4 0h11v2H4ZM4 2h8v6h-2v2H6V8H4ZM5 15h8v1H5Z" fill="#ffe76b" />
          <path fill="#fffad5" d="M5 2h2v6H5ZM4 0h7v1H4Z" />
          <path fill="#b65932" d="M4 17h11v2H4Z" />
        </>
      )}
    </g>
  );
}

function Track({ compact = false, score, step }: { compact?: boolean; score: number; step: number }) {
  const pass = score >= 80;
  const width = compact ? 410 : 1120;
  const height = compact ? 378 : 336;
  const origin = compact ? [205, 55] : [134, 151];
  const gate = compact ? [205, 157] : [458, 151];
  const ends = compact
    ? [
        [104, 295],
        [306, 295],
      ]
    : [
        [922, 84],
        [922, 229],
      ];
  const start = compact ? "M205 55V157" : "M134 151H458";
  const routes = compact
    ? ["M205 157V221H104V295", "M205 157V221H306V295"]
    : ["M458 151H644V84H922", "M458 151H644V229H922"];
  const result = step === 2;
  const show = step > 0;
  const route = routes[pass ? 0 : 1];
  return (
    <svg
      className={compact ? "trackArt small" : "trackArt large"}
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
    >
      <g strokeLinejoin="round" fill="none">
        {[0, ...(pass ? [2, 1] : [1, 2])].map((i) => {
          const path = [start, ...routes][i];
          const on = i === 0 || (show && i === (pass ? 1 : 2));
          return (
            <g key={i}>
              <path d={path} stroke="#100f2c" strokeWidth="18" />
              <path d={path} stroke={on ? "#ffb947" : "#736598"} strokeWidth="10" />
              <path d={path} stroke={on ? "#fff099" : "#b4accc"} strokeWidth="3" strokeDasharray="7 9" />
            </g>
          );
        })}
      </g>
      <g transform={`translate(${origin.join(" ")})`}>
        <rect
          x="-76"
          y="-36"
          width="152"
          height="72"
          rx="6"
          fill="#18182f"
          stroke="#cebfff"
          strokeWidth="3"
        />
        <text y="-10" fontSize="16" fill="#cdcaff">
          Score
        </text>
        <text y="23" fontSize="32" fill="#fffac8">
          {score}
        </text>
      </g>
      <g transform={`translate(${gate.join(" ")})`}>
        <rect
          x="-105"
          y="-40"
          width="210"
          height="80"
          rx="6"
          fill="#171937"
          stroke={show ? "#ffda61" : "#9691b2"}
          strokeWidth="4"
        />
        <text y="-5" fill="#fffceb" fontSize="23">
          {score} &gt;= 80
        </text>
        <text y="24" fontSize="21" fill="#ffd257">
          {show ? String(pass) : "?"}
        </text>
      </g>
      {ends.map(([x, y], i) => {
        const lit = show && pass === (i === 0);
        return (
          <g key={i} className={show && !lit ? "unreached" : undefined}>
            <text
              fontSize={compact ? 17 : 21}
              x={compact ? x + (i ? 48 : -48) : 718}
              y={compact ? 214 : y - 22}
              fill="white"
              stroke="#211e45"
              strokeWidth="6"
              paintOrder="stroke"
            >
              {i ? "else" : "if"}
            </text>
            <g transform={`translate(${x} ${y})`}>
              <rect
                x={compact ? -81 : -125}
                y={compact ? -54 : -53}
                width={compact ? 162 : 250}
                height={compact ? 117 : 106}
                rx="8"
                fill="#181933"
                stroke={lit ? "#ffcb61" : "#cabcfc"}
                strokeWidth="4"
              />
              <g transform={compact ? "translate(0 -11) scale(.8)" : "translate(-63 0)"}>
                <g className={lit && result ? "won" : undefined}>
                  <Prize retry={i === 1} />
                </g>
              </g>
              <text
                x={compact ? 0 : 44}
                y={compact ? 44 : 9}
                fill={lit ? "#ffe679" : "#eee8ff"}
                fontSize={compact ? 20 : 27}
              >
                {i ? "Retry" : "Badge"}
              </text>
            </g>
          </g>
        );
      })}
      {step > 0 && (
        <g
          key={score + "-" + step}
          className="coin"
          style={{ offsetPath: 'path("' + (result ? route : start) + '")' }}
        >
          <circle r="17" fill="#ffac28" stroke="#fff8ae" strokeWidth="4" />
          <path d="M-3 -10h6v20h-6Z" fill="#b85b12" />
        </g>
      )}
    </svg>
  );
}

export function Arcade({ score, step }: { score: number; step: number }) {
  return (
    <div
      className="arcade"
      role="img"
      aria-label={
        "Score " +
        score +
        (step
          ? " takes the " + (score >= 80 ? "badge" : "retry") + " path."
          : " is waiting at the start.")
      }
    >
      <Skyline />
      <Track score={score} step={step} />
      <Track compact score={score} step={step} />
    </div>
  );
}
