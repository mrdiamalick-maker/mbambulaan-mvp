// English version of the home page content. Same structure and same photos
// as the French files (home-content.ts, Modele.tsx, actus.ts, VideoCards.tsx).
// Keep both in step: any change to a French text is made here too.
import type { PhotoTab } from "./PhotoTabs";
import type { Actu } from "./actus";

export const SPACES_EN: PhotoTab[] = [
  {
    key: "terrain", label: "The landing site reports", over: "On the landing site · by WhatsApp, call or relay",
    title: "A call, a relay, a voice message",
    text: "Fishers, fish traders and women processors report what they face on the landing site, in their own language. No app to install: what matters is the signal.",
    photo: "/images/photos/terrain-signal.jpg", alt: "A woman processor reports a problem by phone from her smoking site"
  },
  {
    key: "hub", label: "The Desk", over: "The Desk · read, reply, settle",
    title: "A desk for each landing site, and for the whole coast",
    text: "The relay, the CLPA and the Mbàmbulaan team handle what comes in at the same Guichet (the desk): reply, pass on to the State or settle, then tell the person who reported.",
    tag: "Jobs for coastal youth",
    photo: "/images/photos/hub-coordination.jpg", alt: "The Guichet team follows reports on a map of the coast"
  },
  {
    key: "etat", label: "The State", over: "The State · it sees and decides",
    title: "A national view, landing site by landing site",
    text: "What is reported, what is urgent, what is solved: the State sees what matters, decides, and has well-documented projects to present to its partners.",
    photo: "/images/photos/etat-decision.jpg", alt: "Officials study a map of the coast in a meeting"
  },
  {
    key: "retour", label: "Back to the site", over: "Back to the field · the loop closes",
    title: "The person who reported is told",
    text: "The machine is repaired, the canoe is back: the relay gets back to the person who raised the alert. That is what builds trust, and the will to report again.",
    photo: "/images/photos/hub-relais.jpg", alt: "A field relay comes back to two fishers on the beach"
  },
  {
    key: "informer", label: "The State informs", over: "From the State to the site · information flows down",
    title: "State schemes reach the landing site",
    text: "Fishing permits, life jackets, funding for groups: many people do not know what exists for them. Relays explain it on the landing site, in their language, and questions flow back up.",
    photo: "/images/photos/jeunes-formation.jpg", alt: "An information session with coastal youth",
    href: "/visite", cta: "See the full tour"
  }
];

export const IMPACTS_EN: PhotoTab[] = [
  { key: "proximite", label: "Proximity", title: "The State present on every landing site", text: "Listen to what each landing site lives through, let people know what the State decides, announce results to those who were waiting. No middlemen and no politics: Mbàmbulaan serves the link, whatever the government.", photo: "/images/photos/hub-relais.jpg", alt: "A landing-site relay talks with two fishers" },
  { key: "emploi", label: "Youth jobs", title: "Jobs close to home", text: "A trusted relay on each landing site, trained operators at the Guichet: a local future for coastal youth.", photo: "/images/photos/jeunes-formation.jpg", alt: "A training session for coastal youth on the beach" },
  { key: "securite", label: "Safety at sea", title: "An early alert, followed until the return", text: "A canoe with no news, missing safety equipment: the alert starts on the landing site and is no longer lost.", photo: "/images/photos/accueil-littoral.jpg", alt: "Fish landed at dawn on a beach" },
  { key: "climat", label: "Climate and coast", title: "Where climate hits, dated and located", text: "Erosion, swell, pollution: every exposed landing site is known, to guide adaptation investment.", photo: "/images/photos/littoral-climat.jpg", alt: "A fishing village protects its landing site from erosion" },
  { key: "eco", label: "Blue economy", title: "Less fish lost, more value", text: "A cold chain that holds, outlets to markets and ports: incomes protected.", photo: "/images/photos/quai-froid.jpg", alt: "Ice poured on fresh fish at the landing site" },
  { key: "femmes", label: "Women processors", title: "Needs made visible at last", text: "Sites, equipment and needs of women processors: recorded and turned into fundable projects.", photo: "/images/photos/femmes-transformation.jpg", alt: "Women sort fish in a modern processing area" },
  { key: "transparence", label: "Transparency", title: "Every franc linked to a result", text: "Dated signals, recorded decisions, measured results: the State and its partners see what changed on the ground.", photo: "/images/photos/etat-decision.jpg", alt: "Officials study a map of the coast in a meeting", href: "/visite", cta: "See the impacts in the tour" }
];

export const PILLARS_EN: Array<{ title: string; text: string; photo: string; alt: string; href: string }> = [
  { title: "Listen to every landing site", text: "Every fisher, processor or fish trader is heard in their own language, and gets an answer.", photo: "/images/photos/hub-relais.jpg", alt: "A landing-site relay talks with fishers", href: "/pour-vous" },
  { title: "Prevent risks at sea", text: "Raise awareness on every landing site and pass alerts quickly to the State services in charge of rescue.", photo: "/images/photos/accueil-littoral.jpg", alt: "Canoes landing at dawn", href: "/mbambulaan" },
  { title: "From problems to opportunities", text: "A breakdown, a lack of ice, a loss: every signal becomes a solution, a project, a service or a job. This is the Mbàmbulaan accelerator.", photo: "/images/photos/jeunes-formation.jpg", alt: "A training session for coastal youth on the beach", href: "/filiere" },
  { title: "Develop the sector", text: "Cold chain, processing, infrastructure: projects born on the ground, prioritised with the State, ready to be funded.", photo: "/images/photos/quai-froid.jpg", alt: "Ice poured over fresh fish on the landing site", href: "/mbambulaan#financement" }
];

