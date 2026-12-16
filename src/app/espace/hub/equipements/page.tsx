import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { InfraManager } from "@/components/plateforme/InfraManager";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const ORDER = { indisponible: 0, fragile: 1, operationnelle: 2 } as const;

export default async function EquipementsPage() {
  const ctx = await requireSpace("hub", "/espace/hub/equipements");
  const state = await getState();
  const territories = [...state.territories].sort((a, b) => a.name.localeCompare(b.name, "fr")).map((t) => ({ id: t.id, name: t.name }));
  const rows = [...state.infrastructures]
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.updatedAt.localeCompare(a.updatedAt))
    .map((i) => ({
      id: i.id,
      name: i.name,
      kind: i.type,
      territory: territoryName(state, i.territoryId),
      status: i.status,
      available: i.availableCapacity,
      theoretical: i.theoreticalCapacity,
      unit: i.unit,
      updatedAt: i.updatedAt
    }));
  return (
    <Shell space="hub" active="equipements" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Coordination · Équipements"
          title="Le registre des équipements du littoral"
          lead="Quais, glace, froid, transformation, marchés : leur état réel, tenu à jour par l'équipe à partir du terrain. C'est ce registre qui alimente la carte des infrastructures de l'espace État."
        />
        <InfraManager territories={territories} rows={rows} />
      </div>
    </Shell>
  );
}
