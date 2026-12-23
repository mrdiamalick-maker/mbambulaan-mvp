"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, ArrowRight, Check, Loader2, MessageCircle, RefreshCw, X } from "lucide-react";
import s from "./pf.module.css";
import Link from "next/link";
import type { HubLive as HubLiveData, RelationView } from "@/domain/plateforme-live";

const POLL_MS = 4000;

function useHubLive(initial: HubLiveData) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/plateforme/hub", { cache: "no-store" });
      if (response.ok) setData(await response.json());
    } catch {
      // réseau momentanément indisponible : on garde l'affichage courant
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(load, POLL_MS);
    // Tous les blocs de la page partagent la même donnée : une action faite
    // dans l'un met les autres à jour immédiatement.
    const onUpdate = (event: Event) => setData((event as CustomEvent<HubLiveData>).detail);
    window.addEventListener("mb-hub-update", onUpdate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("mb-hub-update", onUpdate);
    };
  }, [load]);

  const act = useCallback(async (action: string, matchId?: string) => {
    setBusy(matchId ?? action);
    setError(null);
    try {
      const response = await fetch("/api/plateforme/hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, matchId })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Action impossible.");
      setData(payload);
      window.dispatchEvent(new CustomEvent("mb-hub-update", { detail: payload }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setBusy(null);
    }
  }, []);

  return { data, busy, error, act };
}

function time(value: string) {
  return new Date(value).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

const COORD_LABEL: Record<string, string> = { proposee: "Proposée aux deux acteurs", connectee: "Acteurs connectés", terminee: "Terminée", echouee: "Refusée" };
const COORD_TONE: Record<string, string> = { proposee: s.pNeutral, connectee: s.pStable, terminee: s.pStable, echouee: s.pCritique };

export function HubCounters({ initial }: { initial: HubLiveData }) {
  const { data } = useHubLive(initial);
  const c = data.counts;
  const items = [
    { label: "Remontées reçues", value: c.voices, detail: "Appels, relais, postes de quai, messages" },
    { label: "Situations ouvertes", value: c.openSituations, detail: "Suivies jusqu'au résultat" },
    { label: "Besoins actifs", value: c.needs, detail: `${c.offers} capacité${c.offers > 1 ? "s" : ""} disponible${c.offers > 1 ? "s" : ""} dans le réseau` },
    { label: "Besoins à traiter", value: c.toProcess, detail: `${c.coordinations} déjà lancée${c.coordinations > 1 ? "s" : ""}`, blue: true }
  ];
  return (
    <div className={`${s.grid} ${s.g4}`}>
      {items.map((item) => (
        <div key={item.label} className={`${s.card} ${item.blue ? s.cardBlue : ""}`} style={{ gap: 6 }}>
          <span className={s.statLabel} style={{ color: item.blue ? "#9FD6F2" : "#69727D" }}>{item.label}</span>
          <span className={s.statValue}>{item.value}</span>
          <span className={`${s.statDetail} ${item.blue ? s.statDetailDark : ""}`}>{item.detail}</span>
        </div>
      ))}
    </div>
  );
}

export function HubFeed({ initial, limit = 12 }: { initial: HubLiveData; limit?: number }) {
  const { data } = useHubLive(initial);
  return (
    <section className={`${s.card} ${s.cardNight}`}>
      <div className={s.cardHead}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <h2 className={s.cardTitle}>Flux entrant</h2>
          <p className={`${s.cardSub} ${s.cardSubDark}`}>WhatsApp, postes de quai, relais terrain et téléphone, du plus récent au plus ancien.</p>
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "600 12.5px var(--font-ui)", color: "#5CCB8F" }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: "#5CCB8F" }} /> Actualisé en continu
        </span>
      </div>
      <div className={s.list} aria-live="polite">
        {data.feed.slice(0, limit).map((item) => (
          <div key={item.id} className={`${s.item} ${s.itemDark}`}>
            <span className={s.iconBox} style={{ background: item.live ? "#009BD1" : "#0D3560", color: item.live ? "#042442" : "#9FD6F2" }}>
              <MessageCircle size={18} />
            </span>
            <div className={s.itemBody}>
              <span className={s.itemTitle}>{item.title}</span>
              <span className={`${s.itemMeta} ${s.itemMetaDark}`}>
                {item.kind} · {item.channel} · {item.territory} · {item.actor}
              </span>
              {item.live && <span className={`${s.itemMeta} ${s.itemMetaDark}`}>{item.detail}</span>}
              {item.situationId ? (
                <Link href={`/espace/hub/situations/${item.situationId}`} className={`${s.link} ${s.linkDark}`} style={{ fontSize: 13 }}>Voir la situation suivie</Link>
              ) : (
                <Link href={item.href} className={`${s.btn} ${s.btnSky}`} style={{ minHeight: 36, padding: "0 12px", fontSize: 13, alignSelf: "flex-start" }}>Traiter <ArrowRight size={14} /></Link>
              )}
            </div>
            <span className={`${s.itemMeta} ${s.itemMetaDark}`} style={{ whiteSpace: "nowrap" }}>{time(item.at)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HubRelations({ initial, compact }: { initial: HubLiveData; compact?: boolean }) {
  const { data, busy, error, act } = useHubLive(initial);
  const [all, setAll] = useState(false);
  // Les propositions à valider d'abord ; au-delà de six, la suite se déplie.
  const ordered = [...data.relations].sort((a, b) => Number(b.status === "propose" && !b.coordination) - Number(a.status === "propose" && !a.coordination));
  const relations = compact ? ordered.slice(0, 4) : all ? ordered : ordered.slice(0, 6);
  const hidden = compact ? 0 : ordered.length - relations.length;
  return (
    <section className={s.card}>
      <div className={s.cardHead}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <h2 className={s.cardTitle}>Besoins et capacités</h2>
          <p className={s.cardSub}>Le moteur propose, un coordinateur valide avant tout contact.</p>
        </div>
        <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={() => act("refresh")} disabled={busy !== null}>
          {busy === "refresh" ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Chercher des correspondances
        </button>
      </div>
      {error && <p className={s.note} style={{ color: "#C0362C" }}>{error}</p>}
      {relations.length === 0 ? (
        <div className={s.empty}>
          Aucun besoin à traiter pour le moment. Envoyez un besoin et une offre compatibles depuis Mbàmbulaan Terrain, puis cherchez des correspondances.
        </div>
      ) : (
        <div className={s.list}>
          {relations.map((r) => (
            <RelationRow key={r.id} relation={r} busy={busy === r.id} onConnect={() => act("connect", r.id)} onReject={() => act("reject", r.id)} />
          ))}
          {hidden > 0 && (
            <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={() => setAll(true)}>Voir les {hidden} autres</button>
          )}
        </div>
      )}
    </section>
  );
}

function RelationRow({ relation: r, busy, onConnect, onReject }: { relation: RelationView; busy: boolean; onConnect: () => void; onReject: () => void }) {
  const pending = r.status === "propose" && !r.coordination;
  return (
    <div className={s.item} style={{ flexWrap: "wrap" }}>
      <span className={s.iconBox}><ArrowLeftRight size={18} /></span>
      <div className={s.itemBody} style={{ minWidth: 240 }}>
        <span className={s.itemTitle}>
          {r.need.actor} cherche {r.need.subject} · {r.offer.actor} propose {r.offer.subject}
        </span>
        <span className={s.itemMeta}>{r.category} · {r.territory} · priorité {r.priority}</span>
        <span className={s.itemMeta}>{r.reasons.join(" ")}</span>
        {r.warnings.length > 0 && <span className={s.itemMeta} style={{ color: "#985A00" }}>{r.warnings.join(" ")}</span>}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {r.coordination ? (
          <span className={`${s.pill} ${COORD_TONE[r.coordination.status] ?? s.pGrey}`}>{COORD_LABEL[r.coordination.status] ?? r.coordination.status}</span>
        ) : r.status === "rejete" ? (
          <span className={`${s.pill} ${s.pGrey}`}>Écartée</span>
        ) : null}
        {pending && (
          <>
            <button type="button" className={`${s.btn} ${s.btnBlue}`} onClick={onConnect} disabled={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Mettre en relation
            </button>
            <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={onReject} disabled={busy} aria-label="Écarter cette proposition">
              <X size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function HubNeedsOffers({ initial }: { initial: HubLiveData }) {
  const { data } = useHubLive(initial);
  const [all, setAll] = useState(false);
  const column = (title: string, list: HubLiveData["needs"], empty: string) => {
    const rows = all ? list : list.slice(0, 5);
    return (
    <section className={s.card}>
      <h2 className={s.cardTitle}>{title}</h2>
      {rows.length === 0 ? (
        <div className={s.empty}>{empty}</div>
      ) : (
        <div className={s.list}>
          {rows.map((row) => (
            <div key={row.id} className={s.item}>
              <div className={s.itemBody}>
                <span className={s.itemTitle}>{row.subject}</span>
                <span className={s.itemMeta}>{row.actor} · {row.territory} · {time(row.createdAt)}</span>
              </div>
            </div>
          ))}
          {list.length > rows.length && (
            <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={() => setAll(true)}>Voir les {list.length - rows.length} autres</button>
          )}
        </div>
      )}
    </section>
    );
  };
  return (
    <div className={`${s.grid} ${s.g2}`}>
      {column("Besoins actifs", data.needs, "Aucun besoin actif.")}
      {column("Offres actives", data.offers, "Aucune offre active.")}
    </div>
  );
}
