import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { HubCapture } from "@/components/plateforme/HubCapture";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";

export const dynamic = "force-dynamic";

export default async function CapterPage() {
  const ctx = await requireSpace("hub", "/espace/hub/capter");
  const state = await getState();
  const territories = [...state.territories].sort((a, b) => a.name.localeCompare(b.name, "fr")).map((t) => ({ id: t.id, name: t.name }));
  return (
    <Shell space="hub" active="capter" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Capter un signal"
          title="Ce que le terrain vous dit, enregistré en une minute"
          lead="Pendant le pilote, l'équipe Mbàmbulaan capte les signaux pour les acteurs : messages WhatsApp reçus, appels, visites des relais, postes de quai. Chaque saisie suit la même chaîne jusqu'à l'État."
        />
        <HubCapture territories={territories} />
      </div>
    </Shell>
  );
}
