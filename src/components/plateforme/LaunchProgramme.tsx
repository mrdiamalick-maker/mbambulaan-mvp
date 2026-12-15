"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Rocket } from "lucide-react";
import s from "./pf.module.css";

export function LaunchProgrammeButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <span className={s.noPrint} style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <button
        type="button"
        className={`${s.btn} ${s.btnBlue}`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const response = await fetch("/api/plateforme/etat/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "launch_programme", projectId }) });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
            router.push("/espace/etat/programmes");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Action impossible.");
            setBusy(false);
          }
        }}
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />} Lancer le cadrage du programme
      </button>
      {error && <span className={s.note} style={{ color: "#C0362C" }}>{error}</span>}
    </span>
  );
}
