"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";
import { recordSuivi } from "./suivi-journal";
import { WaPhone } from "./WaPhone";

interface Snapshot {
  conversation: { onboardingStage: string; messages: Array<{ id: string; direction: "inbound" | "outbound"; body: string; occurredAt: string }> } | null;
  actor: { name: string; role: string } | null;
  interactions: Array<{ id: string; rawContent: string; intent: string; summary?: string; subject?: string; needsHumanReview: boolean }>;
  needs: Array<{ id: string; category: string; subject?: string; status: string }>;
  capacities: Array<{ id: string; category: string; subject?: string; status: string }>;
  matches: Array<{ id: string; status: string; reasons: string[] }>;
  coordinations: Array<{ id: string; status: string }>;
  report?: { title: string; terrain: { done: boolean; label: string }; coordination: { done: boolean; label: string }; etat: { done: boolean; label: string } } | null;
}

export const PROFILES = [
  { address: "221770001001", label: "Awa", detail: "Mareyeuse à Mbour", hint: ["Awa", "2", "Mbour", "J'ai besoin de glace demain à Mbour"] },
  { address: "221770001002", label: "Modou", detail: "Fournisseur de glace à Mbour", hint: ["Modou", "4", "Mbour", "J'ai 3 tonnes de glace disponibles à Mbour"] },
  { address: "221770001003", label: "Moussa", detail: "Capitaine à Kayar", hint: ["Moussa", "1", "Kayar", "Je cherche un acheteur pour 400 kg de thiof à Kayar"] },
  { address: "221770001004", label: "Fatou", detail: "Transformatrice à Joal", hint: ["Fatou", "3", "Joal-Fadiouth", "Il nous faut 20 claies de séchage à Joal"] },
  { address: "221770001005", label: "Ibrahima", detail: "Pêcheur à Saint-Louis", hint: ["Ibrahima", "1", "Saint-Louis", "La pirogue Naatangué n'est pas rentrée à Saint-Louis, pas de nouvelles depuis hier soir"] }
];

const INTENT: Record<string, string> = { besoin: "Besoin", capacite: "Offre", signal: "Signalement", observation: "Observation", non_classifie: "À préciser" };

function suggestions(stage: string | undefined, hint: string[]) {
  if (!stage || stage === "non_demarre") return ["Bonjour"];
  if (stage === "prenom_demande") return [hint[0]];
  if (stage === "role_demande") return [hint[1]];
  if (stage === "site_demande") return [hint[2]];
  return [hint[3], "Menu", "Suivi", "Services", "Oui", "Non"];
}

