"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, HelpCircle, Loader2, MessageCircle, Phone, Send, Volume2, X, Square } from "lucide-react";
import g from "./guichet.module.css";
import { GUICHET_REPLIES, GUICHET_RESULTS, GUICHET_RESULTS_NEED, GUICHET_STATE_REASONS } from "@/domain/guichet";
import { PIROGUE_QUESTION } from "@/domain/pirogues";

// Le Guichet, pour tous : de grosses cartes, des icônes, des réponses
// toutes prêtes, et un bouton « Écouter » qui lit à voix haute. Personne ne
// doit avoir besoin de bien lire ou d'écrire pour s'en servir.

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/plateforme/hub/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
  if (!response.ok) throw new Error(data.error ?? "Cela n'a pas marché. Réessayez ou touchez Aide.");
  return data;
}

// ---------- Écouter : le téléphone lit le texte à voix haute ----------
export function Listen({ text, label = "Écouter" }: { text: string; label?: string }) {
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    setCan(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);
  if (!can) return null;
  const toggle = () => {
    const synth = window.speechSynthesis;
    if (on) {
      synth.cancel();
      setOn(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    u.rate = 0.92;
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    setOn(true);
    synth.speak(u);
  };
  return (
    <button type="button" className={g.listen} onClick={toggle} aria-pressed={on}>
      {on ? <Square size={18} /> : <Volume2 size={20} />} {on ? "Arrêter" : label}
    </button>
  );
}

// ---------- Aide : toujours là ----------
const HELP_TEXT =
  "Bienvenue au Guichet. Le Guichet, c'est l'endroit où arrivent tous les messages des gens du quai, comme le guichet d'une administration, mais sur le téléphone. Rien ne se perd. Touchez une carte pour l'ouvrir. Touchez Écouter pour l'entendre. Ensuite, choisissez un des trois gros boutons. Le bouton vert, Répondre, envoie un message à la personne. Le bouton bleu, Envoyer à l'État, sert quand il faut une décision de l'État. Le bouton foncé, C'est réglé, ferme le dossier, et la personne est prévenue. Si vous n'y arrivez pas, touchez Demander de l'aide : l'équipe Mbàmbulaan vous rappelle.";

export function HelpButton({ territoryId, quaiName }: { territoryId?: string; quaiName?: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ask = async () => {
    setBusy(true);
    setError(null);
    try {
      await post({ kind: "guichet_help", territoryId, message: "" });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cela n'a pas marché.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className={g.helpBtn} onClick={() => setOpen(true)}><HelpCircle size={22} /> Aide</button>
      {open && (
        <div className={g.sheetBack} role="dialog" aria-modal="true" aria-label="Aide" onClick={() => setOpen(false)}>
          <div className={g.sheet} onClick={(e) => e.stopPropagation()}>
            <div className={g.sheetHead}>
              <strong>Aide</strong>
              <button type="button" className={g.close} onClick={() => setOpen(false)} aria-label="Fermer"><X size={20} /></button>
            </div>
            <Listen text={HELP_TEXT} label="Écouter l'explication" />
            <ol className={g.helpSteps}>
              <li><span className={g.dot}>1</span> Touchez une carte pour l&apos;ouvrir.</li>
              <li><span className={g.dot}><Volume2 size={16} /></span> Touchez « Écouter » pour l&apos;entendre.</li>
              <li><span className={`${g.dot} ${g.dotGreen}`}><MessageCircle size={16} /></span> Répondre : un message à la personne.</li>
              <li><span className={`${g.dot} ${g.dotBlue}`}><Send size={16} /></span> Envoyer à l&apos;État : quand il faut sa décision.</li>
              <li><span className={`${g.dot} ${g.dotDark}`}><Check size={16} /></span> C&apos;est réglé : la personne est prévenue.</li>
            </ol>
            {sent ? (
              <p className={g.doneBig} role="status"><Phone size={20} /> C&apos;est noté. L&apos;équipe Mbàmbulaan vous rappelle.</p>
            ) : territoryId ? (
              <button type="button" className={`${g.big} ${g.bigDark}`} onClick={ask} disabled={busy}>
                {busy ? <Loader2 size={20} className="animate-spin" /> : <Phone size={20} />} Demander de l&apos;aide à l&apos;équipe
              </button>
            ) : (
              <p className={g.hintBig}>Choisissez d&apos;abord votre quai : l&apos;équipe saura qui rappeler.</p>
            )}
            {quaiName && !sent && <p className={g.small}>L&apos;équipe rappelle le Guichet de {quaiName}.</p>}
            {error && <p className={g.error} role="alert">{error}</p>}
          </div>
        </div>
      )}
    </>
  );
}

// ---------- Les trois gestes ----------
const REPLIES = GUICHET_REPLIES;
const RESULTS = GUICHET_RESULTS;
const STATE_REASONS = GUICHET_STATE_REASONS;

type Mode = "repondre" | "etat" | "regle" | null;

export function GuichetGestures({
  itemKey,
  canReply,
  canTransmit,
  canSettle,
  needsInform,
  situationId,
  territoryId,
  channel,
  askPirogue = false,
  isNeed = false
}: {
  askPirogue?: boolean;
  isNeed?: boolean;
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
  const [how, setHow] = useState(canReply ? "whatsapp" : "appel");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const open = (m: Mode) => {
    setMode(m);
    setText("");
    setError(null);
    setDone(null);
  };

  const send = async (value: string) => {
    const v = value.trim();
    if (!v) return;
    setBusy(true);
    setError(null);
    try {
      if (mode === "repondre") {
        await post({ kind: "guichet_reply", key: itemKey, message: v });
        setDone("Message envoyé.");
        setMode(null);
        router.refresh();
      } else if (mode === "etat") {
        const data = await post({ kind: "guichet_transmit", key: itemKey, rationale: v, territoryId });
        router.push(`/espace/hub?ouvrir=situation:${data.id ?? situationId ?? ""}`);
        router.refresh();
      } else if (mode === "regle") {
        const data = await post({ kind: "guichet_settle", key: itemKey, result: v, informedBy: how, territoryId });
        router.push(`/espace/hub?liste=fini&ouvrir=situation:${data.id ?? situationId ?? ""}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cela n'a pas marché.");
    } finally {
      setBusy(false);
    }
  };

  const inform = async (by: string) => {
    if (!situationId) return;
    setBusy(true);
    try {
      await post({ kind: "inform_actor", situationId, channel: by });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cela n'a pas marché.");
    } finally {
      setBusy(false);
    }
  };

  const choices = mode === "repondre" ? (askPirogue ? [PIROGUE_QUESTION, ...REPLIES] : REPLIES) : mode === "etat" ? STATE_REASONS : isNeed ? GUICHET_RESULTS_NEED : RESULTS;
  const title = mode === "repondre" ? "Que répondre ?" : mode === "etat" ? "Pourquoi l'État ?" : "Qu'est-ce qui a été fait ?";

  return (
    <div className={g.gestures} data-visite="guichet-actions">
      {needsInform && (
        <div className={g.informBox}>
          <strong>C&apos;est réglé. Prévenez la personne.</strong>
          <button type="button" className={`${g.big} ${g.bigGreen}`} disabled={busy} onClick={() => inform("appel")}><Phone size={20} /> Je l&apos;ai appelée</button>
          <button type="button" className={`${g.big} ${g.bigLine}`} disabled={busy} onClick={() => inform("visite")}><Check size={20} /> Je l&apos;ai vue au quai</button>
        </div>
      )}

      {mode === null && (
        <>
          {canReply && <button type="button" className={`${g.big} ${g.bigGreen}`} onClick={() => open("repondre")}><MessageCircle size={22} /> Répondre</button>}
          {canTransmit && <button type="button" className={`${g.big} ${g.bigBlue}`} onClick={() => open("etat")}><Send size={22} /> Envoyer à l&apos;État</button>}
          {canSettle && <button type="button" className={`${g.big} ${g.bigDark}`} onClick={() => open("regle")}><Check size={22} /> C&apos;est réglé</button>}
          {!canReply && (canTransmit || canSettle) && <p className={g.hintBig}><Phone size={18} /> Pas de WhatsApp ({channel}) : appelez la personne ou voyez-la au quai.</p>}
        </>
      )}

      {mode !== null && (
        <div className={g.choose}>
          <div className={g.sheetHead}>
            <strong>{title}</strong>
            <button type="button" className={g.close} onClick={() => open(null)} aria-label="Annuler"><X size={20} /></button>
          </div>
          {mode === "regle" && (
            <div className={g.howRow} role="radiogroup" aria-label="Comment la personne est prévenue">
              {canReply && <button type="button" role="radio" aria-checked={how === "whatsapp"} className={`${g.how} ${how === "whatsapp" ? g.howOn : ""}`} onClick={() => setHow("whatsapp")}><MessageCircle size={18} /> Message WhatsApp</button>}
              <button type="button" role="radio" aria-checked={how === "appel"} className={`${g.how} ${how === "appel" ? g.howOn : ""}`} onClick={() => setHow("appel")}><Phone size={18} /> Je l&apos;ai appelée</button>
              <button type="button" role="radio" aria-checked={how === "visite"} className={`${g.how} ${how === "visite" ? g.howOn : ""}`} onClick={() => setHow("visite")}><Check size={18} /> Vue au quai</button>
            </div>
          )}
          <p className={g.small}>Touchez une phrase :</p>
          {choices.map((c) => (
            <button key={c} type="button" className={g.choice} disabled={busy} onClick={() => send(c)}>{c}</button>
          ))}
          <details className={g.own}>
            <summary>Écrire autre chose</summary>
            <textarea className={g.textarea} rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Votre phrase" />
            <button type="button" className={`${g.big} ${g.bigDark}`} disabled={busy || !text.trim()} onClick={() => send(text)}>
              {busy ? <Loader2 size={20} className="animate-spin" /> : <Check size={20} />} Valider
            </button>
          </details>
          {busy && <p className={g.small}><Loader2 size={16} className="animate-spin" /> Un instant…</p>}
        </div>
      )}
      {error && <p className={g.error} role="alert">{error}</p>}
      {done && <p className={g.doneBig} role="status"><Check size={20} /> {done}</p>}
    </div>
  );
}
