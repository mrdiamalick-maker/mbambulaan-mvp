"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, MessageCircle, Send, X } from "lucide-react";
import s from "./pf.module.css";
import g from "./guichet.module.css";

// Les trois gestes du Guichet : Répondre, Transmettre, Régler. Un geste à
// la fois : on choisit, on écrit une phrase, on valide.

type Mode = "repondre" | "transmettre" | "regler" | null;

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/plateforme/hub/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
  if (!response.ok) throw new Error(data.error ?? "Action impossible.");
  return data;
}

export function GuichetActions({
  itemKey,
  canReply,
  canTransmit,
  canSettle,
  needsInform,
  situationId,
  territoryId,
  channel
}: {
  itemKey: string;
  canReply: boolean;
  canTransmit: boolean;
  canSettle: boolean;
  needsInform: boolean;
  situationId?: string;
  territoryId?: string;
  channel: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(null);
  const [text, setText] = useState("");
  const [informedBy, setInformedBy] = useState(canReply ? "whatsapp" : "appel");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const open = (m: Mode) => {
    setMode(m);
    setText("");
    setError(null);
    setDone(null);
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (mode === "repondre") {
        await post({ kind: "guichet_reply", key: itemKey, message: text });
        setDone("Réponse envoyée sur WhatsApp.");
        setMode(null);
        router.refresh();
      } else if (mode === "transmettre") {
        const data = await post({ kind: "guichet_transmit", key: itemKey, rationale: text, territoryId });
        router.push(`/espace/hub?etape=cours&ouvrir=situation:${data.id ?? situationId ?? ""}`);
        router.refresh();
      } else if (mode === "regler") {
        const data = await post({ kind: "guichet_settle", key: itemKey, result: text, informedBy, territoryId });
        router.push(`/espace/hub?etape=regle&ouvrir=situation:${data.id ?? situationId ?? ""}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  };

  const informNow = async (by: string) => {
    if (!situationId) return;
    setBusy(true);
    setError(null);
    try {
      await post({ kind: "inform_actor", situationId, channel: by });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  };

  const LABEL: Record<Exclude<Mode, null>, { title: string; placeholder: string; cta: string }> = {
    repondre: { title: "Répondre à la personne", placeholder: "Ex. : Bien reçu. Nous cherchons une solution et revenons vers vous demain.", cta: "Envoyer sur WhatsApp" },
    transmettre: { title: "Transmettre à l'État", placeholder: "Ex. : La machine à glace est en panne depuis 3 semaines ; une réparation demande un financement public.", cta: "Transmettre" },
    regler: { title: "Régler", placeholder: "Ex. : Un fournisseur de glace de Mbour livre le quai depuis lundi.", cta: "C'est réglé" }
  };

  return (
    <div className={g.actions} data-visite="guichet-actions">
      {needsInform && (
        <div className={g.inform}>
          <span>C&apos;est réglé. La personne n&apos;a pas encore été prévenue.</span>
          <span className={g.row}>
            <button type="button" className={`${s.btn} ${s.btnBlue}`} disabled={busy} onClick={() => informNow("appel")}><Check size={16} /> Prévenue par appel</button>
            <button type="button" className={`${s.btn} ${s.btnLine}`} disabled={busy} onClick={() => informNow("visite")}>Prévenue au quai</button>
          </span>
        </div>
      )}

      {mode === null && (canReply || canTransmit || canSettle) && (
        <div className={g.buttons}>
          {canReply && <button type="button" className={`${s.btn} ${s.btnLine} ${g.big}`} onClick={() => open("repondre")}><MessageCircle size={18} /> Répondre</button>}
          {canTransmit && <button type="button" className={`${s.btn} ${s.btnLine} ${g.big}`} onClick={() => open("transmettre")} data-visite="transmettre"><Send size={18} /> Transmettre à l&apos;État</button>}
          {canSettle && <button type="button" className={`${s.btn} ${s.btnBlue} ${g.big}`} onClick={() => open("regler")}><Check size={18} /> Régler</button>}
        </div>
      )}
      {mode === null && !canReply && (canTransmit || canSettle) && (
        <p className={g.hint}>Pas de WhatsApp pour cette personne ({channel}) : répondez-lui par appel ou au quai.</p>
      )}

      {mode !== null && (
        <div className={g.form}>
          <div className={g.formHead}>
            <strong>{LABEL[mode].title}</strong>
            <button type="button" className={g.close} onClick={() => open(null)} aria-label="Annuler"><X size={18} /></button>
          </div>
          <label className={g.label}>
            {mode === "repondre" ? "Votre message" : mode === "transmettre" ? "Pourquoi l'État doit décider, en une phrase" : "Le résultat, en une phrase"}
            <textarea className={g.textarea} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={LABEL[mode].placeholder} maxLength={1000} autoFocus />
          </label>
          {mode === "regler" && (
            <label className={g.label}>
              La personne sera prévenue
              <select className={g.select} value={informedBy} onChange={(e) => setInformedBy(e.target.value)}>
                {canReply && <option value="whatsapp">Automatiquement, sur WhatsApp</option>}
                <option value="appel">Je l&apos;ai prévenue par appel</option>
                <option value="visite">Je l&apos;ai prévenue au quai</option>
                <option value="relais">Le relais du quai la prévient</option>
                <option value="plus-tard">Je la préviendrai plus tard</option>
              </select>
            </label>
          )}
          {error && <p className={g.error} role="alert">{error}</p>}
          <button type="button" className={`${s.btn} ${s.btnBlue} ${g.big}`} disabled={busy || !text.trim()} onClick={submit}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : null} {LABEL[mode].cta}
          </button>
        </div>
      )}
      {error && mode === null && <p className={g.error} role="alert">{error}</p>}
      {done && <p className={g.done} role="status">{done}</p>}
    </div>
  );
}
