"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCheck, MoreVertical, Phone, Play, Reply, Video } from "lucide-react";
import w from "@/components/plateforme/whatsapp.module.css";
import { PhoneFrame } from "@/components/plateforme/PhoneFrame";

// Une conversation WhatsApp animée : un message vocal du quai, la réponse de
// Mbàmbulaan, la suite. Les gens reconnaissent ce qu'ils utilisent déjà.
// Rien ici n'est plus intelligent que ce que le produit fait réellement.

const TEXT = {
  fr: {
    label: "Exemple : un message vocal envoyé à Mbàmbulaan sur WhatsApp, et sa réponse",
    sub: "Compte professionnel",
    voice: "La chambre froide du quai de Kayar est en panne depuis hier.",
    got: "✅ Bien reçu, merci.\n*Chambre froide en panne · Kayar*\nLe Guichet s'en occupe.",
    ask: "Un frigoriste du réseau peut passer demain. D'accord ?",
    yes: "Oui",
    no: "Non",
    done: "C'est noté 🙏 Vous serez prévenu ici, à chaque étape.",
    today: "Aujourd'hui"
  },
  en: {
    label: "Example: a voice message sent to Mbàmbulaan on WhatsApp, and its reply",
    sub: "Business account",
    voice: "The cold room at Kayar landing site has been down since yesterday.",
    got: "✅ Received, thank you.\n*Cold room down · Kayar*\nThe Guichet is on it.",
    ask: "A refrigeration technician from the network can come tomorrow. OK?",
    yes: "Yes",
    no: "No",
    done: "Noted 🙏 You will be told here, at every step.",
    today: "Today"
  }
};

const STEPS = 7;
const DELAYS = [900, 1700, 1300, 1500, 1500, 1200, 4200];
const WAVE = [6, 12, 18, 10, 22, 14, 8, 20, 16, 9, 24, 12, 7, 18, 11, 21, 15, 8, 13, 19];

function Bold({ text }: { text: string }) {
  return <>{text.split(/(\*[^*\n]+\*)/g).map((part, i) => (/^\*[^*]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : <span key={i}>{part}</span>))}</>;
}

export function HeroChat({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const T = TEXT[lang];
  const [step, setStep] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduced) { setStep(STEPS - 1); return; }
    const timer = window.setTimeout(() => setStep((v) => (v + 1) % STEPS), DELAYS[step]);
    return () => window.clearTimeout(timer);
  }, [step, reduced]);

  return (
    <PhoneFrame label={T.label} displayClassName={w.screen} height="600px" time="09:41">
      <div className={w.head}>
        <span className={w.back} aria-hidden="true"><ArrowLeft size={22} /></span>
        <span className={w.avatar} aria-hidden="true">M</span>
        <span className={w.who}>
          <span className={w.name}>Mbàmbulaan</span>
          <span className={w.sub}>{step === 2 ? (lang === "en" ? "typing…" : "écrit…") : T.sub}</span>
        </span>
        <span className={w.headIcons} aria-hidden="true"><Video size={21} /><Phone size={19} /><MoreVertical size={20} /></span>
      </div>
      <div className={w.body} aria-hidden="true" style={{ justifyContent: "flex-end", overflow: "hidden" }}>
        <span className={w.day}>{T.today}</span>
        {step >= 1 && (
          <div className={`${w.row} ${w.rowOut}`}>
            <div className={`${w.msg} ${w.out}`}>
              <span className={w.voice}>
                <span className={w.voicePlay}><Play size={16} fill="#fff" /></span>
                <span className={w.wave}>{WAVE.map((h, i) => <i key={i} style={{ height: h }} />)}</span>
                <span className={w.voiceTime}>0:07</span>
              </span>
              <span className={w.transcript}>« {T.voice} »</span>
              <span className={w.meta}>09:41<CheckCheck size={15} className={w.ticks} /></span>
            </div>
          </div>
        )}
        {step === 2 && <span className={w.typing}><i /><i /><i /></span>}
        {step >= 3 && (
          <div className={`${w.row} ${w.rowIn}`}>
            <div className={`${w.msg} ${w.in}`}><Bold text={T.got} /><span className={w.meta}>09:41</span></div>
          </div>
        )}
        {step >= 4 && (
          <div className={`${w.row} ${w.rowIn}`}>
            <div className={`${w.msg} ${w.in}`}>{T.ask}<span className={w.meta}>09:42</span></div>
            <div className={w.btns}>
              <span className={w.btn} style={step === 4 ? { boxShadow: "0 0 0 2px #00a884" } : undefined}><Reply size={16} /> {T.yes}</span>
              <span className={w.btn}><Reply size={16} /> {T.no}</span>
            </div>
          </div>
        )}
        {step >= 5 && (
          <div className={`${w.row} ${w.rowOut}`}>
            <div className={`${w.msg} ${w.out}`}>{T.yes}<span className={w.meta}>09:42<CheckCheck size={15} className={w.ticks} /></span></div>
          </div>
        )}
        {step >= 6 && (
          <div className={`${w.row} ${w.rowIn}`}>
            <div className={`${w.msg} ${w.in}`}>{T.done}<span className={w.meta}>09:42</span></div>
          </div>
        )}
      </div>
    </PhoneFrame>
  );
}
