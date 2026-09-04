import React, { useMemo, useRef, useState } from "react";
import { useCountUp, useMounted } from "./hooks";
import { Segment, fmt, fmt1 } from "./data";
import { IconArrowDown, IconArrowUp } from "./icons";

/* ---------- дельта-пилюля ---------- */
export function DeltaPill({ value, goodWhenDown = false, className = "" }: {
  value: number; goodWhenDown?: boolean; className?: string;
}) {
  const good = goodWhenDown ? value <= 0 : value >= 0;
  const flat = Math.abs(value) < 0.05;
  const tone = flat
    ? "text-[var(--steel)] border-[var(--line2)] bg-transparent"
    : good
      ? "text-[var(--teal)] border-[rgba(58,214,182,0.35)] bg-[rgba(58,214,182,0.08)]"
      : "text-[var(--coral)] border-[rgba(255,109,85,0.35)] bg-[rgba(255,109,85,0.08)]";
  return (
    <span className={`inline-flex items-center gap-1 border rounded-md px-2 py-1 font-mono text-[13px] font-medium leading-none whitespace-nowrap ${tone} ${className}`}>
      {!flat && (value > 0 ? <IconArrowUp size={11} /> : <IconArrowDown size={11} />)}
      {value > 0 ? "+" : ""}{fmt1(value).replace(",0", "")}%
    </span>
  );
}

/* ---------- анимированное число ---------- */
export function Ticker({ value, format = fmt, decimals = 0, className = "", duration = 1000 }: {
  value: number; format?: (v: number) => string; decimals?: number; className?: string; duration?: number;
}) {
  const v = useCountUp(value, duration, decimals);
  return <span className={className}>{format(v)}</span>;
}

/* ---------- легенда ---------- */
export function Legend({ items }: { items: { color: string; label: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-2 font-mono text-[12.5px] text-[var(--muted)] uppercase tracking-wider">
          <span
            className="inline-block w-4 h-[3px] rounded-full"
            style={it.dashed
              ? { background: `repeating-linear-gradient(90deg, ${it.color} 0 4px, transparent 4px 7px)` }
              : { background: it.color }}
          />
          {it.label}
        </span>
      ))}
    </div>
  );
}

/* ---------- кольцо выполнения плана ---------- */
export function Ring({ pct, size = 200, caption = "выполнение плана" }: { pct: number; size?: number; caption?: string }) {
  const mounted = useMounted(120);
  const r = size / 2 - 12;
  const C = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(pct, 100));
  const color = pct >= 100 ? "var(--teal)" : pct >= 85 ? "var(--amber)" : "var(--coral)";
  const shown = useCountUp(pct, 1100, 1);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="9" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={mounted ? C * (1 - clamped / 100) : C}
          style={{ transition: "stroke-dashoffset 1.25s cubic-bezier(0.22,1,0.36,1)", filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-bold text-[38px] leading-none" style={{ color }}>{shown.toFixed(1).replace(".", ",")}%</span>
        <span className="font-mono text-[11.5px] text-[var(--muted)] uppercase tracking-widest mt-2.5 text-center leading-tight">{caption}</span>
      </div>
    </div>
  );
}

