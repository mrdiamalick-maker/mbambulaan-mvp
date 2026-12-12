"use client";

// Simulateur WhatsApp de démonstration — mandat de démonstration (hors
// cycle de sprint produit T01-T04, voir addendum IMPLEMENTATION_LOG.md).
// Objectif : présenter le parcours Terrain complet à des partenaires sans
// ligne WhatsApp Meta réelle connectée dans cet environnement. N'utilise
// PAS useProduct()/ProductProvider — volontairement : en persistance
// memoire_locale_demo, le localStorage de session humaine (P2.1-B.1,
// src/components/providers/ProductProvider.tsx) peut masquer les mises à
// jour serveur-globales que ce simulateur produit. Cette page lit/écrit
// exclusivement via /api/demo/whatsapp-simulate, toujours directement sur
// l'état serveur (getState()/dispatch()).
import { useCallback, useState } from "react";

interface ChatMessage {
  id: string;
  direction: "inbound" | "outbound";
  body: string;
  occurredAt: string;
}

interface Snapshot {
  conversation: { id: string; onboardingStage: string; optedOut: boolean; messages: ChatMessage[] } | null;
  actor: { id: string; name: string; role: string } | null;
  interactions: Array<{
    id: string;
    rawContent: string;
    processingStatus: string;
    intent: string;
    summary?: string;
    subject?: string;
    confidence?: string;
    needsHumanReview: boolean;
  }>;
  needs: Array<{ id: string; category: string; subject?: string; status: string }>;
  capacities: Array<{ id: string; category: string; subject?: string; status: string }>;
  matches: Array<{ id: string; status: string; priority: string; reasons: string[]; warnings: string[] }>;
  coordinations: Array<{ id: string; status: string; requesterResponse?: string; providerResponse?: string }>;
}

const PERSONAS = [
  { phone: "221700000097", label: "Awa — besoin de glace (Mbour)" },
  { phone: "221700000096", label: "Froid Mbour — capacité de glace (Mbour)" },
  { phone: "221700000095", label: "Ousmane — signal + confirmation (Mbour)" }
];

const QUICK_SCENARIOS: Record<string, string[]> = {
  "221700000097": ["Bonjour", "Awa", "2", "Mbour", "J'ai besoin de glace aujourd'hui à Mbour."],
  "221700000096": ["Bonjour", "Froid Mbour", "4", "Mbour", "Nous avons de la glace disponible aujourd'hui à Mbour."],
  "221700000095": ["Bonjour", "Ousmane", "4", "Mbour", "La machine à glace est en panne à Mbour."]
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "Requête impossible.");
  return payload as T;
}

