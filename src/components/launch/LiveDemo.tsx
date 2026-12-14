"use client";

import { useRef, useState } from "react";
import { ArrowUp, Check, Eye, Loader2, Search, ShieldCheck, TriangleAlert } from "lucide-react";
import s from "./launch.module.css";

type Intent = "besoin" | "capacite" | "signal" | "observation" | "non_classifie";

interface Result {
  interpretation: {
    intent: Intent;
    summary: string;
    subject: string | null;
    territory: string | null;
    quantity: number | null;
    unit: string | null;
    timeWindow: string | null;
    confidence: "haute" | "moyenne" | "faible";
    needsHumanReview: boolean;
  };
  counterpartCount: number;
}

const EXAMPLES = [
  "Une pirogue partie depuis 3 jours, pas de nouvelles à Saint-Louis",
  "La chambre froide de Hann est en panne",
  "L'érosion a détruit une partie du quai à Rufisque",
  "J'ai besoin de glace demain à Kayar"
];

const INTENTS: Record<Intent, { label: string; bg: string; fg: string }> = {
  besoin: { label: "Besoin", bg: "#E7F0F8", fg: "#004C93" },
  capacite: { label: "Offre disponible", bg: "#E3F4EA", fg: "#1A7346" },
  signal: { label: "Signalement", bg: "#FBE9E7", fg: "#C0362C" },
  observation: { label: "Observation", bg: "#FFF3DC", fg: "#985A00" },
  non_classifie: { label: "À préciser", bg: "#F6F6F6", fg: "#69727D" }
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function nextStep(result: Result) {
  const { intent } = result.interpretation;
  const n = result.counterpartCount;
  if (intent === "besoin") {
    return n > 0
      ? { icon: "match", text: `${n} offre${n > 1 ? "s" : ""} sur ce sujet déjà dans le réseau de démonstration. le Hub peut mobiliser cette capacité.` }
      : { icon: "search", text: "Mbàmbulaan cherche une offre compatible dans le réseau et prévient l'acteur dès qu'elle apparaît." };
  }
  if (intent === "capacite") {
    return n > 0
      ? { icon: "match", text: `${n} besoin${n > 1 ? "s" : ""} sur ce sujet déjà dans le réseau de démonstration. le Hub peut mobiliser cette capacité.` }
      : { icon: "search", text: "L'offre est enregistrée : elle sera proposée au prochain besoin compatible." };
  }
  if (intent === "signal") return { icon: "review", text: "Signalement transmis à un coordinateur, qui le vérifie avant toute décision." };
  if (intent === "observation") return { icon: "review", text: "Observation versée au suivi du territoire, avec sa source." };
  return { icon: "review", text: "Message ambigu : Mbàmbulaan pose une question de précision plutôt que de deviner." };
}

export function LiveDemo() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  async function run(text: string) {
    const value = text.trim();
    if (!value || loading) return;
    setMessage(value);
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/demo/essai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Lecture impossible.");
      setResult(data as Result);
      if (window.innerWidth < 900) window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Lecture impossible.");
    } finally {
      setLoading(false);
    }
  }

  const step = result ? nextStep(result) : null;
  const intent = result ? INTENTS[result.interpretation.intent] : null;
  const i = result?.interpretation;

  return (
    <div className={s.demo}>
      <div className={s.demoPanel}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(message);
          }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <label htmlFor="essai-message" className={s.demoLabel}>Un signal de quai, comme il arrive au Hub (message, appel retranscrit, poste de quai)</label>
          <div className={s.demoInputRow}>
            <input
              id="essai-message"
              className={s.demoInput}
              value={message}
              maxLength={280}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ex. : la chambre froide de Hann est en panne"
              autoComplete="off"
            />
            <button type="submit" className={s.sendBtn} aria-label="Envoyer le message" disabled={loading || !message.trim()}>
              {loading ? <Loader2 size={22} color="#042442" className="animate-spin" /> : <ArrowUp size={22} color="#042442" strokeWidth={2.4} />}
            </button>
          </div>
        </form>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className={s.demoLabel}>Ou essayez un exemple</span>
          <div className={s.chips}>
            {EXAMPLES.map((example) => (
              <button key={example} type="button" className={s.chip} onClick={() => run(example)}>
                {example}
              </button>
            ))}
          </div>
        </div>
        <p className={s.demoNote}>
          Moteur de qualification en version de démonstration : lecture par mots-clés, en français. Rien de ce que vous écrivez ici n&apos;est enregistré.
        </p>
      </div>

      <div ref={resultRef} className={s.result} aria-live="polite" style={{ scrollMarginTop: 88 }}>
        {error && <p className={s.error}>{error}</p>}
        {!result && !error && (
          <div className={s.resultEmpty}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, maxWidth: 320 }}>
              <span className={s.cardIcon}><Eye size={24} color="#004C93" /></span>
              Écrivez un besoin, une offre ou un problème. Vous verrez ici ce que Mbàmbulaan en comprend.
            </div>
          </div>
        )}
        {result && i && intent && step && (
          <>
            <div className={s.resultHead}>
              <span className={s.overSm}>Ce que Mbàmbulaan comprend</span>
              <span className={s.intentBadge} style={{ background: intent.bg, color: intent.fg }}>{intent.label}</span>
            </div>
            <p className={s.resultSummary}>{capitalize(i.summary)}</p>
            <div className={s.fields}>
              <Field label="Sujet" value={i.subject ? capitalize(i.subject) : null} />
              <Field label="Lieu" value={i.territory} />
              <Field label="Quand" value={i.timeWindow ? capitalize(i.timeWindow) : null} />
              <Field label="Quantité" value={i.quantity !== null ? `${i.quantity} ${i.unit ?? ""}`.trim() : null} />
            </div>
            <div
              className={s.nextStep}
              style={{ background: step.icon === "match" ? "#E3F4EA" : step.icon === "search" ? "#E7F0F8" : "#FFF3DC" }}
            >
              {step.icon === "match" && <Check size={20} color="#1A7346" style={{ flex: "none", marginTop: 1 }} />}
              {step.icon === "search" && <Search size={20} color="#004C93" style={{ flex: "none", marginTop: 1 }} />}
              {step.icon === "review" && <TriangleAlert size={20} color="#985A00" style={{ flex: "none", marginTop: 1 }} />}
              <span>{step.text}</span>
            </div>
            {i.needsHumanReview && i.intent !== "signal" && i.intent !== "non_classifie" && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontFamily: "var(--ui)", fontSize: 13, color: "#69727D" }}>
                <ShieldCheck size={16} color="#69727D" /> Un coordinateur confirme avant toute action.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={s.field}>
      <span className={s.fieldLabel}>{label}</span>
      <span className={`${s.fieldValue} ${value ? "" : s.fieldEmpty}`}>{value ?? "Non précisé"}</span>
    </div>
  );
}
