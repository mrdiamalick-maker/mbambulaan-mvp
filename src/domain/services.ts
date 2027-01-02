// Services à impact Mbàmbulaan : de vraies demandes, traitées par la
// Coordination et suivies jusqu'au bout. La mission passe d'abord, les
// revenus servent la mission. Règles : être entendu reste gratuit, les
// données ne se vendent pas, une part revient au quai et elle est notée,
// jamais de prêt ni de dette. Aucun paiement ne passe par la plateforme :
// il est réglé de main à main ou par mobile money, puis noté ici.

export type ServiceKey = "visite" | "commande" | "parrainage" | "jumelage" | "atelier" | "recit";

export interface ServiceField {
  key: string;
  label: string;
  kind: "text" | "number" | "date" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface ServiceDef {
  key: ServiceKey;
  title: string;
  action: string;
  text: string;
  who: string;
  fields: ServiceField[];
}

export const QUAIS = ["Yoff", "Kayar", "Joal-Fadiouth", "Mbour", "Saint-Louis", "Dakar (Soumbédioune)", "Ziguinchor", "Autre ou je ne sais pas"];

export const SERVICES: ServiceDef[] = [
  {
    key: "visite",
    title: "Visites de quai",
    action: "Réserver une visite",
    text: "L'arrivée des pirogues, la transformation, la dégustation : pour les écoles, les familles, les visiteurs et la diaspora, guidés par des jeunes du quai.",
    who: "Payé par les visiteurs ; une part revient aux guides et au CLPA.",
    fields: [
      { key: "quai", label: "Quai souhaité", kind: "select", options: QUAIS, required: true },
      { key: "date", label: "Date souhaitée", kind: "date", required: true },
      { key: "personnes", label: "Nombre de personnes", kind: "number", required: true },
      { key: "public", label: "Vous êtes", kind: "select", options: ["Une famille", "Une école ou une classe", "Une université ou une école de formation", "Un groupe", "Un visiteur seul", "La diaspora en séjour"], required: true },
      { key: "transport", label: "Pour venir", kind: "select", options: ["Par mes propres moyens", "Navette Mbàmbulaan aller-retour depuis Dakar"] }
    ]
  },
  {
    key: "commande",
    title: "Du quai à l'assiette",
    action: "Passer une commande",
    text: "Des commandes groupées des produits des femmes transformatrices (poisson séché, fumé, kéthiakh), en respectant les règles d'hygiène, d'abord à Dakar.",
    who: "Payé par les acheteurs ; les transformatrices fixent leur prix.",
    fields: [
      { key: "produit", label: "Produit", kind: "select", options: ["Poisson séché", "Poisson fumé", "Kéthiakh", "Yeet", "Autre produit transformé"], required: true },
      { key: "quantite", label: "Quantité souhaitée (kg)", kind: "number", required: true },
      { key: "lieu", label: "Lieu de livraison ou de retrait", kind: "text", required: true, placeholder: "Quartier, ville" },
      { key: "date", label: "Pour quand ?", kind: "date" },
      { key: "quai", label: "Quai d'origine souhaité", kind: "select", options: QUAIS }
    ]
  },
  {
    key: "parrainage",
    title: "Parrainer un quai",
    action: "Parrainer un besoin",
    text: "Pour la diaspora, les amis du Sénégal et les entreprises (RSE) : financer un besoin précis d'un quai (gilets, caisses isothermes, formation) et en recevoir la preuve : photos et compte rendu.",
    who: "Payé par les parrains, particuliers ou entreprises ; les frais de gestion sont affichés.",
    fields: [
      { key: "parrain", label: "Vous êtes", kind: "select", options: ["Un particulier ou une famille", "Une association de la diaspora", "Une entreprise (RSE)", "Une autre organisation"], required: true },
      { key: "structure", label: "Nom de l'entreprise ou de l'organisation", kind: "text", placeholder: "Ex. : nom de votre société" },
      { key: "besoin", label: "Besoin à parrainer", kind: "select", options: ["Gilets de sauvetage", "Caisses isothermes", "Formation sécurité en mer", "Formation des jeunes", "Autre besoin du quai"], required: true },
      { key: "quai", label: "Quai", kind: "select", options: QUAIS, required: true },
      { key: "montant", label: "Montant envisagé (FCFA)", kind: "number" }
    ]
  },
  {
    key: "jumelage",
    title: "Jumelages de quais",
    action: "Proposer un jumelage",
    text: "Relier un quai sénégalais à un port de pêche à l'étranger pour échanger des techniques de pêche, de conservation et de sécurité en mer.",
    who: "Soutenu par la coopération entre collectivités et ports.",
    fields: [
      { key: "structure", label: "Votre collectivité, port ou organisation", kind: "text", required: true },
      { key: "pays", label: "Pays", kind: "text", required: true },
      { key: "quai", label: "Quai sénégalais envisagé", kind: "select", options: QUAIS },
      { key: "themes", label: "Thèmes d'échange", kind: "text", placeholder: "Techniques de pêche, froid, sécurité…" }
    ]
  },
  {
    key: "atelier",
    title: "Ateliers et formations",
    action: "Organiser un atelier",
    text: "Découverte de la filière, sécurité en mer, transformation : pour les entreprises, les ONG et les écoles.",
    who: "Payé par les participants ou leurs organisations.",
    fields: [
      { key: "theme", label: "Thème", kind: "select", options: ["Découverte de la filière", "Sécurité en mer", "Hygiène et conservation", "Gestion et ventes", "Transformation du poisson", "Rencontre en ligne", "Autre thème"], required: true },
      { key: "structure", label: "Votre organisation", kind: "text", required: true },
      { key: "personnes", label: "Nombre de participants", kind: "number", required: true },
      { key: "date", label: "Période souhaitée", kind: "date" },
      { key: "quai", label: "Quai concerné", kind: "select", options: QUAIS }
    ]
  },
  {
    key: "recit",
    title: "Raconter la filière",
    action: "Soutenir ou proposer un récit",
    text: "Les poissons du Sénégal en wolof et en français, les saisons de la mer, les métiers du quai, l'histoire de chaque quai, en courtes vidéos.",
    who: "Soutenu par des entreprises partenaires et des sponsors.",
    fields: [
      { key: "role", label: "Vous souhaitez", kind: "select", options: ["Soutenir les récits (entreprise, sponsor)", "Proposer une histoire de quai", "Diffuser les récits (média)"], required: true },
      { key: "structure", label: "Votre organisation (si besoin)", kind: "text" },
      { key: "quai", label: "Quai concerné", kind: "select", options: QUAIS }
    ]
  }
];

export function serviceDef(key: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.key === key);
}

