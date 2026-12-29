// Annonce de l'application mobile, sans installation ni badge des stores
// (Apple et Google réservent leurs badges aux applications publiées).
// Dit honnêtement ce qui marche aujourd'hui et ce qui vient ensuite.

const TXT = {
  fr: {
    soon: "Bientôt",
    title: "Application mobile",
    stores: "iPhone et Android",
    today: "Déjà disponible sur le web, par WhatsApp et par téléphone. Les SMS arrivent aussi."
  },
  en: {
    soon: "Coming soon",
    title: "Mobile app",
    stores: "iPhone and Android",
    today: "Already available on the web, on WhatsApp and by phone. SMS is coming too."
  }
};

export function MobileAppTeaser({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const T = TXT[lang];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 16px",
          borderRadius: 14,
          border: "1px solid rgba(255,255,255,0.25)",
          background: "rgba(255,255,255,0.06)",
          color: "#ffffff"
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <path d="M11 18h2" />
        </svg>
        <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
          <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7FD3F0", fontWeight: 600 }}>{T.soon}</span>
          <span style={{ fontSize: 14.5, fontWeight: 600 }}>{T.title} · {T.stores}</span>
        </span>
      </div>
      <span style={{ fontSize: 13, lineHeight: 1.45, opacity: 0.85, maxWidth: 340 }}>{T.today}</span>
    </div>
  );
}
