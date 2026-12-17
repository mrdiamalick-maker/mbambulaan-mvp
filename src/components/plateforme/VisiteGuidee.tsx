"use client";

// Visite guidée : trois parcours courts, chacun suivi de bout en bout.
// 1. Un signal, du quai au résultat (fil rouge : la machine à glace de
//    Joal-Fadiouth) · 2. D'un besoin à un projet financé · 3. De l'État au
//    quai : informer le terrain. Chaque étape dit ce qu'on regarde et ce
//    qui vient ensuite.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, ListOrdered, X } from "lucide-react";
import v from "./visite.module.css";

type Step = { href: string; match?: string; title: string; text: string; look: string };
type Parcours = { title: string; promise: string; steps: Step[] };

const PARCOURS: Parcours[] = [
  {
    title: "Un signal, du quai au résultat",
    promise: "Suivez la panne de la machine à glace de Joal-Fadiouth, du mareyeur jusqu'à la réparation.",
    steps: [
      {
        href: "/espace/terrain", title: "1. Le mareyeur signale la panne",
        text: "6 h 12, quai de Joal-Fadiouth : la machine à glace est à l'arrêt. Le mareyeur appelle, passe par le relais du quai ou laisse un message vocal, dans sa langue.",
        look: "À regarder : le téléphone, qui montre ce que l'acteur envoie et ce qu'il reçoit."
      },
      {
        href: "/espace/hub", title: "2. La Coordination vérifie",
        text: "Le signal arrive dans le flux de la Coordination. Un opérateur le vérifie avec le relais, le rattache au quai, lui donne une urgence et ouvre une situation à suivre.",
        look: "À regarder : le flux entrant, et les situations à qualifier."
      },
      {
        href: "/espace/etat", title: "3. L'État voit et décide",
        text: "La vue nationale montre la panne parmi ce qui attend une décision. L'État décide d'une intervention.",
        look: "À regarder : le bloc « décisions attendues »."
      },
      {
        href: "/espace/etat/exemple", match: "/espace/etat/chaine/", title: "4. Réparée, et le mareyeur prévenu",
        text: "Toute l'histoire, tracée : signal, vérification, décision, intervention, résultat. Le relais revient vers le mareyeur : la glace est revenue, le poisson est conservé et vendu au juste prix.",
        look: "À regarder : la chaîne, étape par étape, jusqu'au retour au quai."
      }
    ]
  },
  {
    title: "D'un besoin à un projet financé",
    promise: "Voyez comment des pannes répétées deviennent un projet prêt pour les partenaires de l'État.",
    steps: [
      {
        href: "/espace/etat/portefeuille", title: "1. Le besoin devient un projet",
        text: "La panne de glace revient sur plusieurs quais. Mbàmbulaan en fait un projet de chaîne du froid, avec ses preuves venues du terrain, les partenaires et les entreprises à associer.",
        look: "À regarder : le projet « chaîne du froid » et ses preuves."
      },
      {
        href: "/espace/etat/impacts", title: "2. Le projet se finance",
        text: "Les partenaires de l'État cherchent des projets prêts. Le cercle vertueux montre qui finance quoi : l'État apporte le cadre, les partenaires et les entreprises financent, sans endettement.",
        look: "À regarder : le cercle vertueux et les quatre sources de financement."
      },
      {
        href: "/espace/etat/accelerateur", title: "3. L'équipe accompagne",
        text: "Montage du projet, présentation aux partenaires, suivi des résultats : Mbàmbulaan accompagne l'État, qui garde la priorisation.",
        look: "À regarder : le pipeline, du signal au programme."
      },
      {
        href: "/espace/etat/note", title: "4. La synthèse pour les décideurs",
        text: "Une page pour le ministre et les décideurs, à jour à chaque ouverture, prête à imprimer ou à envoyer.",
        look: "À regarder : « En bref », en haut de la note."
      }
    ]
  },
  {
    title: "De l'État au quai : informer",
    promise: "Voyez comment un dispositif de l'État, le permis de pêche, est expliqué sur chaque quai.",
    steps: [
      {
        href: "/espace/etat/informer", title: "1. L'État prépare une campagne",
        text: "Près d'une pirogue enregistrée sur deux n'a pas encore son permis de pêche. L'État choisit le dispositif, la cible et les canaux, et voit combien d'acteurs seront touchés.",
        look: "À regarder : la campagne « permis de pêche » et le formulaire « Préparer une campagne »."
      },
      {
        href: "/espace/hub/campagnes", title: "2. Les relais la diffusent",
        text: "Validée par le service porteur, la campagne est relayée de vive voix sur les quais, en comité de quai et par message vocal en wolof.",
        look: "À regarder : le message à relayer, et les personnes déjà informées."
      },
      {
        href: "/espace/terrain/dispositifs", title: "3. Le terrain s'informe",
        text: "Chaque acteur sait ce qui existe pour lui et à qui s'adresser. Ses questions remontent à la Coordination comme des signaux : l'État voit ce qui bloque.",
        look: "À regarder : les dispositifs, sourcés, expliqués simplement."
      }
    ]
  }
];

const COOKIE = "mbambulaan_visite";
const KEY_P = "mbambulaan_visite_parcours";
const KEY_S = "mbambulaan_visite_etape";

