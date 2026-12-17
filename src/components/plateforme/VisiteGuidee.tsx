"use client";

// Visite guidée : une histoire en quatre actes, dans l'ordre du réel.
// Fil rouge : une machine à glace en panne au quai de Joal-Fadiouth.
// 1. Le terrain signale · 2. La Coordination vérifie et suit · 3. L'État voit et
// décide · 4. Ce que ça rapporte. Chaque étape annonce la suivante.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, ListOrdered, X } from "lucide-react";
import v from "./visite.module.css";

const ACTS = ["Le terrain signale", "La Coordination vérifie et suit", "L'État voit et décide", "Ce que ça rapporte"];

type Step = { act: number; href: string; match?: string; title: string; text: string; next?: string };

const STEPS: Step[] = [
  {
    act: 0, href: "/espace/terrain", title: "Un mareyeur signale une panne",
    text: "6 h 12, quai de Joal-Fadiouth : la machine à glace est à l'arrêt et le poisson du jour risque d'être perdu. Le mareyeur appelle, passe par le relais du quai ou laisse un message vocal, dans sa langue. Aucune application à installer.",
    next: "Ce signal part à la Coordination. Voyons ce qu'il en fait."
  },
  {
    act: 1, href: "/espace/hub", title: "La Coordination reçoit et vérifie",
    text: "Tout ce qui arrive du terrain arrive ici. Un opérateur vérifie le signal, le rattache au quai, lui donne un thème et une urgence, puis ouvre une situation à suivre.",
    next: "Qui fait ce travail ? Une équipe recrutée sur place."
  },
  {
    act: 1, href: "/espace/hub/reseau", title: "Une équipe sur chaque quai",
    text: "Un relais de confiance par quai, recruté dans la communauté, des opérateurs formés à la Coordination, des comités de quai avec les CLPA : ce sont les emplois que le programme crée pour les jeunes du littoral.",
    next: "Une fois vérifié, le signal remonte à l'État."
  },
  {
    act: 2, href: "/espace/etat", title: "L'État voit l'essentiel",
    text: "La vue nationale montre en direct ce qui arrive du terrain, ce que la Coordination traite et ce qui attend une décision. Le signal de Joal-Fadiouth y figure avec les autres.",
    next: "Où se trouvent les problèmes ? Sur la carte."
  },
  {
    act: 2, href: "/espace/etat/atlas", title: "L'Atlas situe chaque quai",
    text: "Chaque quai du littoral, ce qui en remonte et l'état de ses équipements. Touchez Joal-Fadiouth pour ouvrir sa fiche.",
    next: "L'État décide, et la Coordination suit jusqu'au résultat."
  },
  {
    act: 2, href: "/espace/etat/exemple", match: "/espace/etat/chaine/", title: "Du signal au résultat, et retour au quai",
    text: "L'histoire complète d'une panne de glace à Joal-Fadiouth : signal, vérification, décision, intervention, résultat. Puis le relais revient vers le mareyeur qui a donné l'alerte : la boucle se referme, la confiance se crée.",
    next: "Additionnés, tous les signaux disent quelque chose de plus grand."
  },
  {
    act: 2, href: "/espace/etat/priorites", title: "Les priorités nationales",
    text: "Tous les signaux du littoral, regroupés selon les priorités de l'État : sécurité en mer, infrastructures, transformation, souveraineté alimentaire, climat.",
    next: "Et concrètement, que rapporte le programme ?"
  },
  {
    act: 3, href: "/espace/etat/impacts", title: "Un programme qui se finance",
    text: "Les partenaires de l'État cherchent des projets prêts : Mbàmbulaan les fait naître du terrain et mesure leurs impacts. État, bailleurs et entreprises y trouvent chacun leur intérêt, sans endettement.",
    next: "Au-delà de la plateforme, l'équipe crée des opportunités."
  },
  {
    act: 3, href: "/espace/etat/accelerateur", title: "Accélérer et accompagner",
    text: "Les besoins du terrain deviennent des opportunités économiques puis des projets finançables, et l'équipe accompagne l'État dans le pilotage.",
    next: "Pour finir, la synthèse à transmettre."
  },
  {
    act: 3, href: "/espace/etat/note", title: "La note de situation",
    text: "Une page de synthèse pour le ministre et les décideurs, à jour à chaque ouverture, prête à imprimer ou à envoyer. Fin de la visite."
  }
];

