"use client";

import { useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";
import { recordSuivi } from "./suivi-journal";

// Poste de quai : un relais déclare ce qu'il voit sur le quai, en quelques
// touches. La déclaration devient un message envoyé par le numéro du poste
// et traverse le MÊME pipeline que WhatsApp (inscription comprise).

const KIND_CATEGORY: Record<string, { category: string; open: boolean; priority: string }> = {
  panne: { category: "infrastructure", open: true, priority: "haute" },
  besoin: { category: "autre", open: false, priority: "moyenne" },
  offre: { category: "marche", open: false, priority: "faible" },
  debarquement: { category: "production", open: false, priority: "faible" },
  retard: { category: "securite", open: true, priority: "critique" },
  formation: { category: "formation", open: false, priority: "moyenne" }
};

const KINDS = [
  { key: "panne", label: "Panne d'équipement", object: "Équipement concerné", placeholder: "machine à glace", build: (o: string, terr: string, d: string) => `Panne : ${o} en panne au quai de ${terr}. ${d}` },
  { key: "besoin", label: "Besoin du quai", object: "De quoi le quai a besoin ?", placeholder: "glace", build: (o: string, terr: string, d: string) => `Besoin de ${o} à ${terr}. ${d}` },
  { key: "offre", label: "Offre disponible", object: "Qu'est-ce qui est disponible ?", placeholder: "glace", build: (o: string, terr: string, d: string) => `${o} disponible à ${terr}. ${d}` },
  { key: "debarquement", label: "Débarquement", object: "Espèce et quantité", placeholder: "800 kg de sardinelle", build: (o: string, terr: string, d: string) => `Débarquement de ${o} à ${terr}. ${d}` },
  { key: "formation", label: "Besoin de formation", object: "Sur quel sujet ?", placeholder: "sécurité en mer", build: (o: string, terr: string, d: string) => `Besoin de formation en ${o} à ${terr}. ${d}` },
  { key: "retard", label: "Pirogue en retard", object: "Pirogue concernée", placeholder: "pirogue Jambar II", build: (o: string, terr: string, d: string) => `Alerte : ${o} en retard, retour attendu à ${terr}. ${d}` }
];

const INTENT: Record<string, string> = { besoin: "Besoin", capacite: "Offre", signal: "Signalement", observation: "Observation", non_classifie: "À préciser" };

interface Interaction { id: string; rawContent: string; intent: string; summary?: string }

export function PosteQuai({ territories, beta = false }: { territories: Array<{ id: string; name: string }>; beta?: boolean }) {
  const [territory, setTerritory] = useState(territories.find((x) => x.id === "mbour")?.id ?? territories[0]?.id);
  const [kind, setKind] = useState(KINDS[0]);
  const [object, setObject] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Interaction | null>(null);

  const terr = territories.find((x) => x.id === territory);
  const index = territories.findIndex((x) => x.id === territory);
  const address = `22177009${String(index + 1).padStart(4, "0")}`;

  async function post(message: string) {
    const response = await fetch("/api/plateforme/terrain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, message })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error ?? "Envoi impossible.");
    return payload as { conversation: { onboardingStage: string } | null; interactions: Interaction[] };
  }

  async function submit() {
    if (!terr || !object.trim() || busy) return;
    setBusy(true);
    setError(null);
    setSent(null);
    try {
      if (beta) {
        // Bêta : la déclaration du poste devient directement un signal suivi
        // (canal « poste de quai »), sans passer par un numéro simulé.
        const text = kind.build(object.trim(), terr.name, detail.trim()).trim();
        const meta = KIND_CATEGORY[kind.key];
        const response = await fetch("/api/plateforme/hub/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "capture_signal", channel: "poste_quai", territoryId: territory, category: meta.category, title: text.split(". ")[0], description: text, openSituation: meta.open, priority: meta.priority })
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Envoi impossible.");
        if (typeof payload.id === "string") recordSuivi({ type: "signal", id: payload.id, label: text });
        setSent({ id: "beta", rawContent: text, intent: meta.open ? "signal" : "observation", summary: meta.open ? "Situation ouverte et suivie par la Coordination." : "Signal enregistré." });
        setObject("");
        setDetail("");
        return;
      }
      const current = await fetch(`/api/plateforme/terrain?address=${address}`, { cache: "no-store" }).then((r) => r.json());
      let stage: string | undefined = current?.conversation?.onboardingStage;
      // Inscription du poste lors de sa première déclaration.
      const steps: Record<string, string> = { non_demarre: "Bonjour", prenom_demande: `Poste de quai ${terr.name}`, role_demande: "5", site_demande: terr.name };
      let guard = 0;
      while (stage !== "complet" && guard < 5) {
        const next = await post(steps[stage ?? "non_demarre"] ?? "Bonjour");
        stage = next.conversation?.onboardingStage;
        guard += 1;
      }
      const message = kind.build(object.trim(), terr.name, detail.trim()).trim();
      const result = await post(message);
      const last = result.interactions[result.interactions.length - 1];
      if (last) recordSuivi({ type: "interaction", id: last.id, label: message });
      setSent(last ?? null);
      setObject("");
      setDetail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Envoi impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${s.grid} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)", alignItems: "start" }}>
      <section className={s.card}>
        <form
          className={t.form}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className={t.field}>
            <label htmlFor="poste-territoire" className={t.label}>Quai</label>
            <select id="poste-territoire" className={t.select} value={territory} onChange={(e) => setTerritory(e.target.value)}>
              {territories.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </select>
          </div>
          <div className={t.field}>
            <span className={t.label}>Que voulez-vous déclarer ?</span>
            <div className={t.kinds} role="radiogroup" aria-label="Type de déclaration">
              {KINDS.map((k) => (
                <button key={k.key} type="button" role="radio" aria-checked={k.key === kind.key} className={`${t.kind} ${k.key === kind.key ? t.kindOn : ""}`} onClick={() => setKind(k)}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>
          <div className={t.field}>
            <label htmlFor="poste-objet" className={t.label}>{kind.object}</label>
            <input id="poste-objet" className={t.textInput} value={object} onChange={(e) => setObject(e.target.value)} placeholder={`Ex. : ${kind.placeholder}`} maxLength={120} required />
          </div>
          <div className={t.field}>
            <label htmlFor="poste-detail" className={t.label}>Précisions (facultatif)</label>
            <textarea id="poste-detail" className={t.textarea} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Depuis quand, combien, qui est concerné…" maxLength={400} />
          </div>
          <button type="submit" className={t.bigBtn} disabled={busy || !object.trim()}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} Transmettre à la Coordination
          </button>
          {error && <p className={s.note} style={{ color: "#C0362C" }}>{error}</p>}
        </form>
      </section>

      <section className={`${s.card} ${s.cardNight}`} aria-live="polite">
        <h2 className={s.cardTitle}>Après l&apos;envoi</h2>
        {sent ? (
          <>
            <div className={`${s.item} ${s.itemDark}`} style={{ paddingTop: 0 }}>
              <Check size={20} color="#5CCB8F" style={{ flex: "none", marginTop: 2 }} />
              <div className={s.itemBody}>
                <span className={s.itemTitle}>Déclaration reçue et qualifiée</span>
                <span className={`${s.itemMeta} ${s.itemMetaDark}`}>« {sent.rawContent} »</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className={`${s.pill} ${s.pNeutral}`}>{INTENT[sent.intent] ?? sent.intent}</span>
              {sent.summary && <span className={`${s.itemMeta} ${s.itemMetaDark}`}>{sent.summary}</span>}
            </div>
            <p className={`${s.cardSub} ${s.cardSubDark}`}>Elle apparaît déjà dans le flux entrant de la Coordination, et compte dans les indicateurs de l&apos;État.</p>
          </>
        ) : (
          <p className={`${s.cardSub} ${s.cardSubDark}`}>
            {beta
              ? `La déclaration est enregistrée pour le quai de ${terr?.name ?? ""} et transmise à la Coordination. Une panne ou une pirogue en retard ouvre directement une situation suivie.`
              : `La déclaration part du numéro du poste de quai (${terr?.name ?? ""}) et passe par le même moteur que WhatsApp. Au premier envoi, le poste est inscrit automatiquement.`}
          </p>
        )}
      </section>
    </div>
  );
}
