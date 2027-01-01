"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight, Landmark, MessageCircle, UserRound } from "lucide-react";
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
  const quai = QUAI_OF[profile.hint[2]] ?? "joal";
  const quaiName = quais.find((q) => q.id === quai)?.name ?? profile.hint[2];

  const onRelais = useCallback((text: string) => {
    setEvents((e) => [text, ...e].slice(0, 5));
    setUnseen((u) => (u === null ? "relais" : u));
  }, []);

  return (
    <div className={d.wrap}>
      <div className={d.switch} role="tablist" aria-label="Quel téléphone voir">
        <button type="button" role="tab" aria-selected={side === "pecheur"} className={`${d.tab} ${side === "pecheur" ? d.tabOn : ""}`} onClick={() => { setSide("pecheur"); if (unseen === "pecheur") setUnseen(null); }}>
          <UserRound size={18} /> Le pêcheur
        </button>
        <button type="button" role="tab" aria-selected={side === "relais"} className={`${d.tab} ${side === "relais" ? d.tabOn : ""}`} onClick={() => { setSide("relais"); if (unseen === "relais") setUnseen(null); }}>
          <MessageCircle size={18} /> Le relais du quai {unseen === "relais" && side !== "relais" && <span className={d.dot} aria-label="nouveau" />}
        </button>
      </div>

      <div className={d.grid}>
        <section className={`${d.col} ${side === "pecheur" ? d.colOn : ""}`} aria-label="Téléphone du pêcheur">
          <header className={d.colHead}>
            <span className={d.step}>1</span>
            <span><strong>Le pêcheur écrit</strong><br />sur son WhatsApp, comme d&apos;habitude</span>
          </header>
          <TerrainPhone compact initial={4} onProfile={(p) => { setProfile(p); setEvents([]); }} onSent={(text) => setEvents((e) => [`Le pêcheur envoie : « ${text.length > 60 ? `${text.slice(0, 57)}…` : text} »`, ...e].slice(0, 5))} />
        </section>

        <aside className={d.middle} aria-live="polite">
          <div className={d.flow}>
            <span className={d.flowLine} aria-hidden="true" />
            <span className={d.flowLabel}>Tout passe par le Guichet de {quaiName}</span>
          </div>
          <div className={d.events}>
            <span className={d.eventsTitle}>En direct</span>
            {events.length === 0 ? (
              <p className={d.hint}>Touchez les réponses proposées sous le téléphone du pêcheur. Son message arrive en quelques secondes sur le téléphone du relais.</p>
            ) : (
              <ul className={d.list}>{events.map((e, i) => <li key={`${e}-${i}`}>{e}</li>)}</ul>
            )}
          </div>
          <Link href={`/espace/hub?quai=${quai}`} className={d.screenLink}><Landmark size={18} /> Voir le Guichet à l&apos;écran <ArrowRight size={16} /></Link>
        </aside>

        <section className={`${d.col} ${side === "relais" ? d.colOn : ""}`} aria-label="Téléphone du relais">
          <header className={d.colHead}>
            <span className={d.step}>2</span>
            <span><strong>Le relais du quai répond</strong><br />sur son WhatsApp, sans ouvrir de site</span>
          </header>
          <div className={d.quaiBox}><strong>Relais de {quaiName}</strong>Il reçoit tout ce qui arrive sur ce quai.</div>
          <RelaisPhone quais={quais} initialQuai={quai} fixedQuai={quai} compact onEvent={onRelais} />
        </section>
      </div>
    </div>
  );
}
