import Link from "next/link";
import { ArrowLeft, ArrowRight, PhoneCall } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { PublicTakenButton } from "@/components/plateforme/HubCapture";
import { AutoRefresh, ConnectButton } from "@/components/plateforme/SuiviActions";
import { GuichetActions } from "@/components/plateforme/GuichetActions";
import { getPendingPublicRequests } from "@/server/public-repository";
import { listServiceOrders } from "@/server/services-repository";
import { GUICHET_STAGES, guichetBoard, guichetQuais, type GuichetItem, type GuichetStage } from "@/domain/guichet";
import g from "@/components/plateforme/guichet.module.css";

export const dynamic = "force-dynamic";

// Le Guichet : là où arrive tout ce que le terrain fait remonter, et où on
// le traite. Liste à gauche, élément choisi à droite, trois gestes. Le même
// écran sert au relais d'un quai, au CLPA et à la Coordination : seul le
// périmètre change.

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const date = (at: string) => (at ? fmt.format(new Date(at)) : "");

type Params = { etape?: string; quai?: string; ouvrir?: string; tout?: string; anciens?: string };

export default async function Guichet({ searchParams }: { searchParams: Promise<Params> }) {
  const ctx = await requireSpace("hub", "/espace/hub");
  const state = await getState();
  const p = await searchParams;
  const board = guichetBoard(state);
  const quais = guichetQuais(state);
  const quai = quais.some((q) => q.id === p.quai) ? p.quai : undefined;
  const quaiName = quais.find((q) => q.id === quai)?.name;

  // Ce que le public a envoyé depuis le site : nouveau aussi.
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
  const publicItems: GuichetItem[] = fromPublic.map((r) => ({
    key: `site:${r.id}`, kind: "message", id: r.id, stage: "nouveau", type: "Reçu par le site", title: r.description.length > 120 ? `${r.description.slice(0, 120)}…` : r.description,
    territory: r.territory || "Quai non précisé", channel: "site", actor: [r.contactName && r.contactName !== "Anonyme" ? r.contactName : "", r.phone || r.email || ""].filter(Boolean).join(" · "),
    at: r.createdAt, urgent: false, said: r.description, status: `Référence ${r.reference}`, history: [{ label: "Reçu par le site", at: r.createdAt }],
    canTransmit: false, canSettle: false, transmitted: false, informed: false
  }));

  const inScope = (i: GuichetItem) => !quai || i.territoryId === quai || (!i.territoryId && i.territory === quaiName);
  const stages = {
    nouveau: [...publicItems, ...board.stages.nouveau].filter(inScope),
    cours: board.stages.cours.filter(inScope),
    regle: board.stages.regle.filter(inScope)
  } as Record<GuichetStage, GuichetItem[]>;
  const older = board.old.filter(inScope);
  const stage: GuichetStage = GUICHET_STAGES.some((s) => s.key === p.etape) ? (p.etape as GuichetStage) : "nouveau";
  const pool = stage === "nouveau" && p.anciens === "1" ? older : stages[stage];
  const PAGE = 20;
  const list = p.tout === "1" || p.anciens === "1" ? pool : pool.slice(0, PAGE);
  const hidden = pool.length - list.length;
  const selected = p.ouvrir ? [...publicItems, ...board.all].find((i) => i.key === p.ouvrir) : undefined;

  const link = (over: Partial<Params>) => {
    const q = new URLSearchParams();
    const next = { etape: stage === "nouveau" ? undefined : stage, quai, ...over };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/espace/hub?${s}` : "/espace/hub";
  };
  const counts = { nouveau: stages.nouveau.length, cours: stages.cours.length, regle: stages.regle.length };
  const toInform = stages.regle.filter((i) => i.kind === "situation" && !i.informed).length;

  return (
    <Shell space="hub" active="guichet" ctx={ctx} counts={{ guichet: counts.nouveau, services: servicesToConfirm }}>
      {stage === "nouveau" && !selected && <AutoRefresh />}
      <div className={pf.page}>
        <header className={g.head}>
          <div>
            <span className={pf.over}>Mbàmbulaan · {quaiName ? `Guichet de ${quaiName}` : "Guichet de tout le littoral"}</span>
            <h1 className={g.title}>Le Guichet</h1>
            <p className={g.lead}>Tout ce que le terrain fait remonter arrive ici. On ouvre, on lit, puis on répond, on transmet ou on règle.</p>
          </div>
          <div className={g.headActions}>
            <form action="/espace/hub" className={g.scope}>
              {stage !== "nouveau" && <input type="hidden" name="etape" value={stage} />}
              <label className={g.scopeLabel}>
                Vue
                <select name="quai" defaultValue={quai ?? ""} className={g.select}>
                  <option value="">Tout le littoral (Coordination)</option>
                  {quais.map((q) => <option key={q.id} value={q.id}>Guichet de {q.name}</option>)}
                </select>
              </label>
              <button type="submit" className={`${pf.btn} ${pf.btnLine}`}>Afficher</button>
            </form>
            <Link href="/espace/hub/capter" className={`${pf.btn} ${pf.btnLine}`}><PhoneCall size={18} /> Enregistrer un appel</Link>
          </div>
        </header>

        <nav className={g.stages} aria-label="Étapes du Guichet" data-visite="guichet">
          {GUICHET_STAGES.map((st, i) => (
            <Link key={st.key} href={link({ etape: st.key === "nouveau" ? undefined : st.key, ouvrir: undefined })} className={`${g.stage} ${st.key === stage ? g.stageOn : ""}`} aria-current={st.key === stage ? "page" : undefined}>
              <span className={g.stageNum}>{i + 1}</span>
              <span className={g.stageLabel}>{st.label}</span>
              <span className={g.stageCount}>{counts[st.key]}</span>
            </Link>
          ))}
        </nav>
        {(servicesToConfirm > 0 || toInform > 0) && (
          <p className={g.notice}>
            {toInform > 0 && <Link href={link({ etape: "regle", ouvrir: undefined })}>{toInform} personne{toInform > 1 ? "s" : ""} à prévenir</Link>}
            {toInform > 0 && servicesToConfirm > 0 && " · "}
            {servicesToConfirm > 0 && <Link href="/espace/hub/services">{servicesToConfirm} demande{servicesToConfirm > 1 ? "s" : ""} de service à confirmer</Link>}
          </p>
        )}

        <div className={`${g.split} ${selected ? g.splitOpen : ""}`}>
          <section className={g.list} aria-label={`${GUICHET_STAGES.find((s) => s.key === stage)!.label} · ${pool.length}`}>
            <p className={g.help}>{p.anciens === "1" ? "Messages de plus de 7 jours, jamais ouverts." : GUICHET_STAGES.find((s) => s.key === stage)!.help}</p>
            {list.length === 0 ? (
              <p className={g.empty}>Rien ici pour le moment.</p>
            ) : (
              <ul className={g.items}>
                {list.map((item) => (
                  <li key={item.key}>
                    <Link href={link({ ouvrir: item.key, tout: p.tout, anciens: p.anciens })} className={`${g.item} ${item.urgent ? g.urgent : ""} ${selected?.key === item.key ? g.itemOn : ""}`} aria-current={selected?.key === item.key ? "true" : undefined}>
                      <span className={g.itemType}>{item.type}{item.urgent ? " · urgent" : ""}</span>
                      <span className={g.itemTitle}>{item.title}</span>
                      <span className={g.itemMeta}>{[item.territory, item.channel, date(item.at)].filter(Boolean).join(" · ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {stage === "nouveau" && p.anciens !== "1" && older.length > 0 && (
              <Link href={link({ anciens: "1", ouvrir: undefined })} className={pf.link}>{older.length} message{older.length > 1 ? "s" : ""} de plus de 7 jours à revoir <ArrowRight size={16} /></Link>
            )}
            {p.anciens === "1" && <Link href={link({ anciens: undefined, ouvrir: undefined })} className={pf.link}>Revenir aux nouveaux <ArrowRight size={16} /></Link>}
            {hidden > 0 && <Link href={link({ tout: "1", ouvrir: undefined })} className={`${pf.btn} ${pf.btnLine}`}>Afficher les {hidden} autres</Link>}
          </section>

          <section className={g.detail} aria-label="Élément ouvert">
            {selected ? (
              <article className={g.card}>
                <Link href={link({ ouvrir: undefined, tout: p.tout, anciens: p.anciens })} className={`${pf.link} ${g.back}`}><ArrowLeft size={16} /> Retour à la liste</Link>
                <span className={g.itemType}>{selected.type}{selected.urgent ? " · urgent" : ""}</span>
                <h2 className={g.cardTitle}>{selected.title}</h2>
                <dl className={g.facts}>
                  <div><dt>Quai</dt><dd>{selected.territory || "Non précisé"}</dd></div>
                  <div><dt>Canal</dt><dd>{selected.channel}</dd></div>
                  {selected.actor && <div><dt>Qui</dt><dd>{selected.actor}</dd></div>}
                  {selected.status && <div><dt>Où on en est</dt><dd>{selected.status}</dd></div>}
                </dl>
                {selected.said && (
                  <blockquote className={g.said}>
                    <span>Ce qui a été dit</span>
                    {selected.said}
                  </blockquote>
                )}
                {selected.transmitted && <p className={g.badge}>Transmis à l&apos;État{selected.decided ? ` · décision : ${selected.decided}` : " · en attente de sa décision"}</p>}
                {selected.result && <p className={g.badgeOk}>Résultat : {selected.result}</p>}

                {selected.kind === "relation" ? (
                  <div className={g.actions}><ConnectButton matchId={selected.id} label="Mettre en relation" /></div>
                ) : selected.key.startsWith("site:") ? (
                  <div className={g.actions}><PublicTakenButton id={selected.id} big /></div>
                ) : (
                  <GuichetActions
                    itemKey={selected.key}
                    canReply={Boolean(selected.replyTo)}
                    canTransmit={selected.canTransmit}
                    canSettle={selected.canSettle}
                    needsInform={selected.stage === "regle" && selected.kind === "situation" && !selected.informed}
                    situationId={selected.situationId}
                    territoryId={selected.territoryId}
                    channel={selected.channel}
                  />
                )}

                {selected.history.length > 0 && (
                  <div className={g.history}>
                    <span className={g.historyTitle}>Historique</span>
                    <ol>
                      {selected.history.slice().reverse().map((h, i) => (
                        <li key={`${h.label}-${h.at}-${i}`}><b>{h.label}</b> · {date(h.at)}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {selected.situationId && <Link href={`/espace/hub/situations/${selected.situationId}`} className={pf.link}>Voir le dossier complet <ArrowRight size={16} /></Link>}
              </article>
            ) : (
              <div className={g.placeholder}>
                <strong>Choisissez un élément dans la liste.</strong>
                <span>Il s&apos;ouvre ici, avec ce qui a été dit et les trois gestes possibles : répondre, transmettre à l&apos;État, régler.</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </Shell>
  );
}
