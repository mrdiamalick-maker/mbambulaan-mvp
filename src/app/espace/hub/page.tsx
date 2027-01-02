import Link from "next/link";
import { cookies } from "next/headers";
import { AlertTriangle, ArrowLeft, ChevronRight, ClipboardList, Globe, HelpCircle, Info, MapPin, MessageCircle, Plus, Radio, Ship, Users } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { PublicTakenButton } from "@/components/plateforme/HubCapture";
import { AutoRefresh, ConnectButton } from "@/components/plateforme/SuiviActions";
import { GuichetGestures, HelpButton, Listen } from "@/components/plateforme/GuichetSimple";
import { RememberQuai } from "@/components/plateforme/RememberQuai";
import { getPendingPublicRequests } from "@/server/public-repository";
import { pirogueLine } from "@/domain/pirogues";
import { GUICHET_DEFINITION, GUICHET_LISTS, guichetBoard, guichetQuais, type GuichetItem, type GuichetList } from "@/domain/guichet";
import g from "@/components/plateforme/guichet.module.css";

export const dynamic = "force-dynamic";

// Le Guichet, pour tous : relais, CLPA, équipe Mbàmbulaan. Instruit ou non,
// chacun doit s'en servir sans aide : deux listes, de grosses cartes, une
// icône par sorte de demande, « Écouter », des réponses toutes prêtes, et
// un bouton « Aide » qui fait rappeler la personne par l'équipe.

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const when = (at: string) => (at ? fmt.format(new Date(at)) : "");

type Params = { liste?: string; quai?: string; ouvrir?: string; tout?: string; anciens?: string; choisir?: string };

function Icon({ item }: { item: GuichetItem }) {
  if (item.urgent) return <span className={`${g.icon} ${g.iconRed}`}><AlertTriangle size={24} /></span>;
  if (item.type === "Demande d'aide") return <span className={`${g.icon} ${g.iconRed}`}><HelpCircle size={24} /></span>;
  if (item.kind === "relation") return <span className={`${g.icon} ${g.iconGreen}`}><Users size={24} /></span>;
  if (item.kind === "message") return <span className={`${g.icon} ${g.iconBlue}`}><MessageCircle size={24} /></span>;
  if (item.kind === "signal") return <span className={`${g.icon} ${g.iconBlue}`}><Radio size={24} /></span>;
  return <span className={`${g.icon} ${g.iconGray}`}><ClipboardList size={24} /></span>;
}

function badge(item: GuichetItem) {
  if (item.toInform) return { text: "Prévenir la personne", cls: g.badgeOrange };
  if (item.stage === "regle") return { text: "Fini", cls: g.badgeGreen };
  if (item.transmitted && !item.decided) return { text: "Chez l'État", cls: g.badgeBlue };
  if (item.stage === "cours") return { text: "En cours", cls: g.badgeGray };
  return { text: "Nouveau", cls: g.badgeNew };
}

