import Link from "next/link";
import { ArrowRight, Snowflake, TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Bar, Card, HealthPill, PageHead, Pill, Stat, pf } from "@/components/plateforme/ui";
import { AtlasPro } from "@/components/plateforme/AtlasPro";
import { Spark } from "@/components/plateforme/EtatCharts";
import { atlasData } from "@/domain/plateforme-atlas";
import { kpis, priorityViews } from "@/domain/plateforme-analytics";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import {
  alertsWithNames,
  decisionQueue,
  economyOverview,
  formatFcfa,
  formatKg,
  infrastructureRows,
  infrastructureTotals,
  needGroups,
  promiseProof,
  programmeViews,
  signalChain,
  territorySummaries
} from "@/domain/plateforme";

export const dynamic = "force-dynamic";

export default async function EtatVueNationale() {
  const ctx = await requireSpace("etat", "/espace/etat");
  const state = await getState();
  const alerts = alertsWithNames(state);
  const territories = territorySummaries(state, alerts);
  const chain = signalChain(state);
  const queue = decisionQueue(state);
  const infra = infrastructureTotals(infrastructureRows(state));
  const needs = needGroups(state).slice(0, 4);
  const programmes = programmeViews(state);
  const economy = economyOverview(state);
  const promise = promiseProof(state);
  const atlas = atlasData(state);
  const indicators = kpis(state);
  const priorities = priorityViews(state);

  const critical = territories.filter((t) => t.health === "critique").length;
  const vigilance = territories.filter((t) => t.health === "vigilance").length;
  const openSituations = territories.reduce((sum, t) => sum + t.openSituations, 0);
  const priority = territories.reduce((sum, t) => sum + t.criticalSituations, 0);
  const attention = territories.filter((t) => t.health !== "stable").slice(0, 6);
  const budget = programmes.reduce((sum, p) => sum + (p.budgetFcfa ?? 0), 0);
  const confirmed = programmes.reduce((sum, p) => sum + p.funding.confirmed, 0);
  const maxNeed = Math.max(1, ...needs.map((n) => n.open));

  return (
    <Shell space="etat" active="vue" ctx={ctx} counts={{ decisions: queue.length }}>
      <div className={pf.page}>
        <SpaceChain current="etat" spaces={ctx.spaces} />
        <PageHead
          over="Mbàmbulaan État · Tour de contrôle nationale"
          title="Le littoral, du quai à la décision"
          lead="Ce qui remonte du terrain, où ça se passe, ce qui bloque et ce qui attend une décision. Chaque chiffre renvoie aux signaux qui le fondent."
        />

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Territoires suivis" value={territories.length} detail={`${critical} critique · ${vigilance} en vigilance`} />
          <Stat label="Quais cartographiés" value={territories.reduce((s, t) => s + t.quais, 0)} detail={`${state.sites.length} sites · ${state.infrastructures.length} équipements`} />
          <Stat label="Situations ouvertes" value={openSituations} detail={`${priority} de priorité haute ou critique`} />
          <Stat tone="blue" label="Décisions attendues" value={queue.length} detail="Situations en attente d'arbitrage" />
        </div>

        <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span className={pf.over}>Notre promesse à l&apos;État</span>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px", color: "#004C93" }}>Relier le quai à l&apos;État : ce que la plateforme montre déjà</h2>
          </div>
          <div className={`${pf.grid} ${pf.g3}`}>
            {[
              { title: "Mieux voir", text: "Une vision nationale à jour, alimentée par le terrain.", items: promise.voir },
              { title: "Mieux agir", text: "Des besoins traités vite, des acteurs reliés entre eux.", items: promise.agir, blue: true },
              { title: "Mieux développer", text: "Des projets étayés par les données, prêts pour les partenaires.", items: promise.developper }
            ].map((block) => (
              <Card key={block.title} tone={block.blue ? "blue" : undefined} title={block.title} sub={block.text}>
                <div className={pf.list}>
                  {block.items.map((item) => (
                    <div key={item.label} className={`${pf.item} ${block.blue ? pf.itemDark : ""}`} style={{ padding: "10px 0", alignItems: "center", borderBottomColor: block.blue ? "#3A6FA8" : undefined }}>
                      <span className={pf.itemBody}><span className={pf.small} style={{ color: block.blue ? "#FFFFFF" : "#042442", fontSize: 14 }}>{item.label}</span></span>
                      <span style={{ font: "700 22px var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>

        <Card
          title="Du signal au résultat"
          sub="La chaîne complète, calculée sur l'ensemble des données : rien n'entre dans une décision sans signal d'origine."
          action={<Link href="/espace/etat/chaine" className={pf.link}>Suivre une situation <ArrowRight size={16} /></Link>}
        >
          <div className={pf.chain}>
            {chain.map((step, index) => (
              <div key={step.key} className={pf.chainStep}>
                <span className={pf.chainNum}>0{index + 1}</span>
                <span className={pf.statLabel}>{step.label}</span>
                <span className={pf.statValue}>{step.value}</span>
                <span className={pf.statDetail}>{step.detail}</span>
              </div>
            ))}
          </div>
        </Card>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span className={pf.over}>Atlas du littoral</span>
              <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px", color: "#004C93" }}>{territories.length} territoires, {territories.reduce((s, t) => s + t.quais, 0)} quais, en temps réel</h2>
            </div>
            <Link href="/espace/etat/atlas" className={pf.link}>Ouvrir l&apos;Atlas en grand <ArrowRight size={16} /></Link>
          </div>
          <AtlasPro points={atlas.points} totals={atlas.totals} />
        </section>

        <div className={`${pf.grid} ${pf.g4}`}>
          {indicators.map((k) => (
            <Link key={k.key} href="/espace/etat/tableaux" className={pf.card} style={{ gap: 6, textDecoration: "none", color: "inherit" }}>
              <span className={pf.statLabel} style={{ color: "#69727D" }}>{k.label} · 12 sem.</span>
              <span className={pf.statValue}>{k.value}{k.delta !== undefined ? <span style={{ fontSize: 13, fontWeight: 600, marginLeft: 8, color: k.delta >= 0 ? "#1A7346" : "#69727D" }}>{k.delta >= 0 ? "▲" : "▼"} {Math.abs(k.delta)} %</span> : null}</span>
              <Spark values={k.trend} />
              <span className={pf.statDetail}>{k.detail}</span>
            </Link>
          ))}
        </div>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span className={pf.over}>Priorités nationales</span>
              <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px", color: "#004C93" }}>Ce que le terrain dit des priorités de l&apos;État</h2>
            </div>
            <Link href="/espace/etat/priorites" className={pf.link}>Voir le détail <ArrowRight size={16} /></Link>
          </div>
          <div className={`${pf.grid} ${pf.g3}`}>
            {priorities.map((v) => (
              <Link key={v.key} href="/espace/etat/priorites" className={pf.card} style={{ gap: 8, textDecoration: "none", color: "inherit" }}>
                <span style={{ fontWeight: 600, fontSize: 15.5, color: "#042442", lineHeight: 1.35 }}>{v.title}</span>
                <span style={{ fontSize: 13.5, color: "#69727D" }}>{v.voices} remontées · {v.open} situation{v.open > 1 ? "s" : ""} ouverte{v.open > 1 ? "s" : ""} · {v.settled} réglée{v.settled > 1 ? "s" : ""}</span>
                <Spark values={v.trend} height={30} />
              </Link>
            ))}
          </div>
        </section>

        <div className={`${pf.grid} ${pf.g2}`}>
            <Card title="Territoires sous attention" sub="Classés par état, puis par situations ouvertes.">
              <div className={pf.list}>
                {attention.map((t) => (
                  <Link key={t.id} href={`/espace/etat/territoires/${t.id}`} className={pf.item} style={{ textDecoration: "none", color: "inherit" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{t.name}</span>
                      <span className={pf.itemMeta}>
                        {t.voices} remontée{t.voices > 1 ? "s" : ""} du terrain · {t.openSituations} situation{t.openSituations > 1 ? "s" : ""} · {t.alerts} alerte{t.alerts > 1 ? "s" : ""}
                      </span>
                    </div>
                    <HealthPill health={t.health} />
                  </Link>
                ))}
              </div>
            </Card>
            <Card title="À anticiper" sub="Alertes du moteur de croisement : des règles fixes, chaque alerte cite ses sources." action={<Link href="/espace/etat/decisions" className={pf.link}>Tout voir <ArrowRight size={16} /></Link>}>
              <div className={pf.list}>
                {alerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className={pf.item}>
                    <span className={pf.iconBox} style={alert.attentionLevel === "critique" ? { background: "#FBE9E7", color: "#C0362C" } : { background: "#FFF3DC", color: "#985A00" }}>
                      <TriangleAlert size={18} />
                    </span>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{alert.title}</span>
                      <span className={pf.itemMeta}>{alert.territory} · {alert.sourceRefs.length} source{alert.sourceRefs.length > 1 ? "s" : ""}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
        </div>

        <div className={`${pf.grid} ${pf.g3}`}>
          <Card title="Infrastructures" sub={`${infra.total} équipements suivis`} action={<Link href="/espace/etat/infrastructures" className={pf.link}>Détail <ArrowRight size={16} /></Link>}>
            <div className={pf.stack} role="img" aria-label={`${infra.operationnelle} opérationnelles, ${infra.fragile} fragiles, ${infra.indisponible} indisponibles`}>
              <span style={{ width: `${(infra.operationnelle / Math.max(1, infra.total)) * 100}%`, background: "#1A7346" }} />
              <span style={{ width: `${(infra.fragile / Math.max(1, infra.total)) * 100}%`, background: "#985A00" }} />
              <span style={{ width: `${(infra.indisponible / Math.max(1, infra.total)) * 100}%`, background: "#C0362C" }} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Pill tone="stable">{infra.operationnelle} opérationnels</Pill>
              <Pill tone="vigilance">{infra.fragile} fragiles</Pill>
              <Pill tone="critique">{infra.indisponible} à l&apos;arrêt</Pill>
            </div>
            <div className={pf.list}>
              {infra.byType.map((t) => (
                <div key={t.type} className={pf.item} style={{ padding: "8px 0" }}>
                  <Snowflake size={16} color="#009BD1" />
                  <span className={pf.itemBody}><span className={pf.small} style={{ color: "#042442" }}>{t.type}</span></span>
                  <span className={pf.small}>{t.total - t.operationnelle > 0 ? `${t.total - t.operationnelle} / ${t.total} en difficulté` : `${t.total} en état`}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Besoins du terrain" sub="Demandes ouvertes, toutes sources confondues." action={<Link href="/espace/etat/opportunites" className={pf.link}>Analyser <ArrowRight size={16} /></Link>}>
            <div className={pf.list}>
              {needs.map((need) => (
                <div key={need.key} className={pf.item} style={{ flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 8 }}>
                    <span className={pf.itemTitle}>{need.label}</span>
                    <span className={pf.small} style={{ color: "#042442", fontWeight: 600 }}>{need.open} ouvertes</span>
                  </div>
                  <div style={{ width: "100%" }}><Bar ratio={need.open / maxNeed} tone="sky" /></div>
                  <span className={pf.itemMeta}>{need.territories.length} territoire{need.territories.length > 1 ? "s" : ""} concerné{need.territories.length > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card tone="night" title="Programmes" sub={`${programmes.length} programmes suivis`} action={<Link href="/espace/etat/programmes" className={`${pf.link} ${pf.linkDark}`}>Suivre <ArrowRight size={16} /></Link>}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className={pf.statLabel} style={{ color: "#9FD6F2" }}>Budget des programmes chiffrés</span>
              <span className={pf.statValue}>{formatFcfa(budget)}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Bar ratio={budget ? confirmed / budget : 0} tone="sky" dark />
              <span className={`${pf.statDetail} ${pf.statDetailDark}`}>{formatFcfa(confirmed)} de financements confirmés</span>
            </div>
            <div className={pf.list}>
              {programmes.slice(0, 3).map((p) => (
                <div key={p.id} className={`${pf.item} ${pf.itemDark}`}>
                  <span className={pf.itemBody}>
                    <span className={pf.itemTitle}>{p.title}</span>
                    <span className={`${pf.itemMeta} ${pf.itemMetaDark}`}>{p.territories.join(", ")}</span>
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Poisson débarqué et enregistré" value={formatKg(economy.landedKg)} detail={`${economy.landings} débarquements`} />
          <Stat label="Lots tracés à 80 % ou plus" value={`${economy.tracedLots} / ${economy.lots}`} detail="Traçabilité exigée pour l'export vers l'UE" />
          <Stat label="Marchés sous tension" value={economy.tensions} detail="Demande déclarée supérieure à l'offre locale" />
          <Stat label="Prix signalés" value={economy.flaggedPrices} detail="Points de prix isolés, à vérifier" />
        </div>
      </div>
    </Shell>
  );
}
