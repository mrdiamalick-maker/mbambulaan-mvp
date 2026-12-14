"use client";

import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import styles from "./charts.module.css";

// Palette des graphiques, tirée de la charte et validée (contraste,
// séparation pour les daltonismes) : deux séries au plus par graphique.
export const SERIES = ["#1A5FA8", "#009BD1"] as const;
const AXIS = { fontSize: 12, fill: "#69727D" };

interface Row { week: string; [key: string]: string | number }

function TipBox({ active, payload, label, names }: { active?: boolean; payload?: Array<{ dataKey: string; value: number; color: string }>; label?: string; names: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tip}>
      <span className={styles.tipLabel}>Semaine du {label}</span>
      {payload.map((p) => (
        <span key={p.dataKey} className={styles.tipRow}>
          <i style={{ background: p.color }} />
          {names[p.dataKey] ?? p.dataKey}
          <b>{p.value}</b>
        </span>
      ))}
    </div>
  );
}

export function WeeklyBars({ data, dataKey, name, height = 240 }: { data: Row[]; dataKey: string; name: string; height?: number }) {
  return (
    <div className={styles.chart} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 18, right: 4, left: -18, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="#DCE3EA" />
          <XAxis dataKey="week" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={14} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
          <Tooltip cursor={{ fill: "#F6F6F6" }} content={<TipBox names={{ [dataKey]: name }} />} />
          <Bar dataKey={dataKey} fill={SERIES[0]} radius={[4, 4, 0, 0]} maxBarSize={36}>
            <LabelList dataKey={dataKey} position="top" className={styles.barLabel} formatter={(v: number) => (v ? v : "")} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TwoLines({ data, a, b, height = 260 }: { data: Row[]; a: { key: string; name: string }; b: { key: string; name: string }; height?: number }) {
  const names = { [a.key]: a.name, [b.key]: b.name };
  return (
    <div className={styles.block}>
      <div className={styles.legend}>
        <span><i style={{ background: SERIES[0] }} />{a.name}</span>
        <span><i style={{ background: SERIES[1] }} />{b.name}</span>
      </div>
      <div className={styles.chart} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#DCE3EA" />
            <XAxis dataKey="week" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={14} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip cursor={{ stroke: "#69727D", strokeDasharray: "3 3" }} content={<TipBox names={names} />} />
            <Line type="monotone" dataKey={a.key} stroke={SERIES[0]} strokeWidth={2.5} dot={{ r: 3, fill: SERIES[0], strokeWidth: 0 }} activeDot={{ r: 6, stroke: "#FFFFFF", strokeWidth: 2 }} />
            <Line type="monotone" dataKey={b.key} stroke={SERIES[1]} strokeWidth={2.5} dot={{ r: 3, fill: SERIES[1], strokeWidth: 0 }} activeDot={{ r: 6, stroke: "#FFFFFF", strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CategoryBars({ data, height = 220, unit = "situations" }: { data: Array<{ label: string; value: number }>; height?: number; unit?: string }) {
  return (
    <div className={styles.chart} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 18, right: 4, left: -18, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke="#DCE3EA" />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={0} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
          <Tooltip
            cursor={{ fill: "#F6F6F6" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={styles.tip}>
                  <span className={styles.tipLabel}>{label}</span>
                  <span className={styles.tipRow}><b>{payload[0].value as number}</b> {unit}</span>
                </div>
              ) : null
            }
          />
          <Bar dataKey="value" fill={SERIES[1]} radius={[4, 4, 0, 0]} maxBarSize={56}>
            <LabelList dataKey="value" position="top" className={styles.barLabel} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Spark({ values, color = SERIES[1], height = 40 }: { values: number[]; color?: string; height?: number }) {
  const width = 160;
  const max = Math.max(1, ...values);
  const step = width / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, height - 3 - (v / max) * (height - 8)]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1] ?? [0, 0];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" width="100%" height={height} aria-hidden className={styles.spark}>
      <polygon points={`0,${height} ${line} ${width},${height}`} fill={color} opacity={0.12} />
      <polyline points={line} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r={3} fill={color} />
    </svg>
  );
}