const COOKIE = "mbambulaan_visite";

function visitOn() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${COOKIE}=1`);
}

function stepIndex(pathname: string) {
  return STEPS.findIndex((s) => (s.match ? pathname.startsWith(s.match) : s.href === pathname));
}

export function VisiteGuidee() {
  const pathname = usePathname();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [last, setLast] = useState(0);
  const [plan, setPlan] = useState(false);

  useEffect(() => {
    setOn(visitOn());
    try {
      const saved = Number(window.localStorage.getItem("mbambulaan_visite_etape") ?? "0");
      if (Number.isFinite(saved)) setLast(saved);
      // Au tout premier écran, le plan de la visite est ouvert.
      if (!window.localStorage.getItem("mbambulaan_visite_plan")) {
        setPlan(true);
        window.localStorage.setItem("mbambulaan_visite_plan", "1");
      }
    } catch {
      /* stockage indisponible : on repart de la première étape */
    }
  }, []);

  const index = stepIndex(pathname);
  useEffect(() => {
    if (index < 0) return;
    setLast(index);
    try {
      window.localStorage.setItem("mbambulaan_visite_etape", String(index));
    } catch {
      /* rien */
    }
  }, [index]);

  const stop = () => {
    document.cookie = `${COOKIE}=0; path=/; max-age=${3 * 3600}`;
    setOn(false);
  };
  const resume = () => {
    document.cookie = `${COOKIE}=1; path=/; max-age=${3 * 3600}`;
    setOn(true);
    router.push(STEPS[last]?.href ?? STEPS[0].href);
  };

  if (!on) {
    return (
      <button type="button" className={v.pill} onClick={resume}>
        <Compass size={16} /> Visite guidée
      </button>
    );
  }

  if (index < 0) {
    return (
      <div className={v.dock}>
        <div className={v.card}>
          <div className={v.row}>
            <span className={v.step}>Visite guidée · en pause</span>
            <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
          </div>
          <p className={v.text}>Vous explorez librement. Reprenez l&apos;histoire là où vous l&apos;avez laissée.</p>
          <div className={v.actions}>
            <span />
            <Link href={STEPS[last]?.href ?? STEPS[0].href} className={v.next}>Reprendre la visite <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className={v.spacer} aria-hidden="true" />
      </div>
    );
  }

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  return (
    <div className={v.dock}>
      <div className={v.card} role="dialog" aria-label="Visite guidée">
        <div className={v.row}>
          <span className={v.step}>Acte {step.act + 1} sur 4 · {ACTS[step.act]}</span>
          <span className={v.tools}>
            <button type="button" className={v.close} onClick={() => setPlan((p) => !p)} aria-label="Plan de la visite" aria-expanded={plan}><ListOrdered size={16} /></button>
            <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
          </span>
        </div>
        <div className={v.acts} aria-hidden="true">
          {ACTS.map((a, i) => <span key={a} className={i < step.act ? v.actDone : i === step.act ? v.actOn : v.act} />)}
        </div>
        {plan && (
          <ol className={v.plan}>
            {ACTS.map((a, i) => (
              <li key={a} className={i === step.act ? v.planOn : ""}><b>{i + 1}.</b> {a}</li>
            ))}
            <li className={v.planNote}>Fil rouge : une panne de glace au quai de Joal-Fadiouth.</li>
          </ol>
        )}
        <h2 className={v.title}>{step.title}</h2>
        <p className={v.text}>{step.text}</p>
        {step.next && <p className={v.then}><ArrowRight size={14} /> {step.next}</p>}
        <div className={v.actions}>
          {index > 0 ? (
            <Link href={STEPS[index - 1].href} className={v.prev}><ArrowLeft size={16} /> Précédent</Link>
          ) : <span className={v.count}>Étape 1 sur {STEPS.length}</span>}
          {isLast ? (
            <span className={v.endActions}>
              <button type="button" className={v.prev} onClick={stop}>Explorer librement</button>
              <Link href="/contact?profil=organisation" className={v.next}>Nous contacter <ArrowRight size={16} /></Link>
            </span>
          ) : (
            <Link href={STEPS[index + 1].href} className={v.next}>Suivant <ArrowRight size={16} /></Link>
          )}
        </div>
      </div>
      <div className={v.spacer} aria-hidden="true" />
    </div>
  );
}
