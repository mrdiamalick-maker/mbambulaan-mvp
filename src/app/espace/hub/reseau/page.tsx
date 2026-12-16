import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, Stat, pf, PhotoBand } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { ecosystemOverview, roleLabels, territoryName } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const ORG_TYPES: Record<string, string> = {
  organisation_professionnelle: "Organisation professionnelle",
  gie: "GIE",
  cooperative: "Coopérative",
  entreprise: "Entreprise",
  institution: "Institution",
  partenaire: "Partenaire",
  prestataire: "Prestataire"
};

export default async function ReseauPage() {
  const ctx = await requireSpace("hub", "/espace/hub/reseau");
  const state = await getState();
  const eco = ecosystemOverview(state);
  const relays = state.actors.filter((a) => a.role === "operateur");
  const max = Math.max(1, ...eco.byRole.map((r) => r.count));
  return (
    <Shell space="hub" active="reseau" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan Coordination · Réseau et relais"
          title="L'équipe du programme sur chaque quai"
          lead="Les relais et les postes de quai sont les yeux de Mbàmbulaan sur le littoral : recrutés sur place, formés, ils font remonter l'information et préviennent les acteurs de l'issue. Ce sont les emplois que crée le programme, avec les opérateurs de la Coordination."
        />
        <PhotoBand src="/images/photos/hub-relais.jpg" alt="Une relais terrain échange avec des pêcheurs" title="Des relais recrutés sur place, formés, sur chaque quai." text="Les premiers emplois créés par le programme, avec les opérateurs de la Coordination." />
        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Acteurs du réseau" value={eco.actors} detail={`${eco.byRole.length} métiers`} />
          <Stat tone="blue" label="Relais et postes de quai" value={eco.relays} detail="Font remonter l'information du quai" />
          <Stat label="Organisations" value={eco.organizations} detail="GIE, collectifs, entreprises" />
          <Stat label="Contacts inscrits par message" value={eco.whatsappContacts} detail="Inscrits par le parcours message" />
        </div>
        <div className={pf.split}>
          <Card title="Relais terrain et postes de quai" sub={`${relays.length} relais`}>
            <div className={pf.tableBox}>
              <table className={pf.table}>
                <thead><tr><th>Relais</th><th>Territoires couverts</th><th>Statut</th></tr></thead>
                <tbody>
                  {relays.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.name}</td>
                      <td className={pf.small} style={{ color: "#042442" }}>{(a.territoryIds ?? []).map((id) => territoryName(state, id)).join(", ")}</td>
                      <td><Pill tone={a.verified ? "stable" : "grey"}>{a.verified ? "Vérifié" : "Déclaré"}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Métiers représentés">
              <div className={pf.list}>
                {eco.byRole.map((r) => (
                  <div key={r.role} className={pf.item} style={{ padding: "10px 0", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                      <span className={pf.small} style={{ color: "#042442" }}>{roleLabels[r.role] ?? r.role}</span>
                      <span className={pf.small} style={{ color: "#042442", fontWeight: 600 }}>{r.count}</span>
                    </div>
                    <div className={pf.bar} style={{ width: "100%" }}><div className={pf.barFill} style={{ width: `${(r.count / max) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Services partenaires" sub={`${state.partnerServices.length} services référencés`}>
              <div className={pf.list}>
                {state.partnerServices.map((p) => (
                  <div key={p.id} className={pf.item} style={{ padding: "10px 0" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{p.name}</span>
                      <span className={pf.itemMeta}>{p.territoryIds.map((id) => territoryName(state, id)).join(", ")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Organisations">
              <div className={pf.list}>
                {state.organizations.map((o) => (
                  <div key={o.id} className={pf.item} style={{ padding: "10px 0" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{o.name}</span>
                      <span className={pf.itemMeta}>{ORG_TYPES[o.type] ?? o.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
