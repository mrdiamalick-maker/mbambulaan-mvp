"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight, Landmark, MessageCircle, RotateCcw, UserRound } from "lucide-react";
import d from "./livedemo.module.css";
import { PROFILES, TerrainPhone } from "./TerrainPhone";
import { RelaisPhone } from "./RelaisPhone";

// Démonstration en direct : deux téléphones côte à côte. On écrit depuis le
// téléphone du pêcheur, on voit le message arriver chez le relais du quai, et
// la réponse revenir. Sur un petit écran, on passe d'un téléphone à l'autre.

const QUAI_OF: Record<string, string> = { Mbour: "mbour", Kayar: "kayar", "Joal-Fadiouth": "joal", "Saint-Louis": "saint-louis" };

export function LiveDemo({ quais }: { quais: Array<{ id: string; name: string }> }) {
  const [profile, setProfile] = useState(PROFILES[4]);
  const [side, setSide] = useState<"pecheur" | "relais">("pecheur");
  const [events, setEvents] = useState<string[]>([]);
  const [unseen, setUnseen] = useState<"pecheur" | "relais" | null>(null);
  // Sur téléphone, un seul écran à la fois : un bandeau dit quand le message
  // arrive de l'autre côté, et y mène d'un geste.
  const [toast, setToast] = useState<{ to: "pecheur" | "relais"; text: string } | null>(null);
  // « Reprendre à zéro » : le jeu de démonstration revient au premier jour et
  // les deux téléphones repartent d'une conversation vide.
  const [round, setRound] = useState(0);
  const [resetting, setResetting] = useState<"idle" | "confirm" | "busy" | "done" | "error">("idle");
  async function restart() {
    setResetting("busy");
    try {
      const response = await fetch("/api/plateforme/demo-reset", { method: "POST" });
      if (!response.ok && response.status !== 429) throw new Error();
      setEvents([]); setToast(null); setUnseen(null); setSide("pecheur"); setProfile(PROFILES[4]);
      setRound((r) => r + 1);
      setResetting("done");
      window.setTimeout(() => setResetting("idle"), 4000);
    } catch {
      setResetting("error");
    }
  }
  const quai = QUAI_OF[profile.hint[2]] ?? "joal";
  const quaiName = quais.find((q) => q.id === quai)?.name ?? profile.hint[2];

  const onRelais = useCallback((text: string) => {
    setEvents((e) => [text, ...e].slice(0, 5));
    setUnseen((u) => (u === null ? "relais" : u));
    if (text.startsWith("Le relais reçoit")) setToast({ to: "relais", text: "📩 Le message est arrivé chez le relais du quai." });
    else if (text.startsWith("La personne a reçu")) setToast({ to: "pecheur", text: "↩️ La réponse du relais est arrivée chez le pêcheur." });
  }, []);
  const go = (to: "pecheur" | "relais") => { setSide(to); setUnseen(null); setToast(null); if (typeof window !== "undefined") document.getElementById("demo-phones")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className={d.wrap} id="demo-phones">
      {toast && side !== toast.to && (
        <div className={d.toast} role="status">
          <span>{toast.text}</span>
          <button type="button" onClick={() => go(toast.to)}>{toast.to === "relais" ? "Voir chez le relais" : "Voir chez le pêcheur"}</button>
        </div>
      )}
      <div className={d.resetBar}>
        {resetting === "confirm" ? (
          <>
            <span>Effacer les deux conversations et repartir du début ?</span>
            <button type="button" className={d.resetYes} onClick={restart}>Oui, reprendre à zéro</button>
            <button type="button" className={d.resetNo} onClick={() => setResetting("idle")}>Non</button>
          </>
        ) : resetting === "busy" ? (
          <span>Remise à zéro…</span>
        ) : (
          <>
            {resetting === "done" && <span role="status">✅ La démo repart de zéro.</span>}
            {resetting === "error" && <span role="status">La remise à zéro n&apos;a pas marché. Réessayez.</span>}
            <button type="button" className={d.resetBtn} onClick={() => setResetting("confirm")}><RotateCcw size={16} /> Reprendre à zéro</button>
          </>
        )}
      </div>
      <div className={d.switch} role="tablist" aria-label="Quel téléphone voir">
        <button type="button" role="tab" aria-selected={side === "pecheur"} className={`${d.tab} ${side === "pecheur" ? d.tabOn : ""}`} onClick={() => { setSide("pecheur"); setToast(null); if (unseen === "pecheur") setUnseen(null); }}>
          <UserRound size={18} /> Le pêcheur
        </button>
        <button type="button" role="tab" aria-selected={side === "relais"} className={`${d.tab} ${side === "relais" ? d.tabOn : ""}`} onClick={() => { setSide("relais"); setToast(null); if (unseen === "relais") setUnseen(null); }}>
          <MessageCircle size={18} /> Le relais {unseen === "relais" && side !== "relais" && <span className={d.dot} aria-label="nouveau" />}
        </button>
      </div>

      <div className={d.grid}>
        <section className={`${d.col} ${side === "pecheur" ? d.colOn : ""}`} aria-label="Téléphone du pêcheur">
          <header className={d.colHead}>
            <span className={d.step}>1</span>
            <span><strong>Le pêcheur écrit</strong><br />sur son WhatsApp, comme d&apos;habitude</span>
          </header>
          <TerrainPhone key={`p-${round}`} compact autoRegister initial={4} onProfile={(p) => { setProfile(p); setEvents([]); }} onSent={(text) => setEvents((e) => [`Le pêcheur envoie : « ${text.length > 60 ? `${text.slice(0, 57)}…` : text} »`, ...e].slice(0, 5))} />
        </section>

        <aside className={d.middle} aria-live="polite">
          <div className={d.flow}>
            <span className={d.flowLine} aria-hidden="true" />
            <span className={d.flowLabel}>Tout passe par le Guichet de {quaiName}</span>
          </div>
          <div className={d.events}>
            <span className={d.eventsTitle}>En direct</span>
            {events.length === 0 ? (
              <p className={d.hint}>Écrivez le message du pêcheur, envoyez un vocal, une photo ou un fichier. Besoin d&apos;une idée ? Touchez « 💡 Une idée de message ». Le message arrive en quelques secondes chez le relais.</p>
            ) : (
              <ul className={d.list}>{events.map((e, i) => <li key={`${e}-${i}`}>{e}</li>)}</ul>
            )}
          </div>
          <Link href={`/espace/hub?quai=${quai}`} className={d.screenLink}><Landmark size={18} /> Voir la même chose sur l&apos;écran du Guichet <ArrowRight size={16} /></Link>
        </aside>

        <section className={`${d.col} ${side === "relais" ? d.colOn : ""}`} aria-label="Téléphone du relais">
          <header className={d.colHead}>
            <span className={d.step}>2</span>
            <span><strong>Le relais du quai répond</strong><br />sur son WhatsApp, sans ouvrir de site</span>
          </header>
          <div className={d.quaiBox}><strong>Relais de {quaiName}</strong>Il reçoit tout ce qui arrive sur ce quai.</div>
          <RelaisPhone key={`r-${round}`} quais={quais} initialQuai={quai} fixedQuai={quai} compact onEvent={onRelais} />
        </section>
      </div>
    </div>
  );
}
