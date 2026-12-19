import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, pf } from "@/components/plateforme/ui";
import { TrainingNeedList, TrainingThemeCards } from "@/components/plateforme/Formation";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { trainingNeeds, trainingThemes } from "@/domain/formation";

export const dynamic = "force-dynamic";

export default async function HubFormationPage() {
  const ctx = await requireSpace("hub", "/espace/hub/formation");
  const state = await getState();
  const needs = trainingNeeds(state);
  const themes = trainingThemes(state);
  return (
    <Shell space="hub" active="formation" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Coordination · Besoins en formation"
          title="Ce que les acteurs du quai veulent apprendre"
          lead="La Coordination regroupe les besoins par thème et les relie aux formations qui existent déjà."
        />
        <TrainingThemeCards themes={themes} />
        <Card title="Les demandes, quai par quai">
          <TrainingNeedList needs={needs} />
        </Card>
      </div>
    </Shell>
  );
}
