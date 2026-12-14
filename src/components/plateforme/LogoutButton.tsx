"use client";

import { useState } from "react";
import { DEMO_STORAGE_KEY } from "@/components/providers/ProductProvider";

export function LogoutButton({ className }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={className}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          window.localStorage.removeItem(DEMO_STORAGE_KEY);
        } catch {
          // stockage indisponible : rien à purger
        }
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        window.location.href = "/connexion";
      }}
    >
      {busy ? "Déconnexion…" : "Se déconnecter"}
    </button>
  );
}
