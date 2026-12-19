import { Shell } from "@/components/plateforme/Shell";
import { PageHead, Stat, pf } from "@/components/plateforme/ui";
import { TrainingThemeCards } from "@/components/plateforme/Formation";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue } from "@/domain/plateforme";
import { trainingNeeds, trainingThemes } from "@/domain/formation";

export const dynamic = "force-dynamic";

export default async function CapacitesPage() {
  const ctx = await requireSpace("etat", "/espace/etat/capacites");
  const state = await getState();
  const needs = trainingNeeds(state);
  const themes = trainingThemes(state);
  const gaps = themes.filter((t) => t.offers.length === 0).length;
  const quais = new Set(needs.map((n) => n.territoryName)).size;
  return (
    <Shell space="etat" active="capacites" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Capacités à renforcer"
          title="Où former, sur quoi, avec qui"
          lead="Mbàmbulaan ne forme pas : il repère les besoins sur les quais et les relie aux formations existantes."
        />
        <div className={`${pf.grid} ${pf.g3}`}>
          <Stat label="Besoins de formation" value={needs.length} />
          <Stat label="Quais concernés" value={quais} />
          <Stat tone="blue" label="Thèmes sans offre repérée" value={gaps} detail="Des projets de formation finançables" />
        </div>
        <TrainingThemeCards themes={themes} forState />
      </div>
    </Shell>
  );
}