export type ServiceStatus = "recue" | "confirmee" | "planifiee" | "realisee" | "annulee";

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  recue: "Reçue",
  confirmee: "Confirmée",
  planifiee: "Planifiée",
  realisee: "Réalisée",
  annulee: "Annulée"
};

// Ce que la Coordination peut faire ensuite, à chaque étape.
export const NEXT_STATUSES: Record<ServiceStatus, ServiceStatus[]> = {
  recue: ["confirmee", "annulee"],
  confirmee: ["planifiee", "annulee"],
  planifiee: ["realisee", "annulee"],
  realisee: [],
  annulee: []
};

export interface ServiceStep {
  at: string;
  status: ServiceStatus;
  note?: string;
  by?: string;
}

export interface ServiceOrder {
  id: string;
  reference: string;
  service: ServiceKey;
  createdAt: string;
  contactName: string;
  phone: string;
  email?: string;
  message: string;
  details: Record<string, string>;
  status: ServiceStatus;
  history: ServiceStep[];
  amount?: number;
  quaiShare?: number;
  quaiShareTo?: string;
  simulated?: boolean;
}

// À qui revient la part du quai.
export const QUAI_SHARE_TO = ["Guides du quai", "Femmes transformatrices", "Caisse du CLPA", "Relais de quai", "Autre bénéficiaire"];

export interface ServiceOrderInput {
  service: string;
  contactName: string;
  phone: string;
  email?: string;
  message?: string;
  details: Record<string, unknown>;
  consent: boolean;
}

export class ServiceInputError extends Error {}

// Validation partagée par le formulaire et le serveur.
export function validateServiceInput(input: ServiceOrderInput): Omit<ServiceOrder, "id" | "reference" | "createdAt" | "status" | "history"> {
  const def = serviceDef(input.service);
  if (!def) throw new ServiceInputError("Service inconnu.");
  if (!input.consent) throw new ServiceInputError("Merci d'accepter d'être recontacté pour cette demande.");
  const contactName = (input.contactName ?? "").trim();
  const phone = (input.phone ?? "").trim();
  const email = (input.email ?? "").trim() || undefined;
  if (!contactName) throw new ServiceInputError("Merci d'indiquer votre nom.");
  const hasPhone = phone.replace(/[^0-9+]/g, "").length >= 8;
  const hasEmail = !!email && /^\S+@\S+\.\S+$/.test(email);
  if (phone && !hasPhone) throw new ServiceInputError("Le numéro de téléphone n'est pas complet.");
  if (email && !hasEmail) throw new ServiceInputError("L'adresse e-mail n'est pas valide.");
  if (!hasPhone && !hasEmail) throw new ServiceInputError("Merci d'indiquer un téléphone ou un e-mail.");
  const details: Record<string, string> = {};
  for (const field of def.fields) {
    const raw = input.details?.[field.key];
    const value = typeof raw === "string" || typeof raw === "number" ? String(raw).trim() : "";
    if (field.required && !value) throw new ServiceInputError(`Merci de renseigner : ${field.label.toLowerCase()}.`);
    if (value && field.kind === "number" && !(Number(value) > 0)) throw new ServiceInputError(`« ${field.label} » doit être un nombre positif.`);
    if (value && field.kind === "select" && field.options && !field.options.includes(value)) throw new ServiceInputError(`Choix inconnu pour « ${field.label} ».`);
    if (value) details[field.key] = value.slice(0, 200);
  }
  return { service: def.key, contactName: contactName.slice(0, 120), phone, email, message: (input.message ?? "").trim().slice(0, 1000), details };
}

