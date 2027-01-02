import Link from "next/link";
import { FileText, TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { AtlasPro } from "@/components/plateforme/AtlasPro";
import { voices } from "@/domain/plateforme-analytics";
import { atlasData } from "@/domain/plateforme-atlas";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { alertsWithNames, decisionQueue, territorySummaries } from "@/domain/plateforme";
import v from "./vue.module.css";
import { Today, type TodayItem } from "@/components/plateforme/Today";
import { TrustBadge } from "@/components/plateforme/VerifyDeclaration";
import { declarationText, quaiDeclarationBoard } from "@/domain/quai-declarations";

export const dynamic = "force-dynamic";

// Vue nationale : l'Atlas du littoral d'abord. Une phrase, une ligne pour
// ce qui attend une décision, la carte, puis ce qu'il faut anticiper.

export default async function EtatVueNationale() {
  const ctx = await requireSpace("etat", "/espace/etat");
  const state = await getState();
  const now = Date.now();
  const alerts = alertsWithNames(state);
  const territories = territorySummaries(state, alerts);
  const queue = decisionQueue(state);
  const escalated = queue.filter((q) => q.escalated).length;
  const week = voices(state).filter((x) => now - new Date(x.at).getTime() < 7 * 86_400_000).length;
  const critical = territories.filter((t) => t.health === "critique");
  const { points, totals } = atlasData(state);
  const declarations = quaiDeclarationBoard(state);
  const stopped = state.infrastructures.filter((i) => i.status === "indisponible");
  const nameOf = (id: string) => state.territories.find((t) => t.id === id)?.name ?? "";
  const topAlert = alerts.find((a) => a.attentionLevel === "critique") ?? alerts[0];
  const candidates: Array<TodayItem | undefined> = [
    queue.length ? { tone: "red" as const, text: `${queue.length} décision${queue.length > 1 ? "s vous attendent" : " vous attend"}${escalated ? `, dont ${escalated} transmise${escalated > 1 ? "s" : ""} par le Guichet` : ""}.`, href: "/espace/etat/decisions", cta: "Décider" } : undefined,
    stopped.length ? { tone: "red" as const, text: stopped.length === 1 ? `${stopped[0].name} est à l'arrêt.` : `${stopped.length} équipements sont à l'arrêt, dont ${stopped[0].name}.`, href: "#atlas", cta: "Sur la carte" } : undefined,
    topAlert ? { tone: "blue" as const, text: `À anticiper : ${topAlert.title}${topAlert.territoryId ? ` (${nameOf(topAlert.territoryId)})` : ""}.`, href: "#anticiper", cta: "Voir" } : undefined
  ];
  const today = candidates.filter((x): x is TodayItem => Boolean(x));

  return (
    <Shell space="etat" active="vue" ctx={ctx} counts={{ decisions: queue.length }}>
      <div className={pf.page}>
        <SpaceChain current="etat" spaces={ctx.spaces} />
        <header style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span className={pf.over}>Mbàmbulaan État · Vue nationale{isBeta() ? "" : " · Données de démonstration"}</span>
          <h1 style={{ margin: 0, font: "700 34px/1.15 var(--font-display, Poppins)", color: "#042442" }}>Le littoral, cette semaine</h1>
          <p style={{ margin: 0, font: "400 16px/1.5 var(--font-ui)", color: "#42505e" }}>
            {week} remontée{week > 1 ? "s" : ""} du terrain cette semaine · {critical.length ? `${critical.length} territoire${critical.length > 1 ? "s" : ""} en situation critique` : "aucun territoire en situation critique"}.
          </p>
        </header>

        <Today items={today} />

        <p style={{ margin: 0 }}><Link href="/espace/etat/note" className={pf.btn} style={{ display: "inline-flex", gap: 6 }}><FileText size={16} /> La note de situation, à envoyer</Link></p>

        <div id="atlas" style={{ scrollMarginTop: 80 }} />
        <AtlasPro points={points} totals={totals} />

        <section className={pf.card} id="declarations">
          <div>
            <span className={pf.over}>Les chiffres du jour, déclarés par les relais</span>
            <h2 className={pf.cardTitle} style={{ marginTop: 4 }}>Ce que déclarent les quais</h2>
            <p className={pf.cardSub}>Envoyés par WhatsApp par le relais de chaque quai, puis vérifiés avec le CLPA : des chiffres par quai, jamais par personne.</p>
          </div>
          {declarations.length === 0 ? (
            <p className={pf.cardSub}>Aucune déclaration pour le moment.</p>
          ) : (
            <div className={pf.tableBox}>
              <table className={pf.table}>
                <thead>
                  <tr><th>Quai</th><th>Statut</th><th>Sorties</th><th>Débarquement</th><th>Prix</th><th>Sensibilisation</th></tr>
                </thead>
                <tbody>
                  {declarations.map(({ territoryId, territory, row }) => (
                    <tr key={territoryId}>
                      <td style={{ fontWeight: 600, color: "#042442" }}>{territory}</td>
                      <td><TrustBadge verified={Object.values(row).every((d) => !d || d.trust === "verifiee_clpa")} /></td>
                      <td>{row.sorties ? declarationText(state, row.sorties) : "—"}</td>
                      <td>{row.debarquement ? declarationText(state, row.debarquement) : "—"}</td>
                      <td>{row.prix ? declarationText(state, row.prix) : "—"}</td>
                      <td>{row.sensibilisation ? declarationText(state, row.sensibilisation) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {alerts.length > 0 && (
          <section className={v.block} id="anticiper" style={{ scrollMarginTop: 80 }}>
            <div className={v.head}>
              <span className={pf.over}>À anticiper</span>
              <h2 className={v.h2}>Ce qui se prépare</h2>
            </div>
            <div className={v.alerts}>
              {alerts.slice(0, 2).map((alert) => (
                <div key={alert.id} className={`${v.alert} ${alert.attentionLevel === "critique" ? v.alertCritical : ""}`}>
                  <TriangleAlert size={20} />
                  <span className={v.alertTitle}>{alert.title}</span>
                  <span className={v.rowMeta}>{alert.territory} · {alert.sourceRefs.length} source{alert.sourceRefs.length > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
          <p className={pf.small} style={{ margin: 0, maxWidth: 720 }}>
            Touchez un quai sur la carte pour ouvrir sa fiche. Fond de carte : Natural Earth (domaine public). Les halos signalent une activité dans les 48 dernières heures.
          </p>
          <Link href="/espace/etat/note" className={`${pf.btn} ${pf.btnLine}`}><FileText size={16} /> Note de situation</Link>
        </div>
      </div>
    </Shell>
  );
}
