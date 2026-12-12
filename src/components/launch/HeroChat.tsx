"use client";

import { useEffect, useState } from "react";
import s from "./launch.module.css";
import { Check } from "./icons";

// Conversation animée du hero. Le message d'exemple est volontairement
// formulé pour que le VRAI moteur de qualification (fixture-adapter)
// en tire exactement les champs affichés : besoin · glace · Kayar ·
// demain · 2 tonnes. Rien d'affiché ici n'est plus intelligent que ce
// que le produit fait réellement.
const STEPS = 7;
const DELAYS = [900, 1300, 1500, 1700, 1400, 1100, 4200];

export function HeroChat() {
  const [step, setStep] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
  }, []);

  useEffect(() => {
    if (reduced) {
      setStep(STEPS - 1);
      return;
    }
    const timer = window.setTimeout(() => setStep((value) => (value + 1) % STEPS), DELAYS[step]);
    return () => window.clearTimeout(timer);
  }, [step, reduced]);

  return (
    <div className={s.phone} aria-label="Exemple de conversation WhatsApp avec Mbàmbulaan" role="img">
      <div className={s.screen}>
        <div className={s.chatHead}>
          <div className={s.avatar}>M</div>
          <div>
            <div className={s.chatName}>Mbàmbulaan</div>
            <div className={s.chatSub}>assistant de la filière · en ligne</div>
          </div>
        </div>
        <div className={s.chatBody} aria-hidden="true">
          {step >= 1 && <div className={s.bubbleOut}>Besoin de glace demain à Kayar, 2 tonnes.</div>}
          {step === 2 && (
            <div className={s.typing}>
              <span />
              <span />
              <span />
            </div>
          )}
          {step >= 3 && (
            <div className={s.qualCard}>
              <div className={s.qualTop}>
                <span className={s.overSm}>Besoin qualifié</span>
                <span className={s.qualTitle}>Glace · 2 tonnes</span>
              </div>
              <div className={s.qualRows}>
                <div className={s.qualRow}><span>Où</span><span>Kayar</span></div>
                <div className={s.qualRow}><span>Quand</span><span>demain</span></div>
              </div>
            </div>
          )}
          {step >= 4 && <div className={s.bubbleIn}>Une offre de glace correspond. Je vous mets en relation ?</div>}
          {step >= 5 && <div className={s.bubbleOut}>Oui</div>}
          {step >= 6 && (
            <div className={s.matched}>
              <Check size={16} color="#1A7346" />
              Mise en relation effectuée
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