// Changement d'étape par la Coordination : seules les étapes prévues.
export function advanceService(order: ServiceOrder, to: ServiceStatus, note: string | undefined, by: string, money?: { amount?: number; quaiShare?: number; quaiShareTo?: string }): ServiceOrder {
  if (!NEXT_STATUSES[order.status].includes(to)) throw new ServiceInputError(`Impossible de passer de « ${SERVICE_STATUS_LABELS[order.status]} » à « ${SERVICE_STATUS_LABELS[to]} ».`);
  const amount = money?.amount;
  const quaiShare = money?.quaiShare;
  if (amount !== undefined && !(amount >= 0)) throw new ServiceInputError("Montant invalide.");
  if (quaiShare !== undefined && !(quaiShare >= 0)) throw new ServiceInputError("Part du quai invalide.");
  if (amount !== undefined && quaiShare !== undefined && quaiShare > amount) throw new ServiceInputError("La part du quai ne peut pas dépasser le montant.");
  const quaiShareTo = money?.quaiShareTo?.trim() || undefined;
  if (quaiShareTo && !QUAI_SHARE_TO.includes(quaiShareTo)) throw new ServiceInputError("Bénéficiaire inconnu.");
  return {
    ...order,
    status: to,
    amount: amount ?? order.amount,
    quaiShare: quaiShare ?? order.quaiShare,
    quaiShareTo: quaiShareTo ?? order.quaiShareTo,
    history: [...order.history, { at: new Date().toISOString(), status: to, note: note?.trim() || undefined, by }]
  };
}

// Ce que voit le demandeur avec sa référence : jamais ses coordonnées.
export function publicServiceView(order: ServiceOrder) {
  const def = serviceDef(order.service);
  return {
    reference: order.reference,
    service: def?.title ?? order.service,
    status: order.status,
    statusLabel: SERVICE_STATUS_LABELS[order.status],
    createdAt: order.createdAt,
    history: order.history.map((h) => ({ at: h.at, statusLabel: SERVICE_STATUS_LABELS[h.status], note: h.note })),
    quaiShare: order.status === "realisee" ? order.quaiShare : undefined,
    quaiShareTo: order.status === "realisee" ? order.quaiShareTo : undefined
  };
}

// Message prêt à envoyer au demandeur à chaque étape.
export function serviceMessage(order: ServiceOrder, to: ServiceStatus, note?: string): string {
  const def = serviceDef(order.service);
  const head = `Bonjour ${order.contactName}, ici Mbàmbulaan. Votre demande « ${def?.title ?? order.service} » (${order.reference})`;
  const tail = note?.trim() ? ` ${note.trim()}` : "";
  const map: Record<ServiceStatus, string> = {
    recue: "est bien reçue.",
    confirmee: "est confirmée.",
    planifiee: "est planifiée.",
    realisee: "est réalisée. Merci !",
    annulee: "ne peut pas aboutir pour le moment."
  };
  return `${head} ${map[to]}${tail} Suivi : mbambulaan.sn/suivi?ref=${order.reference}`;
}

// Le quai d'une demande, quand le service en concerne un.
export function quaiOf(order: ServiceOrder): string {
  const q = order.details.quai;
  return q && q !== "Autre ou je ne sais pas" ? q : "Quai non précisé";
}

