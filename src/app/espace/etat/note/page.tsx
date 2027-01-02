import { Shell } from "@/components/plateforme/Shell";
import { PrintButton } from "@/components/plateforme/PrintButton";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";
import { decisionQueue, isOpenSituation, maturityLabels, projectPortfolio, territoryName } from "@/domain/plateforme";
import { kpis, priorityViews, territoryActivity } from "@/domain/plateforme-analytics";
import n from "./note.module.css";
import { declarationText, quaiDeclarationBoard } from "@/domain/quai-declarations";

export const dynamic = "force-dynamic";

const PRIORITY_RANK = { critique: 0, haute: 1, moyenne: 2, faible: 3 } as const;
const fmtLong = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const fmtShort = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

// Note de situation : une page pour le ministre et les décideurs. Tout est calculé
// à partir des données de la plateforme au moment de l'ouverture.
export default async function NotePage() {
  const ctx = await requireSpace("etat", "/espace/etat/note");
  const state = await getState();
  const today = new Date();
  const indicators = kpis(state);
  const priorities = priorityViews(state);
  const urgent = state.situations
    .filter(isOpenSituation)
    .filter((s) => s.priority === "critique" || s.priority === "haute")
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || (a.history[a.history.length - 1]?.at ?? "").localeCompare(b.history[b.history.length - 1]?.at ?? ""))
    .slice(0, 5);
  const urgentCount = state.situations.filter(isOpenSituation).filter((s) => s.priority === "critique" || s.priority === "haute").length;
  const down = state.infrastructures.filter((i) => i.status !== "operationnelle").sort((a, b) => (a.status === "indisponible" ? -1 : 1) - (b.status === "indisponible" ? -1 : 1)).slice(0, 5);
  const tension = territoryActivity(state).filter((t) => t.critical > 0).sort((a, b) => b.critical - a.critical || b.openSituations - a.openSituations).slice(0, 5);
  const projects = projectPortfolio(state).filter((p) => p.maturity !== "a_documenter").sort((a, b) => b.field - a.field).slice(0, 3);
  const pending = decisionQueue(state).length;
  const declared = quaiDeclarationBoard(state);
  const totalSorties = declared.reduce((sum, r) => sum + (r.row.sorties?.pirogues ?? 0), 0);
  const totalRentrees = declared.reduce((sum, r) => sum + (r.row.debarquement?.pirogues ?? 0), 0);

  return (
    <Shell space="etat" active="note" ctx={ctx} counts={{ decisions: pending }}>
      <div className={n.wrap}>
        <div className={n.actions}>
          <p>Une page de synthèse pour le ministre et les décideurs. Elle se met à jour à chaque ouverture.</p>
          <PrintButton label="Enregistrer en PDF" />
        </div>

        <article className={n.sheet}>
          <header className={n.head}>
            <div>
              <span className={n.brand}>Mbàmbulaan</span>
              <h1 className={n.title}>Note de situation · Pêche artisanale et littoral</h1>
              <p className={n.meta}>Établie le {fmtLong.format(today)} · Période : 12 dernières semaines{isBeta() ? "" : " · Données de démonstration"}</p>
            </div>
          </header>

          <section className={n.section}>
            <h2 className={n.h2}>En bref</h2>
            <div className={n.kpis}>
              {indicators.map((k) => (
                <div key={k.key} className={n.kpi}>
                  <b>{k.value}</b>
                  <span>{k.label}</span>
                  {k.delta !== undefined && <small>{k.delta >= 0 ? "+" : ""}{k.delta} % sur 4 semaines</small>}
                </div>
              ))}
            </div>
            <p className={n.lead}>
              {urgentCount} situation{urgentCount > 1 ? "s" : ""} urgente{urgentCount > 1 ? "s" : ""} en cours, {pending} en attente de décision, {state.infrastructures.filter((i) => i.status === "indisponible").length} équipement{state.infrastructures.filter((i) => i.status === "indisponible").length > 1 ? "s" : ""} à l&apos;arrêt.
            </p>
          </section>

          <section className={n.section}>
            <h2 className={n.h2}>Les priorités nationales vues du terrain</h2>
            <div className={n.tableBox}>
            <table className={n.table}>
              <thead><tr><th>Priorité</th><th>Remontées</th><th>Ouvertes</th><th>Dont urgentes</th><th>Réglées</th><th>Quai le plus concerné</th></tr></thead>
              <tbody>
                {priorities.map((p) => (
                  <tr key={p.key}>
                    <td>{p.title}</td>
                    <td className={n.num}>{p.voices}</td>
                    <td className={n.num}>{p.open}</td>
                    <td className={n.num}>{p.urgent}</td>
                    <td className={n.num}>{p.settled}</td>
                    <td>{p.territories[0]?.name ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>

          {declared.length > 0 && (
            <section className={n.section}>
              <h2 className={n.h2}>Chiffres déclarés par les quais</h2>
              <p className={n.lead}>
                {declared.length} quai{declared.length > 1 ? "s" : ""} {declared.length > 1 ? "ont" : "a"} déclaré leurs chiffres du jour par leur relais : {totalSorties} pirogues sorties et {totalRentrees} rentrées au total. Chiffres par quai, déclarés par le relais ; la colonne Statut dit s&apos;ils sont vérifiés avec le CLPA.
              </p>
              <div className={n.tableBox}>
                <table className={n.table}>
                  <thead><tr><th>Quai</th><th>Statut</th><th>Sorties</th><th>Débarquement</th><th>Prix du jour</th></tr></thead>
                  <tbody>
                    {declared.map((r) => (
                      <tr key={r.territoryId}>
                        <td>{r.territory}</td>
                        <td>{Object.values(r.row).every((d) => !d || d.trust === "verifiee_clpa") ? "Vérifié CLPA" : "Déclaré"}</td>
                        <td className={n.num}>{r.row.sorties?.pirogues ?? "—"}</td>
                        <td>{r.row.debarquement ? declarationText(state, r.row.debarquement) : "—"}</td>
                        <td>{r.row.prix ? declarationText(state, r.row.prix) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <div className={n.cols}>
            <section className={n.section}>
              <h2 className={n.h2}>Points d&apos;attention</h2>
              {urgent.length === 0 ? <p className={n.empty}>Aucune situation urgente en cours.</p> : (
                <ul className={n.list}>
                  {urgent.map((s) => (
                    <li key={s.id}><strong>{s.title}</strong><span>{territoryName(state, s.territoryId)} · {s.priority === "critique" ? "critique" : "haute"} · depuis le {fmtShort.format(new Date(s.history[s.history.length - 1]?.at ?? today))}</span></li>
                  ))}
                </ul>
              )}
            </section>
            <section className={n.section}>
              <h2 className={n.h2}>Équipements en difficulté</h2>
              {down.length === 0 ? <p className={n.empty}>Aucun équipement signalé en difficulté.</p> : (
                <ul className={n.list}>
                  {down.map((i) => (
                    <li key={i.id}><strong>{i.name}</strong><span>{territoryName(state, i.territoryId)} · {i.status === "indisponible" ? "à l'arrêt" : "fragile"}</span></li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className={n.cols}>
            <section className={n.section}>
              <h2 className={n.h2}>Quais sous tension</h2>
              {tension.length === 0 ? <p className={n.empty}>Aucun quai sous tension.</p> : (
                <ul className={n.list}>
                  {tension.map((t) => (
                    <li key={t.id}><strong>{t.name}</strong><span>{t.critical} situation{t.critical > 1 ? "s" : ""} urgente{t.critical > 1 ? "s" : ""} · sujet principal : {t.topTheme?.toLowerCase() ?? "—"}</span></li>
                  ))}
                </ul>
              )}
            </section>
            <section className={n.section}>
              <h2 className={n.h2}>Projets à financer</h2>
              {projects.length === 0 ? <p className={n.empty}>Pas encore de projet suffisamment étayé.</p> : (
                <ul className={n.list}>
                  {projects.map((p) => (
                    <li key={p.id}><strong>{p.title}</strong><span>{maturityLabels[p.maturity]} · {p.territories.length} territoires · {p.field} preuves terrain</span></li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <footer className={n.foot}>
            Source : plateforme Mbàmbulaan — signaux reçus par appel, relais terrain, poste de quai et message, vérifiés au Guichet. Chaque chiffre est calculé à partir de signaux datés et traçables.
          </footer>
        </article>
      </div>
    </Shell>
  );
}
