import Link from "next/link";
import type { Space } from "@/server/plateforme-access";
import c from "./spacechain.module.css";

// La chaîne de valeur de Mbàmbulaan, en cinq mots, rappelée en tête de
// chaque espace : les étapes faites dans l'espace ouvert sont en bleu.
const STEPS: Array<{ word: string; space: Space; who: string }> = [
  { word: "Signalé", space: "hub", who: "Au Guichet : WhatsApp, appel, relais" },
  { word: "Traité", space: "hub", who: "Au Guichet : on lit, on répond" },
  { word: "Décidé", space: "etat", who: "L'État décide et finance" },
  { word: "Réglé", space: "hub", who: "Au Guichet : le résultat est noté" },
  { word: "Prévenu", space: "hub", who: "La personne reçoit la réponse" }
];

export function SpaceChain({ current, spaces }: { current: Space; spaces: Space[] }) {
  return (
    <nav className={c.chain} aria-label="La chaîne de Mbàmbulaan">
      {STEPS.map((st, i) => {
        const here = current === "terrain" ? "hub" : current;
        const on = st.space === here;
        const body = (
          <>
            <span className={c.num}>{i + 1}</span>
            <span className={c.text}>
              <span className={c.name}>{st.word}</span>
              <span className={c.who}>{st.who}</span>
            </span>
          </>
        );
        const cls = `${c.item} ${on ? c.on : ""}`;
        return (spaces.includes(st.space) || (st.space === "hub" && spaces.includes("terrain"))) && !on ? (
          <Link key={st.word} href={st.space === "hub" && !spaces.includes("hub") ? "/espace/terrain" : `/espace/${st.space}`} className={cls}>{body}</Link>
        ) : (
          <span key={st.word} className={cls} aria-current={on ? "step" : undefined}>{body}</span>
        );
      })}
    </nav>
  );
}
