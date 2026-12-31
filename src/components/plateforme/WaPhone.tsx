"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, BatteryMedium, Camera, CheckCheck, Mic, MoreVertical, Paperclip, Phone, Play, Reply, SendHorizontal, Signal, Smile, Square, Video, Volume2, Wifi } from "lucide-react";
import w from "./whatsapp.module.css";

// Un téléphone de démonstration qui ressemble à une discussion WhatsApp :
// bulles, coches, boutons de réponse, messages vocaux. Rien n'est envoyé à
// WhatsApp : la démonstration passe par le même moteur que la vraie ligne.

export interface WaMessage {
  id: string;
  from: "me" | "them";
  text: string;
  at?: string;
  voice?: boolean;
  buttons?: string[];
}

interface Props {
  title: string;
  subtitle: string;
  avatar: string;
  messages: WaMessage[];
  onSend: (text: string, voice?: boolean) => void;
  busy?: boolean;
  quick?: string[];
  empty?: ReactNode;
  voiceSample?: string; // utilisé si le téléphone ne sait pas transcrire la voix
  listen?: boolean; // bouton « Écouter » sur les messages reçus
}

// *gras* et _italique_, comme dans WhatsApp.
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n]+_)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^\*[^*]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : /^_[^_]+_$/.test(part) ? <em key={i} style={{ color: "#54656f" }}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>
      )}
    </>
  );
}

const clean = (text: string) => text.replace(/[*_]/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/\s+/g, " ").trim();

function hhmm(at?: string) {
  const d = at ? new Date(at) : new Date();
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function Listen({ text }: { text: string }) {
  const [on, setOn] = useState(false);
  if (typeof window !== "undefined" && !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      className={w.listen}
      onClick={() => {
        const synth = window.speechSynthesis;
        if (on) { synth.cancel(); setOn(false); return; }
        synth.cancel();
        const u = new SpeechSynthesisUtterance(clean(text));
        u.lang = "fr-FR";
        u.rate = 0.92;
        u.onend = () => setOn(false);
        u.onerror = () => setOn(false);
        setOn(true);
        synth.speak(u);
      }}
    >
      {on ? <Square size={12} /> : <Volume2 size={14} />} {on ? "Arrêter" : "Écouter"}
    </button>
  );
}

const WAVE = [6, 12, 18, 10, 22, 14, 8, 20, 16, 9, 24, 12, 7, 18, 11, 21, 15, 8, 13, 19, 10, 6, 16, 12];

type Recognition = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; stop: () => void; abort: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null };

