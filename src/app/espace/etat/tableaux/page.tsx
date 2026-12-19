import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, pf , More } from "@/components/plateforme/ui";
import { CategoryBars, Spark, TwoLines, WeeklyBars } from "@/components/plateforme/EtatCharts";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue } from "@/domain/plateforme";
import {
  channelBreakdown,
  kpis,
  matchingFunnel,
  needsByCategory,
  priorityMix,
  resolutionDelays,
  situationFunnel,
  territoryActivity,
  themeBreakdown,
  weeklySeries
} from "@/domain/plateforme-analytics";
import d from "./tableaux.module.css";

export const dynamic = "force-dynamic";

function HBars({ rows, tone = "#1A5FA8", unit }: { rows: Array<{ label: string; value: number; hint?: string }>; tone?: string; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className={d.hbars}>
      {rows.map((r) => (
        <div key={r.label} className={d.hrow} title={`${r.label} : ${r.value}${unit ? ` ${unit}` : ""}`}>
          <span className={d.hlabel}>{r.label}{r.hint ? <small>{r.hint}</small> : null}</span>
          <span className={d.htrack}><i style={{ width: `${(r.value / max) * 100}%`, background: tone }} /></span>
          <b className={d.hvalue}>{r.value}</b>
        </div>
      ))}
    </div>
  );
}