function visitOn() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${COOKIE}=1`);
}
const matches = (s: Step, pathname: string) => (s.match ? pathname.startsWith(s.match) : s.href === pathname);

export function VisiteGuidee() {
  const pathname = usePathname();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [p, setP] = useState(0);
  const [last, setLast] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setOn(visitOn());
    try {
      const sp = Number(window.localStorage.getItem(KEY_P) ?? "0");
      const ss = Number(window.localStorage.getItem(KEY_S) ?? "0");
      if (Number.isFinite(sp) && PARCOURS[sp]) setP(sp);
      if (Number.isFinite(ss)) setLast(ss);
      if (!window.localStorage.getItem("mbambulaan_visite_plan")) {
        setMenu(true);
        window.localStorage.setItem("mbambulaan_visite_plan", "1");
      }
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const parcours = PARCOURS[p];
  let index = parcours.steps.findIndex((s) => matches(s, pathname));
  let pIndex = p;
  if (index < 0) {
    // La page appartient peut-être à un autre parcours.
    PARCOURS.forEach((other, k) => {
      const i = other.steps.findIndex((s) => matches(s, pathname));
      if (index < 0 && i >= 0) { index = i; pIndex = k; }
    });
  }

  useEffect(() => {
    if (index < 0) return;
    if (pIndex !== p) setP(pIndex);
    setLast(index);
    try {
      window.localStorage.setItem(KEY_P, String(pIndex));
      window.localStorage.setItem(KEY_S, String(index));
    } catch {
      /* rien */
    }
  }, [index, pIndex, p]);

  const choose = (k: number) => {
    setP(k); setLast(0); setMenu(false);
    try { window.localStorage.setItem(KEY_P, String(k)); window.localStorage.setItem(KEY_S, "0"); } catch { /* rien */ }
    router.push(PARCOURS[k].steps[0].href);
  };
  const stop = () => {
    document.cookie = `${COOKIE}=0; path=/; max-age=${3 * 3600}`;
    setOn(false);
  };
  const resume = () => {
    document.cookie = `${COOKIE}=1; path=/; max-age=${3 * 3600}`;
    setOn(true);
    setMenu(true);
  };

  if (!on) {
    return (
      <button type="button" className={v.pill} onClick={resume}>
        <Compass size={16} /> Visite guidée
      </button>
    );
  }

  const Menu = (
    <ol className={v.plan}>
      {PARCOURS.map((item, k) => (
        <li key={item.title}>
          <button type="button" onClick={() => choose(k)} className={k === pIndex ? v.planOn : ""} style={{ all: "unset", cursor: "pointer", display: "block" }}>
            <b>Parcours {k + 1}.</b> {item.title}
            <span style={{ display: "block", fontSize: 12.5, color: "#9fd6f2", fontWeight: 400 }}>{item.promise}</span>
          </button>
        </li>
      ))}
    </ol>
  );

  if (index < 0 || menu) {
    return (
      <div className={v.dock}>
        <div className={v.card} role="dialog" aria-label="Visite guidée">
          <div className={v.row}>
            <span className={v.step}>Visite guidée · trois parcours</span>
            <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
          </div>
          <p className={v.text}>Choisissez un parcours. Chacun se suit de bout en bout, en quelques étapes.</p>
          {Menu}
          {index >= 0 && <div className={v.actions}><span /><button type="button" className={v.prev} onClick={() => setMenu(false)}>Continuer sur cette page</button></div>}
          {index < 0 && last >= 0 && PARCOURS[p] && (
            <div className={v.actions}><span /><Link href={PARCOURS[p].steps[Math.min(last, PARCOURS[p].steps.length - 1)].href} className={v.next}>Reprendre <ArrowRight size={16} /></Link></div>
          )}
        </div>
        <div className={v.spacer} aria-hidden="true" />
      </div>
    );
  }

  const cur = PARCOURS[pIndex];
  const step = cur.steps[index];
  const isLast = index === cur.steps.length - 1;
  const nextParcours = pIndex + 1 < PARCOURS.length ? pIndex + 1 : null;
  return (
    <div className={v.dock}>
      <div className={v.card} role="dialog" aria-label="Visite guidée">
        <div className={v.row}>
          <span className={v.step}>Parcours {pIndex + 1} · {cur.title}</span>
          <span className={v.tools}>
            <button type="button" className={v.close} onClick={() => setMenu(true)} aria-label="Choisir un parcours"><ListOrdered size={16} /></button>
            <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
          </span>
        </div>
        <div className={v.acts} style={{ gridTemplateColumns: `repeat(${cur.steps.length}, 1fr)` }} aria-hidden="true">
          {cur.steps.map((s, i) => <span key={s.href} className={i < index ? v.actDone : i === index ? v.actOn : v.act} />)}
        </div>
        <h2 className={v.title}>{step.title}</h2>
        <p className={v.text}>{step.text}</p>
        <p className={v.then}>{step.look}</p>
        <div className={v.actions}>
          {index > 0 ? (
            <Link href={cur.steps[index - 1].href} className={v.prev}><ArrowLeft size={16} /> Précédent</Link>
          ) : <span className={v.count}>Étape 1 sur {cur.steps.length}</span>}
          {isLast ? (
            <span className={v.endActions}>
              {nextParcours !== null ? (
                <button type="button" className={v.next} onClick={() => choose(nextParcours)}>Parcours suivant <ArrowRight size={16} /></button>
              ) : (
                <Link href="/contact?profil=organisation" className={v.next}>Nous contacter <ArrowRight size={16} /></Link>
              )}
              <button type="button" className={v.prev} onClick={stop}>Explorer librement</button>
            </span>
          ) : (
            <Link href={cur.steps[index + 1].href} className={v.next}>Suivant <ArrowRight size={16} /></Link>
          )}
        </div>
      </div>
      <div className={v.spacer} aria-hidden="true" />
    </div>
  );
}
