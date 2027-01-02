"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck } from "lucide-react";

// « Vérifié avec le CLPA » : le relais ou le CLPA confirme un chiffre déclaré.
export function VerifyDeclaration({ id, verified }: { id: string; verified: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (verified) return <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#1A7346", fontWeight: 600, fontSize: 13.5 }}><BadgeCheck size={16} /> Vérifié avec le CLPA</span>;
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <span style={{ color: "#8A5A00", fontSize: 13.5, fontWeight: 600 }}>Déclaré par le relais</span>
      <button type="button" disabled={busy} onClick={async () => { setBusy(true); setError(null); try { const r = await fetch("/api/plateforme/declarations", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Impossible pour le moment."); router.refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Impossible pour le moment."); } finally { setBusy(false); } }}
        style={{ minHeight: 36, padding: "0 12px", borderRadius: 999, border: "1.5px solid #1A7346", background: "#fff", color: "#1A7346", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>
        {busy ? "…" : "Vérifié avec le CLPA"}
      </button>
      {error && <span role="alert" style={{ color: "#C62828", fontSize: 13 }}>{error}</span>}
    </span>
  );
}

export function TrustBadge({ verified }: { verified: boolean }) {
  return verified
    ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, background: "#E4F4EA", color: "#1A7346", fontWeight: 600, fontSize: 12.5, whiteSpace: "nowrap" }}><BadgeCheck size={13} /> Vérifié CLPA</span>
    : <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 999, background: "#FFF4DD", color: "#8A5A00", fontWeight: 600, fontSize: 12.5, whiteSpace: "nowrap" }}>Déclaré</span>;
}
