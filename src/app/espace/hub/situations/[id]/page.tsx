import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, PriorityPill, pf } from "@/components/plateforme/ui";
import { SituationActions } from "@/components/plateforme/SituationActions";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { hubCounts } from "@/domain/plateforme-live";
import { decisionLabel, formatDate, situationStatusLabels, situationTrace, territoryName } from "@/domain/plateforme";
import { availableAction } from "@/domain/rules";
import { STATE_DECISION_PREFIX } from "@/domain/suivi";

export const dynamic = "force-dynamic";

export default async function HubSituationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSpace("hub", `/espace/hub/situations/${id}`);
  const state = await getState();
  const trace = situationTrace(state, id);
  if (!trace) redirect("/espace/hub/situations?introuvable=1");
  const { situation, steps } = trace;
  const decisions = state.decisions.filter((d) => d.situationId === id);
  const escalated = decisions.some((d) => d.type === "escalader");
  const stateDecided = decisions.some((d) => d.rationale.startsWith(STATE_DECISION_PREFIX));
  const informed = situation.history.some((h) => h.label === "inform_actor");
  const CHANNEL_WORD: Record<string, string> = { telephone: "appel", terrain: "le relais", poste_quai: "le poste de quai", espace_public: "le site", whatsapp_structure: "message" };
  const origin = state.signals.find((sg) => situation.signalIds.includes(sg.id));
  const channel = origin ? CHANNEL_WORD[origin.channel] : undefined;

  return (
    <Shell space="hub" active="situations" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <Link href="/espace/hub/situations" className={pf.link}><ArrowLeft size={16} /> Toutes les situations</Link>
        <PageHead
          over={`${situation.reference} · ${territoryName(state, situation.territoryId)}`}
          title={situation.title}
          lead={situation.description}
          aside={<span style={{ display: "flex", gap: 8 }}><Pill tone="grey">{situationStatusLabels[situation.status] ?? situation.status}</Pill><PriorityPill priority={situation.priority} /></span>}
        />
        <div className={`${pf.split} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Où en est-on ?">
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className={pf.statLabel}>Prochaine étape</span>
                <span style={{ font: "400 15px/22px var(--font-ui)" }}>{situation.nextStep}</span>
              </div>
              {situation.waitingReason && situation.status === "attente" && <span className={pf.small}>En attente : {situation.waitingReason}</span>}
              {situation.result && <span className={pf.small} style={{ color: "#1A7346" }}>Résultat : {situation.result}</span>}
            </Card>
            <Card title="Décisions" sub={decisions.length ? undefined : "Aucune décision enregistrée."}>
              <div className={pf.list}>
                {decisions.map((d) => (
                  <div key={d.id} className={pf.item}>
                    <div className={pf.itemBody}>
                      <span className={pf.itemTitle}>{d.type === "escalader" ? "Transmise à l'État" : d.rationale.startsWith(STATE_DECISION_PREFIX) ? `État · ${decisionLabel(d.type)}` : decisionLabel(d.type)}</span>
                      <span className={pf.itemMeta}>{d.rationale.replace(STATE_DECISION_PREFIX, "")} · {formatDate(d.decidedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="La chaîne" sub="Du signal d'origine à aujourd'hui.">
              <div className={pf.list}>
                {steps.map((step, index) => (
                  <div key={`${step.kind}-${index}`} className={pf.item}>
                    <div className={pf.itemBody}>
                      <span className={pf.over}>{step.label}</span>
                      <span className={pf.itemTitle}>{step.title}</span>
                      <span className={pf.itemMeta}>{step.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <SituationActions situationId={situation.id} nextAction={availableAction(situation.status)} status={situation.status} escalated={escalated} stateDecided={stateDecided} informed={informed} channel={channel} />
        </div>
      </div>
    </Shell>
  );
}
