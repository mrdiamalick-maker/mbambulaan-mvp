import Link from "next/link";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, PriorityPill, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, signalChain, situationStatusLabels, situationTrace, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

export default async function ChainePage({ searchParams }: { searchParams: Promise<{ introuvable?: string }> }) {
  const introuvable = (await searchParams).introuvable === "1";
  const ctx = await requireSpace("etat", "/espace/etat/chaine");
  const state = await getState();
  const chain = signalChain(state);
  const rows = state.situations
    .map((s) => ({ s, steps: situationTrace(state, s.id)?.steps ?? [] }))
    .sort((a, b) => b.steps.length - a.steps.length);

  return (
    <Shell space="etat" active="tableaux" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Traçabilité"
          title="Du signal au résultat, situation par situation"
          lead="Ouvrez une situation pour voir toute sa chaîne : qui a signalé quoi, par quel canal, avec quel niveau de confiance, ce qui a été décidé, et ce qui en est sorti."
          takeaway={`${chain[0]?.value ?? 0} signaux reçus, ${chain[chain.length - 1]?.value ?? 0} résultats obtenus : rien n'entre dans une décision sans signal d'origine.`}
        />
        {introuvable && <p className={pf.small} role="status" style={{ padding: "12px 16px", borderRadius: 12, background: "#E7F0F8", color: "#042442" }}>Cette situation n&apos;est plus disponible. En démonstration, les actions faites pendant la visite ne sont pas toutes conservées : voici la liste à jour.</p>}

        <Card>
          <div className={pf.chain}>
            {chain.map((step, index) => (
              <div key={step.key} className={pf.chainStep}>
                <span className={pf.chainNum}>0{index + 1}</span>
                <span className={pf.statLabel}>{step.label}</span>
                <span className={pf.statValue}>{step.value}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title={`${rows.length} situations`} sub={rows.length > 25 ? "Les 25 chaînes les plus complètes, du signal au résultat." : "Classées par longueur de chaîne documentée."}>
          <div className={pf.tableBox}>
            <table className={pf.table}>
              <thead>
                <tr><th>Situation</th><th>Territoire</th><th>Priorité</th><th>Étape</th><th>Chaîne documentée</th></tr>
              </thead>
              <tbody>
                {rows.slice(0, 25).map(({ s, steps }) => (
                  <tr key={s.id}>
                    <td style={{ minWidth: 260 }}><Link href={`/espace/etat/chaine/${s.id}`} className={pf.rowLink}>{s.title}</Link><div className={pf.small}>{s.reference}</div></td>
                    <td>{territoryName(state, s.territoryId)}</td>
                    <td><PriorityPill priority={s.priority} /></td>
                    <td><Pill tone="grey">{situationStatusLabels[s.status] ?? s.status}</Pill></td>
                    <td className={pf.small} style={{ color: "#042442" }}>{[...new Set(steps.map((x) => x.kind))].map((k) => KIND[k]).join(" → ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Shell>
  );
}

const KIND: Record<string, string> = {
  signal: "Signal",
  constat: "Constat",
  situation: "Situation",
  decision: "Décision",
  coordination: "Coordination",
  programme: "Programme",
  resultat: "Résultat"
};
