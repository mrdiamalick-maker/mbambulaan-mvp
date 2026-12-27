import Link from "next/link";
import { impactSummary } from "@/domain/services";
import { listServiceOrders } from "@/server/services-repository";

// Ce que les services rapportent aux quais. Données simulées en
// démonstration (et dites comme telles) ; rien n'est affiché en réel tant
// qu'aucun service n'est réalisé.
export async function ImpactCounter({ dark = false, link = true }: { dark?: boolean; link?: boolean }) {
  let sum: ReturnType<typeof impactSummary> | null = null;
  try {
    sum = impactSummary(await listServiceOrders());
  } catch {
    sum = null;
  }
  if (!sum || sum.done === 0) return null;
  const ink = dark ? "#fff" : "#042442";
  const muted = dark ? "#C8D6E3" : "#69727D";
  const box = { display: "flex", flexDirection: "column" as const, gap: 4, padding: "16px 18px", borderRadius: 16, background: dark ? "rgba(255,255,255,0.06)" : "#fff", border: `1px solid ${dark ? "rgba(255,255,255,0.14)" : "#DCE3EA"}` };
  const big = { font: "700 26px/1.15 var(--display, Poppins)", color: ink };
  const small = { font: "500 13.5px/1.4 var(--ui, Inter)", color: muted };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <div style={{ ...box, background: "#004C93", border: "1px solid #004C93" }}><span style={{ ...big, color: "#fff" }}>{sum.toQuai.toLocaleString("fr-FR")} FCFA</span><span style={{ ...small, color: "#D6E9F7" }}>revenus aux quais</span></div>
        <div style={box}><span style={big}>{sum.done}</span><span style={small}>services réalisés</span></div>
        <div style={box}><span style={big}>{sum.quais.filter((q) => q.quai !== "Quai non précisé").length}</span><span style={small}>quais concernés</span></div>
      </div>
      {sum.simulated && <span style={{ ...small, fontWeight: 600 }}>Données simulées : une projection réaliste de ce que les services peuvent rapporter, pas des résultats réels.</span>}
      {link && <Link href="/filiere#services" style={{ ...small, color: dark ? "#9FD6F2" : "#004C93", fontWeight: 600 }}>Voir les services à impact</Link>}
    </div>
  );
}
