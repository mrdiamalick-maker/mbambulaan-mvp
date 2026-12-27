"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { NEXT_STATUSES, QUAI_SHARE_TO, SERVICE_STATUS_LABELS, type ServiceStatus } from "@/domain/services";
import s from "./pf.module.css";
import t from "./terrain.module.css";

const VERB: Record<ServiceStatus, string> = { recue: "Reçue", confirmee: "Confirmer", planifiee: "Planifier", realisee: "Marquer réalisée", annulee: "Annuler" };

// La Coordination fait avancer une demande et prévient le demandeur.
export function ServiceActions({ id, status, phone }: { id: string; status: ServiceStatus; phone: string }) {
  const router = useRouter();
  const next = NEXT_STATUSES[status];
  const [to, setTo] = useState<ServiceStatus | "">(next[0] ?? "");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [share, setShare] = useState("");
  const [shareTo, setShareTo] = useState(QUAI_SHARE_TO[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  if (next.length === 0 && !message) return null;

  async function apply() {
    if (!to) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/plateforme/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, to, note, amount: to === "realisee" ? amount : undefined, quaiShare: to === "realisee" ? share : undefined, quaiShareTo: to === "realisee" ? shareTo : undefined })
      });
      const payload = await response.json();
      if (!response.ok) { setError(payload.error ?? "Action impossible."); return; }
      setMessage(payload.sentOnWhatsapp ? `${payload.message} (envoyé sur son WhatsApp)` : payload.message);
      setNote(""); setAmount(""); setShare("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const wa = phone.replace(/[^0-9]/g, "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
      {message && (
        <div style={{ background: "#F6F6F6", borderRadius: 10, padding: "10px 12px", fontSize: 13.5, display: "flex", flexDirection: "column", gap: 8 }}>
          <span>Message prêt pour le demandeur : « {message} »</span>
          {wa.length >= 8 && <a className={`${s.btn} ${s.btnSky}`} style={{ alignSelf: "flex-start", minHeight: 36 }} href={`https://wa.me/${wa}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Prévenir par WhatsApp</a>}
        </div>
      )}
      {next.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
          <select className={t.select} value={to} onChange={(e) => setTo(e.target.value as ServiceStatus)} aria-label="Étape suivante">
            {next.map((n) => <option key={n} value={n}>{VERB[n]}</option>)}
          </select>
          <input className={t.textInput} style={{ flex: "1 1 200px" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder={to === "planifiee" ? "Date, heure, lieu de rendez-vous…" : "Note pour le demandeur (facultatif)"} aria-label="Note" />
          {to === "realisee" && (
            <>
              <input className={t.textInput} style={{ width: 150 }} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Montant (FCFA)" aria-label="Montant réglé" />
              <input className={t.textInput} style={{ width: 170 }} inputMode="numeric" value={share} onChange={(e) => setShare(e.target.value)} placeholder="Part du quai (FCFA)" aria-label="Part reversée au quai" />
              <select className={t.select} value={shareTo} onChange={(e) => setShareTo(e.target.value)} aria-label="Bénéficiaire de la part du quai">
                {QUAI_SHARE_TO.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </>
          )}
          <button type="button" className={`${s.btn} ${s.btnBlue}`} disabled={busy || !to} onClick={apply}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : null} {to ? VERB[to] : "Valider"}
          </button>
        </div>
      )}
      {error && <span role="alert" style={{ color: "#B42318", fontSize: 13.5, fontWeight: 600 }}>{error}</span>}
      <span className={s.itemMeta}>Étape actuelle : {SERVICE_STATUS_LABELS[status]}</span>
    </div>
  );
}
