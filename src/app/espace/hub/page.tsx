import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { InformButton, PublicTakenButton } from "@/components/plateforme/HubCapture";
import { AutoRefresh, ConnectButton } from "@/components/plateforme/SuiviActions";
import { getPendingPublicRequests } from "@/server/public-repository";
import { listServiceOrders } from "@/server/services-repository";
import { SUIVI_STAGES, suiviBoard, type SuiviItem, type SuiviStage } from "@/domain/suivi-coordination";
import u from "./suivi.module.css";

export const dynamic = "force-dynamic";

// Le Suivi : l'unique écran de travail de la Coordination. Quatre étapes,
// une liste, un bouton par carte. Pensé pour un agent peu à l'aise avec le
// numérique : on commence toujours par « À traiter ».

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function HubSuivi({ searchParams }: { searchParams: Promise<{ etape?: string; tout?: string; anciens?: string }> }) {
  const ctx = await requireSpace("hub", "/espace/hub");
  const state = await getState();
  const params = await searchParams;
  const asked = params.etape as SuiviStage | undefined;
  const showAll = params.tout === "1";
  const showOld = params.anciens === "1";
  const board = suiviBoard(state);

  // Ce que le public a envoyé depuis le site : à lire aussi.
  let fromPublic: Awaited<ReturnType<typeof getPendingPublicRequests>> = [];
  try {
    fromPublic = await getPendingPublicRequests();
  } catch {
    fromPublic = [];
  }
  let servicesToConfirm = 0;
  try {
    servicesToConfirm = (await listServiceOrders()).filter((o) => o.status === "recue").length;
  } catch {
    servicesToConfirm = 0;
  }
  const publicItems: SuiviItem[] = fromPublic.map((r) => ({
    id: `pub-${r.id}`,
    stage: "traiter",
    type: "Reçu par le site",
    title: r.description.length > 140 ? `${r.description.slice(0, 140)}…` : r.description,
    meta: [r.territory, r.contactName && r.contactName !== "Anonyme" ? r.contactName : "", r.phone || r.email || "", r.reference].filter(Boolean).join(" · "),
    at: r.createdAt,
    urgent: false
  }));
  const stages = { ...board.stages, traiter: [...publicItems, ...board.stages.traiter] };
  const counts = { ...board.counts, traiter: board.counts.traiter + publicItems.length };
  const stage: SuiviStage = asked && SUIVI_STAGES.some((s) => s.key === asked) ? asked : "traiter";
  const current = SUIVI_STAGES.find((s) => s.key === stage)!;
  const PAGE = 15;
  const pool = stage === "traiter" && showOld ? board.older : stages[stage];
  const list = showAll || showOld ? pool : pool.slice(0, PAGE);
  const hidden = pool.length - list.length;
  const base = stage === "traiter" ? "/espace/hub" : `/espace/hub?etape=${stage}`;

  return (
    <Shell space="hub" active="tour" ctx={ctx} counts={{ tour: counts.traiter, services: servicesToConfirm }}>
      {stage === "traiter" && <AutoRefresh />}
      <div className={pf.page}>
        <header className={u.head}>
          <div>
            <span className={pf.over}>Mbàmbulaan Coordination</span>
            <h1 className={u.title}>Suivi</h1>
            <p className={u.lead}>Tout ce qui arrive du terrain, étape par étape. Commencez toujours par « À traiter ».</p>
          </div>
          <Link href="/espace/hub/capter" className={`${pf.btn} ${pf.btnLine}`}><PhoneCall size={18} /> Enregistrer un appel</Link>
        </header>

        <nav className={u.stages} aria-label="Étapes du suivi" data-visite="a-traiter">
          {SUIVI_STAGES.map((st, i) => (
            <Link key={st.key} href={st.key === "traiter" ? "/espace/hub" : `/espace/hub?etape=${st.key}`} className={`${u.stage} ${st.key === stage ? u.stageOn : ""}`} aria-current={st.key === stage ? "page" : undefined}>
              <span className={u.stageNum}>{i + 1}</span>
              <span className={u.stageText}>
                <span className={u.stageLabel}>{st.label}</span>
                <span className={u.stageChain}>{st.chain}</span>
              </span>
              <span className={u.stageCount}>{counts[st.key]}</span>
            </Link>
          ))}
        </nav>

        <section className={u.panel} aria-labelledby="etape-titre">
          <div className={u.panelHead}>
            <h2 id="etape-titre" className={u.panelTitle}>{showOld ? "Messages plus anciens à revoir" : current.label} <span>· {showOld ? board.older.length : counts[stage]}</span></h2>
            <p className={u.panelHelp}>{current.help}</p>
          </div>
          {list.length === 0 ? (
            <p className={u.empty}>Rien ici pour le moment.</p>
          ) : (
            <ul className={u.list}>
              {list.map((item) => (
                <li key={item.id} className={`${u.item} ${item.urgent ? u.urgent : ""}`}>
                  <div className={u.itemBody}>
                    <span className={u.itemType}>{item.type}{item.urgent ? " · urgent" : ""}</span>
                    <span className={u.itemTitle}>{item.title}</span>
                    <span className={u.itemMeta}>{item.meta}{item.at ? ` · ${fmt.format(new Date(item.at))}` : ""}</span>
                  </div>
                  <div className={u.itemAction}>
                    {item.id.startsWith("pub-") ? (
                      <PublicTakenButton id={item.id.slice(4)} big />
                    ) : item.action?.kind === "connect" ? (
                      <ConnectButton matchId={item.action.matchId} label={item.action.label} />
                    ) : item.action?.kind === "inform" ? (
                      <InformButton situationId={item.action.situationId} channel={item.action.channel} big label="J'ai prévenu" />
                    ) : item.action ? (
                      <Link href={item.action.href} className={`${pf.btn} ${stage === "traiter" ? pf.btnBlue : pf.btnLine}`}>{item.action.label} <ArrowRight size={16} /></Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {stage === "traiter" && !showOld && board.older.length > 0 && (
            <Link href="/espace/hub?anciens=1" className={pf.link} style={{ alignSelf: "flex-start" }}>{board.older.length} message{board.older.length > 1 ? "s" : ""} de plus de 7 jours, jamais ouvert{board.older.length > 1 ? "s" : ""} : à revoir <ArrowRight size={16} /></Link>
          )}
          {showOld && <Link href="/espace/hub" className={pf.link} style={{ alignSelf: "flex-start" }}>Revenir aux éléments du jour <ArrowRight size={16} /></Link>}
          {hidden > 0 && (
            <Link href={`${base}${base.includes("?") ? "&" : "?"}tout=1`} className={`${pf.btn} ${pf.btnLine}`} style={{ alignSelf: "flex-start" }}>Afficher les {hidden} autres</Link>
          )}
        </section>
      </div>
    </Shell>
  );
}
