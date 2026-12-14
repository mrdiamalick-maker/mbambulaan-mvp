import Link from "next/link";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, PriorityPill, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { territoryName } from "@/domain/plateforme";
import type { SituationStatus } from "@/domain/types";

export const dynamic = "force-dynamic";

const COLUMNS: Array<{ title: string; statuses: string[] }> = [
  { title: "À qualifier", statuses: ["recue", "qualification"] },
  { title: "Priorisées", statuses: ["priorisee", "attente"] },
  { title: "En traitement", statuses: ["coordination", "intervention"] },
  { title: "Résultat", statuses: ["resultat", "reglee"] }
];

export default async function SituationsPage() {
  const ctx = await requireSpace("hub", "/espace/hub/situations");
  const state = await getState();
  const rank = (p: string) => ["critique", "haute", "moyenne", "faible"].indexOf(p);
  return (
    <Shell space="hub" active="situations" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Gestion opérationnelle"
          title={`${state.situations.length} situations, de la réception au résultat`}
          lead="Chaque situation avance d'une colonne à l'autre : qualifiée, priorisée, traitée, puis confirmée par un résultat."
        />
        <div className={`${pf.grid} ${pf.g4}`} style={{ alignItems: "start" }}>
          {COLUMNS.map((col) => {
            const items = state.situations
              .filter((s) => col.statuses.includes(s.status as SituationStatus))
              .sort((a, b) => rank(a.priority) - rank(b.priority));
            return (
              <section key={col.title} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 className={pf.cardTitle}>{col.title}</h2>
                  <span className={`${pf.pill} ${pf.pNeutral}`}>{items.length}</span>
                </div>
                {items.map((s) => (
                  <article key={s.id} className={pf.card} style={{ padding: 16, gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span className={pf.small}>{territoryName(state, s.territoryId)}</span>
                      <PriorityPill priority={s.priority} />
                    </div>
                    <Link href={`/espace/hub/situations/${s.id}`} className={pf.rowLink}>{s.title}</Link>
                    <span className={pf.small}>{s.nextStep}</span>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
