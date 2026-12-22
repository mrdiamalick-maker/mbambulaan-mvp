import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { CampaignCards } from "@/components/plateforme/Informer";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { campaigns } from "@/domain/dispositifs";
import { SpaceVideo } from "@/components/launch/VideoCards";

export const dynamic = "force-dynamic";

export default async function CampagnesPage() {
  const ctx = await requireSpace("hub", "/espace/hub/campagnes");
  const state = await getState();
  const list = campaigns(state).filter((c) => c.status !== "preparation");
  return (
    <Shell space="hub" active="campagnes" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Coordination · Campagnes à relayer"
          title="Ce que les relais font connaître sur les quais"
          lead="Validées par le service de l'État qui porte le dispositif, les campagnes sont relayées de vive voix par les relais, en comité de quai et par message vocal. Les questions reçues reviennent à la Coordination comme des signaux."
          takeaway="Les relais ne font pas que remonter les signaux : ils font aussi descendre l'information utile."
        />
        <SpaceVideo src="/video/prevention-clpa.mp4" poster="/video/prevention-clpa.jpg" title="Prévenir les départs en mer avec les CLPA" text="la vidéo, une minute" />
        <CampaignCards list={list} forRelay />
      </div>
    </Shell>
  );
}