export default async function Guichet({ searchParams }: { searchParams: Promise<Params> }) {
  const ctx = await requireSpace("hub", "/espace/hub");
  const state = await getState();
  const p = await searchParams;
  const board = guichetBoard(state);
  const quais = guichetQuais(state);
  const remembered = (await cookies()).get("mbambulaan_quai")?.value;
  // Un relais arrive directement sur son quai : son compte le connaît.
  const own = ctx.session.role === "operateur" ? state.actors.find((a) => a.id === ctx.session.actorId)?.territoryIds?.[0] : undefined;
  const wanted = p.quai === "tout" ? undefined : (p.quai ?? remembered ?? own);
  const quai = quais.some((q) => q.id === wanted) ? wanted : undefined;
  const quaiName = quais.find((q) => q.id === quai)?.name;

  let fromPublic: Awaited<ReturnType<typeof getPendingPublicRequests>> = [];
  try {
    // Les vraies demandes (noms, téléphones) ne sont jamais montrées à une visite de démonstration.
    fromPublic = ctx.session.demo ? [] : await getPendingPublicRequests();
  } catch {
    fromPublic = [];
  }
  const publicItems: GuichetItem[] = fromPublic.map((r) => ({
    key: `site:${r.id}`, kind: "message", id: r.id, stage: "nouveau", type: "Reçu par le site", title: r.description.length > 110 ? `${r.description.slice(0, 110)}…` : r.description,
    territory: r.territory || "Quai non précisé", channel: "site", actor: [r.contactName && r.contactName !== "Anonyme" ? r.contactName : "", r.phone || r.email || ""].filter(Boolean).join(" · "),
    at: r.createdAt, urgent: false, said: r.description, history: [{ label: "Reçu par le site", at: r.createdAt }], canTransmit: false, canSettle: false, transmitted: false, informed: false
  }));

  const inScope = (i: GuichetItem) => !quai || i.territoryId === quai || (!i.territoryId && i.territory === quaiName);
  const lists = {
    afaire: [...publicItems, ...board.lists.afaire].filter(inScope),
    fini: board.lists.fini.filter(inScope)
  } as Record<GuichetList, GuichetItem[]>;
  const older = board.old.filter(inScope);
  const liste: GuichetList = p.liste === "fini" ? "fini" : "afaire";
  const pool = p.anciens === "1" ? older : lists[liste];
  const PAGE = 12;
  const shown = p.tout === "1" || p.anciens === "1" ? pool : pool.slice(0, PAGE);
  const hidden = pool.length - shown.length;
  const selected = p.ouvrir ? [...publicItems, ...board.all].find((i) => i.key === p.ouvrir) : undefined;

  const link = (over: Partial<Params>) => {
    const q = new URLSearchParams();
    const next: Partial<Params> = { liste: liste === "fini" ? "fini" : undefined, ...over };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/espace/hub?${s}` : "/espace/hub";
  };

  // Choisir son quai : une fois, de gros boutons.
  if (p.choisir === "1") {
    return (
      <Shell space="hub" active="guichet" ctx={ctx}>
        <div className={pf.page}>
          <header className={g.top}>
            <h1 className={g.title}>Quel est votre quai ?</h1>
            <HelpButton />
          </header>
          <div className={g.quaiGrid}>
            {quais.map((q) => (
              <Link key={q.id} href={`/espace/hub?quai=${q.id}`} className={`${g.quaiBtn} ${q.id === quai ? g.quaiOn : ""}`}><MapPin size={22} /> {q.name}</Link>
            ))}
            <Link href="/espace/hub?quai=tout" className={`${g.quaiBtn} ${!quai ? g.quaiOn : ""}`}><Globe size={22} /> Tout le littoral (équipe Mbàmbulaan)</Link>
          </div>
        </div>
      </Shell>
    );
  }

  const listenText = selected
    ? [selected.type, selected.title, selected.said ? `Ce qui a été dit : ${selected.said.replace(/^🎤 \[v:[a-z0-9]+\] ?/u, "")}` : "", selected.territory ? `Quai : ${selected.territory}.` : "", selected.actor ? `Personne : ${selected.actor}.` : ""].filter(Boolean).join(". ")
    : "";

  return (
    <Shell space="hub" active="guichet" ctx={ctx} counts={{ guichet: lists.afaire.length }}>
      <RememberQuai quai={p.quai === "tout" ? "tout" : quai} />
      {liste === "afaire" && !selected && <AutoRefresh />}
      <div className={pf.page}>
        <header className={g.top}>
          <div className={g.topText}>
            <h1 className={g.title}>{quaiName ? `Guichet de ${quaiName}` : "Le Guichet"}</h1>
            <p className={g.lead}>L&apos;écran du relais et de l&apos;équipe : chaque message reçu sur WhatsApp arrive ici, dans « À faire », et passe dans « Fini » quand c&apos;est réglé.</p>
            <Link href="/espace/hub?choisir=1" className={g.change}><MapPin size={18} /> {quaiName ? "Changer de quai" : "Tout le littoral · choisir mon quai"}</Link>
            <Link href="/espace/terrain" className={g.change}><MessageCircle size={18} /> Voir la démo à deux téléphones</Link>
            <details className={g.what}>
              <summary><Info size={18} /> C&apos;est quoi, le Guichet ?</summary>
              <p>{GUICHET_DEFINITION}</p>
            </details>
          </div>
          <div className={g.topActions}>
            <HelpButton territoryId={quai} quaiName={quaiName} />
            <Link href="/espace/terrain/quai" className={g.addBtn}><Plus size={22} /> Nouvelle remontée</Link>
          </div>
        </header>

        <nav className={g.tabs} aria-label="Listes du Guichet" data-visite="guichet">
          {GUICHET_LISTS.map((l) => (
            <Link key={l.key} href={l.key === "fini" ? "/espace/hub?liste=fini" : "/espace/hub"} className={`${g.tab} ${l.key === liste && p.anciens !== "1" ? g.tabOn : ""}`} aria-current={l.key === liste ? "page" : undefined}>
              {l.label} <span className={g.tabCount}>{lists[l.key].length}</span>
            </Link>
          ))}
        </nav>

        <div className={`${g.split} ${selected ? g.splitOpen : ""}`}>
          <section className={g.list} aria-label={liste === "fini" ? "Fini" : "À faire"}>
            {p.anciens === "1" && <p className={g.small}>Messages de plus de 7 jours, jamais ouverts.</p>}
            {shown.length === 0 ? (
              <p className={g.empty}>Rien à faire pour le moment. Bravo !</p>
            ) : (
              <ul className={g.cards}>
                {shown.map((item) => {
                  const b = badge(item);
                  return (
                    <li key={item.key}>
                      <Link href={link({ ouvrir: item.key, tout: p.tout, anciens: p.anciens })} className={`${g.card} ${item.urgent ? g.cardUrgent : ""} ${selected?.key === item.key ? g.cardOn : ""}`}>
                        <Icon item={item} />
                        <span className={g.cardBody}>
                          <span className={g.cardTitle}>{item.title}</span>
                          <span className={g.cardMeta}><MapPin size={14} /> {item.territory} · {when(item.at)}</span>
                          <span className={`${g.badge} ${item.urgent && item.stage !== "regle" ? g.badgeRed : b.cls}`}>{item.urgent && item.stage !== "regle" ? "Urgent" : b.text}</span>
                        </span>
                        <ChevronRight size={22} className={g.chev} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {hidden > 0 && <Link href={link({ tout: "1", ouvrir: undefined })} className={g.more}>Voir les {hidden} autres</Link>}
            {liste === "afaire" && p.anciens !== "1" && older.length > 0 && <Link href={link({ anciens: "1", ouvrir: undefined })} className={g.moreSmall}>{older.length} messages plus anciens</Link>}
            {p.anciens === "1" && <Link href="/espace/hub" className={g.moreSmall}>Revenir à « À faire »</Link>}
          </section>

          <section className={g.detail} aria-label="Carte ouverte">
            {selected ? (
              <article className={g.open}>
                <Link href={link({ ouvrir: undefined, tout: p.tout, anciens: p.anciens })} className={g.back}><ArrowLeft size={20} /> Retour</Link>
                <div className={g.openHead}>
                  <Icon item={selected} />
                  <span className={`${g.badge} ${selected.urgent && selected.stage !== "regle" ? g.badgeRed : badge(selected).cls}`}>{selected.urgent && selected.stage !== "regle" ? "Urgent" : badge(selected).text}</span>
                </div>
                <h2 className={g.openTitle}>{selected.title}</h2>
                <Listen text={listenText} />
                {selected.said && selected.said !== selected.title && <blockquote className={g.said}>« {selected.said.replace(/^🎤 \[v:[a-z0-9]+\] ?/u, "🎤 Message vocal : ")} »</blockquote>}
                {selected.pirogues && (
                  <div className={g.boat}>
                    <strong><Ship size={18} /> {selected.pirogues.recognized ? "Pirogue reconnue" : selected.pirogues.list.length ? "Pirogues de ce quai encore en mer" : "Pirogue à identifier"}</strong>
                    {selected.pirogues.list.map((p) => <span key={p.registration}>{pirogueLine(p)}</span>)}
                    {!selected.pirogues.recognized && <span className={g.boatHint}>Demandez à la personne le nom ou le numéro de la pirogue : c&apos;est ce qu&apos;il faudra donner aux secours.</span>}
                    <span className={g.boatHint}>Données de démonstration : pirogues et numéros simulés.</span>
                  </div>
                )}
                <p className={g.facts}>
                  <span><MapPin size={16} /> {selected.territory || "Quai non précisé"}</span>
                  {selected.actor && <span><Users size={16} /> {selected.actor}</span>}
                  <span><MessageCircle size={16} /> {selected.channel}</span>
                </p>
                {selected.transmitted && <p className={g.state}>Envoyé à l&apos;État{selected.decided ? ` · décision : ${selected.decided}` : " · on attend sa décision"}</p>}
                {selected.result && <p className={g.result}>Fait : {selected.result}</p>}

                {selected.kind === "relation" ? (
                  <div className={g.gestures}><ConnectButton matchId={selected.id} label="Mettre en relation" /></div>
                ) : selected.key.startsWith("site:") ? (
                  <div className={g.gestures}><PublicTakenButton id={selected.id} big /></div>
                ) : (
                  <GuichetGestures
                    isNeed={/Besoin|Offre/.test(selected.type)}
                    itemKey={selected.key}
                    canReply={Boolean(selected.replyTo)}
                    canTransmit={selected.canTransmit}
                    canSettle={selected.canSettle}
                    needsInform={Boolean(selected.toInform)}
                    situationId={selected.situationId}
                    territoryId={selected.territoryId}
                    channel={selected.channel}
                    askPirogue={Boolean(selected.pirogues && !selected.pirogues.recognized)}
                  />
                )}

                {selected.history.length > 1 && (
                  <details className={g.historyBox}>
                    <summary>Ce qui s&apos;est passé ({selected.history.length})</summary>
                    <ol>
                      {selected.history.slice().reverse().map((h, i) => <li key={`${h.label}-${i}`}><b>{h.label}</b> · {when(h.at)}</li>)}
                    </ol>
                  </details>
                )}
                {selected.situationId && <Link href={`/espace/hub/situations/${selected.situationId}`} className={g.moreSmall}>Dossier complet (pour l&apos;équipe)</Link>}
              </article>
            ) : (
              <div className={g.placeholder}>
                <MessageCircle size={36} />
                <strong>Touchez une carte pour l&apos;ouvrir.</strong>
              </div>
            )}
          </section>
        </div>
      </div>
    </Shell>
  );
}
