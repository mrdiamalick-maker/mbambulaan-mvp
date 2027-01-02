"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import s from "./pf.module.css";
import t from "./terrain.module.css";
import { WaPhone, type WaMessage } from "./WaPhone";
import type { RelaisContext, WaOut } from "@/domain/guichet-whatsapp";

// Le relais d'un quai traite le Guichet depuis WhatsApp, sans ouvrir de site.

const ACTION_DONE: Record<string, string> = {
  reply: "La personne a reçu la réponse sur son WhatsApp.",
  transmit: "La situation est arrivée chez l'État, dans ses décisions.",
  settle: "C'est réglé : la carte passe dans « Fini » au Guichet.",
  inform: "La personne est notée comme prévenue.",
  signal: "Le problème est arrivé dans « À faire » au Guichet.",
  help: "Une demande d'aide urgente est arrivée chez l'équipe.",
  declare: "La déclaration du relais arrive dans l'espace de l'État."
};

const VOICE: Record<string, string> = {
  signaler: "La pompe à eau du quai est en panne depuis ce matin",
  repondre: "Bien reçu, on passe vous voir cet après-midi",
  regle: "Le technicien est venu, la machine marche",
  etat: "Il faut une nouvelle machine, la réparation ne suffit plus",
  decl_sorties: "Quarante-deux pirogues sont sorties ce matin, 42",
  decl_deb_pirogues: "38",
  decl_sensi_personnes: "30 personnes"
};

let seq = 0;
const id = () => `wa-${Date.now()}-${seq++}`;
const fromOut = (out: WaOut): WaMessage => ({ id: id(), from: "them", text: out.text, buttons: out.buttons?.filter((b) => b !== "Menu"), choices: out.choices, at: new Date().toISOString() });
// Moins de boutons à l'écran : « Menu » et « Aide » sont toujours en bas du
// téléphone, on ne les répète pas sous chaque message.
const SIDE_NOTES = new Set(["Besoin d'aide ?", "Pas maintenant ?"]);
const toMessages = (outs: WaOut[]) => outs.filter((o) => !SIDE_NOTES.has(o.text)).map(fromOut);
const QUICK = ["Menu", "Appeler l'équipe"];

