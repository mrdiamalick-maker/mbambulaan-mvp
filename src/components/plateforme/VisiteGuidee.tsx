"use client";

// Visite guidée : trois parcours courts, une phrase par étape.
// 1. Un signal, du quai au résultat (fil rouge : la machine à glace de
//    Joal-Fadiouth) · 2. D'un besoin à un projet financé · 3. De l'État au
//    quai : informer le terrain. Chaque étape dit ce qu'on regarde et ce
//    qui vient ensuite.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, ListOrdered, X } from "lucide-react";
import v from "./visite.module.css";

// focus : le titre (h2, h3) à montrer, ou "#nom" pour un élément marqué data-visite="nom".
type Step = { href: string; match?: string; title: string; text: string; look: string; focus?: string };
type Parcours = { title: string; promise: string; steps: Step[] };

const PARCOURS: Parcours[] = [
  {
    title: "L'essentiel : un signal, du quai au résultat",
    promise: "La machine à glace de Joal-Fadiouth, de la panne à la réparation.",
    steps: [
      { href: "/espace/terrain", title: "1. Le terrain signale", text: "Un mareyeur signale la panne de glace, par un message dans sa langue.", look: "Essayez : écrivez un message sur le téléphone.", focus: "#telephone" },
      { href: "/espace/hub", title: "2. La Coordination reçoit", text: "Chaque signal arrive dans le flux, avec un bouton « Traiter ».", look: "Regardez : le flux entrant.", focus: "Flux entrant" },
      { href: "/espace/hub/situations/sit-glace", title: "3. Elle suit, et transmet à l'État", text: "Elle vérifie, organise, et transmet à l'État quand une décision publique est nécessaire.", look: "Regardez : « Transmettre à l'État ».", focus: "#transmettre" },
      { href: "/espace/etat/chaine/sit-glace", title: "4. L'État décide", text: "Sa décision redescend aussitôt à la Coordination et au mareyeur.", look: "Regardez : le cadre « Décider ».", focus: "#decider" },
      { href: "/espace/etat/exemple", match: "/espace/etat/chaine/", title: "5. Le quai est prévenu", text: "Le résultat est enregistré, et la personne reçoit un message : c'est réglé.", look: "Regardez : la chaîne, étape par étape.", focus: "La chaîne complète" }
    ]
  },
  {
    title: "D'un besoin à un projet financé",
    promise: "Des pannes répétées deviennent un projet pour les partenaires.",
    steps: [
      { href: "/espace/etat/portefeuille", title: "1. Le besoin devient un projet", text: "Les besoins répétés forment un projet, avec ses preuves.", look: "Regardez : le projet « chaîne du froid ».", focus: "Chaîne du froid mutualisée" },
      { href: "/espace/etat/impacts", title: "2. Le projet se finance", text: "Les partenaires financent, l'État donne le cadre, sans endettement.", look: "Regardez : les impacts mesurés.", focus: "Emploi des jeunes du littoral" },
      { href: "/espace/etat/accelerateur", title: "3. L'équipe accompagne", text: "Montage, présentation aux partenaires, suivi des résultats.", look: "Regardez : du signal au programme.", focus: "Opportunités repérées par le terrain" }
    ]
  },
  {
    title: "De l'État au quai : informer",
    promise: "Un dispositif de l'État expliqué sur chaque quai, et les besoins en formation qui remontent.",
    steps: [
      { href: "/espace/etat/informer", title: "1. L'État prépare une campagne", text: "Il choisit le dispositif, la cible et les canaux.", look: "Regardez : la campagne de prévention avec les CLPA.", focus: "Prévenir les départs en mer : les CLPA" },
      { href: "/espace/hub/campagnes", title: "2. Les relais la diffusent", text: "De vive voix sur les quais, et par message vocal.", look: "Regardez : le message à relayer." },
      { href: "/espace/terrain/dispositifs", title: "3. Le terrain s'informe", text: "Chaque acteur sait ce qui existe pour lui.", look: "Regardez : les dispositifs, sourcés." },
      { href: "/espace/etat/capacites", title: "4. Les besoins en formation remontent", text: "Ils sont reliés aux formations qui existent déjà.", look: "Regardez : les thèmes sans offre repérée.", focus: "Hygiène et qualité" }
    ]
  }
];

const COOKIE = "mbambulaan_visite";
const KEY_P = "mbambulaan_visite_parcours";
const KEY_S = "mbambulaan_visite_etape";

function visitOn() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${COOKIE}=1`);
}
// Amène sous les yeux ce que l'étape demande de regarder, et le souligne
// un instant : le visiteur n'a pas à chercher plus bas dans la page.
function showFocus(focus: string) {
  let tries = 0;
  const find = (): HTMLElement | null => {
    if (focus.startsWith("#")) return document.querySelector<HTMLElement>(`[data-visite="${focus.slice(1)}"]`);
    const heads = Array.from(document.querySelectorAll<HTMLElement>("main h2, main h3"));
    return heads.find((h) => (h.textContent ?? "").trim().startsWith(focus)) ?? null;
  };
  const run = () => {
    const el = find();
    if (!el) { if (++tries < 15) window.setTimeout(run, 200); return; }
    const box = el.closest<HTMLElement>("section, article") ?? el;
    window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + window.scrollY - 16), behavior: "smooth" });
    box.style.transition = "box-shadow 0.4s";
    box.style.boxShadow = "0 0 0 3px #009bd1";
    window.setTimeout(() => { box.style.boxShadow = ""; }, 2600);
  };
  window.setTimeout(run, 350);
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
      // Première visite : on entre directement dans le parcours essentiel,
      // sans choix à faire. Les autres parcours sont proposés à la fin.
      window.localStorage.setItem("mbambulaan_visite_plan", "1");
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

  const focus = index >= 0 ? PARCOURS[pIndex].steps[index].focus : undefined;
  useEffect(() => {
    if (on && !menu && focus) showFocus(focus);
  }, [on, menu, focus, pathname]);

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
                <a href="/questions" className={v.next}>Questions fréquentes <ArrowRight size={16} /></a>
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
