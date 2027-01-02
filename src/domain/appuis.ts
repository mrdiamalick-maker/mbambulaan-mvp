// Les appuis aux quais : cagnottes de matériel et ateliers ou événements.
// Données de démonstration, pour montrer ce que Mbàmbulaan sait déployer.
// Aucune somme, aucun nom de donateur, aucun partenaire n'est réel.

export type CagnotteStep = "collecte" | "commande" | "livraison" | "preuve";

export const CAGNOTTE_STEPS: Array<{ key: CagnotteStep; label: string; help: string }> = [
  { key: "collecte", label: "Collecte", help: "Les contributions arrivent." },
  { key: "commande", label: "Commande", help: "Le matériel est commandé au fournisseur." },
  { key: "livraison", label: "Livraison", help: "Le matériel arrive au quai." },
  { key: "preuve", label: "Preuve publiée", help: "Photo et reçu, visibles par tous." }
];

export interface Cagnotte {
  id: string;
  quaiId: string;
  quai: string;
  title: string;
  why: string; // d'où vient le besoin, en mots simples
  icon: string;
  goal: number; // FCFA
  collected: number; // FCFA (simulé)
  contributions: number; // nombre (simulé)
  from: Array<{ label: string; share: number }>; // d'où viennent les contributions, en %
  step: CagnotteStep;
  origin?: string; // lien avec une remontée du Guichet
}

export const CAGNOTTES: Cagnotte[] = [
  { id: "cag-glace-joal", quaiId: "joal", quai: "Joal-Fadiouth", icon: "🧊", title: "Une machine à glace de secours", why: "La machine à glace du quai tombe en panne pendant la saison. Sans glace, le poisson se perd en quelques heures.", goal: 4_500_000, collected: 3_150_000, contributions: 64, from: [{ label: "Diaspora", share: 55 }, { label: "Entreprises", share: 30 }, { label: "Particuliers au Sénégal", share: 15 }], step: "collecte", origin: "Remontée au Guichet : machine à glace indisponible" },
  { id: "cag-gilets-kayar", quaiId: "kayar", quai: "Kayar", icon: "🦺", title: "120 gilets de sauvetage", why: "Beaucoup de pêcheurs sortent sans gilet. Le CLPA a recensé les pirogues qui en manquent.", goal: 2_400_000, collected: 2_400_000, contributions: 88, from: [{ label: "Diaspora", share: 48 }, { label: "Entreprises", share: 37 }, { label: "Particuliers au Sénégal", share: 15 }], step: "commande" },
  { id: "cag-caisses-yoff", quaiId: "yoff", quai: "Yoff", icon: "📦", title: "Caisses isothermes pour les mareyeuses", why: "Transporter le poisson au frais jusqu'au marché, sans perdre de valeur.", goal: 1_800_000, collected: 1_800_000, contributions: 41, from: [{ label: "Diaspora", share: 62 }, { label: "Entreprises", share: 18 }, { label: "Particuliers au Sénégal", share: 20 }], step: "preuve" },
  { id: "cag-vhf-saintlouis", quaiId: "saint-louis", quai: "Saint-Louis", icon: "📻", title: "Radios VHF pour 20 pirogues", why: "En mer, sans réseau, la radio est le seul moyen d'appeler. Plusieurs alertes de retour ont été remontées.", goal: 3_000_000, collected: 900_000, contributions: 23, from: [{ label: "Diaspora", share: 70 }, { label: "Particuliers au Sénégal", share: 30 }], step: "collecte", origin: "Remontées au Guichet : pirogues sans nouvelles" },
  { id: "cag-fumoir-mbour", quaiId: "mbour", quai: "Mbour", icon: "🔥", title: "Un fumoir amélioré pour les transformatrices", why: "Moins de bois, moins de fumée respirée, un poisson fumé de meilleure qualité.", goal: 5_200_000, collected: 1_560_000, contributions: 37, from: [{ label: "Entreprises", share: 45 }, { label: "Diaspora", share: 40 }, { label: "Particuliers au Sénégal", share: 15 }], step: "collecte" }
];

export const AMOUNTS = [5_000, 10_000, 25_000, 50_000];
export const GOALS = [500_000, 1_000_000, 2_500_000, 5_000_000];
export const QUAIS = ["Yoff", "Kayar", "Joal-Fadiouth", "Mbour", "Saint-Louis", "Hann"];

export type EventKind = "atelier" | "formation" | "journee" | "soiree" | "scolaire" | "etudes" | "en-ligne";

export interface QuaiEvent {
  id: string;
  kind: EventKind;
  quai: string;
  title: string;
  text: string;
  date: string; // ISO
  price: number; // FCFA, 0 = gratuit
  priceNote?: string;
  seats: number;
  booked: number; // simulé
  forWho: string;
  service: "visite" | "atelier"; // le formulaire qui enregistre la réservation
  publicType?: string; // pré-rempli dans le formulaire
}