/* ---------- вертикальные парные бары: план/факт (дни недели или дни месяца) ---------- */
export function WeekBars({ labels, subLabels, fullLabels, plan, fact, height = 240 }: {
  labels: string[]; subLabels?: string[]; fullLabels?: string[];
  plan: number[]; fact: number[]; height?: number;
}) {
  const mounted = useMounted();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...plan, ...fact) * 1.12;
  const many = labels.length > 7;
  const WD_FULL = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

  return (
    <div className="relative">
      <div className={`flex items-end ${many ? "gap-[3px]" : "gap-2"}`} style={{ height }} onMouseLeave={() => setHover(null)}>
        {labels.map((lb, i) => {
          const weekend = !many && i >= 5;
          const diff = fact[i] - plan[i];
          return (
            <div
              key={`${lb}-${i}`}
              className={`flex-1 h-full flex flex-col justify-end items-center gap-1.5 rounded-md cursor-crosshair transition-colors ${weekend ? "bg-[rgba(67,99,122,0.06)]" : ""} ${hover === i ? "bg-[rgba(194,106,0,0.08)]" : ""}`}
              onMouseEnter={() => setHover(i)}
            >
              <div className={`w-full flex-1 flex items-end justify-center ${many ? "gap-[4px] px-[2px]" : "gap-[7px] px-1"}`}>
                <div
                  className="rounded-t-[3px] bg-[linear-gradient(180deg,#7ba2b4,#43637a)]"
                  style={{
                    width: many ? "36%" : "26%", maxWidth: many ? 12 : 22,
                    height: mounted ? `${(plan[i] / max) * 100}%` : "0%",
                    transition: `height 0.9s cubic-bezier(0.22,1,0.36,1) ${many ? i * 28 : i * 65}ms`,
                  }}
                />
                <div
                  className="rounded-t-[3px] bg-[linear-gradient(180deg,#ffb640,#e08e12)] relative"
                  style={{
                    width: many ? "36%" : "26%", maxWidth: many ? 12 : 22,
                    height: mounted ? `${(fact[i] / max) * 100}%` : "0%",
                    transition: `height 0.9s cubic-bezier(0.22,1,0.36,1) ${many ? i * 28 + 50 : i * 65 + 90}ms`,
                    boxShadow: hover === i ? "0 0 14px rgba(194,106,0,0.45)" : undefined,
                  }}
                >
                  <span
                    className={`absolute -top-7 left-1/2 -translate-x-1/2 font-mono text-[13.5px] font-semibold text-[var(--amber)] transition-opacity ${hover === i ? "opacity-100" : "opacity-0"}`}
                  >
                    {fact[i]}
                  </span>
                </div>
              </div>
              <div className="pb-0.5 flex flex-col items-center leading-none">
                <span className={`font-mono ${many ? "text-[9.5px]" : "text-[14px] font-medium"} ${weekend ? "text-[var(--dim)]" : "text-[var(--ink)]"}`}>{lb}</span>
                {subLabels && <span className="font-mono text-[9.5px] text-[var(--dim)] mt-0.5">{subLabels[i]}</span>}
                {!many && (
                  <span className={`font-mono text-[12px] mt-1.5 ${diff >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>
                    {diff >= 0 ? "+" : ""}{diff}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {hover !== null && (
        <div className="tooltip-card" style={{ left: `${((hover + 0.5) / labels.length) * 100}%`, top: 6 }}>
          <div className="text-[#eef6f3] mb-1">{fullLabels?.[hover] ?? WD_FULL[hover]}</div>
          <div className="text-[#a9c3cf]">план&nbsp; <span className="text-[#eef6f3]">{plan[hover]}</span></div>
          <div className="text-[#ffce6b]">факт <span className="text-[#eef6f3]">{fact[hover]}</span></div>
          <div className={fact[hover] >= plan[hover] ? "text-[#3ad6b6]" : "text-[#ff7a63]"}>
            {fact[hover] - plan[hover] >= 0 ? "+" : ""}{fact[hover] - plan[hover]} к плану
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- горизонтальные парные бары по сегментам ---------- */
export function SegmentBars({ segments }: { segments: Segment[] }) {
  const mounted = useMounted();
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(...segments.map((s) => Math.max(s.fact, s.prevYear))) * 1.06;

  return (
    <div className="flex flex-col gap-[7px]">
      {segments.map((s, i) => {
        const delta = s.prevYear ? ((s.fact - s.prevYear) / s.prevYear) * 100 : 0;
        return (
          <div
            key={s.code}
            className={`grid items-center gap-3 rounded-lg px-2 py-[7px] transition-colors cursor-default ${hover === s.code ? "bg-[rgba(255,176,32,0.05)]" : ""}`}
            style={{ gridTemplateColumns: "minmax(118px, 168px) 1fr auto" }}
            onMouseEnter={() => setHover(s.code)}
            onMouseLeave={() => setHover(null)}
          >
            <div className="leading-tight min-w-0">
              <div className="font-display font-semibold text-[15px] text-[var(--ink)] truncate">{s.code}</div>
              <div className="text-[12px] text-[var(--muted)] truncate">{s.name}</div>
            </div>
            <div className="flex flex-col gap-[6px] min-w-0">
              <div className="relative h-[12px] rounded-[3px] bg-[rgba(12,34,38,0.12)] overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-[3px] bg-[linear-gradient(90deg,#e08e12,#ffb640)]"
                  style={{
                    width: mounted ? `${(s.fact / max) * 100}%` : "0%",
                    transition: `width 1s cubic-bezier(0.22,1,0.36,1) ${i * 70}ms`,
                    boxShadow: hover === s.code ? "0 0 12px rgba(255,176,32,0.4)" : undefined,
                  }}
                />
              </div>
              <div className="relative h-[7px] rounded-[3px] bg-[rgba(12,34,38,0.07)] overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-[3px] bg-[#43637a] opacity-85"
                  style={{
                    width: mounted ? `${(s.prevYear / max) * 100}%` : "0%",
                    transition: `width 1s cubic-bezier(0.22,1,0.36,1) ${i * 70 + 60}ms`,
                  }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2.5 justify-end">
              <span className="font-mono text-[13.5px] text-[var(--muted)] whitespace-nowrap">
                <span className="font-semibold text-[var(--amber)]">{fmt(s.fact)}</span> / {fmt(s.prevYear)}
              </span>
              <DeltaPill value={delta} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- линейный график: год к году + прогноз ---------- */
export function LineChart({ labels, a, b, splitIndex, aLabel, bLabel, aColor = "var(--amber)", bColor = "var(--steel)", fmtVal, fmtTick, fmtPoint, forecast = true, showValues = false }: {
  labels: string[]; a: number[]; b: number[]; splitIndex: number;
  aLabel: string; bLabel: string;
  aColor?: string; bColor?: string;
  fmtVal: (v: number) => string; fmtTick: (v: number) => string;
  fmtPoint?: (v: number) => string;
  forecast?: boolean;
  showValues?: boolean;
}) {
  const fPt = fmtPoint ?? fmtVal;
  const mounted = useMounted(150);
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const W = 740, H = 292;
  const padL = 52, padR = 16, padT = 18, padB = 30;

  const model = useMemo(() => {
    const actual = a.slice(0, splitIndex + 1);
    const avg = actual.length ? actual.reduce((x, y) => x + y, 0) / actual.length : 0;
    const proj: number[] = [];
    if (forecast) {
      for (let i = splitIndex; i < labels.length; i++) proj.push(i === splitIndex ? a[splitIndex] : avg);
    }
    const maxRaw = Math.max(...actual, ...(forecast ? [avg] : []), ...b, 1);
    const maxY = maxRaw * 1.14;
    const step = (W - padL - padR) / (labels.length - 1);
    const x = (i: number) => padL + i * step;
    const y = (v: number) => padT + (1 - v / maxY) * (H - padT - padB);
    const pts = (arr: number[]) => arr.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    return { avg, proj, maxY, step, x, y, pts };
  }, [a, b, splitIndex, labels.length, forecast]);

  const actualPts = model.pts(a.slice(0, splitIndex + 1));
  const projPts = model.proj.length ? model.pts(model.proj) : "";
  const areaPts = `${padL},${H - padB} ${actualPts} ${model.x(splitIndex)},${H - padB}`;

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round((px - padL) / model.step);
    setHover(Math.max(0, Math.min(labels.length - 1, i)));
  };

  const gridVals = [0.25, 0.5, 0.75, 1].map((f) => model.maxY * f);
  const hoverIsForecast = hover !== null && hover > splitIndex;
  const hoverA = hover !== null ? (hoverIsForecast ? model.avg : a[hover]) : 0;
  const hoverB = hover !== null ? b[hover] : 0;

  return (
    <div className="relative" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block cursor-crosshair">
        <defs>
          <linearGradient id="areaA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={aColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={aColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridVals.map((v, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={model.y(v)} y2={model.y(v)} stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" opacity="0.7" />
            <text x={padL - 8} y={model.y(v) + 3.5} textAnchor="end" fontSize="11.5" fill="var(--dim)" fontFamily="var(--font-mono)">
              {fmtTick(v)}
            </text>
          </g>
        ))}
        <line x1={padL} x2={W - padR} y1={H - padB} y2={H - padB} stroke="var(--line2)" strokeWidth="1" />
        {labels.map((lb, i) => (
          <text key={lb} x={model.x(i)} y={H - 8} textAnchor="middle" fontSize="11.5"
            fill={i === splitIndex ? "var(--amber)" : "var(--dim)"}
            fontFamily="var(--font-mono)" fontWeight={i === splitIndex ? 700 : 500}>
            {lb}
          </text>
        ))}

        {/* прошлый год */}
        <polyline points={model.pts(b)} fill="none" stroke={bColor} strokeWidth="1.8" strokeDasharray="6 5"
          style={{ opacity: mounted ? 0.9 : 0, transition: "opacity 1s ease 0.2s" }}
        />
        {/* область текущего года */}
        <polygon points={areaPts} fill="url(#areaA)" style={{ opacity: mounted ? 1 : 0, transition: "opacity 1s ease 0.7s" }} />
        {/* факт текущего года */}
        <polyline points={actualPts} fill="none" stroke={aColor} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1"
          style={{
            strokeDashoffset: mounted ? 0 : 1,
            transition: "stroke-dashoffset 1.3s cubic-bezier(0.4,0,0.2,1) 0.15s",
            filter: `drop-shadow(0 0 6px ${aColor})`,
          }}
        />
        {/* прогноз */}
        {forecast && (
          <polyline points={projPts} fill="none" stroke={aColor} strokeWidth="2" strokeDasharray="5 6"
            style={{ opacity: mounted ? 0.6 : 0, transition: "opacity 0.8s ease 1.1s" }}
          />
        )}

        {/* подписи значений */}
        {showValues && a.slice(0, splitIndex + 1).map((v, i) => (
          <text key={`va${i}`} x={model.x(i)} y={model.y(v) - 10} textAnchor="middle" fontSize="11" fontWeight={600}
            fill="var(--amber2)" fontFamily="var(--font-mono)"
            style={{ opacity: mounted ? 1 : 0, transition: `opacity 0.5s ease ${0.25 + i * 0.07}s` }}>
            {fPt(v)}
          </text>
        ))}
        {showValues && b.map((v, i) => (
          <text key={`vb${i}`} x={model.x(i)} y={model.y(v) + 16} textAnchor="middle" fontSize="10"
            fill="var(--steel)" fontFamily="var(--font-mono)"
            style={{ opacity: mounted ? 0.85 : 0, transition: `opacity 0.5s ease ${0.4 + i * 0.05}s` }}>
            {fPt(v)}
          </text>
        ))}
        {showValues && forecast && model.proj.length > 1 && (
          <text x={model.x(labels.length - 1)} y={model.y(model.avg) - 10} textAnchor="middle" fontSize="11" fontStyle="italic"
            fill="var(--amber)" fontFamily="var(--font-mono)"
            style={{ opacity: mounted ? 0.9 : 0, transition: "opacity 0.6s ease 1.2s" }}>
            ≈ {fPt(model.avg)}
          </text>
        )}

        {/* маркер отчётного месяца */}
        <line x1={model.x(splitIndex)} x2={model.x(splitIndex)} y1={padT - 4} y2={H - padB} stroke="var(--amber)" strokeWidth="1" opacity="0.28" />
        <circle cx={model.x(splitIndex)} cy={model.y(a[splitIndex])} r="4.5" fill="var(--bg)" stroke={aColor} strokeWidth="2.4" />

        {/* hover */}
        {hover !== null && (
          <g>
            <line x1={model.x(hover)} x2={model.x(hover)} y1={padT - 4} y2={H - padB} stroke="var(--line2)" strokeWidth="1" />
            <circle cx={model.x(hover)} cy={model.y(hoverB)} r="4" fill="var(--bg)" stroke={bColor} strokeWidth="2" />
            <circle cx={model.x(hover)} cy={model.y(hoverA)} r="4" fill="var(--bg)" stroke={aColor} strokeWidth="2" />
          </g>
        )}
      </svg>

      {hover !== null && (
        <div className="tooltip-card" style={{ left: `${(model.x(hover) / W) * 100}%`, top: `${(Math.min(model.y(hoverA), model.y(hoverB)) / H) * 100}%` }}>
          <div className="text-[#eef6f3] mb-1">{labels[hover]}{hoverIsForecast && forecast ? " · прогноз" : ""}</div>
          <div className="text-[#ffce6b]">{aLabel}&nbsp; <span className="text-[#eef6f3]">{fmtVal(hoverA)}</span></div>
          <div className="text-[#a9c3cf]">{bLabel}&nbsp; <span className="text-[#eef6f3]">{fmtVal(hoverB)}</span></div>
          {hoverB > 0 && (
            <div className={hoverA >= hoverB ? "text-[#3ad6b6]" : "text-[#ff7a63]"}>
              {hoverA >= hoverB ? "+" : ""}{(((hoverA - hoverB) / hoverB) * 100).toFixed(1).replace(".", ",")}%
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- пара больших чисел «факт / прошлый год» ---------- */
export function ComparePair({ cur, prev, curLabel, prevLabel, format = fmt, curColor = "var(--amber2)" }: {
  cur: number; prev: number; curLabel: string; prevLabel: string;
  format?: (v: number) => string; curColor?: string;
}) {
  return (
    <div className="flex items-end gap-6 flex-wrap">
      <div>
        <div className="kicker mb-2">{curLabel}</div>
        <Ticker value={cur} format={format} className="font-display font-bold text-[54px] leading-none" />
      </div>
      <div className="pb-1.5">
        <div className="kicker mb-2">{prevLabel}</div>
        <div className="font-display font-semibold text-[28px] leading-none text-[var(--steel)]">{format(prev)}</div>
      </div>
    </div>
  );
}