export function TerrainPhone({ compact = false, onProfile, onSent, initial = 0, autoRegister = false }: { compact?: boolean; onProfile?: (p: (typeof PROFILES)[number]) => void; onSent?: (text: string) => void; initial?: number; autoRegister?: boolean } = {}) {
  const [profile, setProfileState] = useState(PROFILES[initial] ?? PROFILES[0]);
  const setProfile = (p: (typeof PROFILES)[number]) => { setProfileState(p); onProfile?.(p); };
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>("[aria-selected=true]");
    if (el && tabsRef.current) tabsRef.current.scrollLeft = el.offsetLeft - tabsRef.current.offsetLeft - 8;
  }, [profile]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (address: string) => {
    try {
      const response = await fetch(`/api/plateforme/terrain?address=${address}`, { cache: "no-store" });
      if (response.ok) setSnapshot(await response.json());
    } catch {
      // affichage conservé
    }
  }, []);

  useEffect(() => {
    setSnapshot(null);
    load(profile.address);
    const timer = window.setInterval(() => load(profile.address), 4000);
    return () => window.clearInterval(timer);
  }, [profile, load]);

  async function send(message: string, voice?: boolean) {
    // Un vocal arrive au Guichet comme un vocal (avec sa transcription).
    const value = voice && !message.startsWith("🎤 ") ? `🎤 ${message.trim()}` : message.trim();
    if (!value || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/plateforme/terrain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: profile.address, message: value })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Envoi impossible.");
      const known = new Set((snapshot?.interactions ?? []).map((i) => i.id));
      for (const interaction of (payload as Snapshot).interactions ?? []) {
        if (!known.has(interaction.id) && interaction.rawContent === value && interaction.intent !== "non_classifie") recordSuivi({ type: "interaction", id: interaction.id, label: interaction.rawContent });
      }
      setSnapshot(payload);
      onSent?.(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Envoi impossible.");
    } finally {
      setSending(false);
    }
  }

  // Démo en direct : l'acteur est déjà inscrit, pour que son premier vrai
  // message arrive tout de suite chez le relais.
  const registering = useRef<string | null>(null);
  useEffect(() => {
    if (!autoRegister || !snapshot || registering.current === profile.address) return;
    const stage = snapshot.conversation?.onboardingStage;
    const order = ["non_demarre", "prenom_demande", "role_demande", "site_demande"];
    const at = stage === undefined ? 0 : order.indexOf(stage);
    if (at < 0) return;
    registering.current = profile.address;
    const answers = ["Bonjour", profile.hint[0], profile.hint[1], profile.hint[2]].slice(at);
    (async () => {
      for (const message of answers) {
        try {
          await fetch("/api/plateforme/terrain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: profile.address, message }) });
        } catch {
          break;
        }
      }
      load(profile.address);
    })();
  }, [autoRegister, snapshot, profile, load]);

  const messages = snapshot?.conversation?.messages ?? [];
  // Démo en direct : l'inscription se fait en coulisses, on ne montre que la
  // conversation utile, à partir du message de bienvenue.
  const welcome = autoRegister ? messages.findLastIndex((m) => m.direction === "inbound" && m.body.trim().toLowerCase() === profile.hint[2].toLowerCase()) : -1;
  const stage = snapshot?.conversation?.onboardingStage;
  // Première conversation : c'est la personne qui écrit en premier. Le message
  // d'inscription (envoyé en coulisses) n'est pas montré.
  const afterWelcome = welcome >= 0 ? messages.slice(welcome + 1) : [];
  const skip = afterWelcome.findIndex((m) => m.direction === "outbound");
  const shown = welcome >= 0 ? (skip === 0 ? afterWelcome.slice(1) : afterWelcome) : autoRegister && (stage === undefined || ["non_demarre", "prenom_demande", "role_demande", "site_demande"].includes(stage)) ? [] : messages;
  // Peu de choix à l'écran : l'exemple de message tant qu'on n'a rien écrit,
  // puis « Suivi » (où en est mon message) et « Menu ».
  const wrote = shown.some((m) => m.direction === "inbound");
  const chips = stage === "complet" || autoRegister ? (wrote ? ["Suivi", "Menu"] : []) : suggestions(stage, profile.hint);
  const example = autoRegister && !wrote ? profile.hint[3] : undefined;

  if (compact) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-visite="telephone">
        <div className={t.profiles} role="tablist" aria-label="Téléphone de démonstration" ref={tabsRef}>
          {PROFILES.map((p) => (
            <button key={p.address} type="button" role="tab" aria-selected={p.address === profile.address} className={`${t.profile} ${p.address === profile.address ? t.profileOn : ""}`} onClick={() => setProfile(p)}>
              <span className={t.profileName}>{p.label}</span>
            </button>
          ))}
        </div>
        <p className={t.profileNow}>{profile.label} · {profile.detail}</p>

        <WaPhone
          title="Mbàmbulaan"
          subtitle="Compte professionnel"
          avatar="M"
          messages={shown.map((m) => ({ id: m.id, from: m.direction === "inbound" ? "me" : "them", text: m.body, at: m.occurredAt }))}
          onSend={(value, voice) => send(value, voice)}
          busy={sending}
          quick={chips}
          example={example}
              voiceSample={example ?? chips[0]}
          empty={<span style={{ alignSelf: "center", textAlign: "center", color: "#54656f", fontSize: 14, padding: "24px 18px" }}>{autoRegister ? <>Vous êtes {profile.label}. Première conversation avec Mbàmbulaan : écrivez votre message, ou envoyez un vocal.</> : <>Écrivez « Bonjour » pour commencer, comme un acteur qui découvre Mbàmbulaan. Une fois inscrit, « Menu » montre tout ce qu&apos;il peut faire.</>}</span>}
        />
        {error && <p className={s.note} style={{ color: "#C0362C" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div className={t.terrainGrid} data-visite="telephone">
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className={t.profiles} role="tablist" aria-label="Téléphone de démonstration" ref={tabsRef}>
          {PROFILES.map((p) => (
            <button key={p.address} type="button" role="tab" aria-selected={p.address === profile.address} className={`${t.profile} ${p.address === profile.address ? t.profileOn : ""}`} onClick={() => setProfile(p)}>
              <span className={t.profileName}>{p.label}</span>
              <span className={t.profileDetail}>{p.detail}</span>
            </button>
          ))}
        </div>

        <WaPhone
          title="Mbàmbulaan"
          subtitle={`Compte professionnel · ${profile.label}, ${profile.detail.toLowerCase()}`}
          avatar="M"
          messages={messages.map((m) => ({ id: m.id, from: m.direction === "inbound" ? "me" : "them", text: m.body, at: m.occurredAt }))}
          onSend={(value, voice) => send(value, voice)}
          busy={sending}
          quick={chips}
              voiceSample={chips[0]}
          empty={<span style={{ alignSelf: "center", textAlign: "center", color: "#54656f", fontSize: 14, padding: "24px 18px" }}>Écrivez « Bonjour » pour commencer, comme un acteur qui découvre Mbàmbulaan. Une fois inscrit, « Menu » montre tout ce qu&apos;il peut faire.</span>}
        />
        {error && <p className={s.note} style={{ color: "#C0362C" }}>{error}</p>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section className={s.card}>
          <h2 className={s.cardTitle}>Ce que Mbàmbulaan a compris</h2>
          <p className={s.cardSub}>Chaque message passe par le même moteur que la vraie ligne WhatsApp. Seul l&apos;envoi réel vers WhatsApp est désactivé dans cette démonstration.</p>
          {snapshot?.actor && (
            <div className={s.item} style={{ paddingTop: 0 }}>
              <Check size={18} color="#1A7346" style={{ flex: "none", marginTop: 2 }} />
              <div className={s.itemBody}>
                <span className={s.itemTitle}>Acteur inscrit : {snapshot.actor.name}</span>
                <span className={s.itemMeta}>Identifié par son numéro, sans application à installer.</span>
              </div>
            </div>
          )}
          {(snapshot?.interactions ?? []).filter((i) => i.intent !== "non_classifie").length === 0 ? (
            <div className={s.empty}>Rien pour l&apos;instant. Terminez l&apos;inscription, puis écrivez un besoin ou une offre.</div>
          ) : (
            <div className={s.list}>
              {[...(snapshot?.interactions ?? [])].filter((i) => i.intent !== "non_classifie").reverse().slice(0, 5).map((i) => (
                <div key={i.id} className={s.item}>
                  <div className={s.itemBody}>
                    <span className={s.itemTitle}>{i.summary ? i.summary.charAt(0).toUpperCase() + i.summary.slice(1) : i.rawContent}</span>
                    <span className={s.itemMeta}>« {i.rawContent} »</span>
                  </div>
                  <span className={`${s.pill} ${i.intent === "besoin" ? s.pNeutral : i.intent === "capacite" ? s.pStable : i.intent === "signal" ? s.pCritique : s.pGrey}`}>{INTENT[i.intent] ?? i.intent}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className={`${s.card} ${s.cardNight}`}>
          <h2 className={s.cardTitle}>Et ensuite ?</h2>
          {snapshot?.report && (
            <>
              <p className={`${s.cardSub} ${s.cardSubDark}`} style={{ margin: 0 }}>Votre signalement : {snapshot.report.title}</p>
              <div className={s.list}>
                <Step done text="Reçu par Mbàmbulaan" />
                <Step done={snapshot.report.coordination.done} text={`Guichet · ${snapshot.report.coordination.label.replace(/^Reçu au Guichet · /, "")}`} />
                <Step done={snapshot.report.etat.done} text={`État · ${snapshot.report.etat.label}`} />
                <Step done={snapshot.report.terrain.label.startsWith("Réglé")} text={snapshot.report.terrain.label.startsWith("Réglé") ? snapshot.report.terrain.label : "Réglé, et vous êtes prévenu ici"} />
              </div>
              <p className={`${s.cardSub} ${s.cardSubDark}`}>Ouvrez le Guichet : ce signalement y attend dans « Nouveau ».</p>
              <span className={s.over} style={{ color: "#9FD6F2", marginTop: 8 }}>Pour un besoin ou une offre</span>
            </>
          )}
          <div className={s.list}>
            <Step done={Boolean(snapshot?.needs.length || snapshot?.capacities.length)} text={`Besoin ou offre enregistré${snapshot && snapshot.needs.length + snapshot.capacities.length > 0 ? ` (${snapshot.needs.length + snapshot.capacities.length})` : ""}`} />
            <Step done={Boolean(snapshot?.matches.length)} text="Correspondance trouvée au Guichet" />
            <Step done={Boolean(snapshot?.coordinations.length)} text="Capacité du réseau proposée" />
            <Step done={Boolean(snapshot?.coordinations.some((c) => c.status === "connectee"))} text="Les deux acteurs ont dit oui : contacts échangés" />
          </div>
          <p className={`${s.cardSub} ${s.cardSubDark}`}>Le parcours complet : un besoin ici (Awa), une offre (Modou), puis « Mettre en relation » au Guichet. Chacun répond « Oui » sur son téléphone.</p>
        </section>
      </div>
    </div>
  );
}

function Step({ done, text }: { done: boolean; text: string }) {
  return (
    <div className={`${s.item} ${s.itemDark}`} style={{ padding: "10px 0", alignItems: "center" }}>
      <span style={{ width: 22, height: 22, borderRadius: 99, border: `2px solid ${done ? "#5CCB8F" : "#1E4670"}`, background: done ? "#5CCB8F" : "transparent", display: "grid", placeItems: "center", flex: "none" }}>
        {done && <Check size={14} color="#042442" strokeWidth={3} />}
      </span>
      <span className={s.itemTitle} style={{ color: done ? "#FFFFFF" : "#AEB9C5", fontWeight: done ? 600 : 400 }}>{text}</span>
    </div>
  );
}
