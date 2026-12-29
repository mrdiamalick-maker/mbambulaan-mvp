"use client";

import { useEffect, useState } from "react";

// Bouton « Installer l'application » du pied de page. Sur Android et
// ordinateur, il ouvre l'installation du navigateur quand elle est
// disponible ; sinon, et sur iPhone, il explique en une phrase où toucher.
// Masqué quand Mbàmbulaan est déjà ouvert comme une application.

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const TXT = {
  fr: {
    button: "Installer l'application",
    done: "Application installée",
    ios: "Touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ».",
    other: "Dans le menu du navigateur, choisissez « Ajouter à l'écran d'accueil » ou « Installer l'application ».",
    note: "Gratuit, sans store. Mbàmbulaan s'ouvre ensuite en un geste."
  },
  en: {
    button: "Install the app",
    done: "App installed",
    ios: "Tap Share (the square with an arrow), then “Add to Home Screen”.",
    other: "In the browser menu, choose “Add to Home screen” or “Install app”.",
    note: "Free, no app store. Mbàmbulaan then opens in one tap."
  }
};

export function InstallApp({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const T = TXT[lang];
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState<string | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) setInstalled(true);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const onClick = async () => {
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice.catch(() => ({ outcome: "dismissed" }));
      if (choice.outcome === "accepted") setInstalled(true);
      setPrompt(null);
      return;
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setHelp((h) => (h ? null : ios ? T.ios : T.other));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={help ? true : undefined}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          minHeight: 44,
          padding: "10px 18px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.35)",
          background: "#009BD1",
          color: "#ffffff",
          font: "600 14px/1.2 var(--font-ui, Inter, system-ui, sans-serif)",
          cursor: "pointer"
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <path d="M12 7v7M9 11l3 3 3-3" />
        </svg>
        {T.button}
      </button>
      <span role={help ? "status" : undefined} style={{ fontSize: 13, lineHeight: 1.45, opacity: 0.85, maxWidth: 340 }}>
        {help ?? T.note}
      </span>
    </div>
  );
}
