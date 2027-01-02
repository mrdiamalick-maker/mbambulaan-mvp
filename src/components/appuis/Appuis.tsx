"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, Copy, MapPin, Plus, Users } from "lucide-react";
import { AMOUNTS, CAGNOTTE_STEPS, EVENT_KIND, GOALS, OUTING_KINDS, QUAIS, eventFormHref, cagnotteMessage, eventReminder, fcfa, percent, stepIndex, type Cagnotte, type QuaiEvent } from "@/domain/appuis";
import a from "./appuis.module.css";

// Cagnottes de matériel et ateliers, en démonstration. Côté public, on
// contribue ou on réserve ; côté Guichet, on suit, on partage sur WhatsApp
// et on propose un nouveau besoin. Rien n'est payé ; tout est conservé.

type Data = { cagnottes: Cagnotte[]; events: QuaiEvent[] };

async function post(body: Record<string, unknown>): Promise<Data> {
  const res = await fetch("/api/appuis", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Impossible pour le moment.");
  return json as Data;
}

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "long" });
const hourFmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Dakar" });

function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*[^*\n]+\*)/g).map((part, i) => (/^\*[^*]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : <span key={i}>{part}</span>))}</>;
}

function Steps({ step }: { step: Cagnotte["step"] }) {
  const at = stepIndex(step);
  return (
    <ol className={a.steps} aria-label="Où en est la cagnotte">
      {CAGNOTTE_STEPS.map((s, i) => (
        <li key={s.key} className={i < at ? a.stepDone : i === at ? a.stepNow : ""} title={s.help}>
          <span className={a.stepDot}>{i < at ? <Check size={12} /> : i + 1}</span>
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Share({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className={a.share}>
      <button type="button" className={a.ghost} onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Masquer le message" : "Message WhatsApp"}</button>
      {open && (
        <div className={a.wa}>
          <div className={a.bubble}><Rich text={text} /></div>
          <button type="button" className={a.ghost} onClick={async () => { try { await navigator.clipboard.writeText(text.replace(/\*/g, "")); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* copie impossible */ } }}>
            {copied ? <><Check size={16} /> Copié</> : <><Copy size={16} /> Copier</>}
          </button>
        </div>
      )}
    </div>
  );
}

function CagnotteCard({ c, mode, onGive }: { c: Cagnotte; mode: "public" | "guichet"; onGive: (id: string, amount: number) => Promise<void> }) {
  const [giving, setGiving] = useState(false);
  const [amount, setAmount] = useState(10_000);
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const full = c.collected >= c.goal;
  return (
    <article className={a.card}>
      <div className={a.cardHead}>
        <span className={a.icon} aria-hidden="true">{c.icon}</span>
        <div>
          <span className={a.place}><MapPin size={14} /> {c.quai}</span>
          <h3 className={a.h3}>{c.title}</h3>
        </div>
      </div>
      <p className={a.text}>{c.why}</p>
      {c.origin && mode === "guichet" && <p className={a.origin}>↳ {c.origin}</p>}
      <div className={a.progress} role="progressbar" aria-valuenow={percent(c)} aria-valuemin={0} aria-valuemax={100} aria-label={`${percent(c)} % collectés`}>
        <span style={{ width: `${percent(c)}%` }} />
      </div>
      <div className={a.money}>
        <b>{fcfa(c.collected)}</b>
        <span>sur {fcfa(c.goal)} · {percent(c)} %</span>
      </div>
      <p className={a.small}><span><b>{c.contributions} contributions</b>{c.from.length ? ` · ${c.from.map((f) => `${f.label} ${f.share} %`).join(" · ")}` : ""}</span></p>
      <Steps step={c.step} />
      {mode === "public" && !full && !giving && done === null && <button type="button" className={a.primary} onClick={() => setGiving(true)}>Contribuer</button>}
      {mode === "public" && full && <p className={a.ok}><Check size={16} /> Objectif atteint. {c.step === "preuve" ? "La photo et le reçu sont publiés." : "Le matériel est en route."}</p>}
      {mode === "public" && giving && (
        <div className={a.give}>
          <span className={a.label}>Montant</span>
          <div className={a.amounts}>
            {AMOUNTS.map((v) => <button key={v} type="button" className={`${a.chip} ${amount === v ? a.chipOn : ""}`} aria-pressed={amount === v} onClick={() => setAmount(v)}>{fcfa(v)}</button>)}
          </div>
          <div className={a.row}>
            <button type="button" className={a.primary} disabled={busy} onClick={async () => { setBusy(true); setErr(null); try { await onGive(c.id, amount); setGiving(false); setDone(amount); } catch (e) { setErr(e instanceof Error ? e.message : "Impossible pour le moment."); } finally { setBusy(false); } }}>{busy ? "…" : `Confirmer ${fcfa(amount)}`}</button>
            <button type="button" className={a.ghost} onClick={() => setGiving(false)}>Annuler</button>
          </div>
          {err && <p className={a.err} role="alert">{err}</p>}
          <p className={a.demo}>Démonstration : aucun paiement n&apos;est fait.</p>
        </div>
      )}
      {mode === "public" && done !== null && <p className={a.ok}><Check size={16} /> Merci ! {fcfa(done)} ajoutés (démonstration). Vous recevrez la photo et le reçu du matériel.</p>}
      {mode === "guichet" && <Share text={cagnotteMessage(c)} />}
    </article>
  );
}

function EventCard({ e, mode }: { e: QuaiEvent; mode: "public" | "guichet" }) {
  const left = e.seats - e.booked;
  const date = new Date(e.date);
  const cta = e.kind === "scolaire" ? "Réserver pour ma classe" : e.kind === "etudes" ? "Réserver pour mon groupe" : "Réserver ma place";
  return (
    <article className={a.card}>
      <div className={a.cardHead}>
        <span className={a.icon} aria-hidden="true">{EVENT_KIND[e.kind].icon}</span>
        <div>
          <span className={a.place}>{e.kind === "en-ligne" ? EVENT_KIND[e.kind].label : <>{EVENT_KIND[e.kind].label} · <MapPin size={14} /> {e.quai}</>}</span>
          <h3 className={a.h3}>{e.title}</h3>
        </div>
      </div>
      <p className={a.text}>{e.text}</p>
      <ul className={a.facts}>
        <li><CalendarDays size={16} /> {dayFmt.format(date)} · {hourFmt.format(date)}</li>
        <li><Users size={16} /> {e.forWho}</li>
        <li>🎟️ {e.price ? (e.priceNote ?? fcfa(e.price)) : e.priceNote ?? "Gratuit"}</li>
      </ul>
      <div className={a.progress} aria-hidden="true"><span style={{ width: `${Math.round((e.booked / e.seats) * 100)}%` }} /></div>
      <p className={a.small}>{e.booked} inscrits · {left > 0 ? `${left} place${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""}` : "complet"}</p>
      {mode === "public" && left > 0 && <Link href={eventFormHref(e)} className={a.primary}>{cta}</Link>}
      {mode === "guichet" && <Share text={eventReminder(e)} />}
    </article>
  );
}

const OTHER_WAYS = [
  { key: "commande", icon: "🐟", title: "Du quai à l'assiette", text: "Commander les produits des femmes transformatrices, au juste prix.", cta: "Commander" },
  { key: "parrainage", icon: "🤝", title: "Parrainer un quai", text: "Une entreprise ou une famille soutient un quai, avec un compte rendu.", cta: "Parrainer" },
  { key: "jumelage", icon: "🔗", title: "Jumeler deux quais", text: "Deux quais, ici ou ailleurs, échangent leurs savoir-faire.", cta: "Proposer" },
  { key: "recit", icon: "🎙️", title: "Raconter la filière", text: "Reportages et récits, faits avec les gens du quai.", cta: "Proposer" }
];

function Propose({ onAdd }: { onAdd: (p: { title: string; quai: string; goal: number }) => Promise<void> }) {
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [quai, setQuai] = useState("Yoff");
  const [goal, setGoal] = useState(1_000_000);
  if (!open) return <button type="button" className={a.primary} onClick={() => setOpen(true)}><Plus size={18} /> Proposer une cagnotte</button>;
  return (
    <form className={`${a.card} ${a.form}`} onSubmit={async (ev) => { ev.preventDefault(); if (!title.trim()) return; setErr(null); try { await onAdd({ title: title.trim(), quai, goal }); setOpen(false); setTitle(""); } catch (x) { setErr(x instanceof Error ? x.message : "Impossible pour le moment."); } }}>
      <h3 className={a.h3}>Un nouveau besoin de matériel</h3>
      <label className={a.field}>Quel matériel ?<input className={a.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. une balance de quai" required maxLength={80} /></label>
      <label className={a.field}>Pour quel quai ?<select className={a.input} value={quai} onChange={(e) => setQuai(e.target.value)}>{QUAIS.map((q) => <option key={q}>{q}</option>)}</select></label>
      <label className={a.field}>Montant à réunir<select className={a.input} value={goal} onChange={(e) => setGoal(Number(e.target.value))}>{GOALS.map((v) => <option key={v} value={v}>{fcfa(v)}</option>)}</select></label>
      <div className={a.row}><button type="submit" className={a.primary}>Ajouter</button><button type="button" className={a.ghost} onClick={() => setOpen(false)}>Annuler</button></div>
      {err && <p className={a.err} role="alert">{err}</p>}
      <p className={a.demo}>La cagnotte apparaît aussitôt, à vérifier avec le CLPA avant de la faire connaître.</p>
    </form>
  );
}

export function Appuis({ mode, initial }: { mode: "public" | "guichet"; initial: Data }) {
  const [cagnottes, setCagnottes] = useState(initial.cagnottes);
  const [events, setEvents] = useState(initial.events);
  const apply = (d: Data) => { setCagnottes(d.cagnottes); setEvents(d.events); };
  const give = async (id: string, amount: number) => apply(await post({ action: "give", cagnotteId: id, amount }));
  const propose = async (p: { title: string; quai: string; goal: number }) => apply(await post({ action: "propose", ...p }));
  const outings = events.filter((e) => OUTING_KINDS.includes(e.kind));
  const workshops = events.filter((e) => !OUTING_KINDS.includes(e.kind));
  const collected = cagnottes.reduce((n, c) => n + c.collected, 0);
  const booked = events.reduce((n, e) => n + e.booked, 0);
  return (
    <div className={a.root}>
      <div className={a.kpis}>
        <div><b>{cagnottes.length}</b><span>cagnottes de matériel</span></div>
        <div><b>{fcfa(collected)}</b><span>réunis</span></div>
        <div><b>{events.length}</b><span>sorties et ateliers</span></div>
        <div><b>{booked}</b><span>places réservées</span></div>
      </div>

      <section className={a.section} id="sorties">
        <div className={a.sectionHead}>
          <div>
            <h2 className={a.h2}>Sorties et visites</h2>
            <p className={a.text}>Découvrir le quai avec ceux qui y travaillent : une journée au quai, une sortie pour une classe, une visite d&apos;étude pour une université. Une part revient toujours au quai.</p>
          </div>
        </div>
        <div className={a.grid}>{outings.map((e) => <EventCard key={e.id} e={e} mode={mode} />)}</div>
      </section>

      <section className={a.section} id="ateliers">
        <div className={a.sectionHead}>
          <div>
            <h2 className={a.h2}>Ateliers et formations</h2>
            <p className={a.text}>Des formations courtes, sur place ou en ligne, pour les gens du quai et pour ceux qui veulent les soutenir.</p>
          </div>
        </div>
        <div className={a.grid}>{workshops.map((e) => <EventCard key={e.id} e={e} mode={mode} />)}</div>
      </section>

      <section className={a.section} id="cagnottes">
        <div className={a.sectionHead}>
          <div>
            <h2 className={a.h2}>Cagnottes de matériel</h2>
            <p className={a.text}>Un besoin réel du quai, un montant clair, et la preuve à la fin : photo du matériel et reçu.</p>
          </div>
          {mode === "guichet" && <Propose onAdd={propose} />}
        </div>
        <div className={a.grid}>{cagnottes.map((c) => <CagnotteCard key={c.id} c={c} mode={mode} onGive={give} />)}</div>
      </section>

      {mode === "public" && (
        <section className={a.section} id="autres">
          <div className={a.sectionHead}>
            <div>
              <h2 className={a.h2}>D&apos;autres façons d&apos;agir</h2>
              <p className={a.text}>Une demande, et le Guichet vous recontacte pour l&apos;organiser avec le quai.</p>
            </div>
          </div>
          <div className={a.grid}>
            {OTHER_WAYS.map((w) => (
              <article key={w.key} className={a.card}>
                <div className={a.cardHead}><span className={a.icon} aria-hidden="true">{w.icon}</span><div><h3 className={a.h3}>{w.title}</h3></div></div>
                <p className={a.text}>{w.text}</p>
                <Link href={`/filiere/demande?service=${w.key}`} className={a.primary}>{w.cta}</Link>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className={a.demo}>Démonstration : aucun paiement. Les montants de départ sont simulés ; ce que vous ajoutez est conservé.</p>
    </div>
  );
}
