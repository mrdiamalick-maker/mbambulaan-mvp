import Link from "next/link";
import { Shell } from "@/components/plateforme/Shell";
import { Card, HealthPill, PageHead, pf } from "@/components/plateforme/ui";
import { CoastMap, MapLegend } from "@/components/plateforme/CoastMap";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, formatKg, territorySummaries } from "@/domain/plateforme";
import { TERRITORY_PROFILES } from "@/data/territory-profiles";

export const dynamic = "force-dynamic";

export default async function TerritoiresPage() {
  const ctx = await requireSpace("etat", "/espace/etat/territoires");
  const state = await getState();
  const territories = territorySummaries(state);
  const regions = [...new Set(territories.map((t) => t.region))];

  const criticalNames = territories.filter((t) => t.health === "critique").map((t) => t.name);
  return (
    <Shell space="etat" active="territoires" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Cartographie des quais"
          title={`${territories.length} territoires, ${territories.reduce((s, t) => s + t.quais, 0)} quais, ${state.sites.length} sites`}
          lead="Pour chaque territoire : son état, ses équipements, son activité de pêche, ses acteurs et ce qui y attend une réponse. Cliquez sur un territoire pour ouvrir sa fiche."
          takeaway={criticalNames.length ? `${criticalNames.length} territoires demandent une attention immédiate : ${criticalNames.slice(0, 4).join(", ")}.` : "Aucun territoire en situation critique."}
        />
        <div className={`${pf.split} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 0.55fr)" }}>
          <Card title="Tous les territoires" sub={`${regions.length} régions : ${regions.join(", ")}`}>
            <div className={pf.tableBox}>
              <table className={pf.table}>
                <thead>
                  <tr>
                    <th>Territoire</th>
                    <th>État</th>
                    <th className={pf.num}>Remontées</th>
                    <th className={pf.num}>Situations</th>
                    <th className={pf.num}>Équipements en difficulté</th>
                    <th className={pf.num}>Demandes ouvertes</th>
                    <th className={pf.num}>Débarqué</th>
                    <th className={pf.num}>Acteurs</th>
                    <th className={pf.num}>Programmes</th>
                  </tr>
                </thead>
                <tbody>
                  {territories.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Link href={`/espace/etat/territoires/${t.id}`} className={pf.rowLink}>{t.name}</Link>
                        <div className={pf.small}>{TERRITORY_PROFILES[t.id]?.zone ?? t.region}</div>
                      </td>
                      <td><HealthPill health={t.health} /></td>
                      <td className={pf.num}>{t.voices}</td>
                      <td className={pf.num}>{t.openSituations}</td>
                      <td className={pf.num}>{t.infrastructures.fragile + t.infrastructures.indisponible} / {t.infrastructures.total}</td>
                      <td className={pf.num}>{t.openRequests}</td>
                      <td className={pf.num}>{formatKg(t.landingsKg)}</td>
                      <td className={pf.num}>{t.actors}</td>
                      <td className={pf.num}>{t.programmes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <div className={pf.mapBox} style={{ position: "sticky", top: 24 }}>
            <CoastMap territories={territories} height={620} />
            <div className={pf.mapLegend}><MapLegend /></div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