export function RelaisPhone({ quais, initialQuai, fixedQuai, compact = false, onEvent }: { quais: Array<{ id: string; name: string }>; initialQuai: string; fixedQuai?: string; compact?: boolean; onEvent?: (text: string) => void }) {
  const [chosen, setQuai] = useState(initialQuai);
  const quai = fixedQuai ?? chosen;
  const decidedRef = useRef<Set<string>>(new Set());
  const seenRef = useRef<Set<string>>(new Set());
  const sinceRef = useRef<string | undefined>(undefined);
  const sinceQuery = () => (sinceRef.current ? `&since=${encodeURIComponent(sinceRef.current)}` : "");
  // Les messages du quai arrivés pendant que le relais traitait autre chose.
  const pendingRef = useRef<Array<{ key: string; said?: string; card: WaOut }>>([]);
  // Le relais a déjà agi sur la carte ouverte (réponse, envoi à l'État) : on ne la remplace pas.
  const actedRef = useRef(false);
  const deliverNext = useCallback(() => {
    const next = pendingRef.current.shift();
    if (!next) return false;
    actedRef.current = false;
    setCtx((c) => ({ step: "item", key: next.key, seen: [...c.seen, next.key] }));
    setMessages((m) => {
      const card = fromOut(next.card);
      // Un vocal du pêcheur arrive comme un vocal, que le relais peut écouter.
      const said = String(next.said ?? "");
      const voice: WaMessage[] = said.startsWith("🎤 ") ? [{ id: id(), from: "them", text: said, at: new Date().toISOString() }] : [];
      // Les boutons des messages précédents ne servent plus : on les retire.
      const before = m.map((x) => (x.buttons || x.choices ? { ...x, buttons: undefined, choices: undefined } : x));
      return [...before, ...voice, { ...card, text: `🔔 *Nouveau message du quai*\n\n${card.text}` }];
    });
    return true;
  }, []);
  const busyRef = useRef(false);
  const [messages, setMessages] = useState<WaMessage[]>([]);
  const [ctx, setCtx] = useState<RelaisContext>({ step: "menu", seen: [] });
  const quaisRef = useRef(quais);
  quaisRef.current = quais;
  const compactRef = useRef(compact);
  compactRef.current = compact;
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [count, setCount] = useState<number | null>(null);

  const open = useCallback(async (q: string) => {
    setMessages([]);
    setDone([]);
    setBusy(true);
    try {
      if (compactRef.current) sinceRef.current = new Date(Date.now() - 5000).toISOString();
      const response = await fetch(`/api/plateforme/guichet-whatsapp?quai=${encodeURIComponent(q)}${sinceQuery()}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Indisponible.");
      setCtx(payload.ctx);
      setCount(payload.count ?? null);
      seenRef.current = new Set(payload.newest ? [payload.newest.key, payload.newest.sig].filter(Boolean) : []);
      decidedRef.current = new Set(((payload.decided ?? []) as Array<{ key: string }>).map((d) => d.key));
      // Démo en direct : le relais attend le message du pêcheur ; le reste du
      // Guichet est derrière « Menu ».
      const name = (quaisRef.current.find((x) => x.id === q)?.name) ?? "";
      setMessages(compactRef.current
        ? [{ id: id(), from: "them", text: `*Guichet${name ? ` de ${name}` : ""}*\nBonjour. Vous êtes le relais du quai : les messages des gens du quai arrivent ici.\n\nPour chaque message, vous pouvez répondre, l'envoyer à l'État si c'est nécessaire, puis dire quand c'est réglé. La personne est prévenue à chaque étape.`, at: new Date().toISOString() }]
        : [{ id: id(), from: "them", text: "🔔 Nouveau au Guichet.", at: new Date().toISOString() }, ...toMessages(payload.replies as WaOut[])]);
    } catch (error) {
      setMessages([{ id: id(), from: "them", text: `⚠️ ${error instanceof Error ? error.message : "Indisponible."}` }]);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { open(quai); }, [quai, open]);

  // En direct : ce qu'un pêcheur vient d'envoyer arrive aussitôt sur ce téléphone.
  useEffect(() => {
    if (!compact) return;
    const timer = window.setInterval(async () => {
      if (busyRef.current) return;
      try {
        const response = await fetch(`/api/plateforme/guichet-whatsapp?quai=${encodeURIComponent(quai)}${sinceQuery()}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) return;
        for (const d of (payload.decided ?? []) as Array<{ key: string; title: string; decided: string }>) {
          if (decidedRef.current.has(d.key)) continue;
          decidedRef.current.add(d.key);
          setMessages((m) => [...m, { id: id(), from: "them", text: `🏛️ *L'État a décidé*\n« ${d.title} »\n\n${d.decided}\n\nLa personne a été prévenue sur WhatsApp.`, at: new Date().toISOString() }]);
          onEvent?.("La décision de l'État arrive chez le relais.");
        }
        type Arrival = { key: string; sig?: string; at: string; said?: string; card: WaOut };
        const list = ((payload.recent ?? (payload.newest ? [payload.newest] : [])) as Arrival[]).slice().reverse();
        const fresh = list.filter((a) => !seenRef.current.has(a.key) && !(a.sig && seenRef.current.has(a.sig)));
        for (const a of list) { seenRef.current.add(a.key); if (a.sig) seenRef.current.add(a.sig); }
        if (fresh.length === 0) return;
        setCount(payload.count ?? null);
        pendingRef.current.push(...fresh);
        onEvent?.("Le relais reçoit le message sur WhatsApp.");
        // Le relais est en train de traiter un message : on ne l'interrompt
        // pas. Le nouveau l'attend, il arrive dès qu'il touche « Voir la suivante ».
        // Il lit seulement une carte : le nouveau message arrive tout de suite.
        // Il est en train de la traiter : le message l'attend.
        const reading = ctxRef.current.step === "menu" || (ctxRef.current.step === "item" && !actedRef.current);
        if (!reading) {
          setMessages((m) => [...m, { id: id(), from: "them", text: `🔔 ${fresh.length > 1 ? `${fresh.length} nouveaux messages sont arrivés` : "Un nouveau message est arrivé"} au Guichet. Touchez « Voir la suivante » quand vous avez fini.`, at: new Date().toISOString() }]);
          return;
        }
        deliverNext();
      } catch {
        // on réessaie au prochain tour
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [compact, quai, onEvent, deliverNext]);

  async function send(text: string, voice?: boolean) {
    if (busy) return;
    if (pendingRef.current.length && /^(voir la suivante|suivante|suivant)$/i.test(text.trim())) {
      setMessages((m) => [...m, { id: id(), from: "me", text, at: new Date().toISOString() }]);
      deliverNext();
      return;
    }
    busyRef.current = true;
    setMessages((m) => [...m, { id: id(), from: "me", text, voice, at: new Date().toISOString() }]);
    setBusy(true);
    try {
      const response = await fetch("/api/plateforme/guichet-whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quai, text, ctx, voice: Boolean(voice), since: sinceRef.current })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Envoi impossible.");
      await new Promise((r) => window.setTimeout(r, 450));
      setCtx(payload.ctx);
      if (typeof payload.count === "number") setCount(payload.count);
      // Ce que le relais vient de créer lui-même ne doit pas lui revenir comme « nouveau ».
      // (un signal, un appel à l'aide, ou un message devenu situation en l'envoyant à l'État).
      if (payload.action === "signal" || payload.action === "help") {
        try {
          const own = await (await fetch(`/api/plateforme/guichet-whatsapp?quai=${encodeURIComponent(quai)}${sinceQuery()}`, { cache: "no-store" })).json();
          if (own.newest?.key) seenRef.current.add(own.newest.key);
          if (own.newest?.sig) seenRef.current.add(own.newest.sig);
        } catch {
          // sans gravité
        }
      }
      if (payload.action && ACTION_DONE[payload.action]) { setDone((d) => [ACTION_DONE[payload.action], ...d].slice(0, 4)); onEvent?.(ACTION_DONE[payload.action]); }
      setMessages((m) => [...m, ...toMessages(payload.replies as WaOut[])]);
      // Fini avec ce message : le suivant du quai arrive tout seul.
      if (payload.action) actedRef.current = true;
      if (payload.ctx?.step === "menu" && pendingRef.current.length) window.setTimeout(deliverNext, 900);
    } catch (error) {
      setMessages((m) => [...m, { id: id(), from: "them", text: `⚠️ ${error instanceof Error ? error.message : "Envoi impossible."}` }]);
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  }

  const name = quais.find((q) => q.id === quai)?.name ?? "";

  const phone = (
    <WaPhone
      title="Guichet"
      subtitle={`Relais de ${name}`}
      avatar="M"
      messages={messages}
      onSend={send}
      busy={busy}
      quick={QUICK}
      voiceSample={VOICE[ctx.step] ?? "Voir la suivante"}
    />
  );
  if (compact) return <div data-visite="telephone-relais">{phone}</div>;

  return (
    <div className={t.terrainGrid} data-visite="telephone-relais">
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label className={s.note} htmlFor="relais-quai" style={{ display: "flex", flexDirection: "column", gap: 6, margin: 0 }}>
          <span style={{ fontWeight: 600, color: "#042442" }}>Le relais de quel quai ?</span>
          <select id="relais-quai" value={quai} onChange={(e) => setQuai(e.target.value)} style={{ minHeight: 48, borderRadius: 12, border: "1px solid #DCE3EA", padding: "0 12px", font: "500 16px var(--font-ui)", background: "#fff", color: "#042442" }}>
            {quais.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
          </select>
        </label>
        <WaPhone
          title="Guichet"
          subtitle={`Relais de ${name}`}
          avatar="M"
          messages={messages}
          onSend={send}
          busy={busy}
              quick={QUICK}
          voiceSample={VOICE[ctx.step] ?? "Voir la suivante"}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section className={s.card}>
          <h2 className={s.cardTitle}>Le Guichet, sans ouvrir de site</h2>
          <p className={s.cardSub}>Le relais reçoit ce qui arrive sur son quai, directement sur WhatsApp. Il touche un bouton, un chiffre, ou envoie un message vocal. Rien à installer, rien à apprendre.</p>
          <div className={s.list}>
            <Point text="Les mêmes trois gestes que sur l'écran : Répondre, Envoyer à l'État, C'est réglé." />
            <Point text="Des phrases toutes prêtes : on touche un chiffre, on n'écrit pas." />
            <Point text="Messages écrits, vocaux (touchez ▶ pour écouter), photos et fichiers." />
            <Point text="Bloqué ? « Appeler l'équipe » : Mbàmbulaan rappelle." />
          </div>
        </section>
        <section className={`${s.card} ${s.cardNight}`}>
          <h2 className={s.cardTitle}>Ce qui vient de se passer</h2>
          {done.length === 0 ? (
            <p className={`${s.cardSub} ${s.cardSubDark}`}>Touchez « Voir la suivante », puis un des trois boutons. Chaque geste arrive au même endroit que sur l&apos;écran du Guichet.</p>
          ) : (
            <div className={s.list}>
              {done.map((d, i) => (
                <div key={`${d}-${i}`} className={`${s.item} ${s.itemDark}`} style={{ padding: "10px 0", alignItems: "center" }}>
                  <Check size={18} color="#5CCB8F" style={{ flex: "none" }} />
                  <span className={s.itemTitle} style={{ color: "#fff" }}>{d}</span>
                </div>
              ))}
            </div>
          )}
          <Link href={`/espace/hub?quai=${quai}`} className={s.note} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#9FD6F2", fontWeight: 600, marginTop: 12 }}>
            Voir le Guichet de {name}{count !== null ? ` (${count} à faire)` : ""} <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}

function Point({ text }: { text: string }) {
  return (
    <div className={s.item} style={{ padding: "8px 0", alignItems: "flex-start" }}>
      <Check size={18} color="#1A7346" style={{ flex: "none", marginTop: 2 }} />
      <span className={s.itemTitle} style={{ fontWeight: 500 }}>{text}</span>
    </div>
  );
}
