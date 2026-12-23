"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { count, jt, monthLabel, rp } from "./format";
import { useCopy } from "./language";
import { MONTHS, YEARS, type Month } from "./model";

const HEIGHT = 380;
const LEFT = 52;
const RIGHT = 12;
const TOP = 28;
const BOTTOM = 36;
const TOOLTIP_WIDTH = 240;

function niceStep(raw: number) {
  const power = 10 ** Math.floor(Math.log10(raw));
  const n = raw / power;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * power;
}

export function CashChart({ months, trough }: { months: Month[]; trough: Month }) {
  const copy = useCopy();
  const wrap = useRef<HTMLDivElement>(null);
  // Drawn at its real width, so labels keep their size on a phone.
  const [width, setWidth] = useState(900);
  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!wrap.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, []);

  const values = months.flatMap((r) => [r.cum, r.net]).concat(0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.08 || 1e6;
  const low = min - pad;
  const high = max + pad;
  const plotWidth = width - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const slot = plotWidth / MONTHS;
  const x = (m: number) => LEFT + (m - 0.5) * slot;
  const y = (v: number) => TOP + ((high - v) / (high - low)) * plotHeight;

  const step = niceStep((high - low) / 6);
  const firstTick = Math.ceil(low / step);
  const ticks = Array.from({ length: Math.floor(high / step) - firstTick + 1 }, (_, i) => (firstTick + i) * step);

  const last = months[MONTHS - 1];
  const active = hover ? months[hover.index] : null;
  const labelInset = Math.min(100, plotWidth / 2);

  const track = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const index = Math.min(MONTHS - 1, Math.max(0, Math.floor((px - LEFT) / slot)));
    setHover({ index, x: px, y: e.clientY - box.top });
  };

  return (
    <div className="fp-chart" ref={wrap}>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        width="100%"
        height={HEIGHT}
        role="img"
        aria-label={copy.chartLabel(YEARS)}
        onPointerDown={track}
        onPointerMove={track}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={width - RIGHT} y1={y(t)} y2={y(t)} className={t === 0 ? "axis" : "gridline"} />
            <text x={LEFT - 8} y={y(t) + 4} textAnchor="end">{count(Math.round(t / 1e6) + 0)}</text>
          </g>
        ))}
        {Array.from({ length: YEARS }, (_, i) => (
          <g key={i}>
            {i > 0 && (
              <line x1={LEFT + i * 12 * slot} x2={LEFT + i * 12 * slot} y1={TOP} y2={TOP + plotHeight} className="year" />
            )}
            <text x={LEFT + (i * 12 + 6) * slot} y={HEIGHT - 12} textAnchor="middle">{copy.year(i + 1)}</text>
          </g>
        ))}
        {months.map((r) => (
          <rect
            key={r.m}
            x={x(r.m) - slot * 0.325}
            y={Math.min(y(0), y(r.net))}
            width={slot * 0.65}
            height={Math.abs(y(r.net) - y(0))}
            className={r.net < 0 ? "loss" : "gain"}
          />
        ))}
        <path d={`M${months.map((r) => `${x(r.m)},${y(r.cum)}`).join("L")}`} className="cash" />
        {active && (
          <>
            <rect x={LEFT + (active.m - 1) * slot} y={TOP} width={slot} height={plotHeight} className="hover" />
            <circle cx={x(active.m)} cy={y(active.cum)} r={4} className="dot" />
          </>
        )}
        {trough.cum < 0 && (
          <>
            <circle cx={x(trough.m)} cy={y(trough.cum)} r={4.5} className="dot" />
            <text
              x={Math.min(Math.max(x(trough.m), LEFT + labelInset), width - RIGHT - labelInset)}
              y={y(trough.cum) + 20}
              textAnchor="middle"
              className="mark"
            >
              {copy.peak(`Rp ${jt(-trough.cum)} jt`, trough.m)}
            </text>
          </>
        )}
        <text x={width - RIGHT} y={Math.max(y(last.cum) - 10, TOP + 10)} textAnchor="end" className="mark">
          Rp {jt(last.cum)} jt
        </text>
        <text x={LEFT} y={TOP - 12}>Rp juta</text>
      </svg>
      {active && hover && (
        <div
          className="fp-tip"
          style={{
            width: TOOLTIP_WIDTH,
            left: Math.min(Math.max(0, hover.x + 14), Math.max(0, width - TOOLTIP_WIDTH)),
            top: hover.y + 18,
          }}
        >
          <b>{copy.month(active.m)} · {monthLabel(copy, active.m)}</b>
          <span>{copy.tip.orders}: {count(active.ordersPerDay)}</span>
          <span>{copy.tip.revenue}: {rp(active.revenue)}</span>
          <span>{copy.tip.fixed}: {rp(active.fixed)}</span>
          <span>{copy.tip.net}: <b className={active.net < 0 ? "neg" : "pos"}>{rp(active.net)}</b></span>
          <span>{copy.tip.cum}: <b>{rp(active.cum)}</b></span>
        </div>
      )}
    </div>
  );
}