// Ce que les services rapportent aux quais, au total et quai par quai.
export function impactSummary(orders: ServiceOrder[]) {
  const done = orders.filter((o) => o.status === "realisee");
  const byQuai = new Map<string, { quai: string; done: number; toQuai: number; to: Record<string, number> }>();
  for (const o of done) {
    const key = quaiOf(o);
    const row = byQuai.get(key) ?? { quai: key, done: 0, toQuai: 0, to: {} };
    row.done += 1;
    row.toQuai += o.quaiShare ?? 0;
    if (o.quaiShareTo && o.quaiShare) row.to[o.quaiShareTo] = (row.to[o.quaiShareTo] ?? 0) + o.quaiShare;
    byQuai.set(key, row);
  }
  return {
    asked: orders.length,
    open: orders.filter((o) => o.status !== "realisee" && o.status !== "annulee").length,
    done: done.length,
    collected: done.reduce((sum, o) => sum + (o.amount ?? 0), 0),
    toQuai: done.reduce((sum, o) => sum + (o.quaiShare ?? 0), 0),
    quais: [...byQuai.values()].sort((a, b) => b.toQuai - a.toQuai),
    simulated: orders.some((o) => o.simulated)
  };
}

// Données simulées pour la démonstration : une projection réaliste de ce
// que les services peuvent rapporter à quelques quais, jamais des
// résultats réels. Chaque demande est marquée « simulated ».
export function simulatedServiceOrders(now = new Date()): ServiceOrder[] {
  const day = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
  const rows: Array<[ServiceKey, string, Record<string, string>, ServiceStatus, number, [number, number, string]?, string?]> = [
    ["visite", "Classe de 4e, collège de Joal (simulation)", { quai: "Joal-Fadiouth", date: day(-3).slice(0, 10), personnes: "30", public: "Une école ou une classe" }, "realisee", 18, [45000, 30000, "Guides du quai"]],
    ["visite", "Famille de la diaspora (simulation)", { quai: "Mbour", date: day(9).slice(0, 10), personnes: "6", public: "La diaspora en séjour" }, "realisee", 12, [30000, 18000, "Guides du quai"]],
    ["commande", "Restaurant à Dakar (simulation)", { produit: "Kéthiakh", quantite: "20", lieu: "Dakar, Mermoz", quai: "Joal-Fadiouth" }, "realisee", 10, [60000, 54000, "Femmes transformatrices"]],
    ["commande", "Groupement d'achat à Thiès (simulation)", { produit: "Poisson séché", quantite: "15", lieu: "Thiès", quai: "Kayar" }, "realisee", 7, [52500, 47000, "Femmes transformatrices"]],
    ["parrainage", "Association de la diaspora (simulation)", { parrain: "Une association de la diaspora", besoin: "Gilets de sauvetage", quai: "Saint-Louis", montant: "150000" }, "realisee", 15, [150000, 135000, "Caisse du CLPA"]],
    ["atelier", "Entreprise de Mbour (simulation)", { theme: "Sécurité en mer", structure: "Entreprise de Mbour", personnes: "20", quai: "Mbour" }, "realisee", 5, [200000, 60000, "Relais de quai"]],
    ["visite", "Groupe de visiteurs (simulation)", { quai: "Kayar", date: day(-6).slice(0, 10), personnes: "12", public: "Un groupe" }, "planifiee", 3, undefined, "Samedi, 8 h, au débarquement"],
    ["commande", "Particulier à Dakar (simulation)", { produit: "Poisson fumé", quantite: "5", lieu: "Dakar, Parcelles", quai: "Joal-Fadiouth" }, "confirmee", 2],
    ["jumelage", "Collectivité littorale en Europe (simulation)", { structure: "Collectivité littorale", pays: "France", quai: "Saint-Louis", themes: "Sécurité en mer, froid" }, "recue", 1],
    ["recit", "Entreprise partenaire (simulation)", { role: "Soutenir les récits (entreprise, sponsor)", structure: "Entreprise partenaire", quai: "Joal-Fadiouth" }, "recue", 0],
    ["parrainage", "Entreprise de Dakar, démarche RSE (simulation)", { parrain: "Une entreprise (RSE)", structure: "Entreprise de Dakar", besoin: "Caisses isothermes", quai: "Kayar", montant: "300000" }, "confirmee", 1]
  ];
  const order: ServiceStatus[] = ["recue", "confirmee", "planifiee", "realisee"];
  return rows.map(([service, who, details, status, age, money, note], i) => {
    const created = day(age + 2);
    const steps = order.slice(0, order.indexOf(status) + 1).map((st, k) => ({ at: day(age + 2 - k * 0.5 > age ? age + 2 - k * 0.5 : age), status: st, note: st === "planifiee" ? note ?? "Date et lieu confirmés avec le demandeur" : undefined, by: "Guichet (simulation)" }));
    return {
      id: `sim-${i + 1}`,
      reference: `MBA-SRV-SIMU-${String(i + 1).padStart(2, "0")}`,
      service,
      createdAt: created,
      contactName: who,
      phone: "+221 70 000 00 00",
      message: "",
      details,
      status,
      history: steps,
      amount: money?.[0],
      quaiShare: money?.[1],
      quaiShareTo: money?.[2],
      simulated: true
    };
  });
}