export const EVENT_KIND: Record<EventKind, { label: string; icon: string }> = {
  atelier: { label: "Atelier", icon: "🛟" },
  formation: { label: "Formation", icon: "📘" },
  journee: { label: "Journée au quai", icon: "🚤" },
  soiree: { label: "Soirée au quai", icon: "🎶" },
  scolaire: { label: "Sortie scolaire", icon: "🎒" },
  etudes: { label: "Visite d'étude", icon: "🎓" },
  "en-ligne": { label: "En ligne", icon: "💻" }
};

export const EVENTS: QuaiEvent[] = [
  { id: "evt-journee-yoff", kind: "journee", quai: "Yoff", title: "Journée du quai : l'arrivée des pirogues", text: "L'arrivée des pirogues, la transformation, la dégustation, guidées par des jeunes du quai. Une part revient au quai.", date: "2027-02-13T15:00:00Z", price: 15_000, seats: 40, booked: 31, forWho: "Visiteurs, familles, diaspora de passage", service: "visite", publicType: "Un groupe" },
  { id: "evt-soiree-yoff", kind: "soiree", quai: "Yoff", title: "Soirée au quai : musique et poisson grillé", text: "Des artistes du quartier, le poisson du jour grillé par les femmes du quai, face à la mer. Une part de chaque entrée revient au quai.", date: "2027-02-20T18:30:00Z", price: 10_000, seats: 120, booked: 64, forWho: "Jeunes, familles, amis", service: "visite", publicType: "Un groupe" },
  { id: "evt-guetndar-weekend", kind: "journee", quai: "Saint-Louis", title: "Week-end à Guet Ndar : pirogues, fleuve et océan", text: "Le retour des pirogues sur la Langue de Barbarie, les pirogues peintes, les sites de transformation, avec des guides du quartier.", date: "2027-03-13T09:00:00Z", price: 25_000, seats: 30, booked: 11, forWho: "Visiteurs, diaspora, groupes d'amis", service: "visite", publicType: "Un groupe" },
  { id: "evt-joal-fadiouth", kind: "journee", quai: "Joal-Fadiouth", title: "Journée Joal-Fadiouth : le quai et l'île aux coquillages", text: "Le matin au quai de Joal, l'après-midi sur l'île de Fadiouth : le pont de bois, les greniers sur pilotis, la mangrove en pirogue.", date: "2027-02-27T09:00:00Z", price: 12_000, seats: 40, booked: 18, forWho: "Familles, visiteurs, groupes", service: "visite", publicType: "Un groupe" },
  { id: "evt-scolaire-yoff", kind: "scolaire", quai: "Yoff", title: "Sortie scolaire : d'où vient le poisson ?", text: "Une matinée au quai pour une classe : les pirogues, les métiers, la sécurité en mer, la conservation. Les élèves posent leurs questions aux pêcheurs et aux transformatrices.", date: "2027-02-18T09:00:00Z", price: 0, priceNote: "Gratuit pour les premières écoles partenaires", seats: 60, booked: 28, forWho: "Écoles primaires, collèges, lycées", service: "visite", publicType: "Une école ou une classe" },
  { id: "evt-etudes-kayar", kind: "etudes", quai: "Kayar", title: "Visite d'étude : la filière de la pêche artisanale", text: "Une journée pour comprendre la filière de l'intérieur : débarquement, mareyage, transformation, organisation du quai. Échanges avec le CLPA.", date: "2027-03-06T08:30:00Z", price: 2_000, priceNote: "2 000 FCFA par étudiant, reversés au quai", seats: 40, booked: 12, forWho: "Universités, écoles de formation, instituts", service: "visite", publicType: "Une université ou une école de formation" },
  { id: "evt-securite-kayar", kind: "atelier", quai: "Kayar", title: "Sécurité en mer : gilet, radio, signal", text: "Bien porter son gilet, prévenir avant de sortir, donner l'alerte au bon moment.", date: "2027-01-23T09:00:00Z", price: 0, priceNote: "Gratuit pour les pêcheurs", seats: 30, booked: 22, forWho: "Pêcheurs et capitaines", service: "atelier" },
  { id: "evt-hygiene-yoff", kind: "formation", quai: "Yoff", title: "Hygiène et conservation du poisson", text: "Glace, caisses, propreté : garder le poisson frais, du quai au marché.", date: "2027-02-06T09:00:00Z", price: 5_000, seats: 25, booked: 14, forWho: "Mareyeuses, transformatrices, vendeurs", service: "atelier" },
  { id: "evt-caisse-joal", kind: "formation", quai: "Joal-Fadiouth", title: "Tenir sa caisse et ses ventes", text: "Noter ses ventes, connaître son prix de revient, épargner pour le matériel.", date: "2027-02-20T10:00:00Z", price: 3_000, seats: 20, booked: 9, forWho: "Transformatrices et petites entreprises du quai", service: "atelier" },
  { id: "evt-diaspora-ligne", kind: "en-ligne", quai: "En ligne", title: "Soirée diaspora : un quai à soutenir", text: "Une heure pour découvrir un quai, ses besoins, et les cagnottes en cours.", date: "2027-02-27T19:00:00Z", price: 0, seats: 200, booked: 76, forWho: "Diaspora et entreprises", service: "atelier" }
];

