import Link from "next/link";
import { ArrowRight, FileText, Landmark, Leaf, Map as MapIcon, Radar, Rocket, Smartphone, TriangleAlert } from "lucide-react";
import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PriorityPill, pf } from "@/components/plateforme/ui";
import { AtlasPro } from "@/components/plateforme/AtlasPro";
import { Spark } from "@/components/plateforme/EtatCharts";
import { atlasData } from "@/domain/plateforme-atlas";
import { priorityViews, voices } from "@/domain/plateforme-analytics";
import { liveFeed } from "@/domain/plateforme-live";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { alertsWithNames, decisionQueue, situationStatusLabels, territoryName, territorySummaries } from "@/domain/plateforme";
import v from "./vue.module.css";

export const dynamic = "force-dynamic";

// Vue nationale : un briefing, pas un tableau de bord. En haut, l'essentiel
// en une phrase et quatre chiffres ; puis le fil vivant Terrain → Coordination →
// État ; ce qui demande attention ; les priorités ; l'Atlas.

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
  const now = Date.now();
  const alerts = alertsWithNames(state);
  const territories = territorySummaries(state, alerts);
  const queue = decisionQueue(state).sort((a, b) => PRIORITY_RANK.indexOf(a.priority) - PRIORITY_RANK.indexOf(b.priority) || b.ageDays - a.ageDays);
  const priorities = priorityViews(state);
  const atlas = atlasData(state);
  const allVoices = voices(state);
  const week = allVoices.filter((x) => now - new Date(x.at).getTime() < 7 * 86_400_000).length;
  const open = state.situations.filter((s) => s.status !== "reglee" && s.status !== "resultat");
  const settled = state.situations.filter((s) => s.status === "reglee" || s.status === "resultat").length;
  const critical = territories.filter((t) => t.health === "critique");
  const topPriority = [...priorities].sort((a, b) => b.open - a.open)[0];

  const incoming = liveFeed(state, 4);
  const inHub = [...open]
    .filter((s) => ["coordination", "intervention", "priorisee", "qualification"].includes(s.status))
    .sort((a, b) => (b.history[b.history.length - 1]?.at ?? "").localeCompare(a.history[a.history.length - 1]?.at ?? ""))
    .slice(0, 4);
  const waiting = queue.slice(0, 4);

  const brief = [
    `${week} remontée${week > 1 ? "s" : ""} du terrain cette semaine`,
    critical.length ? `${critical.length} territoire${critical.length > 1 ? "s" : ""} en situation critique (${critical.slice(0, 2).map((t) => t.name).join(", ")})` : "aucun territoire en situation critique",
    `${queue.length} décision${queue.length > 1 ? "s" : ""} vous attend${queue.length > 1 ? "ent" : ""}`
  ];

  return (
    <Shell space="etat" active="vue" ctx={ctx} counts={{ decisions: queue.length }}>
      <div className={pf.page}>
        <SpaceChain current="etat" spaces={ctx.spaces} />
        <SpaceVideo src="/video/etat-detail.mp4" poster="/video/etat-detail.jpg" title="Votre espace État en vidéo" text="l'essentiel en une minute" />

        <section className={v.hero}>
          <div className={v.heroInner}>
            <span className={v.over}>Mbàmbulaan État · Vue nationale{isBeta() ? "" : " · Données de démonstration"}</span>
            <h1 className={v.title}>Le littoral, cette semaine</h1>
            <p className={v.brief}>{brief.join(" · ")}.{topPriority ? ` Priorité la plus active : ${topPriority.title.toLowerCase()}.` : ""}</p>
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
              {alerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className={`${v.alert} ${alert.attentionLevel === "critique" ? v.alertCritical : ""}`}>
                  <TriangleAlert size={20} />
                  <span className={v.alertTitle}>{alert.title}</span>
                  <span className={v.rowMeta}>{alert.territory} · {alert.sourceRefs.length} source{alert.sourceRefs.length > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={v.block}>
          <div className={v.headRow}>
            <div className={v.head}>
              <span className={pf.over}>Priorités nationales</span>
              <h2 className={v.h2}>Ce que le terrain dit des priorités de l&apos;État</h2>
            </div>
            <Link href="/espace/etat/priorites" className={pf.link}>Voir le détail <ArrowRight size={16} /></Link>
          </div>
          <div className={v.prios}>
            {priorities.map((p) => (
              <Link key={p.key} href="/espace/etat/priorites" className={v.prio}>
                <span className={v.prioTitle}>{p.title}</span>
                <span className={v.prioFigures}><b>{p.voices}</b> remontées · <b>{p.open}</b> ouvertes · <b>{p.settled}</b> réglées</span>
                <Spark values={p.trend} height={30} />
              </Link>
            ))}
          </div>
        </section>

        <section className={v.block}>
          <div className={v.headRow}>
            <div className={v.head}>
              <span className={pf.over}>Atlas du littoral</span>
              <h2 className={v.h2}>{territories.length} territoires, {territories.reduce((s, t) => s + t.quais, 0)} quais suivis</h2>
            </div>
            <Link href="/espace/etat/atlas" className={pf.link}>Ouvrir en grand <ArrowRight size={16} /></Link>
          </div>
          <AtlasPro points={atlas.points} totals={atlas.totals} />
        </section>

        <section className={v.next}>
          {[
            { href: "/espace/etat/impacts", icon: <Leaf size={20} />, title: "Impacts et financements", text: "Emploi, sécurité, climat, économie bleue : ce que le programme change." },
            { href: "/espace/etat/accelerateur", icon: <Rocket size={20} />, title: "Accélérateur et conseil", text: "Des signaux aux opportunités, aux projets et aux programmes." },
            { href: "/espace/etat/note", icon: <FileText size={20} />, title: "Note de situation", text: "Une page de synthèse pour le ministre et les décideurs." }
          ].map((n) => (
            <Link key={n.href} href={n.href} className={v.nextCard}>
              <span className={v.nextIcon}>{n.icon}</span>
              <span className={v.nextTitle}>{n.title}</span>
              <span className={v.nextText}>{n.text}</span>
            </Link>
          ))}
        </section>
      </div>
    </Shell>
  );
}
