"use client";

import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";

interface Account {
  id: string;
  email: string;
  role: string;
  fullName: string;
  status: "active" | "suspendu";
  lastLoginAt: string | null;
}

const ROLES = [
  ["partenaire", "Invité espace État : partenaire, facilitateur"],
  ["institution", "Invité espace État : institution"],
  ["operateur", "Relais ou CLPA : le Guichet de son quai"],
  ["coordinateur", "Équipe Mbàmbulaan : Guichet et espace État"],
  ["administrateur", "Administration : tout, y compris les accès"]
] as const;

const ROLE_LABEL: Record<string, string> = Object.fromEntries(ROLES);
const ROLE_HELP: Record<string, string> = {
  partenaire: "Voit uniquement l'espace État. Pour présenter le programme.",
  institution: "Voit uniquement l'espace État. Pour une administration.",
  operateur: "Voit le Guichet de son quai : messages, déclarations, tableau de bord.",
  coordinateur: "Voit le Guichet de tous les quais et l'espace État.",
  administrateur: "Voit tout et peut créer ou suspendre des comptes."
};

export function TeamManager({ initial, territories, selfEmail }: { initial: Account[]; territories: Array<{ id: string; name: string }>; selfEmail?: string }) {
  const [accounts, setAccounts] = useState(initial);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<string>("partenaire");
  const [password, setPassword] = useState("");
  const [territoryIds, setTerritoryIds] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function call(method: "POST" | "PATCH", body: Record<string, unknown>, key: string) {
    setBusy(key);
    setError(null);
    setDone(null);
    try {
      const response = await fetch("/api/plateforme/equipe", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
      setAccounts(payload.accounts);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={`${s.grid} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr)", alignItems: "start" }}>
      <section className={s.card}>
        <h2 className={s.cardTitle}>Comptes ({accounts.length})</h2>
        <div className={s.tableBox}>
          <table className={s.table}>
            <thead><tr><th>Personne</th><th>Accès</th><th>Dernière connexion</th><th>Statut</th></tr></thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td><span style={{ fontWeight: 600 }}>{a.fullName}</span><div className={s.small}>{a.email}</div></td>
                  <td>{ROLE_LABEL[a.role] ?? a.role}</td>
                  <td className={s.small} style={{ color: "#042442" }}>{a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleDateString("fr-FR") : "Jamais"}</td>
                  <td>
                    {a.email === selfEmail ? (
                      <span className={`${s.pill} ${s.pStable}`}>Vous</span>
                    ) : (
                      <button type="button" className={`${s.btn} ${s.btnLine}`} style={{ minHeight: 36, padding: "0 12px", fontSize: 13 }} disabled={busy !== null} onClick={() => call("PATCH", { id: a.id, status: a.status === "active" ? "suspendu" : "active" }, a.id)}>
                        {a.status === "active" ? "Suspendre" : "Réactiver"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={s.card}>
        <h2 className={s.cardTitle}>Créer un accès</h2>
        <form
          className={t.form}
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await call("POST", { email, fullName, role, password, territoryIds: role === "operateur" ? territoryIds : [] }, "create");
            if (ok) {
              setDone(`Accès créé pour ${fullName}. Transmettez-lui son adresse et son mot de passe provisoire.`);
              setEmail("");
              setFullName("");
              setPassword("");
              setTerritoryIds([]);
            }
          }}
        >
          <div className={t.field}>
            <label htmlFor="eq-name" className={t.label}>Nom complet</label>
            <input id="eq-name" className={t.textInput} value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={120} />
          </div>
          <div className={t.field}>
            <label htmlFor="eq-email" className={t.label}>Adresse e-mail</label>
            <input id="eq-email" type="email" className={t.textInput} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="off" />
          </div>
          <div className={t.field}>
            <label htmlFor="eq-role" className={t.label}>Accès</label>
            <select id="eq-role" className={t.select} value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <small className={s.note}>{ROLE_HELP[role]}</small>
          </div>
          {role === "operateur" && <fieldset className={t.field} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className={t.label} style={{ marginBottom: 8 }}>Quai suivi</legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {territories.map((x) => {
                const on = territoryIds.includes(x.id);
                return (
                  <button key={x.id} type="button" aria-pressed={on} className={`${s.tab} ${on ? s.tabOn : ""}`} onClick={() => setTerritoryIds(on ? territoryIds.filter((id) => id !== x.id) : [...territoryIds, x.id])}>
                    {x.name}
                  </button>
                );
              })}
            </div>
          </fieldset>}
          <div className={t.field}>
            <label htmlFor="eq-pass" className={t.label}>Mot de passe provisoire (10 caractères minimum)</label>
            <input id="eq-pass" type="password" className={t.textInput} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={10} autoComplete="new-password" />
          </div>
          <button type="submit" className={t.bigBtn} disabled={busy !== null}>
            {busy === "create" ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />} Créer l&apos;accès
          </button>
          {error && <p className={s.note} style={{ color: "#C0362C" }} role="alert">{error}</p>}
          {done && <p className={s.note} style={{ color: "#1A7346", fontWeight: 600 }} role="status">{done}</p>}
        </form>
      </section>
    </div>
  );
}
