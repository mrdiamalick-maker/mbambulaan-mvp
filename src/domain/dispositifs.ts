import type { ProductState, Role } from "./types";

// Informer le terrain : l'État fait connaître ses dispositifs aux acteurs
// du littoral, par les relais de quai et des messages ciblés.
//
// Les dispositifs ci-dessous sont réels et sourcés. Les campagnes, leurs
// cibles et leurs résultats sont des données de démonstration : aucune
// campagne n'a été diffusée. Les modalités d'accès ne sont pas inventées :
// les messages renvoient vers le service régional des pêches, la CLPA ou
// l'organisme porteur.

export type Dispositif = {
  id: string;
  title: string;
  porteur: string;
  pourQui: string;
  ceQueCestQuoi: string;
  fait: string;
  source: { label: string; url: string };
  roles: Role[];
};

export const DISPOSITIFS: Dispositif[] = [
  {
    id: "prevention-clpa",
    title: "Prévenir les départs en mer avec les CLPA",
    porteur: "Ministère des Pêches et de l'Économie maritime, avec les CLPA",
    pourQui: "Les jeunes des communautés de pêche et leurs familles",
    ceQueCestQuoi: "Les CLPA deviennent des relais de prévention : campagnes de sensibilisation et comités d'alerte dans des sites pilotes, avec les services des pêches.",
    fait: "Annoncé le 21 décembre 2026 par la ministre des Pêches, Amy Mara Dièye.",
    source: { label: "Seneweb, 21 décembre 2026", url: "https://www.seneweb.com/fr/news/Societe/migration-clandestine-amy-mara-appelle-les-clpa-a-la-rescousse-les-acteurs-reclament-des-moyens-pour-agir_n_999007075.html" },
    roles: ["capitaine", "mareyeur", "transformateur", "prestataire"]
  },
  {
    id: "permis",
    title: "Permis de pêche artisanale et immatriculation des pirogues",
    porteur: "Ministère des Pêches et de l'Économie maritime",
    pourQui: "Propriétaires et capitaines de pirogues",
    ceQueCestQuoi: "Immatriculer sa pirogue et obtenir son permis de pêche artisanale.",
    fait: "10 592 permis délivrés pour 20 689 pirogues enregistrées, soit 51 % : près d'une pirogue enregistrée sur deux reste à informer.",
    source: { label: "Primature, actions et réalisations, pêche et économie maritime", url: "https://primature.sn/actions-et-realisations/peche-et-economie-maritime/accord-avec-la-mauritanie" },
    roles: ["capitaine"]
  },
  {
    id: "gilets",
    title: "Gilets de sauvetage et sécurité en mer",
    porteur: "Ministère des Pêches et de l'Économie maritime",
    pourQui: "Pêcheurs et équipages",
    ceQueCestQuoi: "Programme de gilets de sauvetage et missions de sensibilisation à la sécurité en mer.",
    fait: "36 110 gilets distribués gratuitement en 2024 dans douze régions.",
    source: { label: "Primature, assurer la sécurité des pêcheurs", url: "https://primature.sn/actions-et-realisations/peche-et-economie-maritime/assurer-la-securite-des-pecheurs" },
    roles: ["capitaine"]
  },
  {
    id: "der",
    title: "Financements pour les groupements de femmes et de jeunes",
    porteur: "Délégation générale à l'entrepreneuriat rapide des femmes et des jeunes (DER/FJ)",
    pourQui: "Transformatrices, mareyeuses, groupements de jeunes",
    ceQueCestQuoi: "Des financements accessibles aux groupements formalisés de femmes et de jeunes.",
    fait: "La DER/FJ appelle les acteurs de la pêche à formaliser leurs groupements pour accéder à davantage de financements.",
    source: { label: "Ndarinfo, la DER/FJ et la pêche artisanale", url: "https://www.ndarinfo.com/Le-Gouvernement-reitere-sa-volonte-de-moderniser-la-peche-artisanale_a38708.html" },
    roles: ["transformateur", "mareyeur"]
  },
  {
    id: "transformation",
    title: "Unités modernes de transformation à Ziguinchor",
    porteur: "Ministère des Pêches et de l'Économie maritime",
    pourQui: "Femmes transformatrices de Casamance",
    ceQueCestQuoi: "Trois unités de transformation des produits halieutiques, aux normes d'hygiène, dont les travaux ont été lancés en octobre 2026.",
    fait: "Travaux lancés le 21 octobre 2026 à Ziguinchor.",
    source: { label: "allAfrica, filière halieutique, 22 octobre 2026", url: "https://fr.allafrica.com/stories/202610220298.html" },
    roles: ["transformateur"]
  },
  {
    id: "formation-marins",
    title: "Formation des marins de la Petite Côte",
    porteur: "3FPT, Fonds de financement de la formation professionnelle et technique",
    pourQui: "Pêcheurs, mareyeurs et femmes transformatrices de la Petite Côte",
    ceQueCestQuoi: "Formations à la sécurité en mer, aux techniques de survie, à la lutte contre l'incendie et aux premiers secours, et bons de formation pour les femmes de la transformation.",
    fait: "Lancé en novembre 2026 à Nianing, pour un début de 1 000 pêcheurs marins, avec une extension prévue vers Kayar, Saint-Louis et la Casamance.",
    source: { label: "allAfrica, programme « Marins de la Petite Côte », 20 novembre 2026", url: "https://fr.allafrica.com/stories/202611200617.html" },
    roles: ["capitaine", "mareyeur", "transformateur"]
  }
];

