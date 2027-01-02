"use client";

// Visite guidée : une seule histoire, du quai à la décision, en huit étapes,
// du téléphone de l'acteur au Guichet, jusqu'au tableau de bord du quai
// courtes. Fil rouge : la machine à glace de Joal-Fadiouth. Chaque étape dit
// ce qu'on regarde. Hors du parcours, la visite se réduit à un bouton.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, Minus, X } from "lucide-react";
import v from "./visite.module.css";

// focus : le titre (h2, h3) à montrer, ou "#nom" pour un élément marqué data-visite="nom".
type Step = { href: string; match?: string; title: string; text: string; look: string; focus?: string };

export const VISITE: Step[] = [
  { href: "/espace/terrain", title: "1. Le quai signale", text: "Un pêcheur, une transformatrice ou un mareyeur écrit à Mbàmbulaan, comme sur WhatsApp, dans ses mots.", look: "Essayez : choisissez un acteur et écrivez « Bonjour ».", focus: "#telephone" },
  { href: "/espace/hub", title: "2. Tout arrive au Guichet", text: "Le même guichet sert au relais d'un quai, au CLPA et à l'équipe. Deux listes : À faire, et Fini. L'urgent est en rouge, en haut.", look: "Regardez : les grosses cartes, et le bouton Aide.", focus: "#guichet" },
  { href: "/espace/hub?ouvrir=situation:sit-glace", title: "3. On ouvre, on écoute, on agit", text: "La machine à glace de Joal est en panne. « Écouter » lit la carte à voix haute, puis trois gros boutons : Répondre, Envoyer à l'État, C'est réglé.", look: "Regardez : des phrases toutes prêtes, rien à écrire.", focus: "#guichet-actions" },
  { href: "/espace/hub/tableau", title: "4. Mon quai, d'un coup d'œil", text: "Ce qui est reçu, ce qui est réglé, le temps de réponse, et les chiffres déclarés par le relais. Le bilan de la semaine part aussi sur WhatsApp.", look: "Regardez : cinq chiffres, et le bilan prêt à partir.", focus: "#tableau" },
  { href: "/espace/hub/appuis", title: "5. Les services font vivre les quais", text: "Activités, cagnottes de matériel, ateliers : chaque demande est suivie au Guichet, et une part revient toujours au quai.", look: "Regardez : les messages WhatsApp prêts à partager.", focus: "#appuis" }
];

const COOKIE = "mbambulaan_visite";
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
// Une étape se reconnaît à son adresse ; quand elle porte une question
// (?ouvrir=…), il faut la même question : plusieurs étapes vivent sur le Guichet.
const matches = (st: Step, pathname: string, search: string) => {
  if (st.match) return pathname.startsWith(st.match);
  const [path, query] = st.href.split("?");
  if (path !== pathname) return false;
  if (!query) return !search.includes("ouvrir=");
  const want = new URLSearchParams(query);
  const have = new URLSearchParams(search);
  return [...want.entries()].every(([k, v]) => have.get(k) === v);
};

export function VisiteGuidee() {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const [on, setOn] = useState(false);
  const [last, setLast] = useState(0);
  // Sur téléphone, la carte de la visite se replie pour ne jamais cacher l'écran.
  const [folded, setFolded] = useState(false);
  useEffect(() => { if (window.matchMedia("(max-width: 820px)").matches || window.location.pathname === "/espace/terrain") setFolded(true); }, []);

  useEffect(() => {
    setOn(visitOn());
    try {
      const saved = Number(window.localStorage.getItem(KEY_S) ?? "0");
      if (Number.isFinite(saved) && VISITE[saved]) setLast(saved);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const index = VISITE.findIndex((st) => matches(st, pathname, search));
  const focus = index >= 0 ? VISITE[index].focus : undefined;
  useEffect(() => {
    if (on && focus) showFocus(focus);
  }, [on, focus, pathname]);

  useEffect(() => {
    if (index < 0) return;
    setLast(index);
    try { window.localStorage.setItem(KEY_S, String(index)); } catch { /* rien */ }
  }, [index]);

  const stop = () => {
    document.cookie = `${COOKIE}=0; path=/; max-age=${3 * 3600}`;
    setOn(false);
  };
  const start = () => {
    document.cookie = `${COOKIE}=1; path=/; max-age=${3 * 3600}`;
    setOn(true);
  };

  if (!on) {
    return (
      <button type="button" className={v.pill} onClick={start}>
        <Compass size={16} /> Visite guidée
      </button>
    );
  }

  // Hors du parcours : un simple bouton pour revenir à l'étape en cours.
  if (index < 0) {
    return (
      <span className={v.pillGroup}>
        <Link href={VISITE[last].href} className={v.pill} style={{ position: "static" }}>
          <Compass size={16} /> Reprendre la visite · étape {last + 1} sur {VISITE.length}
        </Link>
        <button type="button" className={v.pillClose} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
      </span>
    );
  }

  const step = VISITE[index];
  const isLast = index === VISITE.length - 1;
  if (folded) {
    return (
      <span className={v.pillGroup}>
        <button type="button" className={v.pill} style={{ position: "static" }} onClick={() => setFolded(false)}>
          <Compass size={16} /> Visite · {step.title}
        </button>
        {!isLast && <Link href={VISITE[index + 1].href} className={v.pillClose} aria-label="Suivant" title="Étape suivante"><ArrowRight size={16} /></Link>}
      </span>
    );
  }
  return (
    <div className={v.dock}>
      <div className={v.card} role="dialog" aria-label="Visite guidée">
        <div className={v.row}>
          <span className={v.step}>Visite guidée · du quai à la décision</span>
          <span style={{ display: "flex", gap: 6 }}>
            <button type="button" className={v.close} onClick={() => setFolded(true)} aria-label="Réduire la visite"><Minus size={16} /></button>
            <button type="button" className={v.close} onClick={stop} aria-label="Quitter la visite"><X size={16} /></button>
          </span>
        </div>
        <div className={v.acts} style={{ gridTemplateColumns: `repeat(${VISITE.length}, 1fr)` }} aria-hidden="true">
          {VISITE.map((st, i) => <span key={st.href} className={i < index ? v.actDone : i === index ? v.actOn : v.act} />)}
        </div>
        <h2 className={v.title}>{step.title}</h2>
        <p className={v.text}>{step.text}</p>
        <p className={v.then}>{step.look}</p>
        <div className={v.actions}>
          {index > 0 ? (
            <Link href={VISITE[index - 1].href} className={v.prev}><ArrowLeft size={16} /> Précédent</Link>
          ) : <span className={v.count}>Étape 1 sur {VISITE.length}</span>}
          {isLast ? (
            <span className={v.endActions}>
              <a href="/questions" className={v.next}>Questions fréquentes <ArrowRight size={16} /></a>
              <button type="button" className={v.prev} onClick={stop}>Explorer librement</button>
            </span>
          ) : (
            <Link href={VISITE[index + 1].href} className={v.next}>Suivant <ArrowRight size={16} /></Link>
          )}
        </div>
      </div>
      <div className={v.spacer} aria-hidden="true" />
    </div>
  );
}
