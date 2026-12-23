"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";

const PRIORITIES = [
  ["critique", "Critique : vies ou biens en danger"],
  ["haute", "Haute : pertes en cours"],
  ["moyenne", "Moyenne : à traiter cette semaine"],
  ["faible", "Faible : à suivre"]
] as const;

// Les décisions possibles sur un élément reçu : ouvrir une situation suivie
// (on arrive directement dessus), ou traiter un besoin par la mise en
// relation.
export function ReceivedActions({ open, need, territories }: { open: { kind: "signal" | "interaction"; id: string }; need?: { proposals: number; offer?: boolean }; territories?: Array<{ id: string; name: string }> }) {
  const router = useRouter();
  const [priority, setPriority] = useState<string>("moyenne");
  const [territoryId, setTerritoryId] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openSituation() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/plateforme/hub/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: open.kind === "signal" ? "open_from_signal" : "open_from_interaction", id: open.id, priority, territoryId })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
      if (payload.id) router.push(`/espace/hub/situations/${payload.id}`);
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {need && (
        <section className={`${s.card} ${s.cardBlue}`}>
          <span className={`${s.over} ${s.overDark}`}>{need.offer ? "C'est une offre" : "C'est un besoin"}</span>
          <span style={{ font: "600 16px/1.4 var(--font-display, Poppins)" }}>
            {need.proposals > 0
              ? `${need.proposals} mise${need.proposals > 1 ? "s" : ""} en relation proposée${need.proposals > 1 ? "s" : ""} avec le réseau.`
              : need.offer ? "Elle est proposée aux besoins proches dès qu'ils arrivent." : "Aucune capacité proche pour l'instant : ouvrez une situation pour le suivre."}
          </span>
          <Link href="/espace/hub/relations" className={`${s.btn} ${s.btnSky}`}>Voir les mises en relation <ArrowRight size={16} /></Link>
        </section>
      )}
      <section className={s.card}>
        <h2 className={s.cardTitle}>Ouvrir une situation suivie</h2>
        <p className={s.cardSub} style={{ margin: 0 }}>Elle sera suivie jusqu&apos;au résultat, et visible par l&apos;État.</p>
        {territories && (
          <div className={t.field}>
            <label htmlFor="rc-terr" className={t.label}>Quai concerné (le message ne le précise pas)</label>
            <select id="rc-terr" className={t.select} value={territoryId} onChange={(e) => setTerritoryId(e.target.value)} required>
              <option value="">Choisir le quai</option>
              {territories.map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}
            </select>
          </div>
        )}
        <div className={t.field}>
          <label htmlFor="rc-prio" className={t.label}>Priorité</label>
          <select id="rc-prio" className={t.select} value={priority} onChange={(e) => setPriority(e.target.value)}>
            {PRIORITIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <button type="button" className={t.bigBtn} disabled={busy || (!!territories && !territoryId)} onClick={openSituation}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : null} Ouvrir la situation
        </button>
        {error && <p className={s.note} role="alert" style={{ color: "#C0362C" }}>{error}</p>}
        <p className={s.note} style={{ margin: 0 }}>Ensuite : la Coordination organise la prise en charge, transmet à l&apos;État si une décision publique est nécessaire, enregistre le résultat et prévient la personne.</p>
      </section>
    </div>
  );
}