export const PEOPLE_EN: Array<{ title: string; text: string; photo: string; alt: string }> = [
  { title: "Landing-site relays", text: "Recruited from the community and trained, they collect signals, check on the spot and get back to everyone.", photo: "/images/photos/hub-relais.jpg", alt: "A landing-site relay talks with fishers" },
  { title: "The Guichet team", text: "Young operators who answer each report and follow it with the services concerned, until it is settled.", photo: "/images/photos/hub-coordination.jpg", alt: "Young operators follow signals on a map of the coast" },
  { title: "Landing-site committees", text: "With the CLPA (local artisanal fishing councils), prevention relays on each landing site, professional organisations and local authorities: the programme is designed to be built with those who live the landing site.", photo: "/images/photos/femmes-transformation.jpg", alt: "Women processors at work in a fitted area" },
  { title: "Training", text: "Mbàmbulaan spots training needs on each landing site and links them to existing courses, such as those of the 3FPT, the national vocational training fund.", photo: "/images/photos/jeunes-formation.jpg", alt: "A training session for coastal youth on the beach" }
];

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

export const ACTUS_EN: Actu[] = [
  {
    date: "25 December 2026",
    tag: "Project delivery",
    title: "The BOCS, the Prime Minister's office unit for priority projects, strengthens project tracking for 2027: Delivery Units in ministries, spotting and clearing bottlenecks.",
    answer: "Mbàmbulaan brings what rises from the landing sites: bottlenecks seen on the ground, decisions taken and results for people, complementing this tracking.",
    source: { label: "RTS (French)", url: "https://www.rts.sn/actualite/detail/a-la-une/le-bocs-renforce-le-suivi-des-projets-prioritaires-de-letat-et-prepare-les-perspectives-de-2027" }
  },
  {
    date: "21 December 2026",
    tag: "Prevention",
    title: "Senegal's Fisheries Minister calls on the CLPA, the local fishing councils, to become relays for preventing dangerous departures at sea.",
    answer: "Mbàmbulaan gives them the means: raise awareness on each landing site, pass on safety-at-sea alerts, offer young people other paths.",
    source: { label: "Seneweb (French)", url: "https://www.seneweb.com/fr/news/Societe/migration-clandestine-amy-mara-appelle-les-clpa-a-la-rescousse-les-acteurs-reclament-des-moyens-pour-agir_n_999007075.html" },
    video: { src: "/video/prevention-clpa.mp4", poster: "/video/prevention-clpa.jpg" }
  },
  {
    date: "10 December 2026",
    tag: "Youth",
    title: "The Council of Ministers asks for a study of the economic and social causes of departures, and sets dated training and job targets for young people.",
    answer: "Mbàmbulaan reports, landing site by landing site, what coastal youth lack, and measures the training followed and the jobs created.",
    source: { label: "Afrique-sur7 (French)", url: "https://www.afrique-sur7.fr/conseil-des-ministres-senegal-10-decembre-2026" }
  }
];

export const LEVEL_VIDEOS_EN = [
  { key: "terrain", over: "Level 1 · in French", title: "The landing site, on WhatsApp", text: "One message, one reply, one result.", src: "/video/niveau-terrain.mp4", poster: "/video/niveau-terrain.jpg" },
  { key: "coordination", over: "Level 2 · in French", title: "The Guichet", text: "Reply, pass on to the State, settle.", src: "/video/niveau-coordination.mp4", poster: "/video/niveau-coordination.jpg" },
  { key: "etat", over: "Level 3 · in French", title: "State", text: "See, decide, develop.", src: "/video/niveau-etat.mp4", poster: "/video/niveau-etat.jpg" }
];

export const PARTNERS_EN: Array<{ who: string; gain: string; proof: string; href: string; cta: string }> = [
  { who: "The State and its services", gain: "See every landing site on the map, decide on facts, inform the field and announce results, with no debt.", proof: "The case: a broken ice machine in Joal, from the fish trader's message to the decision, then the landing site informed.", href: "/visite", cta: "See the case in the tour" },
  { who: "Donors, agencies and NGOs", gain: "Target donations and investments, track how equipment is used, prove impact site by site.", proof: "The case: repeated breakdowns become a shared cold-chain project, with evidence from the field.", href: "/visite", cta: "See the case in the tour" },
  { who: "Companies", gain: "Sponsor a landing site as part of a CSR approach, with proof; meet real needs: cold chain, equipment, buying products.", proof: "The case: a company sponsors insulated boxes in Kayar and receives the report.", href: "/filiere/demande?service=parrainage", cta: "Sponsor a landing site (FR)" },
  { who: "CLPAs, local authorities and communities", gain: "Be heard in your own language, followed up and informed; prevent risks at sea; part of the services revenue goes to the landing site.", proof: "The case: a fisher reports a missing pirogue in Saint-Louis; the alert goes out at once.", href: "/pour-vous", cta: "What Mbàmbulaan brings the landing site (FR)" }
];
