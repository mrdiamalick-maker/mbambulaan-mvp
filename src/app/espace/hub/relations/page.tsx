import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { HubCounters, HubNeedsOffers, HubRelations } from "@/components/plateforme/HubLive";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubLive } from "@/domain/plateforme-live";

export const dynamic = "force-dynamic";

export default async function RelationsPage() {
  const ctx = await requireSpace("hub", "/espace/hub/relations");
  const live = hubLive(await getState());
  return (
    <Shell space="hub" active="relations" ctx={ctx} counts={{ relations: live.counts.toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Besoins et capacités"
          title="Relier ce dont un quai a besoin à ce que d'autres proposent"
          lead="Glace, transport, acheteurs : chaque besoin reçu est comparé aux offres actives sur le même territoire. Le coordinateur valide, Mbàmbulaan prévient les deux acteurs par leur canal habituel, et chacun répond oui ou non. C'est un des moyens d'action du Guichet, à côté des situations suivies et des alertes aux services compétents."
          aside={<span className={pf.demoTag}>Envoi WhatsApp simulé</span>}
        />
        <HubCounters initial={live} />
        <HubRelations initial={live} />
        <HubNeedsOffers initial={live} />
      </div>
    </Shell>
  );
}
