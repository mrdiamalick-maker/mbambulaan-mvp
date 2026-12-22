import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Bar, Card, Empty, HealthPill, More, PageHead, Pill, PriorityPill, Stat, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { TERRITORY_PROFILES } from "@/data/territory-profiles";
import { liveFeed, relationViews } from "@/domain/plateforme-live";
import { requireSpace } from "@/server/plateforme-access";
import {
  alertsWithNames,
  decisionQueue,
  formatFcfa,
  formatKg,
  infrastructureRows,
  infrastructureStatusLabels,
  intentLabels,
  isOpenSituation,
  programmeViews,
  roleLabels,
  situationStatusLabels,
  territorySummaries
} from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const SITE_TYPES: Record<string, string> = { quai: "Quai de débarquement", marche: "Marché", zone_peche: "Zone de pêche" };

export default async function TerritoirePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSpace("etat", `/espace/etat/territoires/${id}`);
  const state = await getState();
  const alerts = alertsWithNames(state);
  const summary = territorySummaries(state, alerts).find((t) => t.id === id);
  if (!summary) notFound();

  const sites = state.sites.filter((s) => s.territoryId === id);
  const infra = infrastructureRows(state).filter((r) => r.territoryId === id);
  const situations = state.situations.filter((s) => s.territoryId === id && isOpenSituation(s));
  const requests = state.serviceRequests.filter((r) => r.territoryId === id && r.status === "ouvert");
  const localAlerts = alerts.filter((a) => a.territoryId === id);
  const programmes = programmeViews(state).filter((p) => state.initiatives.find((i) => i.id === p.id)?.territoryIds.includes(id));
  const actorsByRole = new Map<string, number>();
  state.actors
    .filter((a) => a.role !== "administrateur" && a.territoryIds?.includes(id))
    .forEach((a) => actorsByRole.set(a.role, (actorsByRole.get(a.role) ?? 0) + 1));
  const profile = TERRITORY_PROFILES[id];
  const voices = liveFeed(state, 10, id);
  const relations = relationViews(state).filter((r) => r.territory === summary.name);
  const COORD: Record<string, string> = { proposee: "Proposée", connectee: "Acteurs connectés", terminee: "Aboutie", echouee: "Refusée" };
  const requestsByIntent = new Map<string, number>();
  requests.forEach((r) => requestsByIntent.set(r.intent, (requestsByIntent.get(r.intent) ?? 0) + 1));

  return (
    <Shell space="etat" active="territoires" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <Link href="/espace/etat/territoires" className={pf.link}><ArrowLeft size={16} /> Tous les territoires</Link>
        <PageHead
          over={`Fiche territoire · ${profile?.zone ?? summary.region} · région de ${summary.region}`}
          title={summary.name}
          lead={profile?.vocation ?? `${summary.sites} sites suivis, dont ${summary.quais} quai${summary.quais > 1 ? "s" : ""}.`}
          aside={<HealthPill health={summary.health} />}
        />

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Situations ouvertes" value={summary.openSituations} detail={`${summary.criticalSituations} de priorité haute ou critique`} />
          <Stat label="Équipements en difficulté" value={`${summary.infrastructures.fragile + summary.infrastructures.indisponible} / ${summary.infrastructures.total}`} detail={`${summary.infrastructures.indisponible} à l'arrêt`} />
          <Stat label="Poisson débarqué" value={formatKg(summary.landingsKg)} detail={`${summary.landingsCount} débarquements · ${summary.vesselsAtSea} pirogue${summary.vesselsAtSea > 1 ? "s" : ""} en mer`} />
          <Stat tone="blue" label="Acteurs du réseau" value={summary.actors} detail={`${summary.programmes} programme${summary.programmes > 1 ? "s" : ""} actif${summary.programmes > 1 ? "s" : ""}`} />
        </div>

        {profile && (
          <Card title="Identité du quai" sub="Profil de contexte, à confirmer et enrichir avec les relais du quai.">
            <div className={`${pf.grid} ${pf.g3}`}>
              <ProfileBlock title="Espèces" items={profile.especes} />
              <ProfileBlock title="Métiers" items={profile.metiers} />
              <ProfileBlock title="Ce qui le distingue" items={profile.specificites} />
              <ProfileBlock title="Défis" items={profile.defis} tone="vigilance" />
              <ProfileBlock title="Opportunités" items={profile.opportunites} tone="stable" />
              <ProfileBlock title="Repères" items={[`${summary.sites} sites suivis, dont ${summary.quais} quai${summary.quais > 1 ? "s" : ""}`, `${summary.latitude.toFixed(2)}° N, ${Math.abs(summary.longitude).toFixed(2)}° O`]} />
            </div>
          </Card>
        )}

        <div className={pf.split}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Ce que le terrain signale" sub={`${summary.voices} remontée${summary.voices > 1 ? "s" : ""} : WhatsApp, poste de quai, relais, téléphone.`}>
              {voices.length === 0 ? (
                <Empty>Aucune remontée pour le moment.</Empty>
              ) : (
                <div className={pf.list}>
                  {voices.map((v) => (
                    <div key={v.id} className={pf.item}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{v.title}</span>
                        <span className={pf.itemMeta}>{v.kind} · {v.channel} · {v.actor} · {new Date(v.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                        {v.live && <span className={pf.itemMeta}>{v.detail}</span>}
                      </div>
                      <Pill tone={v.live ? "neutral" : "grey"}>{v.live ? "WhatsApp" : v.channel}</Pill>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {relations.length > 0 && (
              <Card title="Besoins pris en charge sur ce territoire">
                <div className={pf.list}>
                  {relations.map((r) => (
                    <div key={r.id} className={pf.item}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{r.need.actor} cherche {r.need.subject} · {r.offer.actor} propose {r.offer.subject}</span>
                        <span className={pf.itemMeta}>{r.category}</span>
                      </div>
                      <Pill tone={r.coordination?.status === "terminee" || r.coordination?.status === "connectee" ? "stable" : r.coordination?.status === "echouee" ? "critique" : "neutral"}>
                        {r.coordination ? COORD[r.coordination.status] ?? r.coordination.status : r.status === "rejete" ? "Écartée" : "À traiter par la Coordination"}
                      </Pill>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card title="Situations ouvertes" sub="Ce qui attend une réponse sur ce territoire.">
              {situations.length === 0 ? (
                <Empty>Aucune situation ouverte.</Empty>
              ) : (
                <div className={pf.list}>
                  {situations.map((s) => (
                    <Link key={s.id} href={`/espace/etat/chaine/${s.id}`} className={pf.item} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{s.title}</span>
                        <span className={pf.itemMeta}>{situationStatusLabels[s.status] ?? s.status} · Prochaine étape : {s.nextStep}</span>
                      </div>
                      <PriorityPill priority={s.priority} />
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            <Card title="Équipements" sub="État déclaré ou vérifié, capacité disponible et date de la dernière information.">
              <div className={pf.tableBox}>
                <table className={pf.table}>
                  <thead>
                    <tr><th>Équipement</th><th>État</th><th>Capacité disponible</th><th className={pf.num}>Information</th></tr>
                  </thead>
                  <tbody>
                    {infra.map((row) => (
                      <tr key={row.id}>
                        <td><span style={{ fontWeight: 600 }}>{row.name}</span><div className={pf.small}>{row.type}</div></td>
                        <td><Pill tone={row.status === "operationnelle" ? "stable" : row.status === "fragile" ? "vigilance" : "critique"}>{infrastructureStatusLabels[row.status]}</Pill></td>
                        <td style={{ minWidth: 160 }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <span>{row.capacityLabel}</span>
                            {row.capacityRatio !== null && <Bar ratio={row.capacityRatio} />}
                          </div>
                        </td>
                        <td className={pf.num}><span className={row.stale ? "" : pf.muted}>il y a {row.ageDays} j</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <More label="Quais et sites suivis">
            <Card title="Quais et sites">
              <div className={`${pf.grid} ${pf.g3}`}>
                {sites.map((site) => (
                  <div key={site.id} style={{ background: "#F6F6F6", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className={pf.small}>{SITE_TYPES[site.type] ?? site.type}</span>
                    <span className={pf.itemTitle}>{site.name}</span>
                  </div>
                ))}
              </div>
            </Card>
            </More>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Alertes" sub="Moteur de croisement, règles fixes.">
              {localAlerts.length === 0 ? (
                <Empty>Aucune alerte.</Empty>
              ) : (
                <div className={pf.list}>
                  {localAlerts.map((a) => (
                    <div key={a.id} className={pf.item}>
                      <TriangleAlert size={18} color={a.attentionLevel === "critique" ? "#C0362C" : "#985A00"} style={{ flex: "none", marginTop: 2 }} />
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{a.title}</span>
                        <span className={pf.itemMeta}>{a.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <More label="Besoins déclarés et acteurs présents">
            <Card title="Besoins déclarés" sub={`${requests.length} demandes ouvertes`}>
              <div className={pf.list}>
                {[...requestsByIntent.entries()].sort((a, b) => b[1] - a[1]).map(([intent, count]) => (
                  <div key={intent} className={pf.item} style={{ padding: "10px 0" }}>
                    <span className={pf.itemBody}><span className={pf.itemTitle}>{intentLabels[intent as keyof typeof intentLabels] ?? intent}</span></span>
                    <span className={pf.small} style={{ color: "#042442", fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
                {requests.length === 0 && <Empty>Aucune demande ouverte.</Empty>}
              </div>
            </Card>

            <Card title="Acteurs présents">
              <div className={pf.list}>
                {[...actorsByRole.entries()].sort((a, b) => b[1] - a[1]).map(([role, count]) => (
                  <div key={role} className={pf.item} style={{ padding: "10px 0" }}>
                    <span className={pf.itemBody}><span className={pf.small} style={{ color: "#042442" }}>{roleLabels[role] ?? role}</span></span>
                    <span className={pf.small} style={{ color: "#042442", fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
              </div>
            </Card>

            </More>

            <Card tone="night" title="Programmes" sub={programmes.length ? undefined : "Aucun programme sur ce territoire."}>
              <div className={pf.list}>
                {programmes.map((p) => (
                  <Link key={p.id} href="/espace/etat/programmes" className={`${pf.item} ${pf.itemDark}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <span className={pf.itemBody}>
                      <span className={pf.itemTitle}>{p.title}</span>
                      <span className={`${pf.itemMeta} ${pf.itemMetaDark}`}>{p.budgetFcfa ? formatFcfa(p.budgetFcfa) : "Budget à estimer"}</span>
                    </span>
                    <ArrowRight size={16} color="#9FD6F2" />
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function ProfileBlock({ title, items, tone }: { title: string; items: string[]; tone?: "vigilance" | "stable" }) {
  return (
    <div style={{ background: tone === "vigilance" ? "#FFF3DC" : tone === "stable" ? "#E3F4EA" : "#F6F6F6", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
      <span className={pf.statLabel} style={{ color: tone === "vigilance" ? "#985A00" : tone === "stable" ? "#1A7346" : "#69727D" }}>{title}</span>
      <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
        {items.map((item) => (
          <li key={item} className={pf.small} style={{ color: "#042442", fontSize: 13.5, lineHeight: "20px" }}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
