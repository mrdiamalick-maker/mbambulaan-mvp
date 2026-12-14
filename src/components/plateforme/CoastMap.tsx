import Link from "next/link";
import type { Health, TerritorySummary } from "@/domain/plateforme";

// Carte SCHÉMATIQUE du littoral sénégalais : le trait de côte est une
// simplification à grande échelle (quelques dizaines de points), pas un
// fond cartographique officiel. Les points des territoires, eux, viennent
// des coordonnées enregistrées dans les données.

const LON_MIN = -17.75;
const LON_MAX = -15.55;
const LAT_MIN = 12.15;
const LAT_MAX = 16.75;
const KY = 150; // px par degré de latitude
const KX = KY * Math.cos((14.4 * Math.PI) / 180);
export const MAP_W = Math.round((LON_MAX - LON_MIN) * KX);
export const MAP_H = Math.round((LAT_MAX - LAT_MIN) * KY);

const x = (lon: number) => (lon - LON_MIN) * KX;
const y = (lat: number) => (LAT_MAX - lat) * KY;
const pts = (list: Array<[number, number]>) => list.map(([lat, lon]) => `${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(" ");

const COAST: Array<[number, number]> = [
  [16.75, -16.33], [16.4, -16.45], [16.03, -16.52], [15.7, -16.62], [15.46, -16.72], [15.2, -16.9], [14.95, -17.1],
  [14.86, -17.25], [14.78, -17.38], [14.75, -17.53], [14.67, -17.45], [14.68, -17.39], [14.72, -17.27], [14.7, -17.16],
  [14.56, -17.1], [14.42, -16.98], [14.17, -16.85], [14.0, -16.79], [13.88, -16.76], [13.72, -16.62], [13.6, -16.6],
  [13.45, -16.7], [13.25, -16.8], [13.05, -16.79], [12.8, -16.78], [12.55, -16.77], [12.39, -16.79], [12.15, -16.75]
];

const LAND: Array<[number, number]> = [...COAST, [LAT_MIN, LON_MAX], [LAT_MAX, LON_MAX]];

const GAMBIA: Array<[number, number]> = [
  [13.6, -16.6], [13.59, LON_MAX], [13.27, LON_MAX], [13.15, -15.85], [13.07, -16.4], [13.05, -16.79], [13.25, -16.8], [13.45, -16.7]
];

const HEALTH_FILL: Record<Health, string> = { critique: "#F48A80", vigilance: "#F2B347", stable: "#9FD6F2" };

export function CoastMap({ territories, height = 640 }: { territories: TerritorySummary[]; height?: number }) {
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ width: "100%", height, display: "block" }} role="img" aria-label="Carte schématique des territoires du littoral et de leur état">
      <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="#042442" />
      <polygon points={pts(LAND)} fill="#0D3560" stroke="#1E4670" strokeWidth="1.5" />
      <polygon points={pts(GAMBIA)} fill="#0A2F55" stroke="#1E4670" strokeWidth="1" />
      <text x={x(-15.75)} y={y(13.36)} fill="#69727D" fontSize="11" fontFamily="var(--font-ui)" letterSpacing="1.5" textAnchor="end">GAMBIE</text>
      <text x={x(-15.75)} y={y(16.55)} fill="#69727D" fontSize="11" fontFamily="var(--font-ui)" letterSpacing="1.5" textAnchor="end">MAURITANIE</text>
      <text x={x(-17.6)} y={y(15.6)} fill="#4CC3EE" fontSize="11" fontFamily="var(--font-ui)" letterSpacing="2" opacity="0.8">OCÉAN</text>
      <text x={x(-17.6)} y={y(15.6) + 15} fill="#4CC3EE" fontSize="11" fontFamily="var(--font-ui)" letterSpacing="2" opacity="0.8">ATLANTIQUE</text>
      {territories.map((t) => {
        const r = 5 + Math.min(7, t.openSituations * 1.5);
        const showLabel = t.health !== "stable" || ["saint-louis", "kafountine", "lompoul"].includes(t.id);
        return (
          <Link key={t.id} href={`/espace/etat/territoires/${t.id}`}>
            <g style={{ cursor: "pointer" }}>
              <title>{`${t.name} · ${t.health} · ${t.openSituations} situation(s) ouverte(s)`}</title>
              {t.health !== "stable" && <circle cx={x(t.longitude)} cy={y(t.latitude)} r={r + 6} fill={HEALTH_FILL[t.health]} opacity="0.18" />}
              <circle cx={x(t.longitude)} cy={y(t.latitude)} r={r} fill={HEALTH_FILL[t.health]} stroke="#042442" strokeWidth="2" />
              {showLabel && (
                <text
                  x={t.longitude < -17.35 ? x(t.longitude) - r - 6 : x(t.longitude) + r + 6}
                  y={y(t.latitude) + 4}
                  textAnchor={t.longitude < -17.35 ? "end" : "start"}
                  fill="#FFFFFF"
                  fontSize="12.5"
                  fontWeight="600"
                  fontFamily="var(--font-ui)"
                >
                  {t.name}
                </text>
              )}
            </g>
          </Link>
        );
      })}
    </svg>
  );
}

export function MapLegend() {
  return (
    <>
      {(["critique", "vigilance", "stable"] as Health[]).map((h) => (
        <span key={h} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: HEALTH_FILL[h] }} />
          {h === "critique" ? "Critique" : h === "vigilance" ? "Vigilance" : "Stable"}
        </span>
      ))}
      <span>Taille du point : situations ouvertes</span>
      <span>Carte schématique</span>
    </>
  );
}
