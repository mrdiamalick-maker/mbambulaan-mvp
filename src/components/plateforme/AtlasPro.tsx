"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Fish, Layers, MapPinned, Radio, Snowflake, TriangleAlert, X } from "lucide-react";
import {
  cityLabels,
  graticulePath,
  neighbourLabels,
  neighbouringCountriesPath,
  rivers,
  senegalPath
} from "@/domain/geo/senegal-atlas-geometry";
import styles from "./atlas.module.css";

export interface AtlasPoint {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  health: "stable" | "vigilance" | "critique";
  quais: number;
  voices: number;
  recent: number; // remontées des dernières 48 h
  openSituations: number;
  critical: number;
  settled: number;
  needsOpen: number;
  relations: number;
  infraTotal: number;
  infraDown: number;
  infraFragile: number;
  trend: number[];
  themes: Array<{ label: string; value: number }>;
  latest: Array<{ id: string; at: string; kind: string; title: string }>;
  // Derniers chiffres déclarés par le relais du quai (par quai, jamais par personne).
  declared?: { sorties?: number; rentrees?: number; catch?: string; price?: string; sensitization?: string; verified?: boolean; at: string };
}

type LayerKey = "etat" | "remontees" | "situations" | "infrastructures" | "debarquements";

const LAYERS: Array<{ key: LayerKey; label: string; icon: React.ReactNode }> = [
  { key: "etat", label: "État des territoires", icon: <MapPinned size={16} /> },
  { key: "remontees", label: "Remontées terrain", icon: <Radio size={16} /> },
  { key: "situations", label: "Situations ouvertes", icon: <TriangleAlert size={16} /> },
  { key: "infrastructures", label: "Froid et équipements", icon: <Snowflake size={16} /> },
  { key: "debarquements", label: "Débarquements du jour", icon: <Fish size={16} /> }
];

// Cadrages : [x, y, largeur, hauteur] dans le plan 900×620 de la géométrie.
const ZONES: Array<{ key: string; label: string; box: [number, number, number, number] }> = [
  { key: "littoral", label: "Tout le littoral", box: [200, 140, 300, 390] },
  { key: "grande-cote", label: "Grande-Côte", box: [292, 150, 130, 140] },
  { key: "cap-vert", label: "Dakar et Cap-Vert", box: [284, 262, 64, 50] },
  { key: "petite-cote", label: "Petite-Côte et Saloum", box: [316, 288, 104, 112] },
  { key: "casamance", label: "Casamance", box: [326, 428, 90, 96] },
  { key: "national", label: "Sénégal", box: [0, 0, 900, 620] }
];

const HEALTH: Record<AtlasPoint["health"], { fill: string; label: string }> = {
  critique: { fill: "#F48A80", label: "Critique" },
  vigilance: { fill: "#F2B347", label: "Vigilance" },
  stable: { fill: "#9FD6F2", label: "Stable" }
};

const fmtTime = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function useAnimatedBox(target: [number, number, number, number]) {
  const [box, setBox] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - start) / 650);
      const e = 1 - Math.pow(1 - p, 3);
      const next = origin.map((v, i) => v + (target[i] - v) * e) as [number, number, number, number];
      setBox(next);
      from.current = next;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.join(",")]);
  return box;
}

