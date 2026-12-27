import Link from "next/link";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, PriorityPill, pf } from "@/components/plateforme/ui";
import { HubCounters, HubFeed, HubRelations } from "@/components/plateforme/HubLive";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { hubLive } from "@/domain/plateforme-live";
import { alertsWithNames, ecosystemOverview, situationStatusLabels, territoryName } from "@/domain/plateforme";
import { voices } from "@/domain/plateforme-analytics";
import { InformButton, PublicTakenButton } from "@/components/plateforme/HubCapture";
import { getPendingPublicRequests } from "@/server/public-repository";
import { listServiceOrders } from "@/server/services-repository";

export const dynamic = "force-dynamic";

export default async function HubPage() {
  const ctx = await requireSpace("hub", "/espace/hub");
  const state = await getState();
  const live = hubLive(state);
  const alerts = alertsWithNames(state).slice(0, 5);
  const eco = ecosystemOverview(state);
  const covered = new Set(voices(state).map((v) => v.territoryId).filter(Boolean)).size;
  // Ce que le public a envoyé depuis le site (Contact, Partager une
  // information) : rien ne doit rester sans lecteur.
  let fromPublic: Awaited<ReturnType<typeof getPendingPublicRequests>> = [];
  try {
    fromPublic = (await getPendingPublicRequests()).slice(0, 8);
  } catch {
    fromPublic = [];
  }
  let servicesToHandle = 0;
  try {
    servicesToHandle = (await listServiceOrders()).filter((o) => o.status === "recue").length;
  } catch {
    servicesToHandle = 0;
  }
  // Boucle fermée : les situations réglées dont l'acteur n'a pas encore été
  // prévenu (signal venu par appel, relais, poste de quai ou site).
  const CHANNEL_WORD: Record<string, string> = { telephone: "appel", terrain: "relais", poste_quai: "poste de quai", espace_public: "site public", whatsapp_structure: "message" };
  const since = Date.now() - 21 * 86_400_000;
  const toInform = state.situations
    .filter((sit) => (sit.status === "resultat" || sit.status === "reglee") && !sit.history.some((h) => h.label === "inform_actor"))
    .map((sit) => {
      const resultAt = sit.history.find((h) => h.label === "record_result")?.at ?? sit.history[0]?.at ?? "";
      const signal = state.signals.find((sg) => sit.signalIds.includes(sg.id));
      return { sit, resultAt, channel: CHANNEL_WORD[signal?.channel ?? ""] ?? "appel" };
    })
    .filter((x) => new Date(x.resultAt).getTime() >= since)
    .sort((a, b) => b.resultAt.localeCompare(a.resultAt));
  const fmtDay = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const toQualify = state.situations
    .filter((s) => s.status === "recue" || s.status === "qualification")
    .sort((a, b) => ["critique", "haute", "moyenne", "faible"].indexOf(a.priority) - ["critique", "haute", "moyenne", "faible"].indexOf(b.priority))
    .slice(0, 6);

  return (
    <Shell space="hub" active="tour" ctx={ctx} counts={{ relations: live.counts.toProcess, situations: toQualify.length }}>
      <div className={pf.page}>
        <SpaceChain current="hub" spaces={ctx.spaces} />
        <PageHead
          over="Mbàmbulaan Coordination · Tour de contrôle"
          title="Tout ce qui arrive du terrain, en direct"
          lead="La Coordination est le cœur du programme : des relais sur chaque quai et des opérateurs formés vérifient chaque signal, ouvrent les situations, mobilisent les bons acteurs et préviennent celui qui a signalé. Ce qui est traité ici remonte à l'État."
        />
        <section className={pf.cardNight} style={{ background: "linear-gradient(100deg, rgba(4,36,66,0.96) 30%, rgba(4,36,66,0.75)), url('/images/photos/jeunes-formation.jpg') center / cover no-repeat", borderRadius: 16, padding: "22px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 18, alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ font: "600 12px var(--font-ui)", textTransform: "uppercase", color: "#9FD6F2" }}>Des emplois pour les jeunes du littoral</span>
            <span style={{ font: "600 18px/1.35 var(--font-display, Poppins)" }}>Un relais de confiance par quai, des opérateurs formés à la Coordination : de nouveaux métiers sur place.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}><b style={{ font: "700 30px/1.1 var(--font-display, Poppins)" }}>{eco.relays}</b><span style={{ fontSize: 13.5, color: "#C8D6E3" }}>relais et opérateurs dans le réseau</span></div>
          <div style={{ display: "flex", flexDirection: "column" }}><b style={{ font: "700 30px/1.1 var(--font-display, Poppins)" }}>{covered}</b><span style={{ fontSize: 13.5, color: "#C8D6E3" }}>quais couverts, un poste de relais chacun</span></div>
          <Link href="/espace/hub/reseau" className={`${pf.link} ${pf.linkDark}`}>Voir l&apos;équipe terrain <ArrowRight size={16} /></Link>
        </section>
        <SpaceVideo src="/video/niveau-coordination.mp4" poster="/video/niveau-coordination.jpg" title="L'espace Coordination en vidéo" text="environ une minute" />
        <HubCounters initial={live} />
        <div className={pf.split}>
          <HubFeed initial={live} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {toInform.length > 0 && (
              <Card title="À prévenir de l'issue" sub="Situations réglées dont l'acteur attend encore une réponse. Prévenez-le par le canal par lequel il a signalé.">
                <div className={pf.list}>
                  {toInform.slice(0, 5).map(({ sit, channel }) => (
                    <div key={sit.id} className={pf.item}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{sit.title}</span>
                        <span className={pf.itemMeta}>{territoryName(state, sit.territoryId)} · signalé par {channel}{sit.result ? ` · ${sit.result}` : ""}</span>
                      </div>
                      <InformButton situationId={sit.id} channel={channel} />
                    </div>
                  ))}
                </div>
                {toInform.length > 5 && <p className={pf.note}>Et {toInform.length - 5} autre{toInform.length - 5 > 1 ? "s" : ""}.</p>}
              </Card>
            )}
            {servicesToHandle > 0 && (
              <Card title="Demandes de services à confirmer" sub={`${servicesToHandle} demande${servicesToHandle > 1 ? "s" : ""} reçue${servicesToHandle > 1 ? "s" : ""} depuis la page Services à impact.`} action={<Link href="/espace/hub/services" className={pf.link}>Traiter <ArrowRight size={16} /></Link>} />
            )}
            {fromPublic.length > 0 && (
              <Card title="Reçu par le site public" sub="Messages envoyés depuis Contact et Partager une information. Lisez-les, puis marquez-les pris en charge.">
                <div className={pf.list}>
                  {fromPublic.map((r) => (
                    <div key={r.id} className={pf.item}>
                      <div className={pf.itemBody}>
                        <span className={pf.itemTitle}>{r.description.length > 140 ? `${r.description.slice(0, 140)}…` : r.description}</span>
                        <span className={pf.itemMeta}>
                          {r.reference} · {fmtDay.format(new Date(r.createdAt))}
                          {r.territory ? ` · ${r.territory}` : ""}
                          {r.contactName && r.contactName !== "Anonyme" ? ` · ${r.contactName}` : ""}
                          {r.phone ? ` · ${r.phone}` : r.email ? ` · ${r.email}` : ""}
                          {r.coreSignalStatus === "synced" ? " · signal créé" : ""}
                        </span>
                      </div>
                      <PublicTakenButton id={r.id} />
                    </div>
                  ))}
                </div>
              </Card>
            )}
            <HubRelations initial={live} compact />
            <Card title="Situations à qualifier" action={<Link href="/espace/hub/situations" className={pf.link}>Toutes <ArrowRight size={16} /></Link>}>
              <div className={pf.list}>
                {toQualify.map((s) => (
                  <div key={s.id} className={pf.item}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{s.title}</span>
                      <span className={pf.itemMeta}>{territoryName(state, s.territoryId)} · {situationStatusLabels[s.status]} · {s.nextStep}</span>
                    </div>
                    <PriorityPill priority={s.priority} />
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Alertes" sub="Moteur de croisement, règles fixes.">
              <div className={pf.list}>
                {alerts.map((a) => (
                  <div key={a.id} className={pf.item}>
                    <TriangleAlert size={18} color={a.attentionLevel === "critique" ? "#C0362C" : "#985A00"} style={{ flex: "none", marginTop: 2 }} />
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{a.title}</span>
                      <span className={pf.itemMeta}>{a.territory}</span>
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
