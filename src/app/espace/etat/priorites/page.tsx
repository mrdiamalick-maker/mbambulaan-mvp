import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { Spark } from "@/components/plateforme/EtatCharts";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue } from "@/domain/plateforme";
import { priorityViews } from "@/domain/plateforme-analytics";
import p from "./priorites.module.css";

export const dynamic = "force-dynamic";

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

export default async function PrioritesPage() {
  const ctx = await requireSpace("etat", "/espace/etat/priorites");
  const state = await getState();
  const views = priorityViews(state);
  const totalVoices = views.reduce((s, v) => s + v.voices, 0);

  const top = [...views].sort((a, b) => b.open - a.open)[0];
  return (
    <Shell space="etat" active="priorites" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan État · Priorités nationales"
          title="Ce que l'État demande, ce que le terrain dit"
          lead="Les priorités affichées par l'État pour la pêche artisanale, et pour chacune ce qui remonte des quais, ce qui est en cours et ce qui est réglé. Le rattachement est calculé à partir du sujet de chaque remontée."
          takeaway={top ? `Priorité la plus active : ${top.title.toLowerCase()}, avec ${top.open} situations ouvertes et ${top.voices} remontées du terrain.` : undefined}
        />

        <div className={p.grid}>
          {views.map((v) => (
            <article key={v.key} className={p.card}>
              <header className={p.head}>
                <h2 className={p.title}>{v.title}</h2>
                <p className={p.ask}><span>Priorité de l&apos;État</span>{v.stateAsk}</p>
              </header>

              <div className={p.figures}>
                <div><b>{v.voices}</b><span>remontées en 12 semaines</span></div>
                <div><b>{v.open}</b><span>situations ouvertes{v.urgent ? ` · ${v.urgent} urgente${v.urgent > 1 ? "s" : ""}` : ""}</span></div>
                <div><b>{v.settled}</b><span>réglées</span></div>
              </div>
              <Spark values={v.trend} height={36} />

              {v.extra && (
                <div className={p.extra}>
                  {v.extra.map((e) => (
                    <span key={e.label}><b>{e.value}</b> {e.label.toLowerCase()}</span>
                  ))}
                </div>
              )}

              {v.territories.length > 0 && (
                <div className={p.block}>
                  <span className={p.label}>Quais les plus concernés</span>
                  <div className={p.chips}>
                    {v.territories.map((t) => (
                      <Link key={t.id} href={`/espace/etat/territoires/${t.id}`} className={p.chip}>{t.name} · {t.value}</Link>
                    ))}
                  </div>
                </div>
              )}

              {v.latest.length > 0 && (
                <div className={p.block}>
                  <span className={p.label}>Dernières remontées</span>
                  {v.latest.map((m, i) => (
                    <p key={i} className={p.quote}>« {m.text} »<small>{m.territory} · {fmt.format(new Date(m.at))}</small></p>
                  ))}
                </div>
              )}

              <p className={p.answer}><span>Ce que Mbàmbulaan apporte</span>{v.answer}</p>
            </article>
          ))}
        </div>

        <div className={p.foot}>
          <span>{totalVoices > 0 ? "Ces remontées fondent les projets à financer présentés aux partenaires." : "Les indicateurs apparaîtront avec les premières remontées du terrain."}</span>
          <Link href="/espace/etat/portefeuille" className={pf.link}>Voir les projets à financer <ArrowRight size={16} /></Link>
        </div>
      </div>
    </Shell>
  );
}