export const CHANNELS = [
  { key: "relais", label: "Relais de quai, de vive voix" },
  { key: "comite", label: "Comité de quai (CLPA)" },
  { key: "vocal", label: "Message vocal en wolof" },
  { key: "sms", label: "SMS ou WhatsApp" },
  { key: "radio", label: "Radio communautaire" }
] as const;

export type CampaignStatus = "preparation" | "validee" | "diffusion" | "terminee";
export const campaignStatusLabels: Record<CampaignStatus, string> = {
  preparation: "En préparation",
  validee: "Validée par le service porteur",
  diffusion: "En diffusion",
  terminee: "Terminée"
};

const CAMPAIGNS: Array<{ id: string; dispositif: string; status: CampaignStatus; channels: string[]; message: string; territories: "tous" | string[] }> = [
  { id: "cmp-prevention", dispositif: "prevention-clpa", status: "diffusion", channels: ["comite", "relais", "vocal", "radio"], territories: "tous",
    message: "Partir en pirogue, c'est risquer sa vie. Avant de décider, parlez-en à votre CLPA : des formations et des financements existent ici. Votre relais vous oriente." },
  { id: "cmp-permis", dispositif: "permis", status: "diffusion", channels: ["relais", "vocal", "radio"], territories: "tous",
    message: "Votre pirogue a-t-elle son permis de pêche artisanale ? Renseignez-vous auprès du service des pêches ou de votre CLPA. Votre relais peut vous orienter." },
  { id: "cmp-gilets", dispositif: "gilets", status: "validee", channels: ["relais", "comite", "vocal"], territories: "tous",
    message: "En mer, le gilet sauve des vies. Un programme de l'État existe : demandez à votre relais ou au service des pêches comment en bénéficier." },
  { id: "cmp-der", dispositif: "der", status: "preparation", channels: ["relais", "comite", "sms"], territories: "tous",
    message: "Groupements de femmes et de jeunes : des financements existent pour les groupements formalisés. Votre relais vous explique les démarches." }
];

// Chiffres de démonstration, calculés de façon déterministe à partir du
// réseau simulé : ce sont des ordres de grandeur pour illustrer le suivi,
// pas des résultats.
export function campaigns(state: ProductState) {
  return CAMPAIGNS.map((c) => {
    const d = DISPOSITIFS.find((x) => x.id === c.dispositif)!;
    const targets = state.actors.filter((a) => d.roles.includes(a.role));
    const quais = new Set(targets.flatMap((a) => a.territoryIds));
    const reached = c.status === "diffusion" ? Math.round(targets.length * 0.62) : c.status === "terminee" ? targets.length : 0;
    const questions = c.status === "diffusion" ? Math.max(1, Math.round(reached * 0.18)) : 0;
    const steps = c.status === "diffusion" ? Math.max(1, Math.round(reached * 0.27)) : 0;
    return { ...c, dispositif: d, targets: targets.length, quais: quais.size, reached, questions, steps };
  });
}

export function audience(state: ProductState) {
  const byRole = new Map<string, number>();
  state.actors.forEach((a) => byRole.set(a.role, (byRole.get(a.role) ?? 0) + 1));
  return { total: state.actors.length, byRole: Object.fromEntries(byRole), territories: state.territories.map((t) => ({ id: t.id, name: t.name })) };
}

export const QUESTION_TYPES = [
  "Où faire la démarche, et avec quels papiers ?",
  "Quel est le coût, et qui peut en bénéficier ?",
  "Mon groupement n'est pas formalisé : comment faire ?",
  "Quand le relais repasse-t-il sur le quai ?"
];
