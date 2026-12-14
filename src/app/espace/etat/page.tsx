import Link from "next/link";
import { ArrowRight, Snowflake, TriangleAlert } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Bar, Card, HealthPill, PageHead, Pill, Stat, pf } from "@/components/plateforme/ui";
import { CoastMap, MapLegend } from "@/components/plateforme/CoastMap";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import {
  alertsWithNames,
  decisionQueue,
  economyOverview,
  formatFcfa,
  formatKg,
  infrastructureRows,
  infrastructureTotals,
  needGroups,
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

        <div className={pf.split}>
          <div className={pf.mapBox}>
            <div style={{ padding: "18px 22px 6px", color: "#fff", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className={`${pf.over} ${pf.overDark}`}>Atlas du littoral</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{territories.length} territoires, {territories.reduce((s, t) => s + t.quais, 0)} quais</span>
              </div>
              <Link href="/espace/etat/territoires" className={`${pf.link} ${pf.linkDark}`}>Tous les territoires <ArrowRight size={16} /></Link>
            </div>
            <CoastMap territories={territories} height={560} />
            <div className={pf.mapLegend}><MapLegend /></div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Territoires sous attention" sub="Classés par état, puis par situations ouvertes.">
              <div className={pf.list}>
                {attention.map((t) => (
                  <Link key={t.id} href={`/espace/etat/territoires/${t.id}`} className={pf.item} style={{ textDecoration: "none", color: "inherit" }}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{t.name}</span>
                      <span className={pf.itemMeta}>
                        {t.openSituations} situation{t.openSituations > 1 ? "s" : ""} · {t.infrastructures.fragile + t.infrastructures.indisponible} équipement{t.infrastructures.fragile + t.infrastructures.indisponible > 1 ? "s" : ""} en difficulté · {t.alerts} alerte{t.alerts > 1 ? "s" : ""}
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
        </div>

        <div className={`${pf.grid} ${pf.g3}`}>
          <Card title="Infrastructures" sub={`${infra.total} équipements suivis`} action={<Link href="/espace/etat/infrastructures" className={pf.link}>Détail <ArrowRight size={16} /></Link>}>
            <div className={pf.stack} role="img" aria-label={`${infra.operationnelle} opérationnelles, ${infra.fragile} fragiles, ${infra.indisponible} indisponibles`}>
              <span style={{ width: `${(infra.operationnelle / infra.total) * 100}%`, background: "#1A7346" }} />
              <span style={{ width: `${(infra.fragile / infra.total) * 100}%`, background: "#985A00" }} />
              <span style={{ width: `${(infra.indisponible / infra.total) * 100}%`, background: "#C0362C" }} />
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
