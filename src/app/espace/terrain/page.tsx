import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { TerrainPhone } from "@/components/plateforme/TerrainPhone";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";
import { ActorsValue } from "@/components/plateforme/ActorsValue";

export const dynamic = "force-dynamic";

export default async function TerrainPage() {
  const ctx = await requireSpace("terrain", "/espace/terrain");
  if (isBeta()) {
    return (
      <Shell space="terrain" active="whatsapp" ctx={ctx}>
        <div className={pf.page}>
          <PageHead
            over="Mbàmbulaan Terrain"
            title="Ce que Mbàmbulaan apporte aux acteurs du quai"
            lead="Un message sur WhatsApp, et Mbàmbulaan trouve la glace, le transport, l'acheteur ou le prestataire qu'il faut, puis suit la situation jusqu'au résultat. À montrer aux acteurs sur le quai."
          />
          <ActorsValue />
        </div>
      </Shell>
    );
  }
  return (
    <Shell space="terrain" active="whatsapp" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Terrain · WhatsApp"
          title="Le quai parle, Mbàmbulaan comprend"
          lead="Pas d'application à installer : les acteurs écrivent sur WhatsApp comme d'habitude. Choisissez un téléphone et jouez le parcours d'un acteur, de l'inscription à la mise en relation."
          aside={<span className={pf.demoTag}>Ligne WhatsApp simulée</span>}
        />
        <TerrainPhone />
      </div>
    </Shell>
  );
}
