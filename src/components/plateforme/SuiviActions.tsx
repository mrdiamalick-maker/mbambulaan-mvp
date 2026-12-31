"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import s from "./pf.module.css";

// Le bouton « Mettre en relation » d'une carte du Suivi : il valide la
// proposition du moteur, puis la carte quitte « À traiter ».
export function ConnectButton({ matchId, label }: { matchId: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <span style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
      <button
        type="button"
        className={`${s.btn} ${s.btnBlue}`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const response = await fetch("/api/plateforme/hub", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "connect", matchId }) });
            if (!response.ok) throw new Error((await response.json()).error ?? "Action impossible.");
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Action impossible.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {label}
      </button>
      {error && <span className={s.small} style={{ color: "#C0362C" }}>{error}</span>}
    </span>
  );
}

// Ce qui arrive du terrain apparaît sans recharger la page.
export function AutoRefresh({ every = 6000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, every);
    return () => window.clearInterval(timer);
  }, [router, every]);
  return null;
}
