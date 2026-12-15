import { Shell } from "@/components/plateforme/Shell";
import { Card, Empty, PageHead, Pill, Stat, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, economyOverview, formatKg, needGroups, opportunityTracks, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

export default async function OpportunitesPage() {
  const ctx = await requireSpace("etat", "/espace/etat/opportunites");
  const state = await getState();
  const needs = needGroups(state);
  const tracks = opportunityTracks(state);
  const economy = economyOverview(state);
  const openNeeds = needs.reduce((s, n) => s + n.open, 0);
  const commercial = state.opportunities
    .map((opp) => {
      const lot = state.lots.find((l) => l.id === opp.lotId);
      const request = state.serviceRequests.find((r) => r.id === opp.serviceRequestId);
      const species = state.species.find((sp) => sp.id === lot?.speciesId);
      return { opp, lot, request, species };
    })
    .filter((x) => x.lot && x.request)
    .sort((a, b) => b.opp.score - a.opp.score);

  return (
    <Shell space="etat" active="portefeuille" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Besoins et opportunités"
          title="Des besoins du terrain aux projets qui créent de la valeur"
          lead="Ce que les acteurs demandent, où et combien de fois. Les besoins qui reviennent deviennent des pistes économiques à instruire avec l'État et les partenaires."
          takeaway={`${openNeeds} besoins ouverts sur les quais : autant d'opportunités économiques pour ceux qui y répondent.`}
        />

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Besoins ouverts" value={openNeeds} detail={`${needs.length} familles de besoins`} />
          <Stat label="Besoins collectifs identifiés" value={state.collectiveNeeds.length} detail="Récurrences confirmées sur plusieurs quais" />
          <Stat label="Rapprochements commerciaux" value={commercial.length + state.terrainMatches.length} detail="Offres et demandes compatibles" />
          <Stat tone="blue" label="Pistes économiques" value={tracks.length} detail="À instruire et prioriser avec l'État" />
        </div>

        <Card title="Besoins ciblés" sub="Toutes sources : déclarations, postes de quai et messages WhatsApp.">
          <div className={pf.tableBox}>
            <table className={pf.table}>
              <thead>
                <tr><th>Besoin</th><th className={pf.num}>Ouverts</th><th className={pf.num}>Couverts</th><th className={pf.num}>Par message</th><th>Territoires les plus concernés</th></tr>
              </thead>
              <tbody>
                {needs.map((need) => (
                  <tr key={need.key}>
                    <td style={{ fontWeight: 600 }}>{need.label}</td>
                    <td className={pf.num}>{need.open}</td>
                    <td className={pf.num}>{need.covered}</td>
                    <td className={pf.num}>{need.fromWhatsapp}</td>
                    <td className={pf.small} style={{ color: "#042442" }}>{need.territories.slice(0, 3).map((t) => `${t.name} (${t.count})`).join(" · ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {state.collectiveNeeds.length > 0 && (
          <Card title="Besoins collectifs" sub="Un même problème, plusieurs quais : la matière première d'un programme.">
            <div className={pf.list}>
              {state.collectiveNeeds.map((need) => (
                <div key={need.id} className={pf.item}>
                  <div className={pf.itemBody}>
                    <span className={pf.itemTitle}>{need.title}</span>
                    <span className={pf.itemMeta}>{need.territoryIds.map((id) => territoryName(state, id)).join(", ")} · {need.sourceRefs.length} sources</span>
                    <span className={pf.itemMeta}>{need.affectedPopulation}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className={pf.over}>Pistes économiques</span>
          <h2 style={{ margin: 0, fontSize: 24, lineHeight: "32px", color: "#004C93" }}>Bien plus que du numérique : faire naître des activités sur le littoral</h2>
          <p className={pf.lead} style={{ maxWidth: 820 }}>Chaque piste est reliée à ce que les données montrent déjà. Ces rapprochements sont automatiques et doivent être vérifiés. Aucune piste n&apos;est engagée et aucun partenaire n&apos;est revendiqué : la priorisation se fait avec l&apos;État.</p>
        </div>
        <div className={`${pf.grid} ${pf.g2}`}>
          {tracks.map((track, index) => (
            <Card key={track.id} tone={index === 0 ? "blue" : undefined} title={track.title}>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span className={`${pf.over} ${index === 0 ? pf.overDark : ""}`}>Aujourd&apos;hui</span>
                  <span className={pf.small} style={{ color: index === 0 ? "#E7F0F8" : "#042442" }}>{track.today}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span className={`${pf.over} ${index === 0 ? pf.overDark : ""}`}>Demain</span>
                  <span className={pf.small} style={{ color: index === 0 ? "#E7F0F8" : "#042442" }}>{track.tomorrow}</span>
                </div>
              </div>
              <div className={pf.list}>
                {track.evidence.map((e) => (
                  <div key={e.label} className={`${pf.item} ${index === 0 ? pf.itemDark : ""}`} style={{ padding: "8px 0" }}>
                    <span className={pf.itemBody}><span className={pf.small} style={{ color: index === 0 ? "#FFFFFF" : "#042442" }}>{e.label}</span></span>
                    <span style={{ font: "700 16px var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{e.value}</span>
                  </div>
                ))}
              </div>
              <span className={pf.small} style={{ color: index === 0 ? "#9FD6F2" : undefined }}>
                {track.territories.length ? `Territoires concernés : ${track.territories.slice(0, 5).join(", ")}${track.territories.length > 5 ? "…" : ""}` : "Territoires à préciser"}
              </span>
              <div><Pill tone={index === 0 ? "neutral" : "grey"}>Piste identifiée · à instruire</Pill></div>
            </Card>
          ))}
        </div>

        <Card title="Diversifier les revenus des acteurs" sub={`Lots disponibles rapprochés de demandes d'achat ou de transformation · ${formatKg(economy.lotsAvailableKg)} encore disponibles`}>
          {commercial.length === 0 ? (
            <Empty>Aucun rapprochement pour le moment.</Empty>
          ) : (
            <div className={pf.tableBox}>
              <table className={pf.table}>
                <thead>
                  <tr><th>Offre (lot)</th><th>Demande</th><th>Territoire</th><th className={pf.num}>Compatibilité</th><th>Pourquoi</th></tr>
                </thead>
                <tbody>
                  {commercial.slice(0, 8).map(({ opp, lot, request, species }) => (
                    <tr key={opp.id}>
                      <td><span style={{ fontWeight: 600 }}>{species?.name ?? "Espèce"}</span><div className={pf.small}>{formatKg(lot!.availableKg)} disponibles · qualité {lot!.quality}</div></td>
                      <td>{formatKg(request!.quantityKg)}<div className={pf.small}>{request!.source}</div></td>
                      <td>{territoryName(state, opp.territoryId)}</td>
                      <td className={pf.num}>{opp.score} %</td>
                      <td className={pf.small} style={{ color: "#042442" }}>{opp.reasons.slice(0, 3).join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className={pf.note}>Chaque rapprochement est une proposition : une validation humaine est requise avant de mobiliser un acteur.</p>
        </Card>
      </div>
    </Shell>
  );
}