export default function SimulateurWhatsappPage() {
  const [phone, setPhone] = useState(PERSONAS[0].phone);
  const [draft, setDraft] = useState("");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (target: string) => {
    try {
      const data = await fetchJson<Snapshot>(`/api/demo/whatsapp-simulate?channelAddress=${encodeURIComponent(target)}`);
      setSnapshot(data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Lecture impossible.");
    }
  }, []);

  const send = useCallback(
    async (text: string, target: string) => {
      if (!text.trim()) return;
      setBusy(true);
      try {
        await fetchJson(`/api/demo/whatsapp-simulate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channelAddress: target, message: text })
        });
        await refresh(target);
        setError("");
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Envoi impossible.");
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const runScenario = useCallback(
    async (target: string) => {
      const steps = QUICK_SCENARIOS[target];
      if (!steps) return;
      setBusy(true);
      try {
        for (const step of steps) {
          await fetchJson(`/api/demo/whatsapp-simulate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ channelAddress: target, message: step })
          });
        }
        await refresh(target);
        setError("");
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Scénario impossible.");
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const refreshMatches = useCallback(
    async (target: string) => {
      setBusy(true);
      try {
        await fetchJson(`/api/demo/whatsapp-simulate/refresh-matches`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channelAddress: target })
        });
        await refresh(target);
        setError("");
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Rafraîchissement impossible.");
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    void refresh(value);
  };

  return (
    <div className="shadcn-scope space-y-6 bg-background p-5 pb-16 lg:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#1d4468]">Démonstration — pas de ligne WhatsApp réelle</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Simulateur WhatsApp</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Reproduit exactement le traitement du webhook WhatsApp réel (réception, compréhension IA, création de besoin/capacité, mise en relation) sans
          identifiants Meta — utile pour une démonstration en salle, sans dépendre d&apos;internet. Limite connue : seuls les messages texte sont simulables
          ici (pas d&apos;envoi de vraie voix/image).
        </p>
        <p className="mt-2 max-w-3xl text-sm font-medium text-[#1d4468]">
          Pour revoir ces mêmes données dans l&apos;espace Terrain/Coordination, ouvrez-le dans un nouvel onglet de navigation privée (évite un cache de
          session local propre à ce navigateur).
        </p>
      </div>

      {error && <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#1d4468]/20 bg-card p-4">
          <h2 className="font-semibold">Contact simulé (téléphone WhatsApp)</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {PERSONAS.map((persona) => (
              <button
                key={persona.phone}
                onClick={() => handlePhoneChange(persona.phone)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  phone === persona.phone ? "border-[#1d4468] bg-[#1d4468] text-white" : "border-[#1d4468]/30 text-[#1d4468]"
                }`}
              >
                {persona.label}
              </button>
            ))}
          </div>
          <input
            value={phone}
            onChange={(event) => handlePhoneChange(event.target.value)}
            placeholder="Ou un autre numéro (ex. 221771234567)"
            className="mt-3 w-full rounded-md border px-3 py-2 text-sm"
          />

          {QUICK_SCENARIOS[phone] && (
            <button
              disabled={busy}
              onClick={() => void runScenario(phone)}
              className="mt-3 rounded-md bg-[#1d4468] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Lancer le scénario rapide (onboarding + message)
            </button>
          )}

          <div className="mt-4 h-72 overflow-y-auto rounded-md border bg-muted/30 p-3 text-sm">
            {(snapshot?.conversation?.messages ?? []).map((item) => (
              <div key={item.id} className={`mb-2 flex ${item.direction === "inbound" ? "justify-start" : "justify-end"}`}>
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 ${
                    item.direction === "inbound" ? "bg-white text-foreground" : "bg-[#1d4468] text-white"
                  }`}
                >
                  {item.body}
                </div>
              </div>
            ))}
            {!snapshot?.conversation && <p className="text-muted-foreground">Aucun message pour ce numéro pour le moment.</p>}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft, phone);
              setDraft("");
            }}
            className="mt-3 flex gap-2"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Message du contact simulé…"
              className="flex-1 rounded-md border px-3 py-2 text-sm"
              disabled={busy}
            />
            <button type="submit" disabled={busy} className="rounded-md bg-[#1d4468] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              Envoyer
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-[#1d4468]/20 bg-card p-4">
          <h2 className="font-semibold">Ce que voit l&apos;équipe Mbàmbulaan</h2>
          {!snapshot?.conversation && <p className="mt-3 text-sm text-muted-foreground">Envoyez un premier message pour voir apparaître les données.</p>}
          {snapshot?.conversation && (
            <div className="mt-3 space-y-4 text-sm">
              <p>
                Onboarding : <strong>{snapshot.conversation.onboardingStage}</strong>
                {snapshot.conversation.optedOut && <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs text-red-700">Arrêt demandé (STOP)</span>}
              </p>
              {snapshot.actor && (
                <p>
                  Acteur identifié : <strong>{snapshot.actor.name}</strong> ({snapshot.actor.role})
                </p>
              )}

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Interactions terrain</p>
                {snapshot.interactions.length === 0 && <p className="text-muted-foreground">Aucune pour l&apos;instant.</p>}
                <ul className="mt-1 space-y-2">
                  {snapshot.interactions.map((item) => (
                    <li key={item.id} className="rounded-md border p-2">
                      <p className="font-medium">{item.rawContent}</p>
                      <p className="text-xs text-muted-foreground">
                        Intention : {item.intent} · Statut : {item.processingStatus}
                        {item.confidence && ` · Confiance : ${item.confidence}`}
                        {item.needsHumanReview && <span className="ml-1 rounded bg-amber-100 px-1 text-amber-700">À confirmer/revoir</span>}
                      </p>
                      {item.summary && <p className="mt-1 text-xs">{item.summary}</p>}
                    </li>
                  ))}
                </ul>
              </div>

              {(snapshot.needs.length > 0 || snapshot.capacities.length > 0) && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Besoins / Capacités créés</p>
                  <ul className="mt-1 space-y-1">
                    {snapshot.needs.map((item) => (
                      <li key={item.id}>Besoin — {item.category} ({item.status}) {item.subject ?? ""}</li>
                    ))}
                    {snapshot.capacities.map((item) => (
                      <li key={item.id}>Capacité — {item.category} ({item.status}) {item.subject ?? ""}</li>
                    ))}
                  </ul>
                  {snapshot.needs.length > 0 && (
                    <button
                      disabled={busy}
                      onClick={() => void refreshMatches(phone)}
                      className="mt-2 rounded-md border border-[#1d4468] px-3 py-1.5 text-xs font-semibold text-[#1d4468] disabled:opacity-50"
                    >
                      Rafraîchir les candidats de mise en relation
                    </button>
                  )}
                </div>
              )}

              {snapshot.matches.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Mises en relation proposées</p>
                  <ul className="mt-1 space-y-1">
                    {snapshot.matches.map((item) => (
                      <li key={item.id}>
                        Match ({item.priority}) — {item.status}
                        {item.warnings.length > 0 && <span className="ml-1 text-amber-700">⚠ {item.warnings.join("; ")}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {snapshot.coordinations.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Coordinations</p>
                  <ul className="mt-1 space-y-1">
                    {snapshot.coordinations.map((item) => (
                      <li key={item.id}>
                        {item.status} — demandeur : {item.requesterResponse ?? "en attente"} / fournisseur : {item.providerResponse ?? "en attente"}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
