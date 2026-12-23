import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, pf } from "@/components/plateforme/ui";
import { ReceivedActions } from "@/components/plateforme/ReceivedActions";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { formatDate, signalCategoryLabels, signalChannelLabels, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const INTENT: Record<string, string> = { besoin: "Un besoin", capacite: "Une offre", signal: "Un signalement", observation: "Une observation", non_classifie: "À préciser" };

// Fiche « à traiter » : tout ce qui arrive du terrain (message, poste de
// quai, appel, relais) a sa fiche dans la Coordination. On y voit ce qui
// est arrivé et ce que Mbàmbulaan en a compris, puis on décide : ouvrir une
// situation suivie (qui pourra remonter à l'État) ou traiter un besoin.
export default async function ReceivedPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const decoded = decodeURIComponent(ref);
  const [type, ...rest] = decoded.split("~");
  const id = rest.join("~");
  const ctx = await requireSpace("hub", `/espace/hub/recu/${ref}`);
  const state = await getState();

  let signalId: string | undefined;
  let item: { title: string; raw: string; channel: string; kind: string; territory: string; actor: string; at: string; intent?: string; understood?: string; noTerritory?: boolean } | null = null;

  if (type === "i") {
    const interaction = state.terrainInteractions.find((x) => x.id === id);
    if (interaction) {
      signalId = state.signals.find((sg) => sg.sourceRef?.objectType === "terrain_interaction" && sg.sourceRef.objectId === id)?.id;
      const actor = state.actors.find((a) => a.id === interaction.actorId);
      const summary = interaction.interpretation?.summary;
      item = {
        title: interaction.rawContent.length > 90 ? `${interaction.rawContent.slice(0, 88).trimEnd()}…` : interaction.rawContent,
        raw: interaction.rawContent,
        channel: signalChannelLabels[interaction.channel] ?? interaction.channel,
        kind: INTENT[interaction.interpretation?.intent ?? "non_classifie"] ?? "Message",
        territory: territoryName(state, interaction.territoryId ?? interaction.interpretation?.territoryId),
        actor: actor?.name ?? "Contact non identifié",
        at: interaction.receivedAt,
        intent: interaction.interpretation?.intent,
        understood: summary,
        noTerritory: !(interaction.territoryId ?? interaction.interpretation?.territoryId)
      };
    }
  } else if (type === "s") {
    const signal = state.signals.find((x) => x.id === id);
    if (signal) {
      signalId = signal.id;
      const actor = state.actors.find((a) => a.id === signal.actorId);
      item = {
        title: signal.title,
        raw: signal.description,
        channel: signalChannelLabels[signal.channel] ?? signal.channel,
        kind: signalCategoryLabels[signal.category] ?? signal.category,
        territory: territoryName(state, signal.territoryId),
        actor: actor?.name ?? signal.source ?? "Terrain",
        at: signal.createdAt
      };
    }
  }

  if (!item) redirect("/espace/hub?introuvable=1");
  const situation = signalId ? state.situations.find((sit) => sit.signalIds.includes(signalId as string)) : undefined;
  if (situation) redirect(`/espace/hub/situations/${situation.id}`);

  const need = type === "i" ? state.terrainNeeds.find((n) => n.sourceInteractionId === id) : undefined;
  const capacity = type === "i" ? state.terrainCapacities.find((c) => c.sourceInteractionId === id) : undefined;
  const proposals = need ? state.terrainMatches.filter((m) => m.needId === need.id && m.status === "propose").length : capacity ? state.terrainMatches.filter((m) => m.capacityId === capacity.id && m.status === "propose").length : 0;
  const open = signalId ? { kind: "signal" as const, id: signalId } : { kind: "interaction" as const, id };

  return (
    <Shell space="hub" active="tour" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <Link href="/espace/hub" className={pf.link}><ArrowLeft size={16} /> Tour de contrôle</Link>
        <PageHead
          over={`À traiter · ${item.channel} · ${item.territory}`}
          title={item.title}
          lead="Arrivé du terrain, pas encore suivi. Vérifiez ce qui est dit, puis décidez de la suite."
          aside={<Pill tone="grey">{item.kind}</Pill>}
        />
        <div className={`${pf.split} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Ce qui est arrivé">
              <p style={{ margin: 0, font: "400 15.5px/24px var(--font-ui)", color: "#042442" }}>« {item.raw} »</p>
              <span className={pf.small}>{item.actor} · {item.territory} · {formatDate(item.at)}</span>
              {item.understood && <span className={pf.small}>Compris par Mbàmbulaan (à vérifier) : {item.kind.toLowerCase()}, {item.understood.replace(/\.$/, "")}.</span>}
            </Card>
          </div>
          <ReceivedActions open={open} need={need ? { proposals } : capacity ? { proposals, offer: true } : undefined} territories={item.noTerritory && open.kind === "interaction" ? state.territories.map((tr) => ({ id: tr.id, name: tr.name })).sort((a, b) => a.name.localeCompare(b.name)) : undefined} />
        </div>
      </div>
    </Shell>
  );
}