export function WaPhone({ title, subtitle, avatar, messages, onSend, busy, quick, empty, voiceSample, listen }: Props) {
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<Recognition | null>(null);
  const heard = useRef("");

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, busy]);

  useEffect(() => {
    if (!recording) return;
    setSeconds(0);
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  // Les boutons restent actifs sur les derniers messages reçus, jusqu'à la réponse.
  const lastMine = messages.map((m) => m.from).lastIndexOf("me");
  const live = new Set(messages.slice(lastMine + 1).map((m) => m.id));

  function sendText() {
    const value = text.trim();
    if (!value || busy) return;
    setText("");
    onSend(value);
  }

  function startVoice() {
    setHint(null);
    const Ctor = (window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition;
    if (!Ctor) {
      if (voiceSample) { onSend(voiceSample, true); setHint("Ce navigateur ne transcrit pas la voix : voici un exemple de message vocal."); }
      else setHint("Le message vocal marche sur Chrome. Sinon, écrivez.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    heard.current = "";
    rec.onresult = (e) => { heard.current = Array.from(e.results).map((r) => r[0]?.transcript ?? "").join(" ").trim(); };
    rec.onerror = () => { setRecording(false); setHint(voiceSample ? "Micro indisponible : voici un exemple de message vocal." : "Micro indisponible. Écrivez votre message."); if (voiceSample) onSend(voiceSample, true); };
    rec.onend = () => {
      setRecording(false);
      if (heard.current) onSend(heard.current, true);
    };
    recRef.current = rec;
    setRecording(true);
    try { rec.start(); } catch { setRecording(false); }
  }

  function stopVoice() {
    recRef.current?.stop();
  }

  return (
    <div className={w.wa}>
      <div className={w.screen}>
        <div className={w.status} aria-hidden="true"><span>{hhmm()}</span><span className={w.statusIcons}><Signal size={14} /><Wifi size={14} /><BatteryMedium size={18} /></span></div>
        <div className={w.head}>
          <span className={w.back} aria-hidden="true"><ArrowLeft size={22} /></span>
          <span className={w.avatar} aria-hidden="true">{avatar}</span>
          <span className={w.who}>
            <span className={w.name}>{title}</span>
            <span className={w.sub}>{busy ? "écrit…" : subtitle}</span>
          </span>
          <span className={w.headIcons} aria-hidden="true"><Video size={21} /><Phone size={19} /><MoreVertical size={20} /></span>
        </div>

        <div className={w.body} ref={bodyRef} aria-live="polite">
          <span className={w.day}>Aujourd&apos;hui</span>
          <span className={w.notice}>Démonstration : aucun message n&apos;est réellement envoyé.</span>
          {messages.length === 0 && empty}
          {messages.map((m) => (
            <div key={m.id} className={`${w.row} ${m.from === "me" ? w.rowOut : w.rowIn}`}>
              <div className={`${w.msg} ${m.from === "me" ? w.out : w.in}`}>
                {m.voice ? (
                  <>
                    <span className={w.voice}>
                      <span className={w.voicePlay}><Play size={16} fill="#fff" /></span>
                      <span className={w.wave} aria-hidden="true">{WAVE.map((h, i) => <i key={i} style={{ height: h }} />)}</span>
                      <span className={w.voiceTime}>0:{String(Math.min(59, Math.max(3, Math.round(m.text.length / 9)))).padStart(2, "0")}</span>
                    </span>
                    <span className={w.transcript}>« {m.text} »</span>
                  </>
                ) : (
                  <Rich text={m.text} />
                )}
                <span className={w.meta}>{hhmm(m.at)}{m.from === "me" && <CheckCheck size={15} className={w.ticks} />}</span>
                {listen && m.from === "them" && <div><Listen text={m.text} /></div>}
              </div>
              {m.buttons && m.buttons.length > 0 && (
                <div className={w.btns}>
                  {m.buttons.map((b) => (
                    <button key={b} type="button" className={w.btn} disabled={busy || !live.has(m.id)} onClick={() => onSend(b)}>
                      <Reply size={16} /> {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {busy && <span className={w.typing} aria-label="Mbàmbulaan écrit"><i /><i /><i /></span>}
        </div>

        {quick && quick.length > 0 && (
          <div className={w.quick}>
            {quick.map((q) => <button key={q} type="button" className={w.quickBtn} onClick={() => onSend(q)} disabled={busy}>{q}</button>)}
          </div>
        )}
        {hint && <div className={w.hint}>{hint}</div>}
        <form className={w.bar} onSubmit={(e) => { e.preventDefault(); sendText(); }}>
          {recording ? (
            <span className={w.recording}><span className={w.recDot} /> 0:{String(seconds).padStart(2, "0")} · Parlez, puis touchez ■</span>
          ) : (
            <span className={w.field}>
              <Smile size={22} aria-hidden="true" />
              <label htmlFor="wa-input" className={w.srOnly}>Message</label>
              <input id="wa-input" className={w.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Message" autoComplete="off" maxLength={1000} />
              <Paperclip size={20} aria-hidden="true" />
              {!text && <Camera size={20} aria-hidden="true" />}
            </span>
          )}
          {text.trim() ? (
            <button type="submit" className={w.round} aria-label="Envoyer" disabled={busy}><SendHorizontal size={21} /></button>
          ) : recording ? (
            <button type="button" className={w.round} aria-label="Envoyer le message vocal" onClick={stopVoice}><Square size={18} fill="#fff" /></button>
          ) : (
            <button type="button" className={w.round} aria-label="Message vocal" onClick={startVoice} disabled={busy}><Mic size={22} /></button>
          )}
        </form>
      </div>
    </div>
  );
}
