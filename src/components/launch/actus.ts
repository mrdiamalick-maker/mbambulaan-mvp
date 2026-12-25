// Actualités de la page d'accueil : trois au maximum, la plus récente en
// tête. Chacune reprend une décision publique (date, source) et dit en une
// phrase ce que Mbàmbulaan y apporte. Ton sobre : prévention et sécurité,
// jamais d'opportunisme. À chaque nouvelle annonce, retirer la plus ancienne.
export interface Actu {
  date: string;
  tag: string;
  title: string;
  answer: string;
  source: { label: string; url: string };
  video?: { src: string; poster: string };
  link?: { label: string; href: string };
}

export const ACTUS: Actu[] = [
  {
    date: "25 décembre 2026",
    tag: "Suivi des projets",
    title: "Le BOCS, sous la Primature, renforce le suivi des projets prioritaires de l'État pour 2027 : Delivery Units dans les ministères, détection et levée des blocages.",
    answer: "Mbàmbulaan apporte ce qui remonte des quais : les blocages vus sur le terrain, les décisions prises et les résultats pour les populations, en complément de ce suivi.",
    source: { label: "RTS", url: "https://www.rts.sn/actualite/detail/a-la-une/le-bocs-renforce-le-suivi-des-projets-prioritaires-de-letat-et-prepare-les-perspectives-de-2027" }
  },
  {
    date: "21 décembre 2026",
    tag: "Prévention",
    title: "La ministre des Pêches appelle les CLPA à devenir des relais de prévention des départs en mer.",
    answer: "Mbàmbulaan leur en donne les moyens : sensibiliser sur chaque quai, faire remonter les alertes de sécurité en mer, proposer d'autres voies aux jeunes.",
    source: { label: "Seneweb", url: "https://www.seneweb.com/fr/news/Societe/migration-clandestine-amy-mara-appelle-les-clpa-a-la-rescousse-les-acteurs-reclament-des-moyens-pour-agir_n_999007075.html" },
    video: { src: "/video/prevention-clpa.mp4", poster: "/video/prevention-clpa.jpg" }
  },
  {
    date: "10 décembre 2026",
    tag: "Jeunesse",
    title: "Le Conseil des ministres demande d'étudier les causes économiques et sociales des départs, et fixe des objectifs datés de formation et d'emploi pour les jeunes.",
    answer: "Mbàmbulaan fait remonter, quai par quai, ce qui manque aux jeunes du littoral, et mesure les formations suivies et les emplois créés.",
    source: { label: "Afrique-sur7", url: "https://www.afrique-sur7.fr/conseil-des-ministres-senegal-10-decembre-2026" }
  }
];