export default async function TableauxPage() {
  const ctx = await requireSpace("etat", "/espace/etat/tableaux");
  const state = await getState();
  const weekly = weeklySeries(state);
  const indicators = kpis(state);
  const delays = resolutionDelays(state);
  const funnel = situationFunnel(state);
  const priorities = priorityMix(state);
  const themes = themeBreakdown(state);
  const channels = channelBreakdown(state);
  const matching = matchingFunnel(state);
  const needs = needsByCategory(state);
  const territories = territoryActivity(state).sort((a, b) => b.voices - a.voices);
  const empty = weekly.every((w) => w.remontees === 0 && w.ouvertes === 0);
  const rows = weekly.map((w) => ({ week: w.week, remontees: w.remontees, ouvertes: w.ouvertes, reglees: w.reglees, acteurs: w.acteurs }));
  const maxTerritory = Math.max(1, ...territories.map((t) => t.voices));
  const matchBase = Math.max(1, matching[0].value);

  return (
    <Shell space="etat" active="tableaux" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan État · Tableaux de bord"
          title="La dynamique du littoral, semaine après semaine"
          lead="Ce qui remonte, ce qui se règle et en combien de temps, ce qui relie les acteurs. Tout est calculé à partir des messages et des dossiers enregistrés, sur les douze dernières semaines."
          takeaway={indicators[0] ? `${indicators[0].label} : ${indicators[0].value}${indicators[0].delta !== undefined ? `, ${indicators[0].delta >= 0 ? "en hausse" : "en baisse"} de ${Math.abs(indicators[0].delta)} % sur 12 semaines` : ""}. Le terrain parle, et de plus en plus.` : undefined}
        />

        <div className={d.kpis}>
          {indicators.map((k) => (
            <div key={k.key} className={d.kpi}>
              <span className={d.kpiLabel}>{k.label}</span>
              <div className={d.kpiLine}>
                <span className={d.kpiValue}>{k.value}</span>
                {k.delta !== undefined && (
                  <span className={`${d.delta} ${k.delta >= 0 ? d.up : d.down}`} title="4 dernières semaines comparées aux 4 précédentes">
                    {k.delta >= 0 ? "▲" : "▼"} {Math.abs(k.delta)} %
                  </span>
                )}
              </div>
              <Spark values={k.trend} />
              <span className={d.kpiDetail}>{k.detail}</span>
            </div>
          ))}
        </div>

        {empty ? (
          <Card title="Les courbes apparaîtront avec les premières remontées">
            <p className={pf.small} style={{ margin: 0 }}>Dès que des messages WhatsApp, des signalements de la Coordination ou des postes de quai sont enregistrés, ces tableaux se remplissent automatiquement.</p>
          </Card>
        ) : (
          <>
            <div className={pf.split}>
              <Card title="Remontées du terrain par semaine" sub="Appels, relais, postes de quai et messages, après vérification par la Coordination.">
                <WeeklyBars data={rows} dataKey="remontees" name="Remontées" height={260} />
              </Card>
              <Card title="Acteurs identifiés" sub="Personnes distinctes à l'origine d'une remontée dans la semaine : l'adoption.">
                <WeeklyBars data={rows} dataKey="acteurs" name="Acteurs actifs" height={260} />
              </Card>
            </div>

            <More label="Situations et délais">
            <div className={pf.split}>
              <Card title="Situations ouvertes et réglées" sub="Ce qui entre et ce qui sort du suivi, chaque semaine.">
                <TwoLines data={rows} a={{ key: "ouvertes", name: "Ouvertes" }} b={{ key: "reglees", name: "Réglées" }} />
              </Card>
              <Card title="Délai de règlement" sub={delays.median !== undefined ? `Médiane : ${delays.median.toFixed(1).replace(".", ",")} jours sur ${delays.count} situations arrivées au résultat.` : "Aucune situation réglée pour l'instant."}>
                <CategoryBars data={delays.bins} height={260} />
              </Card>
            </div>
            </More>
          </>
        )}

        <div className={`${pf.grid} ${pf.g2}`}>
          <Card title="Par où arrivent les signaux" sub="Le canal compte moins que l'information : chacun signale comme il sait le faire.">
            <HBars rows={channels} tone="#009BD1" />
          </Card>
          <Card title="Où en sont les situations" sub={`${state.situations.length} situations suivies`}>
            <HBars rows={funnel} />
          </Card>
          <Card title="Urgence des situations ouvertes" sub="Priorité fixée par la Coordination.">
            <HBars rows={priorities} tone="#009BD1" />
          </Card>
          <Card title="Besoins exprimés" sub="Par type, dont ceux encore en attente.">
            <HBars rows={needs.map((n) => ({ label: n.label, value: n.value, hint: `${n.open} en attente` }))} />
          </Card>
        </div>

        <More label="Sujets, réponse aux besoins et détail par territoire">
        <div className={pf.split}>
          <Card title="De quoi parle le terrain" sub="Sujets des messages compris, tous territoires.">
            <HBars rows={themes} tone="#009BD1" />
          </Card>
          <Card tone="night" title="Réponse aux besoins du terrain" sub="Du besoin exprimé à la capacité mobilisée sur le réseau.">
            <div className={d.funnel}>
              {matching.map((m, i) => (
                <div key={m.label} className={d.fstep}>
                  <div className={d.fbar} style={{ width: `${Math.max(14, (m.value / matchBase) * 100)}%` }}>
                    <b>{m.value}</b>
                  </div>
                  <span>
                    {m.label}
                    {i > 0 && matching[i - 1].value ? <small> · {Math.round((m.value / matching[i - 1].value) * 100)} %</small> : null}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card
          title="Activité par territoire"
          sub="Classés par remontées. La courbe montre les douze dernières semaines."
          action={<span style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Link href="/espace/etat/atlas" className={pf.link}>Voir sur l&apos;Atlas <ArrowRight size={16} /></Link><Link href="/espace/etat/chaine" className={pf.link}>Suivre une situation du signal au résultat <ArrowRight size={16} /></Link></span>}
        >
          <div className={d.table}>
            <div className={`${d.trow} ${d.thead}`}>
              <span>Territoire</span>
              <span>Remontées</span>
              <span className={d.hideSm}>Tendance</span>
              <span>Ouvertes</span>
              <span className={d.hideSm}>Réglées</span>
              <span className={d.hideSm}>Sujet principal</span>
            </div>
            {territories.map((t) => (
              <Link key={t.id} href={`/espace/etat/territoires/${t.id}`} className={d.trow}>
                <span className={d.tname}>{t.name}<small>{t.region}</small></span>
                <span className={d.tvoices}>
                  <b>{t.voices}</b>
                  <span className={d.mini}><i style={{ width: `${(t.voices / maxTerritory) * 100}%` }} /></span>
                </span>
                <span className={d.hideSm}><Spark values={t.trend} height={28} /></span>
                <span><b>{t.openSituations}</b>{t.critical ? <small className={d.crit}> · {t.critical} urgente{t.critical > 1 ? "s" : ""}</small> : null}</span>
                <span className={d.hideSm}>{t.settled}</span>
                <span className={`${d.hideSm} ${d.theme}`}>{t.topTheme ?? "—"}</span>
              </Link>
            ))}
          </div>
        </Card>
        </More>
      </div>
    </Shell>
  );
}
