"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";

type Territory = { id: string; name: string };
export type InfraRow = {
  id: string;
  name: string;
  kind: string;
  territory: string;
  status: "operationnelle" | "fragile" | "indisponible";
  available: number;
  theoretical: number;
  unit: string;
  updatedAt: string;
};

export const INFRA_KIND_LABELS: Record<string, string> = {
  quai: "Quai de débarquement",
  fabrique_glace: "Fabrique de glace",
  chambre_froide: "Chambre froide",
  transformation: "Aire de transformation, fumoir",
  marche: "Marché au poisson",
  balance: "Balance",
  transport: "Transport frigorifique"
};

export const INFRA_STATUS: Record<InfraRow["status"], { label: string; cls: string }> = {
  operationnelle: { label: "En service", cls: "pStable" },
  fragile: { label: "Fragile", cls: "pVigilance" },
  indisponible: { label: "À l'arrêt", cls: "pCritique" }
};

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/plateforme/hub/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
  return payload;
}

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

export function InfraManager({ territories, rows }: { territories: Territory[]; rows: InfraRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(rows.length === 0);
  const [form, setForm] = useState({ territoryId: territories[0]?.id ?? "", name: "", infraKind: "fabrique_glace", status: "operationnelle", theoreticalCapacity: "", availableCapacity: "", unit: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("difficulte");
  const visible = rows.filter((r) => (filter === "difficulte" ? r.status !== "operationnelle" : filter === "tous" ? true : r.territory === filter));
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setBusy("new");
    setError(null);
    try {
      await post({ kind: "infra_register", ...form });
      setForm((f) => ({ ...f, name: "", theoreticalCapacity: "", availableCapacity: "" }));
      setFilter(territories.find((tt) => tt.id === form.territoryId)?.name ?? "tous");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(null);
    }
  }

  async function update(id: string, status: string) {
    setBusy(id);
    setError(null);
    try {
      await post({ kind: "infra_update", id, status });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className={s.card}>
        <div className={s.cardHead}>
          <div>
            <h2 className={s.cardTitle}>Enregistrer un équipement</h2>
            <p className={s.cardSub}>Un quai, une fabrique de glace, une chambre froide, un fumoir, un marché : son état réel, constaté sur place ou signalé par le relais.</p>
          </div>
          {!open && (
            <button type="button" className={`${s.btn} ${s.btnBlue}`} onClick={() => setOpen(true)}>
              <Plus size={16} /> Ajouter
            </button>
          )}
        </div>
        {open && (
          <form onSubmit={register} className={t.form} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14 }}>
            <div className={t.field}>
              <label htmlFor="inf-name" className={t.label}>Nom</label>
              <input id="inf-name" className={t.textInput} value={form.name} onChange={set("name")} placeholder="Ex. : fabrique de glace du GIE de Kayar" required />
            </div>
            <div className={t.field}>
              <label htmlFor="inf-terr" className={t.label}>Territoire</label>
              <select id="inf-terr" className={t.select} value={form.territoryId} onChange={set("territoryId")}>
                {territories.map((tt) => <option key={tt.id} value={tt.id}>{tt.name}</option>)}
              </select>
            </div>
            <div className={t.field}>
              <label htmlFor="inf-kind" className={t.label}>Type</label>
              <select id="inf-kind" className={t.select} value={form.infraKind} onChange={set("infraKind")}>
                {Object.entries(INFRA_KIND_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            <div className={t.field}>
              <label htmlFor="inf-status" className={t.label}>État constaté</label>
              <select id="inf-status" className={t.select} value={form.status} onChange={set("status")}>
                {Object.entries(INFRA_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div className={t.field}>
              <label htmlFor="inf-cap" className={t.label}>Capacité nominale <span style={{ fontWeight: 400, color: "#69727D" }}>(facultatif)</span></label>
              <input id="inf-cap" className={t.textInput} value={form.theoreticalCapacity} onChange={set("theoreticalCapacity")} inputMode="decimal" placeholder="Ex. : 10" />
            </div>
            <div className={t.field}>
              <label htmlFor="inf-avail" className={t.label}>Capacité disponible <span style={{ fontWeight: 400, color: "#69727D" }}>(facultatif)</span></label>
              <input id="inf-avail" className={t.textInput} value={form.availableCapacity} onChange={set("availableCapacity")} inputMode="decimal" placeholder="Ex. : 4" />
            </div>
            <div className={t.field}>
              <label htmlFor="inf-unit" className={t.label}>Unité <span style={{ fontWeight: 400, color: "#69727D" }}>(facultatif)</span></label>
              <input id="inf-unit" className={t.textInput} value={form.unit} onChange={set("unit")} placeholder="Ex. : tonnes/jour" />
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
              <button type="submit" className={`${s.btn} ${s.btnBlue}`} disabled={busy === "new"}>
                {busy === "new" ? <Loader2 size={16} className="animate-spin" /> : null} Enregistrer
              </button>
              {rows.length > 0 && <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={() => setOpen(false)}>Fermer</button>}
            </div>
          </form>
        )}
        {error && <p className={s.note} style={{ color: "#C0362C" }}>{error}</p>}
      </section>

      <section className={s.card}>
        <div className={s.cardHead}>
          <div>
            <h2 className={s.cardTitle}>{rows.length} équipement{rows.length > 1 ? "s" : ""} suivi{rows.length > 1 ? "s" : ""}</h2>
            <p className={s.cardSub}>Changez l&apos;état dès qu&apos;une panne ou une réparation est confirmée : la carte de l&apos;État se met à jour.</p>
          </div>
          {rows.length > 0 && (
            <select aria-label="Afficher" className={t.select} style={{ minHeight: 40 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="difficulte">En difficulté ({rows.filter((r) => r.status !== "operationnelle").length})</option>
              <option value="tous">Tous les équipements</option>
              {[...new Set(rows.map((r) => r.territory))].sort((a, b) => a.localeCompare(b, "fr")).map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          )}
        </div>
        {visible.length === 0 ? (
          <p className={s.note}>{rows.length === 0 ? "Aucun équipement enregistré pour l'instant." : "Aucun équipement dans cette sélection."}</p>
        ) : (
          <div className={s.tableBox}>
            <table className={s.table}>
              <thead>
                <tr><th>Équipement</th><th>Territoire</th><th>Capacité</th><th>Mis à jour</th><th>État</th></tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id}>
                    <td style={{ minWidth: 220 }}><strong style={{ fontWeight: 600 }}>{r.name}</strong><div className={s.small}>{INFRA_KIND_LABELS[r.kind] ?? r.kind}</div></td>
                    <td>{r.territory}</td>
                    <td className={s.num}>{r.theoretical ? `${r.available} / ${r.theoretical} ${r.unit}` : "—"}</td>
                    <td className={s.num}>{fmt.format(new Date(r.updatedAt))}</td>
                    <td>
                      <select
                        aria-label={`État de ${r.name}`}
                        className={t.select}
                        style={{ minHeight: 38 }}
                        value={r.status}
                        disabled={busy === r.id}
                        onChange={(e) => update(r.id, e.target.value)}
                      >
                        {Object.entries(INFRA_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
