import Link from "next/link";
import { cookies } from "next/headers";
import { CheckCircle2, Clock, Inbox, Landmark, ListTodo, MapPin } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { RememberQuai } from "@/components/plateforme/RememberQuai";
import { guichetQuais } from "@/domain/guichet";
import { guichetDashboard, hoursLabel, weeklySummary } from "@/domain/guichet-dashboard";
import g from "@/components/plateforme/guichet.module.css";
import d from "./tableau.module.css";
import { Today, type TodayItem } from "@/components/plateforme/Today";
import { VerifyDeclaration } from "@/components/plateforme/VerifyDeclaration";

export const dynamic = "force-dynamic";

// Le tableau de bord du Guichet : pour le relais, le CLPA et l'équipe, ce qui
// se passe sur un quai, d'un coup d'œil. Calculé à partir du Guichet.

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric" });

function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*[^*\n]+\*)/g).map((part, i) => (/^\*[^*]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : <span key={i}>{part}</span>))}</>;
}

export default async function Tableau({ searchParams }: { searchParams: Promise<{ quai?: string; jours?: string; choisir?: string }> }) {
  const ctx = await requireSpace("hub", "/espace/hub/tableau");
  const state = await getState();
  const p = await searchParams;
  const quais = guichetQuais(state);
  const remembered = (await cookies()).get("mbambulaan_quai")?.value;
  // Un relais arrive directement sur son quai : son compte le connaît.
  const own = ctx.session.role === "operateur" ? state.actors.find((a) => a.id === ctx.session.actorId)?.territoryIds?.[0] : undefined;
  const wanted = p.quai === "tout" ? undefined : (p.quai ?? remembered ?? own);
  const quai = quais.some((q) => q.id === wanted) ? wanted : undefined;
  const quaiName = quais.find((q) => q.id === quai)?.name;
  const days = p.jours === "30" ? 30 : 7;
  const dash = guichetDashboard(state, quai, days);
  const week = days === 7 ? dash : guichetDashboard(state, quai, 7);
  const peak = Math.max(1, ...dash.series.map((s) => Math.max(s.received, s.settled)));
  const topPeak = Math.max(1, ...dash.topics.map((t) => t.count));
  const link = (extra: Record<string, string>) => `/espace/hub/tableau?${new URLSearchParams({ quai: quai ?? "tout", jours: String(days), ...extra }).toString()}`;

  if (p.choisir) {
    return (
      <Shell space="hub" active="tableau" ctx={ctx}>
        <div className={pf.page}>
        <div className={g.top}><div><h1 className={g.title}>Quel quai ?</h1></div></div>
        <div className={g.quaiGrid}>
          <Link href={link({ quai: "tout" })} className={`${g.quaiBtn} ${!quai ? g.quaiOn : ""}`}>Tout le littoral</Link>
          {quais.map((q) => <Link key={q.id} href={link({ quai: q.id })} className={`${g.quaiBtn} ${q.id === quai ? g.quaiOn : ""}`}>{q.name}</Link>)}
        </div>
        </div>
      </Shell>
    );
  }

  const todayAll: Array<TodayItem | undefined> = [
    dash.urgent ? { tone: "red" as const, text: `${dash.urgent} urgence${dash.urgent > 1 ? "s" : ""} à traiter${quaiName ? "" : " sur les quais"}.`, href: `/espace/hub${quai ? `?quai=${quai}` : ""}`, cta: "Ouvrir le Guichet" } : undefined,
    dash.atState ? { tone: "blue" as const, text: `${dash.atState} demande${dash.atState > 1 ? "s attendent" : " attend"} une décision de l'État.` } : undefined,
    quai && dash.declared.length === 0 ? { tone: "blue" as const, text: "Pas encore de chiffres déclarés pour ce quai. Le relais peut « Déclarer la journée » sur WhatsApp." } : undefined,
    !dash.urgent && !dash.atState ? { tone: "green" as const, text: "Rien d'urgent : tout est suivi." } : undefined
  ];
  const today = todayAll.filter((x): x is TodayItem => Boolean(x));

  const tiles = [
    { icon: <Inbox size={22} />, value: String(dash.received), label: "remontées reçues", tone: d.toneBlue },
    { icon: <CheckCircle2 size={22} />, value: String(dash.settled), label: dash.settled === 0 && dash.settledTotal ? `réglée sur la période · ${dash.settledTotal} depuis le début` : "réglées", tone: d.toneGreen },
    { icon: <Clock size={22} />, value: hoursLabel(dash.handlingHours), label: "de prise en charge, en moyenne", tone: d.toneNavy },
    { icon: <ListTodo size={22} />, value: String(dash.pending), label: dash.urgent ? `à faire, dont ${dash.urgent} urgente${dash.urgent > 1 ? "s" : ""}` : "à faire", tone: dash.urgent ? d.toneRed : d.toneNavy },
    { icon: <Landmark size={22} />, value: String(dash.atState), label: "chez l'État", tone: d.toneNavy }
  ];

  return (
    <Shell space="hub" active="tableau" ctx={ctx}>
      <div className={pf.page}>
      {quai && <RememberQuai quai={quai} />}
      <div className={g.top} data-visite="tableau">
        <div>
          <h1 className={g.title}>{quaiName ? `Mon quai · ${quaiName}` : "Tous les quais"}</h1>
          <Link href={link({ choisir: "1" })} className={g.change}><MapPin size={18} /> {quaiName ? "Changer de quai" : "Tout le littoral · choisir un quai"}</Link>
        </div>
        <nav className={d.period} aria-label="Période">
          <Link href={link({ jours: "7" })} className={`${d.periodBtn} ${days === 7 ? d.periodOn : ""}`} aria-current={days === 7 ? "true" : undefined}>7 jours</Link>
          <Link href={link({ jours: "30" })} className={`${d.periodBtn} ${days === 30 ? d.periodOn : ""}`} aria-current={days === 30 ? "true" : undefined}>30 jours</Link>
        </nav>
      </div>

      <Today items={today} />

      <div className={d.tiles}>
        {tiles.map((t) => (
          <div key={t.label} className={`${d.tile} ${t.tone}`}>
            <span className={d.tileIcon}>{t.icon}</span>
            <b className={d.tileValue}>{t.value}</b>
            <span className={d.tileLabel}>{t.label}</span>
          </div>
        ))}
      </div>

      <div className={d.grid}>
        <section className={d.card}>
          <h2 className={d.h2}>Jour après jour</h2>
          <div className={d.legend}><span><i className={d.dotIn} />Reçues</span><span><i className={d.dotOut} />Réglées</span></div>
          <div className={d.chart} role="img" aria-label={`Remontées reçues et réglées, ${dash.series.length} derniers jours`}>
            {dash.series.map((s) => (
              <div key={s.day} className={d.col} title={`${dayFmt.format(new Date(s.day))} : ${s.received} reçues, ${s.settled} réglées`}>
                <div className={d.bars}>
                  <span className={d.barIn} style={{ height: `${(s.received / peak) * 100}%` }}>{s.received > 0 && <em>{s.received}</em>}</span>
                  <span className={d.barOut} style={{ height: `${(s.settled / peak) * 100}%` }}>{s.settled > 0 && <em>{s.settled}</em>}</span>
                </div>
                <span className={d.colLabel}><span className={d.long}>{dayFmt.format(new Date(s.day))}</span><span className={d.short}>{new Date(s.day).getDate()}</span></span>
              </div>
            ))}
          </div>
        </section>

        <section className={d.card}>
          <h2 className={d.h2}>De quoi parlent les remontées</h2>
          {dash.topics.length === 0 ? <p className={d.muted}>Rien sur la période.</p> : (
            <ul className={d.topics}>
              {dash.topics.map((t) => (
                <li key={t.label}>
                  <span className={d.topicLabel}>{t.label}</span>
                  <span className={d.topicBar}><span style={{ width: `${(t.count / topPeak) * 100}%` }} /></span>
                  <b>{t.count}</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={d.card}>
          <h2 className={d.h2}>Chiffres déclarés par {quai ? "le relais" : "les relais"}</h2>
          {dash.declared.length === 0 ? <p className={d.muted}>Pas encore de déclaration. Le relais déclare en touchant « Déclarer la journée » sur WhatsApp.</p> : (
            <ul className={d.decl}>{dash.declared.map((x) => <li key={x.id}><span>{x.label}</span><b>{x.text}</b><VerifyDeclaration id={x.id} verified={x.verified} /></li>)}</ul>
          )}
        </section>

        <section className={`${d.card} ${d.cardWa}`}>
          <h2 className={d.h2}>Le bilan de la semaine, sur WhatsApp</h2>
          <p className={d.muted}>Chaque lundi, le relais et le CLPA recevront ce message sur WhatsApp. Ici, un aperçu.</p>
          <div className={d.bubble}><Rich text={weeklySummary(week, quaiName ?? "tout le littoral")} /></div>
        </section>
      </div>

      {dash.quais.length > 0 && (
        <section className={d.card} style={{ marginTop: 16 }}>
          <h2 className={d.h2}>Quai par quai</h2>
          <div className={d.tableBox}>
            <table className={d.table}>
              <thead><tr><th>Quai</th><th>Reçues</th><th>Réglées</th><th>À faire</th></tr></thead>
              <tbody>
                {dash.quais.map((q) => (
                  <tr key={q.id}>
                    <td><Link href={link({ quai: q.id })}>{q.name}</Link></td>
                    <td>{q.received}</td><td>{q.settled}</td><td>{q.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <p className={d.note}>Données de démonstration. Tout est calculé à partir du Guichet : rien n&apos;est saisi à la main.</p>
      </div>
    </Shell>
  );
}
