import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf, PhotoBand } from "@/components/plateforme/ui";
import { TerrainPhone } from "@/components/plateforme/TerrainPhone";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { isBeta } from "@/server/platform-mode";
import { ActorsValue } from "@/components/plateforme/ActorsValue";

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
          <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
          <ActorsValue />
        </div>
      </Shell>
    );
  }
  return (
    <Shell space="terrain" active="whatsapp" ctx={ctx}>
      <div className={pf.page}>
        <SpaceChain current="terrain" spaces={ctx.spaces} />
        <PageHead
          over="Mbàmbulaan Terrain · Canal message"
          title="Le quai parle, Mbàmbulaan comprend"
          lead="Le message n'est qu'un des canaux du terrain, avec l'appel, le relais et le poste de quai : tous arrivent à la même Coordination. Ici, choisissez un téléphone et jouez le parcours d'un acteur qui écrit, de l'inscription à la prise en charge de son besoin."
          aside={<span className={pf.demoTag}>Ligne WhatsApp simulée</span>}
        />
        <PhotoBand src="/images/photos/terrain-signal.jpg" alt="Une transformatrice signale un problème par téléphone" title="Un appel, un relais, un message vocal : le terrain signale ce qu'il vit, dans sa langue." text="Pas d'application à installer. Ce qui compte, c'est le signal, quel que soit le canal." />
        <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
        <TerrainPhone />
      </div>
    </Shell>
  );
}
