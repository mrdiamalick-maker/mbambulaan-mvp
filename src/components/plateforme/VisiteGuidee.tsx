"use client";

// Visite guidée de la plateforme, pour un premier visiteur arrivé depuis le
// site public (lien « Découvrir la plateforme »). Neuf étapes, une phrase
// chacune ; le visiteur peut quitter la visite et explorer librement.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";
import v from "./visite.module.css";

const STEPS = [
  { href: "/espace/etat", title: "État · la vue nationale", text: "Mbàmbulaan a trois espaces : le Terrain signale, le Hub vérifie et suit, l'État décide. Voici l'État : le littoral cette semaine, en un coup d'œil." },
  { href: "/espace/etat/atlas", title: "État · l'Atlas du littoral", text: "Chaque quai, ce qui en remonte et l'état de ses équipements. Touchez un quai pour l'ouvrir." },
  { href: "/espace/etat/priorites", title: "État · les priorités nationales", text: "Sécurité en mer, infrastructures, transformation, souveraineté alimentaire, climat : chaque priorité de l'État est nourrie par le terrain." },
  { href: "/espace/terrain", title: "Terrain · ceux qui signalent", text: "D'où vient l'information : un pêcheur, un mareyeur ou une transformatrice signale par un appel, le relais de son quai ou un message vocal, dans sa langue." },
  { href: "/espace/hub", title: "Hub · ceux qui vérifient et suivent", text: "Le cœur du programme : chaque signal est vérifié, qualifié et suivi jusqu'au résultat, et celui qui a signalé est prévenu." },
  { href: "/espace/hub/reseau", title: "Hub · des emplois sur chaque quai", text: "Un relais de confiance par quai, des opérateurs formés au Hub : des métiers nouveaux pour les jeunes du littoral." },
  { href: "/espace/etat/impacts", title: "État · impacts et financements", text: "Emploi, sécurité, climat, économie bleue, inclusion des femmes : ce que le programme change, mesuré, et ce que les partenaires peuvent financer." },
  { href: "/espace/etat/accelerateur", title: "Accélérateur et conseil", text: "Plus qu'une plateforme : l'équipe repère les opportunités économiques, les transforme en projets et accompagne l'État dans le pilotage." },
  { href: "/espace/etat/note", title: "État · la note de situation", text: "Une page de synthèse pour le ministre et les décideurs, à jour, prête à imprimer ou à envoyer." }
];

const COOKIE = "mbambulaan_visite";

function visitOn() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${COOKIE}=1`);
}

export function VisiteGuidee() {
  const pathname = usePathname();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [last, setLast] = useState(0);

  useEffect(() => {
    setOn(visitOn());
    try {
      const saved = Number(window.localStorage.getItem("mbambulaan_visite_etape") ?? "0");
      if (Number.isFinite(saved)) setLast(saved);
    } catch {
      /* stockage indisponible : on repart de la première étape */
    }
  }, []);

  const index = STEPS.findIndex((s) => s.href === pathname);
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
          <p className={v.text}>Vous explorez librement. Reprenez la visite quand vous voulez.</p>
          <div className={v.actions}>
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
          <span className={v.step}>Visite guidée · {index + 1} / {STEPS.length}</span>
          <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
        </div>
        <div className={v.bar}><span style={{ width: `${((index + 1) / STEPS.length) * 100}%` }} /></div>
        <h2 className={v.title}>{step.title}</h2>
        <p className={v.text}>{step.text}</p>
        <div className={v.actions}>
          {index > 0 ? (
            <Link href={STEPS[index - 1].href} className={v.prev}><ArrowLeft size={16} /> Précédent</Link>
          ) : <span />}
          {isLast ? (
            <span className={v.endActions}>
              <button type="button" className={v.prev} onClick={stop}>Explorer librement</button>
              <Link href="/contact" className={v.next}>Devenir partenaire pilote <ArrowRight size={16} /></Link>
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
