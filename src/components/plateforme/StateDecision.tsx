"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";

const CHOICES = [
  ["lancer_intervention", "Lancer l'intervention"],
  ["mobiliser_capacite", "Mobiliser une capacité de l'État"],
  ["constituer_programme", "En faire un projet à financer"],
  ["demander_verification", "Demander une vérification"],
  ["informer", "Informer les services concernés"],
  ["cloturer_sans_action", "Ne pas donner suite"]
] as const;

// La décision de l'État sur une situation : elle redescend aussitôt dans la
// Coordination (qui poursuit) et dans le suivi de la personne qui a signalé.
export function StateDecision({ situationId, escalation }: { situationId: string; escalation?: string }) {
  const router = useRouter();
  const [type, setType] = useState<string>("lancer_intervention");
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/plateforme/etat/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "decision", situationId, decisionType: type, rationale: why })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
      setWhy("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${s.card} ${s.cardBlue}`} data-visite="decider">
      <span className={`${s.over} ${s.overDark}`}>{escalation ? "Transmise par la Coordination" : "Décider"}</span>
      {escalation && <span style={{ font: "600 16px/1.4 var(--font-display, Poppins)" }}>« {escalation} »</span>}
      <form className={t.form} onSubmit={decide}>
        <div className={t.field}>
          <label htmlFor="st-type" className={t.label} style={{ color: "#C8D6E3" }}>Votre décision</label>
          <select id="st-type" className={t.select} value={type} onChange={(e) => setType(e.target.value)}>
            {CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className={t.field}>
          <label htmlFor="st-why" className={t.label} style={{ color: "#C8D6E3" }}>Pourquoi, en une phrase</label>
          <textarea id="st-why" className={t.textarea} value={why} onChange={(e) => setWhy(e.target.value)} required maxLength={600} placeholder="Ex. : réparation financée sur le budget d'urgence du quai" />
        </div>
        <button type="submit" className={`${s.btn} ${s.btnSky}`} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : null} Enregistrer la décision</button>
      </form>
      {error && <p className={s.note} role="alert" style={{ color: "#F48A80" }}>{error}</p>}
    </section>
  );
}
