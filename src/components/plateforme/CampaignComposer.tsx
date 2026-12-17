"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";
import s from "./pf.module.css";

type Props = {
  dispositifs: Array<{ id: string; title: string; roles: string[] }>;
  channels: Array<{ key: string; label: string }>;
  roles: Array<{ key: string; label: string; count: number }>;
  territories: Array<{ id: string; name: string; actors: number }>;
};

// Préparer une campagne : choisir un dispositif, une cible et des canaux,
// voir combien d'acteurs seront touchés. En démonstration, rien n'est
// envoyé : la campagne part en validation auprès du service porteur.
export function CampaignComposer({ dispositifs, channels, roles, territories }: Props) {
  const [dispo, setDispo] = useState(dispositifs[0]?.id ?? "");
  const [picked, setPicked] = useState<string[]>(dispositifs[0]?.roles ?? []);
  const [terr, setTerr] = useState("tous");
  const [chans, setChans] = useState<string[]>(["relais", "vocal"]);
  const [sent, setSent] = useState(false);
  const reach = useMemo(() => {
    const byRole = roles.filter((r) => picked.includes(r.key)).reduce((n, r) => n + r.count, 0);
    if (terr === "tous") return byRole;
    const total = roles.reduce((n, r) => n + r.count, 0) || 1;
    const t = territories.find((x) => x.id === terr)?.actors ?? 0;
    return Math.round(byRole * (t / total));
  }, [picked, terr, roles, territories]);
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <form className={s.card} onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <h2 className={s.cardTitle}>Préparer une campagne</h2>
      <label style={{ display: "flex", flexDirection: "column", gap: 6, font: "600 13.5px var(--font-ui)" }}>
        Dispositif à faire connaître
        <select value={dispo} onChange={(e) => { setDispo(e.target.value); setPicked(dispositifs.find((d) => d.id === e.target.value)?.roles ?? []); setSent(false); }} style={{ minHeight: 44, borderRadius: 10, border: "1px solid #DCE3EA", padding: "0 10px", font: "500 14px var(--font-ui)" }}>
          {dispositifs.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </label>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <legend style={{ font: "600 13.5px var(--font-ui)", marginBottom: 6 }}>Métiers ciblés</legend>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {roles.map((r) => (
            <label key={r.key} style={{ display: "inline-flex", gap: 6, alignItems: "center", padding: "6px 10px", borderRadius: 999, border: "1px solid #DCE3EA", font: "500 13.5px var(--font-ui)", background: picked.includes(r.key) ? "#E7F0F8" : "#fff" }}>
              <input type="checkbox" checked={picked.includes(r.key)} onChange={() => { setPicked(toggle(picked, r.key)); setSent(false); }} /> {r.label} ({r.count})
            </label>
          ))}
        </div>
      </fieldset>
      <label style={{ display: "flex", flexDirection: "column", gap: 6, font: "600 13.5px var(--font-ui)" }}>
        Territoire
        <select value={terr} onChange={(e) => { setTerr(e.target.value); setSent(false); }} style={{ minHeight: 44, borderRadius: 10, border: "1px solid #DCE3EA", padding: "0 10px", font: "500 14px var(--font-ui)" }}>
          <option value="tous">Tout le littoral</option>
          {territories.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ font: "600 13.5px var(--font-ui)", marginBottom: 6 }}>Canaux</legend>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {channels.map((c) => (
            <label key={c.key} style={{ display: "inline-flex", gap: 6, alignItems: "center", padding: "6px 10px", borderRadius: 999, border: "1px solid #DCE3EA", font: "500 13.5px var(--font-ui)", background: chans.includes(c.key) ? "#E7F0F8" : "#fff" }}>
              <input type="checkbox" checked={chans.includes(c.key)} onChange={() => { setChans(toggle(chans, c.key)); setSent(false); }} /> {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "12px 14px", borderRadius: 12, background: "#042442", color: "#fff" }}>
        <span><b style={{ font: "700 24px var(--font-display, Poppins)" }}>{reach}</b> acteurs du réseau seront informés</span>
        <button type="submit" className={`${s.btn} ${s.btnSky}`} disabled={picked.length === 0 || chans.length === 0}><Send size={16} /> Soumettre au service porteur</button>
      </div>
      {sent && <p role="status" className={s.note} style={{ color: "#1A7346", fontWeight: 600 }}>Campagne prête : elle part en validation auprès du service porteur, puis les relais la diffusent sur les quais. En démonstration, aucun message n&apos;est envoyé.</p>}
      <p className={s.note}>Seuls les acteurs qui ont accepté d&apos;être contactés reçoivent des messages, dans le cadre défini avec la Commission de protection des données personnelles.</p>
    </form>
  );
}
