import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { PosteQuai } from "@/components/plateforme/PosteQuai";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";

export const dynamic = "force-dynamic";

export default async function PosteQuaiPage() {
  const ctx = await requireSpace("terrain", "/espace/terrain/quai");
  const state = await getState();
  const territories = [...state.territories].sort((a, b) => a.name.localeCompare(b.name, "fr")).map((t) => ({ id: t.id, name: t.name }));
  return (
    <Shell space="terrain" active="quai" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Terrain · Poste de quai"
          title="Ce que le relais voit sur le quai, transmis en un geste"
          lead="Une panne, un besoin, une offre, un débarquement, une pirogue en retard : le relais déclare, la Coordination reçoit, l'État voit."
        />
        <PosteQuai territories={territories} beta={isBeta()} />
      </div>
    </Shell>
  );
}
