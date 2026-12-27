import Link from "next/link";
import { ArrowRight, FileText, Landmark, Map as MapIcon, Radar, Smartphone, TriangleAlert } from "lucide-react";
import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PriorityPill, pf } from "@/components/plateforme/ui";
import { voices } from "@/domain/plateforme-analytics";
import { liveFeed } from "@/domain/plateforme-live";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";
import { listServiceOrders } from "@/server/services-repository";
import { impactSummary } from "@/domain/services";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { alertsWithNames, decisionQueue, situationStatusLabels, territoryName, territorySummaries } from "@/domain/plateforme";
import v from "./vue.module.css";

export const dynamic = "force-dynamic";

// Vue nationale : un briefing, pas un tableau de bord. En haut, l'essentiel
// en une phrase et quatre chiffres ; puis le fil vivant Terrain → Coordination →
// État ; ce qui demande attention. Le détail vit dans les autres pages.

function ago(iso: string | undefined, now: number) {
  if (!iso) return "";
  const minutes = Math.max(1, Math.round((now - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  return `il y a ${days} j`;
}

const PRIORITY_RANK = ["critique", "haute", "moyenne", "faible"];

export default async function EtatVueNationale() {
  const ctx = await requireSpace("etat", "/espace/etat");
  const state = await getState();
  let svc = impactSummary([]);
  try {
    svc = impactSummary(await listServiceOrders());
  } catch {
    svc = impactSummary([]);
  }
  const now = Date.now();
  const alerts = alertsWithNames(state);
  const territories = territorySummaries(state, alerts);
  const queue = decisionQueue(state).sort((a, b) => PRIORITY_RANK.indexOf(a.priority) - PRIORITY_RANK.indexOf(b.priority) || b.ageDays - a.ageDays);
  const allVoices = voices(state);
  const week = allVoices.filter((x) => now - new Date(x.at).getTime() < 7 * 86_400_000).length;
  const open = state.situations.filter((s) => s.status !== "reglee" && s.status !== "resultat");
  const settled = state.situations.filter((s) => s.status === "reglee" || s.status === "resultat").length;
  const critical = territories.filter((t) => t.health === "critique");

  const incoming = liveFeed(state, 3);
  const inHub = [...open]
    .filter((s) => ["coordination", "intervention", "priorisee", "qualification"].includes(s.status))
    .sort((a, b) => (b.history[b.history.length - 1]?.at ?? "").localeCompare(a.history[a.history.length - 1]?.at ?? ""))
    .slice(0, 3);
  const waiting = queue.slice(0, 3);

  const brief = [
    `${week} remontée${week > 1 ? "s" : ""} du terrain cette semaine`,
    critical.length ? `${critical.length} territoire${critical.length > 1 ? "s" : ""} en situation critique (${critical.slice(0, 2).map((t) => t.name).join(", ")})` : "aucun territoire en situation critique",
    `${queue.length} décision${queue.length > 1 ? "s" : ""} vous attend${queue.length > 1 ? "ent" : ""}`
  ];

  return (
    <Shell space="etat" active="vue" ctx={ctx} counts={{ decisions: queue.length }}>
      <div className={pf.page}>
        <SpaceChain current="etat" spaces={ctx.spaces} />
        {queue.some((q) => q.escalated) && (
          <section className={pf.cardBlue} style={{ borderRadius: 16, padding: "18px 22px", display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ font: "600 12px var(--font-ui)", textTransform: "uppercase", color: "#9FD6F2" }}>Transmis par la Coordination</span>
              <span style={{ font: "600 18px/1.35 var(--font-display, Poppins)" }}>{queue.filter((q) => q.escalated).length} situation{queue.filter((q) => q.escalated).length > 1 ? "s attendent" : " attend"} votre décision : {queue.find((q) => q.escalated)?.title}</span>
            </span>
            <Link href={`/espace/etat/chaine/${queue.find((q) => q.escalated)?.id}`} className={`${pf.btn} ${pf.btnSky}`}>Décider <ArrowRight size={16} /></Link>
          </section>
        )}
        <section className={pf.card} style={{ borderRadius: 16, padding: "16px 20px", display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ font: "600 12px var(--font-ui)", textTransform: "uppercase", color: "#004C93" }}>Services à impact</span>
            <span style={{ font: "600 16px/1.4 var(--font-display, Poppins)", color: "#042442" }}>{svc.asked} demande{svc.asked > 1 ? "s" : ""} · {svc.done} réalisé{svc.done > 1 ? "s" : ""} · {svc.toQuai.toLocaleString("fr-FR")} FCFA revenus aux quais</span>
            <span style={{ font: "400 13px/1.4 var(--font-ui)", color: "#69727D" }}>Visites, produits des transformatrices, parrainages, jumelages, ateliers : ce que les services rapportent directement aux quais.</span>
            {svc.quais.length > 0 && <span style={{ font: "500 13.5px/1.5 var(--font-ui)", color: "#042442" }}>{svc.quais.map((q) => `${q.quai} : ${q.toQuai.toLocaleString("fr-FR")} FCFA`).join(" · ")}</span>}
            {svc.simulated && <span style={{ font: "600 12.5px/1.4 var(--font-ui)", color: "#69727D" }}>Données simulées : une projection réaliste, pas des résultats réels.</span>}
          </span>
          <Link href="/filiere" className={`${pf.btn} ${pf.btnLine}`}>Voir les services <ArrowRight size={16} /></Link>
        </section>
        <SpaceVideo src="/video/etat-detail.mp4" poster="/video/etat-detail.jpg" title="Votre espace État en vidéo" text="l'essentiel en une minute" />

        <section className={v.hero}>
          <div className={v.heroInner}>
            <span className={v.over}>Mbàmbulaan État · Vue nationale{isBeta() ? "" : " · Données de démonstration"}</span>
            <h1 className={v.title}>Le littoral, cette semaine</h1>
            <p className={v.brief}>{brief.join(" · ")}.</p>
            <div className={v.kpis}>
              <div><b>{allVoices.length}</b><span>remontées du terrain</span></div>
              <div><b>{open.length}</b><span>situations suivies</span></div>
              <div><b>{settled}</b><span>situations réglées</span></div>
              <div className={v.kpiOn}><b>{queue.length}</b><span>décisions attendues</span></div>
            </div>
            <div className={v.actions}>
              <Link href="/espace/etat/atlas" className={v.primary}><MapIcon size={18} /> Ouvrir l&apos;Atlas</Link>
              <Link href="/espace/etat/note" className={v.secondary}><FileText size={18} /> Note de situation</Link>
            </div>
          </div>
        </section>

        <section className={v.block}>
          <div className={v.head}>
            <span className={pf.over}>Le fil, en direct</span>
            <h2 className={v.h2}>Du quai jusqu&apos;à vous</h2>
          </div>
          <div className={v.flow}>
            <div className={v.col}>
              <div className={v.colHead}><span className={v.colIcon}><Smartphone size={18} /></span><span><b>Terrain</b> · ce qui arrive</span></div>
              {incoming.map((item) => (
                <div key={item.id} className={v.row}>
                  <span className={v.rowMeta}>{item.channel} · {item.territory} · {ago(item.at, now)}</span>
                  <span className={v.rowTitle}>{item.title}</span>
                </div>
              ))}
            </div>
            <ArrowRight className={v.arrow} size={22} aria-hidden="true" />
            <div className={v.col}>
              <div className={v.colHead}><span className={v.colIcon}><Radar size={18} /></span><span><b>Coordination</b> · ce qui est traité</span></div>
              {inHub.map((sit) => (
                <Link key={sit.id} href={`/espace/etat/chaine/${sit.id}`} className={v.row}>
                  <span className={v.rowMeta}>{situationStatusLabels[sit.status]} · {territoryName(state, sit.territoryId)}</span>
                  <span className={v.rowTitle}>{sit.title}</span>
                </Link>
              ))}
            </div>
            <ArrowRight className={v.arrow} size={22} aria-hidden="true" />
            <div className={`${v.col} ${v.colOn}`}>
              <div className={v.colHead}><span className={v.colIcon}><Landmark size={18} /></span><span><b>État</b> · ce qui vous attend</span></div>
              {waiting.map((d) => (
                <Link key={d.id} href={`/espace/etat/chaine/${d.id}`} className={v.row}>
                  <span className={v.rowMeta}><PriorityPill priority={d.priority} /> {d.territory} · depuis {d.ageDays} j</span>
                  <span className={v.rowTitle}>{d.title}</span>
                </Link>
              ))}
              <Link href="/espace/etat/decisions" className={v.more}>Toutes les décisions <ArrowRight size={15} /></Link>
            </div>
          </div>
        </section>

        {alerts.length > 0 && (
          <section className={v.block}>
            <div className={v.head}>
              <span className={pf.over}>À anticiper</span>
              <h2 className={v.h2}>Ce que le croisement des signaux annonce</h2>
            </div>
            <div className={v.alerts}>
              {alerts.slice(0, 2).map((alert) => (
                <div key={alert.id} className={`${v.alert} ${alert.attentionLevel === "critique" ? v.alertCritical : ""}`}>
                  <TriangleAlert size={20} />
                  <span className={v.alertTitle}>{alert.title}</span>
                  <span className={v.rowMeta}>{alert.territory} · {alert.sourceRefs.length} source{alert.sourceRefs.length > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </Shell>
  );
}
