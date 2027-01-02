import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { isBeta } from "@/server/platform-mode";
import { ActorsValue } from "@/components/plateforme/ActorsValue";
import { Promises } from "@/components/plateforme/Promises";
import { LiveDemo } from "@/components/plateforme/LiveDemo";
import { getState } from "@/server/repository";
import { guichetQuais } from "@/domain/guichet";

export const dynamic = "force-dynamic";

export default async function TerrainPage() {
  const ctx = await requireSpace("terrain", "/espace/terrain");
  if (isBeta()) {
    return (
      <Shell space="terrain" active="whatsapp" ctx={ctx}>
        <div className={pf.page}>
        <SpaceChain current="terrain" spaces={ctx.spaces} />
          <PageHead
            over="Mbàmbulaan Terrain"
            title="Ce que Mbàmbulaan apporte aux acteurs du quai"
            lead="Un appel, un mot au relais, une déclaration au poste de quai ou un message : le signal est pris en charge, l'acteur est tenu informé, et la situation est suivie jusqu'au résultat. À montrer aux acteurs sur le quai."
          />
          <Promises />
          <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
          <ActorsValue />
        </div>
      </Shell>
    );
  }
  const quais = guichetQuais(await getState());
  return (
    <Shell space="terrain" active="whatsapp" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Démonstration en direct"
          title="Le pêcheur écrit, le relais répond"
          lead={<>Deux téléphones, comme dans la vraie vie. <strong>1.</strong> Écrivez depuis le téléphone du pêcheur. <strong>2.</strong> Le message arrive chez le relais du quai, sur son WhatsApp. <strong>3.</strong> Le relais répond, et la réponse revient chez le pêcheur. Tout est suivi sur l&apos;écran du Guichet.</>}
          aside={<span className={pf.demoTag}>WhatsApp simulé · aucun envoi réel</span>}
        />
        <LiveDemo quais={quais} />
        <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="Le quai, sur WhatsApp, en vidéo" text="environ une minute" />
      </div>
    </Shell>
  );
}
