import m from "./modele.module.css";
import { CYCLE_EN, GAINS_EN } from "./content-en";

// Le modèle du programme : un cercle vertueux qui va du signal du terrain
// au financement des projets, puis aux résultats mesurés ; ce que chaque
// acteur y gagne ; et d'où vient l'argent. Aucun partenaire n'est engagé :
// ce sont des cibles. Le programme ne recourt pas à l'endettement.

export const CYCLE = [
  { title: "Le terrain signale", text: "besoins et besoins en formation" },
  { title: "La Coordination qualifie", text: "des données fiables" },
  { title: "L'État priorise", text: "et informe le terrain" },
  { title: "Les projets sont montés", text: "des dossiers prêts à financer" },
  { title: "Les partenaires financent", text: "bailleurs, investisseurs, entreprises" },
  { title: "Les résultats sont mesurés", text: "et le quai est prévenu" }
];

export const GAINS = [
  { who: "L'État", text: "Des projets prêts à présenter à ses partenaires, des fonds extérieurs captés, des résultats prouvés, sans endettement." },
  { who: "Les partenaires de développement", text: "Des projets nés du terrain, alignés sur les priorités nationales, suivis et mesurés jusqu'au résultat." },
  { who: "Les entreprises", text: "Une RSE mesurable et visible, un ancrage local, et de nouveaux marchés : froid, équipements, services." },
  { who: "Les investisseurs", text: "Des projets de quai rentables et à impact, repérés sur le terrain et suivis : froid, transformation, équipements." },
  { who: "Les communautés", text: "Des réponses à leurs signaux, l'accès aux dispositifs et aux formations de l'État, des emplois pour les jeunes et des revenus." }
];

export const SOURCES = [
  { who: "L'État", role: "Le cadre", text: "Convention, comité de pilotage, contribution en nature et porte d'entrée vers ses partenaires." },
  { who: "Les partenaires de développement", role: "Le programme et les projets", text: "JICA, GIZ, Banque mondiale, Union européenne, AFD, fonds climat : ils financent déjà la filière et cherchent des projets prêts." },
  { who: "Les entreprises", role: "Quai partenaire", text: "Une entreprise soutient un quai (relais, équipement, suivi) et reçoit un rapport d'impact pour sa démarche RSE." },
  { who: "Les investisseurs nationaux", role: "Une piste pour les projets rentables", text: "Des fonds comme le FONSIS investissent dans des projets rentables et à impact. Certains projets de quai (froid, transformation) pourraient leur être présentés, avec l'État." },
  { who: "Les services du programme", role: "Un revenu durable", text: "Montage de projets, mesure d'impact et campagnes d'information pour les programmes existants." }
];

const R = 170, CX = 280, CY = 280;
const pos = (k: number) => {
  const a = ((-90 + k * 60) * Math.PI) / 180;
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
};

export function Cercle({ dark = false, lang = "fr" }: { dark?: boolean; lang?: "fr" | "en" }) {
  const en = lang === "en";
  const cycle = en ? CYCLE_EN : CYCLE;
  const ink = dark ? "#ffffff" : "#042442";
  const quiet = dark ? "#c8d6e3" : "#69727d";
  const ring = dark ? "#1e4670" : "#dce3ea";
  // Étiquettes : au-dessus, à droite, à droite, en dessous, à gauche, à gauche.
  const label = (k: number) => {
    const p = pos(k);
    if (k === 0) return { x: p.x, y: p.y - 58, anchor: "middle" as const };
    if (k === 3) return { x: p.x, y: p.y + 56, anchor: "middle" as const };
    if (k === 1 || k === 2) return { x: p.x + 42, y: p.y - 4, anchor: "start" as const };
    return { x: p.x - 42, y: p.y - 4, anchor: "end" as const };
  };
  return (
    <div className={m.cycle}>
      <svg className={m.svg} viewBox="-200 0 960 560" role="img" aria-label={en ? "A virtuous circle: from the field signal to project funding, then measured results" : "Un cercle vertueux : du signal du terrain au financement des projets, puis aux résultats mesurés"}>
        <defs>
          <marker id="cycle-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#009bd1" />
          </marker>
        </defs>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={ring} strokeWidth="2" />
        {cycle.map((_, k) => {
          const a1 = ((-90 + k * 60 + 14) * Math.PI) / 180;
          const a2 = ((-90 + (k + 1) * 60 - 14) * Math.PI) / 180;
          return (
            <path key={`arc-${k}`} d={`M${CX + R * Math.cos(a1)} ${CY + R * Math.sin(a1)} A${R} ${R} 0 0 1 ${CX + R * Math.cos(a2)} ${CY + R * Math.sin(a2)}`} fill="none" stroke="#009bd1" strokeWidth="2.5" markerEnd="url(#cycle-arrow)" />
          );
        })}
        {cycle.map((step, k) => {
          const p = pos(k), l = label(k), money = k === 4;
          return (
            <g key={step.title}>
              <circle cx={p.x} cy={p.y} r="28" fill={money ? "#009bd1" : "#004c93"} />
              <text x={p.x} y={p.y + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill="#ffffff">{k + 1}</text>
              <text x={l.x} y={l.y} textAnchor={l.anchor} fontSize="18" fontWeight="700" fill={ink}>{step.title}</text>
              <text x={l.x} y={l.y + 24} textAnchor={l.anchor} fontSize="16" fill={quiet}>{step.text}</text>
            </g>
          );
        })}
        <text x={CX} y={CY - 14} textAnchor="middle" fontSize="22" fontWeight="700" fill={dark ? "#9fd6f2" : "#004c93"}>{en ? "A virtuous circle" : "Un cercle vertueux"}</text>
        <text x={CX} y={CY + 14} textAnchor="middle" fontSize="16" fill={quiet}>{en ? "each successful project" : "chaque projet réussi"}</text>
        <text x={CX} y={CY + 36} textAnchor="middle" fontSize="16" fill={quiet}>{en ? "attracts the next" : "attire le suivant"}</text>
      </svg>
      <ol className={m.list}>
        {cycle.map((step, k) => (
          <li key={step.title} className={m.item}>
            <span className={`${m.num} ${k === 4 ? m.numMoney : ""}`}>{k + 1}</span>
            <span><b>{step.title}</b> · {step.text}</span>
          </li>
        ))}
        <li className={m.loop}>{en ? "Then the circle starts again: each successful project attracts the next." : "Puis le cercle recommence : chaque projet réussi attire le suivant."}</li>
      </ol>
    </div>
  );
}

export function Gains({ dark = false, lang = "fr" }: { dark?: boolean; lang?: "fr" | "en" }) {
  const gains = lang === "en" ? GAINS_EN : GAINS;
  return (
    <div className={m.gains}>
      {gains.map((g) => (
        <div key={g.who} className={`${m.gain} ${dark ? m.gainDark : ""}`}>
          <span className={m.who}>{g.who}</span>
          <p className={m.text}>{g.text}</p>
        </div>
      ))}
    </div>
  );
}

export function Sources() {
  return (
    <div className={m.sources}>
      {SOURCES.map((src, k) => (
        <div key={src.who} className={`${m.source} ${k === 1 ? m.sourceMain : ""}`}>
          <span className={m.role}>{src.role}</span>
          <span className={m.who}>{src.who}</span>
          <p className={m.text}>{src.text}</p>
        </div>
      ))}
    </div>
  );
}
