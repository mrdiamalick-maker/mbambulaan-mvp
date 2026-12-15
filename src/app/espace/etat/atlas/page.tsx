import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { AtlasPro } from "@/components/plateforme/AtlasPro";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue } from "@/domain/plateforme";
import { atlasData } from "@/domain/plateforme-atlas";

export const dynamic = "force-dynamic";

export default async function AtlasPage() {
  const ctx = await requireSpace("etat", "/espace/etat/atlas");
  const state = await getState();
  const { points, totals } = atlasData(state);
  return (
    <Shell space="etat" active="atlas" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan État · Atlas du littoral"
          title="Atlas du littoral"
          lead="Chaque quai à sa place réelle, avec ce qui en remonte. Changez de couche, zoomez sur une façade, touchez un territoire pour ouvrir sa fiche."
          takeaway={`${points.length} territoires suivis en continu ; ${points.filter((p) => p.health === "critique").length} en situation critique, ${points.filter((p) => p.health === "vigilance").length} en vigilance.`}
        />
        <AtlasPro points={points} totals={totals} />
        <p className={pf.small} style={{ margin: 0 }}>
          Fond de carte : Natural Earth (domaine public), projection Mercator. Positions des territoires issues des coordonnées enregistrées. Les halos signalent une activité dans les 48 dernières heures.
        </p>
      </div>
    </Shell>
  );
}
