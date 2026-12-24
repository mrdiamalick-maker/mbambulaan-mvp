import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import q from "./quai.module.css";

// Sur l'accueil, juste après l'ouverture : à qui sert Mbàmbulaan en premier.
// Sans la confiance des gens du quai, aucun signal ne remonte.
const FR = {
  over: "D'abord pour ceux qui vivent du quai",
  h2: "Vous parlez. Quelqu'un répond.",
  p: "Un message vocal, un appel, un mot au relais : Mbàmbulaan fait remonter ce que vous vivez jusqu'à ceux qui peuvent agir, et revient vers vous avec la suite.",
  cards: [
    { key: "pecheurs", who: "Pêcheurs", line: "Une pirogue sans nouvelles : l'alerte part tout de suite.", photo: "/images/photos/accueil-littoral.jpg" },
    { key: "transformatrices", who: "Transformatrices", line: "Vos besoins deviennent des projets, avec des preuves.", photo: "/images/photos/femmes-transformation.jpg" },
    { key: "mareyeurs", who: "Mareyeurs", line: "Glace, camion, acheteur : trouvés près du quai.", photo: "/images/photos/quai-froid.jpg" },
    { key: "jeunes", who: "Jeunes", line: "Un travail de relais près de chez vous.", photo: "/images/photos/jeunes-formation.jpg" }
  ],
  promises: ["Gratuit", "Dans votre langue", "On vous répond toujours", "Jamais utilisé pour vous contrôler"],
  cta: "Ce que Mbàmbulaan vous apporte"
};
const EN = {
  over: "First for those who live from the landing site",
  h2: "You speak. Someone answers.",
  p: "A voice message, a call, a word to the relay: Mbàmbulaan carries what you face to those who can act, and comes back to you with what happens next.",
  cards: [
    { key: "pecheurs", who: "Fishers", line: "A canoe with no news: the alert goes out at once.", photo: "/images/photos/accueil-littoral.jpg" },
    { key: "transformatrices", who: "Women processors", line: "Your needs become projects, with proof.", photo: "/images/photos/femmes-transformation.jpg" },
    { key: "mareyeurs", who: "Fish traders", line: "Ice, a truck, a buyer: found near the site.", photo: "/images/photos/quai-froid.jpg" },
    { key: "jeunes", who: "Young people", line: "A relay job close to home.", photo: "/images/photos/jeunes-formation.jpg" }
  ],
  promises: ["Free", "In your language", "Always an answer", "Never used to control you"],
  cta: "What Mbàmbulaan brings you (FR)"
};

export function Quai({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const T = lang === "en" ? EN : FR;
  return (
    <div className={q.wrap}>
      <div className={q.head}>
        <span className={q.over}>{T.over}</span>
        <h2 className={q.h2}>{T.h2}</h2>
        <p className={q.p}>{T.p}</p>
      </div>
      <div className={q.cards}>
        {T.cards.map((c) => (
          <Link key={c.key} href={`/pour-vous#${c.key}`} className={q.card}>
            <Image src={c.photo} alt="" width={480} height={270} className={q.img} />
            <span className={q.who}>{c.who}</span>
            <span className={q.line}>{c.line}</span>
          </Link>
        ))}
      </div>
      <div className={q.foot}>
        <ul className={q.promises}>
          {T.promises.map((x) => <li key={x}><CheckCircle2 size={16} /> {x}</li>)}
        </ul>
        <Link href="/pour-vous" className={q.cta}>{T.cta} <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}
