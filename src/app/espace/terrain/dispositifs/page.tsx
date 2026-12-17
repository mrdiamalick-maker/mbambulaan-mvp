import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { DispositifCards } from "@/components/plateforme/Informer";
import { requireSpace } from "@/server/plateforme-access";

export const dynamic = "force-dynamic";

export default async function DispositifsPage() {
  const ctx = await requireSpace("terrain", "/espace/terrain/dispositifs");
  return (
    <Shell space="terrain" active="dispositifs" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Terrain · Ce que l'État propose pour vous"
          title="Des dispositifs existent : votre relais vous les explique"
          lead="Permis de pêche, gilets de sauvetage, financements des groupements, unités de transformation : ce que l'État a mis en place pour les acteurs de la pêche artisanale, expliqué sur le quai, dans votre langue."
          takeaway="Être informé, c'est pouvoir en profiter."
        />
        <DispositifCards forField />
      </div>
    </Shell>
  );
}
