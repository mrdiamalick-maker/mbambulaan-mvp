import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { TerrainPhone } from "@/components/plateforme/TerrainPhone";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { isBeta } from "@/server/platform-mode";
import { ActorsValue } from "@/components/plateforme/ActorsValue";
import { Promises } from "@/components/plateforme/Promises";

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
  return (
    <Shell space="terrain" active="whatsapp" ctx={ctx}>
      <div className={pf.page}>
        <SpaceChain current="terrain" spaces={ctx.spaces} />
        <PageHead
          over="Mbàmbulaan Terrain · Canal message"
          title="Le quai parle, Mbàmbulaan comprend"
          lead="Choisissez un acteur et écrivez comme lui. Son message arrive à la Coordination, qui le traite ; la suite et le résultat reviennent sur ce téléphone. L'appel, le relais et le poste de quai arrivent au même endroit."
          aside={<span className={pf.demoTag}>Ligne WhatsApp simulée</span>}
        />
        <TerrainPhone />
        <Promises />
        <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
      </div>
    </Shell>
  );
}
