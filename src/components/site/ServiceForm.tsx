"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { ServiceDef } from "@/domain/services";
import { site as s } from "@/components/site/SitePage";

// Formulaire d'un service à impact : la demande part vraiment vers la
// Coordination, qui la traite, et le demandeur la suit avec sa référence.
export function ServiceForm({ def, initial, initialMessage, eventId }: { def: ServiceDef; initial?: Record<string, string>; initialMessage?: string; eventId?: string }) {
  const [values, setValues] = useState<Record<string, string>>(initial ?? {});
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState(initialMessage ?? "");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const missing = def.fields.find((f) => f.required && !values[f.key]?.trim());
    if (missing) { setError(`Merci de renseigner : ${missing.label.toLowerCase()}.`); return; }
    const hasPhone = tel.replace(/[^0-9+]/g, "").length >= 8;
    const hasEmail = /^\S+@\S+\.\S+$/.test(email);
    if (!nom.trim()) { setError("Merci d'indiquer votre nom."); return; }
    if (tel.trim() && !hasPhone) { setError("Le numéro de téléphone n'est pas complet."); return; }
    if (email.trim() && !hasEmail) { setError("L'adresse e-mail n'est pas valide."); return; }
    if (!hasPhone && !hasEmail) { setError("Merci d'indiquer un téléphone ou un e-mail."); return; }
    if (!consent) { setError("Merci d'accepter d'être recontacté pour cette demande."); return; }
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/public/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: def.key, contactName: nom, phone: tel, email: email || undefined, message: msg, details: values, consent })
      });
      const payload = await response.json();
      if (!response.ok) { setError(typeof payload?.error === "string" ? payload.error : "L'envoi n'a pas abouti."); return; }
      setReference(payload.reference);
      // Une réservation d'une sortie ou d'un atelier : la place est comptée.
      if (eventId) fetch("/api/appuis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "book", eventId }) }).catch(() => undefined);
    } catch {
      setError("L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez.");
    } finally {
      setPending(false);
    }
  }

  if (reference) {
    return (
      <div className={s.success}>
        <span className={s.successIcon}><CheckCircle2 size={28} /></span>
        <h2 className={s.h2}>Votre demande est enregistrée.</h2>
        <p className={s.text}>Le Guichet Mbàmbulaan vous recontacte pour la confirmer. Gardez votre référence : <strong style={{ color: "#042442" }}>{reference}</strong></p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href={`/suivi?ref=${reference}`} className={`${s.btn} ${s.btnBlue}`}>Suivre ma demande</Link>
          <Link href="/soutenir" className={`${s.btn} ${s.btnGhost}`}>Voir tout ce qui est proposé</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={s.form}>
      <div className={s.fields}>
        {def.fields.map((f) => (
          <label key={f.key} className={s.field}>{f.label}{!f.required && <small>facultatif</small>}
            {f.kind === "select" ? (
              <select className={s.select} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>
                <option value="">Choisir…</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input className={s.input} type={f.kind === "number" ? "number" : f.kind === "date" ? "date" : "text"} min={f.kind === "number" ? 1 : f.kind === "date" ? today : undefined} inputMode={f.kind === "number" ? "numeric" : undefined} placeholder={f.placeholder} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
            )}
          </label>
        ))}
      </div>
      <div className={s.fields}>
        <label className={s.field}>Nom<input className={s.input} value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
        <label className={s.field}>Téléphone <small>WhatsApp de préférence</small><input className={s.input} value={tel} onChange={(e) => setTel(e.target.value)} placeholder="+221" autoComplete="tel" inputMode="tel" /></label>
        <label className={s.field}>E-mail<input className={s.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      </div>
      <label className={s.field}>Précisions <small>facultatif</small>
        <textarea className={s.textarea} value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} />
      </label>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15, lineHeight: 1.5 }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 4 }} />
        J&apos;accepte que Mbàmbulaan me recontacte pour cette demande. Mes coordonnées ne servent qu&apos;à cela et ne sont jamais vendues.
      </label>
      {error && <p role="alert" className={s.error}>{error}</p>}
      <div className={s.formFoot}>
        <span className={s.hint}>Aucun paiement en ligne : tout est confirmé avec vous d&apos;abord.</span>
        <button type="submit" disabled={pending} className={`${s.btn} ${s.btnSky}`}>{pending ? "Envoi…" : def.action}</button>
      </div>
    </form>
  );
}
