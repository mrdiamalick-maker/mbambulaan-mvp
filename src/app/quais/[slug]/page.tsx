import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Bus, CalendarDays, Users } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { QUAIS_MUSEE, quaiMusee } from "@/domain/musee";
import { EVENT_KIND, eventFormHref, fcfa, mergeAppuis, percent } from "@/domain/appuis";
import { getState } from "@/server/repository";
import m from "@/components/musee/musee.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const q = quaiMusee((await params).slug);
  return q ? { title: `${q.name} · Les quais · Mbàmbulaan`, description: q.tagline } : {};
}

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });

// Une salle du musée : l'originalité d'un quai, ce qu'on y voit, ce qu'on y
// fait, comment y venir. Tout mène à une réservation ou à un geste concret.
export default async function QuaiPage({ params }: { params: Promise<{ slug: string }> }) {
  const q = quaiMusee((await params).slug);
  if (!q) notFound();
  const { cagnottes, events } = mergeAppuis((await getState()).appuis);
  const agenda = events.filter((e) => e.quai === q.quai).sort((a, b) => a.date.localeCompare(b.date));
  const cagnotte = cagnottes.find((c) => c.quai === q.quai && c.collected < c.goal) ?? cagnottes.find((c) => c.quai === q.quai);
  const index = QUAIS_MUSEE.findIndex((x) => x.slug === q.slug);
  const prev = QUAIS_MUSEE[index - 1];
  const next = QUAIS_MUSEE[index + 1];
  const visit = agenda.find((e) => e.service === "visite");

  return (
    <SitePage>
      <SiteHero over={`Les quais · ${q.coast}`} title={q.name} lead={q.tagline} actions={visit ? <Link href={eventFormHref(visit)} className={`${s.btn} ${s.btnSky}`}>Réserver une sortie <ArrowRight size={18} /></Link> : undefined} />

      <section className={s.section} style={{ paddingTop: 32 }}>
        <div className={s.wrap} style={{ display: "grid", gap: 28 }}>
          <div className={m.heroImg} style={{ backgroundImage: `url('${q.photo}')` }} role="img" aria-label={`Photo d'illustration, ${q.name}`}><span>Photo d&apos;illustration</span></div>
          <div style={{ display: "grid", gap: 14, maxWidth: 820 }}>
            <h2 className={s.h2}>Ce qui le rend unique</h2>
            <p className={s.text}>{q.intro}</p>
            <ul className={m.unique}>{q.identity.map((line) => <li key={line}>{line}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap} style={{ display: "grid", gap: 18 }}>
          <h2 className={s.h2}>À voir</h2>
          <div className={m.see}>
            {q.toSee.map((item) => (
              <div key={item.title} className={m.seeItem}>
                <span className={m.seeIco} aria-hidden="true">{item.icon}</span>
                <h3 className={m.seeTitle}>{item.title}</h3>
                <p className={m.seeText}>{item.text}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
            <h3 className={s.h3}>Les métiers du quai</h3>
            <div className={m.chips}>{q.trades.map((t) => <span key={t} className={m.chip}>{t}</span>)}</div>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            <h3 className={s.h3}>À goûter, à commander</h3>
            <div className={m.chips}>{q.products.map((t) => <span key={t} className={m.chip}>{t}</span>)}</div>
            <Link href="/filiere/demande?service=commande" className={`${s.btn} ${s.btnGhost}`} style={{ justifySelf: "start" }}>Commander les produits du quai</Link>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap} style={{ display: "grid", gap: 18 }}>
          <h2 className={s.h2}>Au programme</h2>
          {agenda.length === 0 ? <p className={s.text}>Les premiers rendez-vous de ce quai arrivent bientôt.</p> : (
            <div className={m.events}>
              {agenda.map((e) => {
                const left = e.seats - e.booked;
                return (
                  <article key={e.id} className={m.event}>
                    <span className={m.eventKind}>{EVENT_KIND[e.kind].icon} {EVENT_KIND[e.kind].label}</span>
                    <h3 className={m.eventTitle}>{e.title}</h3>
                    <ul className={m.facts}>
                      <li><CalendarDays size={15} /> {dayFmt.format(new Date(e.date))}</li>
                      <li><Users size={15} /> {e.forWho}</li>
                      <li>🎟️ {e.price ? (e.priceNote ?? fcfa(e.price)) : e.priceNote ?? "Gratuit"}</li>
                    </ul>
                    <div className={m.bar} aria-hidden="true"><span style={{ width: `${Math.round((e.booked / e.seats) * 100)}%` }} /></div>
                    <p className={m.eventFacts}>{e.booked} inscrits · {left > 0 ? `${left} places restantes` : "complet"}</p>
                    {left > 0 && <Link href={eventFormHref(e)} className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start", marginTop: "auto" }}>Réserver</Link>}
                  </article>
                );
              })}
            </div>
          )}
          {cagnotte && (
            <Link href="/soutenir#cagnottes" className={m.event} style={{ textDecoration: "none", color: "inherit" }}>
              <span className={m.eventKind}>{cagnotte.icon} La cagnotte du quai</span>
              <h3 className={m.eventTitle}>{cagnotte.title}</h3>
              <div className={m.bar} aria-hidden="true"><span style={{ width: `${percent(cagnotte)}%` }} /></div>
              <p className={m.eventFacts}>{fcfa(cagnotte.collected)} sur {fcfa(cagnotte.goal)} · {cagnotte.contributions} contributions</p>
              <span style={{ fontWeight: 700, color: "#004C93" }}>{cagnotte.collected >= cagnotte.goal ? "Voir la preuve" : "Contribuer"} →</span>
            </Link>
          )}
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap} style={{ display: "grid", gap: 18 }}>
          <h2 className={s.h2}>Venir au quai</h2>
          <div className={m.come}>
            <div className={m.comeItem}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#9fd8f0" }}>DEPUIS DAKAR</span>
              <b>{q.fromDakar === "dans Dakar" ? "Vous y êtes presque" : q.fromDakar}</b>
              <p>{q.fromDakar === "dans Dakar" ? "Le quai est dans Dakar : en taxi, en bus ou à pied depuis le village." : `${q.coast}. Le plus simple : venir en groupe, avec la navette.`}</p>
            </div>
            <div className={m.comeItem}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#9fd8f0", display: "inline-flex", alignItems: "center", gap: 6 }}><Bus size={14} /> NAVETTE MBÀMBULAAN</span>
              <b>{q.shuttle ? `${fcfa(q.shuttle)} aller-retour` : "Sur demande, pour les groupes"}</b>
              <p>Départ de Dakar le matin, retour le soir. À choisir au moment de réserver. Démonstration : le prix sera confirmé avec vous.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap} style={{ display: "grid", gap: 18 }}>
          <div className={m.pager}>
            {prev ? <Link href={`/quais/${prev.slug}`} className={`${s.btn} ${s.btnGhost}`}><ArrowLeft size={16} /> {prev.name}</Link> : <Link href="/quais" className={`${s.btn} ${s.btnGhost}`}><ArrowLeft size={16} /> Tous les quais</Link>}
            {next ? <Link href={`/quais/${next.slug}`} className={`${s.btn} ${s.btnGhost}`}>{next.name} <ArrowRight size={16} /></Link> : <Link href="/quais" className={`${s.btn} ${s.btnGhost}`}>Tous les quais <ArrowRight size={16} /></Link>}
          </div>
          <div>
            <p className={s.text} style={{ fontSize: 13.5 }}>Sources publiques, enrichies ensuite avec le CLPA du quai :</p>
            <ol className={m.sources}>{q.sources.map((src) => <li key={src.url}><a href={src.url} target="_blank" rel="noopener">{src.label}</a></li>)}</ol>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
