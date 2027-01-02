// English version of the home page content. Same structure and same photos
// as the French files (home-content.ts, Modele.tsx, actus.ts, VideoCards.tsx).
// Keep both in step: any change to a French text is made here too.





export const CYCLE_EN = [
  { title: "The field reports", text: "needs, including training" },
  { title: "The Desk qualifies", text: "reliable data" },
  { title: "The State prioritises", text: "and informs the field" },
  { title: "Projects are prepared", text: "ready-to-fund files" },
  { title: "Partners fund", text: "donors, investors, companies" },
  { title: "Results are measured", text: "and the site is told" }
];

export const GAINS_EN = [
  { who: "The State", text: "Projects ready to present to its partners, external funds secured, proven results, without debt." },
  { who: "Development partners", text: "Projects born on the ground, aligned with national priorities, followed and measured through to the result." },
  { who: "Companies", text: "Measurable and visible CSR, local roots, and new markets: cold chain, equipment, services." },
  { who: "Investors", text: "Profitable, high-impact landing-site projects, identified on the ground and followed up: cold chain, processing, equipment." },
  { who: "Communities", text: "Answers to their signals, access to State schemes and training, jobs for young people and income." }
];



export const PARTNERS_EN: Array<{ who: string; gain: string; proof: string; href: string; cta: string }> = [
  { who: "The State and its services", gain: "See every landing site on the map, decide on facts, inform the field and announce results, with no debt.", proof: "The case: a broken ice machine in Joal, from the fish trader's message to the decision, then the landing site informed.", href: "/espace-etat", cta: "Ask for a presentation (FR)" },
  { who: "Donors, agencies and NGOs", gain: "Target donations and investments, track how equipment is used, prove impact site by site.", proof: "The case: repeated breakdowns become a shared cold-chain project, with evidence from the field.", href: "/soutenir", cta: "See the equipment funds (FR)" },
  { who: "Companies", gain: "Sponsor a landing site as part of a CSR approach, with proof; meet real needs: cold chain, equipment, buying products.", proof: "The case: a company sponsors insulated boxes in Kayar and receives the report.", href: "/filiere/demande?service=parrainage", cta: "Sponsor a landing site (FR)" },
  { who: "CLPAs, local authorities and communities", gain: "Be heard in your own language, followed up and informed; prevent risks at sea; part of the services revenue goes to the landing site.", proof: "The case: a fisher reports a missing pirogue in Saint-Louis; the alert goes out at once.", href: "/pour-vous", cta: "What Mbàmbulaan brings the landing site (FR)" }
];
