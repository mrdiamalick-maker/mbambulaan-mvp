"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, MessageCircle, Phone } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";
import { recordSuivi } from "./suivi-journal";

type Territory = { id: string; name: string };

const CATEGORIES = [
  ["infrastructure", "Infrastructure (glace, froid, quai…)"],
  ["production", "Production (moteurs, filets, carburant…)"],
  ["marche", "Marché (prix, acheteurs, transport)"],
  ["securite", "Sécurité en mer"],
  ["qualite", "Qualité, hygiène, environnement"],
  ["conformite", "Conformité, immatriculation"],
  ["formation", "Besoin de formation"],
  ["autre", "Autre"]
] as const;

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/plateforme/hub/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
  return payload;
}

export function HubCapture({ territories }: { territories: Territory[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"whatsapp" | "signal">("whatsapp");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [territoryId, setTerritoryId] = useState(territories[0]?.id ?? "");
  // WhatsApp
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("capitaine");
  const [message, setMessage] = useState("");
  // Signal
  const [channel, setChannel] = useState("telephone");
  const [category, setCategory] = useState("infrastructure");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [openSituation, setOpenSituation] = useState(true);
  const [priority, setPriority] = useState("moyenne");

  async function submit() {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      if (mode === "whatsapp") {
        await post({ kind: "capture_whatsapp", phone, name, role, territoryId, message });
        setDone("Message enregistré et qualifié. Il apparaît dans le flux de la Coordination.");
        setMessage("");
      } else {
        const created = await post({ kind: "capture_signal", channel, territoryId, category, title, description, openSituation, priority });
        if (typeof created.id === "string") recordSuivi({ type: "signal", id: created.id, label: title });
        setDone(openSituation ? "Signal enregistré et situation ouverte." : "Signal enregistré.");
        setTitle("");
        setDescription("");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${s.grid} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)", alignItems: "start" }}>
      <section className={s.card}>
        <div className={t.kinds} role="radiogroup" aria-label="Source du signal" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          <button type="button" role="radio" aria-checked={mode === "whatsapp"} className={`${t.kind} ${mode === "whatsapp" ? t.kindOn : ""}`} onClick={() => setMode("whatsapp")}>
            <MessageCircle size={18} style={{ verticalAlign: "-3px", marginRight: 8 }} />Message WhatsApp reçu
          </button>
          <button type="button" role="radio" aria-checked={mode === "signal"} className={`${t.kind} ${mode === "signal" ? t.kindOn : ""}`} onClick={() => setMode("signal")}>
            <Phone size={18} style={{ verticalAlign: "-3px", marginRight: 8 }} />Appel, visite ou poste de quai
          </button>
        </div>

        <form
          className={t.form}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className={t.field}>
            <label htmlFor="cap-territoire" className={t.label}>Territoire</label>
            <select id="cap-territoire" className={t.select} value={territoryId} onChange={(e) => setTerritoryId(e.target.value)}>
              {territories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>

          {mode === "whatsapp" ? (
            <>
              <div className={s.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                <div className={t.field}>
                  <label htmlFor="cap-phone" className={t.label}>Numéro de l&apos;acteur</label>
                  <input id="cap-phone" className={t.textInput} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="221 77 000 00 00" inputMode="tel" required />
                </div>
                <div className={t.field}>
                  <label htmlFor="cap-name" className={t.label}>Prénom (si nouveau)</label>
                  <input id="cap-name" className={t.textInput} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. : Awa" />
                </div>
              </div>
              <div className={t.field}>
                <label htmlFor="cap-role" className={t.label}>Métier (si nouveau)</label>
                <select id="cap-role" className={t.select} value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="capitaine">Capitaine, pêcheur</option>
                  <option value="mareyeur">Mareyeur, mareyeuse</option>
                  <option value="transformateur">Transformatrice, transformateur</option>
                  <option value="prestataire">Prestataire (glace, froid, transport, réparation)</option>
                  <option value="autre">Autre acteur du quai</option>
                </select>
              </div>
              <div className={t.field}>
                <label htmlFor="cap-msg" className={t.label}>Message, tel qu&apos;il a été reçu</label>
                <textarea id="cap-msg" className={t.textarea} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex. : la machine à glace est en panne depuis hier" required maxLength={1000} />
              </div>
            </>
          ) : (
            <>
              <div className={s.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                <div className={t.field}>
                  <label htmlFor="cap-channel" className={t.label}>Canal</label>
                  <select id="cap-channel" className={t.select} value={channel} onChange={(e) => setChannel(e.target.value)}>
                    <option value="telephone">Appel téléphonique</option>
                    <option value="terrain">Visite d&apos;un relais</option>
                    <option value="poste_quai">Poste de quai</option>
                  </select>
                </div>
                <div className={t.field}>
                  <label htmlFor="cap-cat" className={t.label}>Catégorie</label>
                  <select id="cap-cat" className={t.select} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>
              <div className={t.field}>
                <label htmlFor="cap-title" className={t.label}>Ce qui se passe, en une phrase</label>
                <input id="cap-title" className={t.textInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. : chambre froide à l'arrêt au quai" required maxLength={160} />
              </div>
              <div className={t.field}>
                <label htmlFor="cap-desc" className={t.label}>Détails et source</label>
                <textarea id="cap-desc" className={t.textarea} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Qui l'a signalé, depuis quand, qui est concerné…" maxLength={1000} />
              </div>
              <label style={{ display: "flex", gap: 10, alignItems: "center", font: "500 14px var(--font-ui)", minHeight: 44 }}>
                <input type="checkbox" checked={openSituation} onChange={(e) => setOpenSituation(e.target.checked)} style={{ width: 20, height: 20 }} />
                Ouvrir tout de suite une situation à suivre
              </label>
              {openSituation && (
                <div className={t.field}>
                  <label htmlFor="cap-prio" className={t.label}>Priorité</label>
                  <select id="cap-prio" className={t.select} value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="critique">Critique</option>
                    <option value="haute">Haute</option>
                    <option value="moyenne">Moyenne</option>
                    <option value="faible">Faible</option>
                  </select>
                </div>
              )}
            </>
          )}

          <button type="submit" className={t.bigBtn} disabled={busy}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} Enregistrer
          </button>
          {error && <p className={s.note} style={{ color: "#C0362C" }} role="alert">{error}</p>}
          {done && <p className={s.note} style={{ color: "#1A7346", fontWeight: 600 }} role="status">{done}</p>}
        </form>
      </section>

      <section className={`${s.card} ${s.cardNight}`}>
        <h2 className={s.cardTitle}>Comment capter un signal</h2>
        <div className={s.list}>
          {[
            ["Un acteur vous écrit sur WhatsApp", "Recopiez son message avec son numéro. Mbàmbulaan le comprend comme s'il était arrivé sur la ligne : besoin, offre ou problème, avec le lieu et le moment."],
            ["Un acteur vous appelle, un relais vous rapporte une information", "Décrivez la situation en une phrase et choisissez sa catégorie. Ouvrez une situation si elle demande une suite."],
            ["Ensuite", "Tout apparaît dans le flux de la Coordination, sur la fiche du territoire et dans la vue nationale de l'État."]
          ].map(([title, text]) => (
            <div key={title} className={`${s.item} ${s.itemDark}`}>
              <div className={s.itemBody}>
                <span className={s.itemTitle}>{title}</span>
                <span className={`${s.itemMeta} ${s.itemMetaDark}`} style={{ fontSize: 13.5, lineHeight: "20px" }}>{text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function OpenSituationButton({ kind, id, compact }: { kind: "signal" | "interaction"; id: string; compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <button
        type="button"
        className={`${s.btn} ${compact ? s.btnSky : s.btnBlue}`}
        style={compact ? { minHeight: 36, padding: "0 12px", fontSize: 13 } : undefined}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await post({ kind: kind === "signal" ? "open_from_signal" : "open_from_interaction", id, priority: "moyenne" });
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Action impossible.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? <Loader2 size={14} className="animate-spin" /> : null} Ouvrir une situation
      </button>
      {error && <span className={s.note} style={{ color: "#F48A80" }}>{error}</span>}
    </span>
  );
}

export function PublicTakenButton({ id, big }: { id: string; big?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={`${s.btn} ${big ? s.btnBlue : s.btnSky}`}
      style={big ? { flex: "none" } : { minHeight: 36, padding: "0 12px", fontSize: 13, flex: "none" }}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await post({ kind: "public_taken", id });
          router.refresh();
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : null} Pris en charge
    </button>
  );
}

export function InformButton({ situationId, channel, big, label = "Prévenu" }: { situationId: string; channel: string; big?: boolean; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={`${s.btn} ${big ? s.btnBlue : s.btnLine}`}
      style={big ? { flex: "none" } : { minHeight: 36, padding: "0 12px", fontSize: 13, flex: "none" }}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await post({ kind: "inform_actor", situationId, channel });
          router.refresh();
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : null} {label}
    </button>
  );
}
