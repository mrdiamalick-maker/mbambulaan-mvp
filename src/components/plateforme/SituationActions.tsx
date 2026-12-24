"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";

const STEP_LABELS: Record<string, string> = {
  qualify: "Qualifier : le signal est recoupé",
  prioritize: "Confirmer la priorité",
  coordinate: "Organiser la prise en charge",
  start_intervention: "Démarrer l'intervention",
  resume: "Reprendre",
  close: "Clôturer la situation"
};

const DECISIONS = [
  ["mobiliser_capacite", "Mobiliser une capacité"],
  ["ouvrir_coordination", "Ouvrir une coordination"],
  ["demander_verification", "Demander une vérification"],
  ["informer", "Informer"],
  ["lancer_intervention", "Lancer une intervention"],
  ["constituer_programme", "Constituer un programme"],
  ["cloturer_sans_action", "Clôturer sans action"]
] as const;

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/plateforme/hub/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
}

export function SituationActions({ situationId, nextAction, status, escalated, stateDecided, informed, channel }: {
  situationId: string;
  nextAction?: string;
  status: string;
  escalated?: boolean;
  stateDecided?: boolean;
  informed?: boolean;
  channel?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [decisionType, setDecisionType] = useState<string>("ouvrir_coordination");
  const [rationale, setRationale] = useState("");
  const [result, setResult] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [reason, setReason] = useState("");
  const [ask, setAsk] = useState("");

  async function act(key: string, body: Record<string, unknown>, reset?: () => void) {
    setBusy(key);
    setError(null);
    try {
      await post({ situationId, ...body });
      reset?.();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(null);
    }
  }

  const closed = status === "reglee";
  const solved = status === "resultat" || status === "reglee";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {error && <p className={s.note} style={{ color: "#C0362C" }} role="alert">{error}</p>}

      {solved && !informed && (
        <section className={`${s.card} ${s.cardBlue}`}>
          <span className={`${s.over} ${s.overDark}`}>Fermer la boucle</span>
          <span style={{ font: "600 16px/1.4 var(--font-display, Poppins)" }}>Le résultat est enregistré. Prévenez la personne qui a signalé{channel ? `, par ${channel}` : ""}.</span>
          <button type="button" className={`${s.btn} ${s.btnSky}`} disabled={busy !== null} onClick={() => act("inform", { kind: "inform_actor", channel: channel ?? "appel" })}>
            {busy === "inform" ? <Loader2 size={16} className="animate-spin" /> : null} C&apos;est fait : la personne est prévenue
          </button>
        </section>
      )}
      {solved && informed && (
        <section className={s.card}>
          <span className={s.over}>Boucle fermée</span>
          <span style={{ font: "400 15px/22px var(--font-ui)" }}>La personne qui a signalé a été prévenue du résultat.</span>
        </section>
      )}

      {!solved && escalated && (
        <section className={s.card}>
          <span className={s.over}>{stateDecided ? "Décision de l'État reçue" : "Transmise à l'État"}</span>
          <span style={{ font: "400 15px/22px var(--font-ui)" }}>
            {stateDecided ? "L'État a décidé : voyez la décision ci-contre, puis poursuivez la prise en charge." : "La situation est en tête de la file de décisions de l'État. Vous pouvez continuer la prise en charge en attendant."}
          </span>
        </section>
      )}

      {!closed && nextAction && nextAction !== "record_result" && (
        <section className={`${s.card} ${s.cardBlue}`}>
          <span className={`${s.over} ${s.overDark}`}>Étape suivante</span>
          <button type="button" className={`${s.btn} ${s.btnSky}`} disabled={busy !== null} onClick={() => act("step", { kind: "step", action: nextAction })}>
            {busy === "step" ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />} {STEP_LABELS[nextAction] ?? nextAction}
          </button>
        </section>
      )}

      {!solved && !escalated && (
        <section className={s.card} data-visite="transmettre">
          <h2 className={s.cardTitle}>Une décision de l&apos;État est nécessaire ?</h2>
          <p className={s.cardSub} style={{ margin: 0 }}>Un financement, une autorisation, un arbitrage entre quais : transmettez à l&apos;État.</p>
          <form className={t.form} onSubmit={(e) => { e.preventDefault(); act("escalate", { kind: "escalate", rationale: ask }, () => setAsk("")); }}>
            <div className={t.field}>
              <label htmlFor="esc-why" className={t.label}>Ce que vous attendez de l&apos;État</label>
              <textarea id="esc-why" className={t.textarea} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Ex. : financer la réparation de la fabrique de glace" required maxLength={600} />
            </div>
            <button type="submit" className={`${s.btn} ${s.btnBlue}`} disabled={busy !== null}>{busy === "escalate" ? "Transmission…" : "Transmettre à l'État"}</button>
          </form>
        </section>
      )}

      {!closed && (
        <section className={s.card}>
          <h2 className={s.cardTitle}>Enregistrer une décision de la Coordination</h2>
          <form className={t.form} onSubmit={(e) => { e.preventDefault(); act("decision", { kind: "decision", decisionType, rationale }, () => setRationale("")); }}>
            <div className={t.field}>
              <label htmlFor="dec-type" className={t.label}>Décision</label>
              <select id="dec-type" className={t.select} value={decisionType} onChange={(e) => setDecisionType(e.target.value)}>
                {DECISIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className={t.field}>
              <label htmlFor="dec-why" className={t.label}>Pourquoi, en une phrase</label>
              <textarea id="dec-why" className={t.textarea} value={rationale} onChange={(e) => setRationale(e.target.value)} required maxLength={600} />
            </div>
            <button type="submit" className={t.bigBtn} disabled={busy !== null}>{busy === "decision" ? "Enregistrement…" : "Enregistrer la décision"}</button>
          </form>
        </section>
      )}

      {!closed && nextAction === "record_result" && (
        <section className={s.card}>
          <h2 className={s.cardTitle}>Enregistrer le résultat</h2>
          <form className={t.form} onSubmit={(e) => { e.preventDefault(); act("result", { kind: "result", result, confirmation }, () => { setResult(""); setConfirmation(""); }); }}>
            <div className={t.field}>
              <label htmlFor="res-what" className={t.label}>Ce qui a été obtenu</label>
              <textarea id="res-what" className={t.textarea} value={result} onChange={(e) => setResult(e.target.value)} placeholder="Ex. : machine à glace réparée, production reprise" required maxLength={600} />
            </div>
            <div className={t.field}>
              <label htmlFor="res-proof" className={t.label}>Qui le confirme</label>
              <input id="res-proof" className={t.textInput} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="Ex. : confirmé par le poste de quai" maxLength={300} />
            </div>
            <button type="submit" className={t.bigBtn} disabled={busy !== null}>{busy === "result" ? "Enregistrement…" : "Enregistrer le résultat"}</button>
          </form>
        </section>
      )}

      {!closed && status !== "attente" && (
        <section className={s.card}>
          <h2 className={s.cardTitle}>Mettre en attente</h2>
          <form className={t.form} onSubmit={(e) => { e.preventDefault(); act("wait", { kind: "wait", reason }, () => setReason("")); }}>
            <div className={t.field}>
              <label htmlFor="wait-why" className={t.label}>En attente de quoi ?</label>
              <input id="wait-why" className={t.textInput} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex. : pièce de rechange commandée" required maxLength={300} />
            </div>
            <button type="submit" className={`${s.btn} ${s.btnLine}`} disabled={busy !== null}>Mettre en attente</button>
          </form>
        </section>
      )}
    </div>
  );
}