function Sparkline({ values, width = 220, height = 48 }: { values: number[]; width?: number; height?: number }) {
  const max = Math.max(1, ...values);
  const step = width / Math.max(1, values.length - 1);
  const points = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 4 - (v / max) * (height - 10)).toFixed(1)}`);
  const last = points[points.length - 1]?.split(",").map(Number) ?? [0, 0];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label={`Remontées par semaine : ${values.join(", ")}`}>
      <path d={`M0,${height} L${points.join(" L")} L${width},${height} Z`} fill="#009BD1" opacity={0.14} />
      <polyline points={points.join(" ")} fill="none" stroke="#009BD1" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={4} fill="#009BD1" stroke="#042442" strokeWidth={2} />
    </svg>
  );
}

export function AtlasPro({ points, totals }: { points: AtlasPoint[]; totals: { voices: number; recent: number; open: number; infraDown: number } }) {
  const [layer, setLayer] = useState<LayerKey>("etat");
  const [zone, setZone] = useState("littoral");
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const target = useMemo(() => {
    const point = points.find((p) => p.id === selected);
    if (point && zone === "focus") return [point.x - 34, point.y - 28, 68, 56] as [number, number, number, number];
    return ZONES.find((z) => z.key === zone)?.box ?? ZONES[0].box;
  }, [zone, selected, points]);
  const box = useAnimatedBox(target);
  // Taille réelle de la carte à l'écran : les symboles et les textes gardent
  // la même taille en pixels quel que soit le zoom.
  const wrap = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 900, h: 640 });
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = 1 / Math.min(size.w / box[2], size.h / box[3]); // unités de carte par pixel
  const current = points.find((p) => p.id === selected);
  const hovered = points.find((p) => p.id === hover);

  const maxVoices = Math.max(1, ...points.map((p) => p.voices));
  const maxOpen = Math.max(1, ...points.map((p) => p.openSituations));
  const landed = (p: AtlasPoint) => p.declared?.rentrees ?? p.declared?.sorties ?? 0;
  const maxLanded = Math.max(1, ...points.map(landed));
  const radius = (p: AtlasPoint) => {
    if (layer === "remontees") return 5 + Math.sqrt(p.voices / maxVoices) * 15;
    if (layer === "situations") return 5 + Math.sqrt(p.openSituations / maxOpen) * 15;
    if (layer === "infrastructures") return 6 + Math.min(10, p.infraTotal * 1.6);
    if (layer === "debarquements") return p.declared ? 6 + Math.sqrt(landed(p) / maxLanded) * 14 : 4.5;
    return 7;
  };
  const fill = (p: AtlasPoint) => {
    if (layer === "etat") return HEALTH[p.health].fill;
    if (layer === "remontees") return "#009BD1";
    if (layer === "situations") return p.critical ? "#F48A80" : "#9FD6F2";
    if (layer === "debarquements") return p.declared ? "#5CCB8F" : "#4F6B86";
    return p.infraDown ? "#F48A80" : p.infraFragile ? "#F2B347" : "#9FD6F2";
  };
  const ranking = [...points].sort((a, b) => {
    if (layer === "remontees") return b.voices - a.voices;
    if (layer === "situations") return b.openSituations - a.openSituations;
    if (layer === "infrastructures") return b.infraDown + b.infraFragile - (a.infraDown + a.infraFragile);
    if (layer === "debarquements") return landed(b) - landed(a) || Number(Boolean(b.declared)) - Number(Boolean(a.declared));
    const order = { critique: 0, vigilance: 1, stable: 2 };
    return order[a.health] - order[b.health] || b.openSituations - a.openSituations;
  });
  const metric = (p: AtlasPoint) => {
    if (layer === "remontees") return `${p.voices} remontée${p.voices > 1 ? "s" : ""}`;
    if (layer === "situations") return `${p.openSituations} ouverte${p.openSituations > 1 ? "s" : ""}`;
    if (layer === "infrastructures") return p.infraTotal ? `${p.infraDown + p.infraFragile} / ${p.infraTotal} en difficulté` : "Aucun équipement";
    if (layer === "debarquements") {
      if (!p.declared) return "Pas encore de déclaration";
      if (p.declared.rentrees !== undefined) return `${p.declared.rentrees} pirogues rentrées`;
      return `${p.declared.sorties} pirogues sorties`;
    }
    return HEALTH[p.health].label;
  };

  // Placement des noms : par ordre d'importance, à droite du point, sinon à
  // gauche ; un nom qui chevaucherait un autre n'est pas affiché (il reste
  // visible au survol et dans le classement).
  const placement = new Map<string, "right" | "left">();
  {
    const boxes: Array<[number, number, number, number]> = [];
    const overlaps = (b: [number, number, number, number]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const scr = (p: AtlasPoint) => [(p.x - box[0]) / k, (p.y - box[1]) / k, radius(p)] as const;
    for (const p of points) {
      const [px, py, r] = scr(p);
      boxes.push([px - r, py - r, px + r, py + r]);
    }
    for (const p of [...points].sort((a, b) => b.voices - a.voices)) {
      const [px, py, r] = scr(p);
      const w = p.name.length * 6.6 + 6;
      const right: [number, number, number, number] = [px + r + 3, py - 8, px + r + 3 + w, py + 8];
      const left: [number, number, number, number] = [px - r - 3 - w, py - 8, px - r - 3, py + 8];
      if (!overlaps(right)) { placement.set(p.id, "right"); boxes.push(right); }
      else if (!overlaps(left)) { placement.set(p.id, "left"); boxes.push(left); }
    }
  }

  const select = (id: string) => {
    setSelected(id);
    setZone("focus");
  };

  return (
    <div className={styles.atlas}>
      <div className={styles.toolbar}>
        <div className={styles.layers} role="radiogroup" aria-label="Couche affichée">
          <Layers size={16} className={styles.toolIcon} aria-hidden />
          {LAYERS.map((l) => (
            <button key={l.key} role="radio" aria-checked={layer === l.key} className={`${styles.chip} ${layer === l.key ? styles.chipOn : ""}`} onClick={() => setLayer(l.key)}>
              {l.icon}
              {l.label}
            </button>
          ))}
        </div>
        <div className={styles.zones} aria-label="Cadrage">
          {ZONES.map((z) => (
            <button key={z.key} className={`${styles.zone} ${zone === z.key ? styles.zoneOn : ""}`} onClick={() => { setZone(z.key); setSelected(null); }}>
              {z.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.mapWrap}>
          <svg
            ref={wrap}
            className={styles.map}
            viewBox={box.map((v) => v.toFixed(2)).join(" ")}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Atlas du littoral sénégalais : territoires suivis et leur état"
          >
            <rect x={-2000} y={-2000} width={5000} height={5000} fill="#042442" />
            <path d={graticulePath} fill="none" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={0.8 * k} />
            <path d={neighbouringCountriesPath} fill="#0A3157" stroke="#1C4C7A" strokeWidth={0.8 * k} />
            <path d={senegalPath} fill="#0D3C69" stroke="#3A79B3" strokeWidth={1.2 * k} />
            {rivers.map((r, i) => (
              <path key={i} d={r.d} fill="none" stroke="#2A6CA8" strokeWidth={1.4 * k} strokeLinecap="round" />
            ))}
            {neighbourLabels.map((l) => (
              <text key={l.name} x={l.x} y={l.y} className={styles.neighbour} style={{ fontSize: 11 * k }}>
                {l.name}
              </text>
            ))}
            {cityLabels.map((c) => (
              <g key={c.name}>
                <circle cx={c.x} cy={c.y} r={1.8 * k} fill="#6E8FB0" />
                <text x={c.x + 4 * k} y={c.y + 3.5 * k} className={styles.city} style={{ fontSize: 9.5 * k }}>
                  {c.name}
                </text>
              </g>
            ))}

            {points.map((p) => {
              const r = radius(p) * k;
              const on = p.id === selected || p.id === hover;
              return (
                <g
                  key={p.id}
                  className={styles.point}
                  onClick={() => select(p.id)}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && select(p.id)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.name} : ${metric(p)}`}
                >
                  {p.recent > 0 && layer !== "infrastructures" && (
                    <circle cx={p.x} cy={p.y} r={r} fill="none" stroke={fill(p)} strokeWidth={1.5 * k} className={styles.pulse} style={{ transformOrigin: `${p.x}px ${p.y}px` }} />
                  )}
                  <circle cx={p.x} cy={p.y} r={Math.max(r, 12 * k)} fill="transparent" />
                  <circle cx={p.x} cy={p.y} r={r} fill={fill(p)} fillOpacity={layer === "etat" ? 1 : 0.85} stroke={on ? "#FFFFFF" : "#042442"} strokeWidth={(on ? 2.4 : 1.6) * k} />
                  {(on || placement.has(p.id)) && (
                    <text
                      x={placement.get(p.id) === "left" ? p.x - r - 4 * k : p.x + r + 4 * k}
                      y={p.y + 4 * k}
                      textAnchor={placement.get(p.id) === "left" ? "end" : "start"}
                      className={styles.label}
                      style={{ fontSize: 11 * k, strokeWidth: 3 * k }}
                    >
                      {p.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {hovered && !current && (
            <div className={styles.hoverCard} aria-hidden>
              <strong>{hovered.name}</strong>
              <span>{hovered.region} · {metric(hovered)}</span>
            </div>
          )}

          <div className={styles.legend}>
            {layer === "etat" && (["critique", "vigilance", "stable"] as const).map((h) => (
              <span key={h}><i style={{ background: HEALTH[h].fill }} />{HEALTH[h].label}</span>
            ))}
            {layer === "remontees" && <span><i style={{ background: "#009BD1" }} />Taille : remontées du terrain · halo : actif depuis 48 h</span>}
            {layer === "situations" && (<><span><i style={{ background: "#F48A80" }} />Avec priorité haute ou critique</span><span><i style={{ background: "#9FD6F2" }} />Sans urgence</span></>)}
            {layer === "infrastructures" && (<><span><i style={{ background: "#F48A80" }} />Équipement à l&apos;arrêt</span><span><i style={{ background: "#F2B347" }} />Fragile</span><span><i style={{ background: "#9FD6F2" }} />En état</span></>)}
            {layer === "debarquements" && (<><span><i style={{ background: "#5CCB8F" }} />Taille : pirogues rentrées, déclarées par le relais</span><span><i style={{ background: "#4F6B86" }} />Pas encore de déclaration</span></>)}
          </div>
        </div>

        <aside className={styles.panel}>
          {current ? (
            <div className={styles.detail}>
              <div className={styles.detailHead}>
                <div>
                  <span className={styles.over}>{current.region} · {current.quais} quai{current.quais > 1 ? "s" : ""}</span>
                  <h3 className={styles.detailTitle}>{current.name}</h3>
                </div>
                <button className={styles.close} onClick={() => { setSelected(null); setZone("littoral"); }} aria-label="Fermer la fiche">
                  <X size={18} />
                </button>
              </div>
              <span className={styles.health} style={{ background: HEALTH[current.health].fill }}>{HEALTH[current.health].label}</span>
              <div className={styles.figures}>
                <div><b>{current.voices}</b><span>remontées</span></div>
                <div><b>{current.openSituations}</b><span>situations ouvertes</span></div>
                <div><b>{current.settled}</b><span>réglées</span></div>
                <div><b>{current.relations}</b><span>besoins pris en charge</span></div>
              </div>
              {current.declared && (
                <div className={styles.block}>
                  <span className={styles.blockTitle}>{current.declared.verified ? "Déclaré par le relais, vérifié avec le CLPA" : "Déclaré par le relais"} · {fmtTime.format(new Date(current.declared.at))}</span>
                  <span className={styles.small}>
                    {[
                      current.declared.sorties !== undefined ? `${current.declared.sorties} pirogues sorties` : "",
                      current.declared.catch ?? "",
                      current.declared.price ?? "",
                      current.declared.sensitization ?? ""
                    ].filter(Boolean).join(" · ")}
                  </span>
                </div>
              )}
              <div className={styles.block}>
                <span className={styles.blockTitle}>Remontées par semaine · 12 semaines</span>
                <Sparkline values={current.trend} />
              </div>
              {current.themes.length > 0 && (
                <div className={styles.block}>
                  <span className={styles.blockTitle}>Ce qui remonte de ce quai</span>
                  {current.themes.map((t) => (
                    <div key={t.label} className={styles.theme}>
                      <span>{t.label}</span>
                      <span className={styles.themeBar}><i style={{ width: `${(t.value / current.themes[0].value) * 100}%` }} /></span>
                      <b>{t.value}</b>
                    </div>
                  ))}
                </div>
              )}
              {current.latest.length > 0 && (
                <div className={styles.block}>
                  <span className={styles.blockTitle}>Dernières remontées</span>
                  {current.latest.map((m) => (
                    <div key={m.id} className={styles.msg}>
                      <span className={styles.msgMeta}>{m.kind} · {fmtTime.format(new Date(m.at))}</span>
                      <span>{m.title}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className={styles.block}>
                <span className={styles.blockTitle}>Équipements</span>
                <span className={styles.small}>
                  {current.infraTotal ? `${current.infraTotal} suivis · ${current.infraDown} à l'arrêt · ${current.infraFragile} fragile${current.infraFragile > 1 ? "s" : ""}` : "Aucun équipement enregistré"}
                  {current.needsOpen ? ` · ${current.needsOpen} besoin${current.needsOpen > 1 ? "s" : ""} en attente` : ""}
                </span>
              </div>
              <Link href={`/espace/etat/territoires/${current.id}`} className={styles.cta}>
                Ouvrir la fiche du territoire <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className={styles.detail}>
              <span className={styles.over}>Littoral · {points.length} territoires</span>
              {layer === "debarquements" ? (
                <div className={styles.figures}>
                  <div><b>{points.filter((p) => p.declared).length}</b><span>quais qui déclarent</span></div>
                  <div><b>{points.reduce((n, p) => n + (p.declared?.sorties ?? 0), 0)}</b><span>pirogues sorties</span></div>
                  <div><b>{points.reduce((n, p) => n + (p.declared?.rentrees ?? 0), 0)}</b><span>pirogues rentrées</span></div>
                  <div><b>{points.length - points.filter((p) => p.declared).length}</b><span>quais sans déclaration</span></div>
                </div>
              ) : (
                <div className={styles.figures}>
                  <div><b>{totals.voices}</b><span>remontées comprises</span></div>
                  <div><b>{totals.recent}</b><span>depuis 48 h</span></div>
                  <div><b>{totals.open}</b><span>situations ouvertes</span></div>
                  <div><b>{totals.infraDown}</b><span>équipements à l&apos;arrêt</span></div>
                </div>
              )}
              <span className={styles.blockTitle}>Classement · {LAYERS.find((l) => l.key === layer)?.label}</span>
              <div className={styles.ranking}>
                {(showAll ? ranking : ranking.slice(0, 8)).map((p, i) => (
                  <button key={p.id} className={styles.rank} onClick={() => select(p.id)} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}>
                    <span className={styles.rankNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.rankName}>{p.name}<small>{p.region}</small></span>
                    <span className={styles.rankValue}>
                      <i style={{ background: fill(p) }} />
                      {metric(p)}
                    </span>
                  </button>
                ))}
                {!showAll && ranking.length > 8 && (
                  <button className={styles.more} onClick={() => setShowAll(true)}>Voir les {ranking.length} territoires</button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