export const OUTING_KINDS: EventKind[] = ["journee", "soiree", "scolaire", "etudes"];

// Le lien vers le formulaire, pré-rempli pour cette sortie ou cet atelier.
export function eventFormHref(e: QuaiEvent) {
  const q = new URLSearchParams({ service: e.service, evenement: e.id });
  return `/filiere/demande?${q.toString()}`;
}

export const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n).replace(/\s/g, " ")} FCFA`;

export const percent = (c: Pick<Cagnotte, "collected" | "goal">) => Math.min(100, Math.round((c.collected / c.goal) * 100));

export function stepIndex(step: CagnotteStep) {
  return CAGNOTTE_STEPS.findIndex((s) => s.key === step);
}

export function appuisTotals(cagnottes: Cagnotte[] = CAGNOTTES, events: QuaiEvent[] = EVENTS) {
  return {
    cagnottes: cagnottes.length,
    funded: cagnottes.filter((c) => c.collected >= c.goal).length,
    collected: cagnottes.reduce((n, c) => n + c.collected, 0),
    contributions: cagnottes.reduce((n, c) => n + c.contributions, 0),
    events: events.length,
    booked: events.reduce((n, e) => n + e.booked, 0),
    quais: new Set([...cagnottes.map((c) => c.quai), ...events.filter((e) => e.kind !== "en-ligne").map((e) => e.quai)]).size
  };
}

// Le message WhatsApp qui fait connaître une cagnotte (sans lien dans le
// premier message : on envoie le lien si la personne répond).
export function cagnotteMessage(c: Cagnotte) {
  return [
    `${c.icon} *${c.title} · ${c.quai}*`,
    "",
    c.why,
    "",
    `Déjà ${fcfa(c.collected)} sur ${fcfa(c.goal)} (${percent(c)} %), grâce à ${c.contributions} contributions.`,
    "Chaque franc est suivi : commande, livraison, puis photo et reçu publiés.",
    "",
    "Vous voulez participer ? Répondez « oui » et nous vous envoyons le lien."
  ].join("\n");
}

export function eventReminder(e: QuaiEvent) {
  const day = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(e.date));
  return [
    `${EVENT_KIND[e.kind].icon} *Rappel · ${e.title}*`,
    "",
    `📅 ${day}${e.kind === "en-ligne" ? "" : ` · quai de ${e.quai}`}`,
    `🎟️ ${e.price ? fcfa(e.price) : e.priceNote ?? "Gratuit"}`,
    "",
    "Répondez « 1 » pour confirmer votre place, « 2 » si vous ne pouvez plus venir."
  ].join("\n");
}

// Ajoute aux données de démonstration ce que les visiteurs et l'équipe ont
// fait (contributions, réservations, cagnottes proposées), conservé sur le serveur.
export function mergeAppuis(log?: { gifts: Array<{ cagnotteId: string; amount: number }>; bookings: Array<{ eventId: string }>; proposals: Array<{ id: string; quai: string; title: string; goal: number }> }) {
  const gifts = log?.gifts ?? [];
  const proposals: Cagnotte[] = (log?.proposals ?? []).slice().reverse().map((p) => ({ id: p.id, quaiId: p.quai.toLowerCase(), quai: p.quai, icon: "🛠️", title: p.title, why: "Besoin proposé au Guichet, à vérifier avec le CLPA avant l'ouverture.", goal: p.goal, collected: 0, contributions: 0, from: [], step: "collecte" }));
  const cagnottes = [...proposals, ...CAGNOTTES].map((c) => {
    const mine = gifts.filter((g) => g.cagnotteId === c.id);
    return { ...c, collected: c.collected + mine.reduce((n, g) => n + g.amount, 0), contributions: c.contributions + mine.length };
  });
  const events = EVENTS.map((e) => ({ ...e, booked: Math.min(e.seats, e.booked + (log?.bookings ?? []).filter((b) => b.eventId === e.id).length) }));
  return { cagnottes, events };
}
