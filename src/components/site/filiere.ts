// « Découvrir la filière » : les services Mbàmbulaan qui ouvrent les quais
// au public et rendent le programme autonome. Entreprise à impact : la
// mission passe d'abord, les revenus servent la mission. Tout est annoncé
// « à venir » tant que rien n'est lancé : aucun chiffre, aucun partenaire,
// aucun revenu inventé. Jamais de prêt, jamais de dette.

export const SERVICES: Array<{ title: string; text: string; who: string }> = [
  {
    title: "Raconter la filière",
    text: "Les poissons du Sénégal en wolof et en français, les saisons de la mer, les métiers du quai, l'histoire de chaque quai, en courtes vidéos.",
    who: "Soutenu par des entreprises partenaires et des sponsors."
  },
  {
    title: "Visites de quai",
    text: "L'arrivée des pirogues, la transformation, la dégustation : pour les écoles, les familles, les visiteurs et la diaspora, guidés par des jeunes du quai.",
    who: "Payé par les visiteurs ; une part revient aux guides et au CLPA."
  },
  {
    title: "Du quai à l'assiette",
    text: "Des commandes groupées des produits des femmes transformatrices, en respectant les règles d'hygiène, d'abord à Dakar.",
    who: "Payé par les acheteurs ; les transformatrices fixent leur prix."
  },
  {
    title: "Parrainer un quai",
    text: "Pour la diaspora et les amis du Sénégal : financer un besoin précis (gilets, caisses isothermes, formation) et voir le résultat sur la plateforme.",
    who: "Payé par les parrains ; les frais de gestion sont affichés."
  },
  {
    title: "Jumelages de quais",
    text: "Relier un quai sénégalais à un port de pêche à l'étranger pour échanger des techniques de pêche, de conservation et de sécurité en mer.",
    who: "Soutenu par la coopération entre collectivités et ports."
  },
  {
    title: "Ateliers et formations",
    text: "Découverte de la filière, sécurité en mer, transformation : pour les entreprises, les ONG et les écoles.",
    who: "Payé par les participants ou leurs organisations."
  }
];

export const FLOW: Array<{ title: string; text: string }> = [
  { title: "Un service est rendu", text: "Une visite, une commande, un parrainage, un atelier : ceux qui en profitent paient le service." },
  { title: "Une part revient au quai", text: "Aux jeunes guides, aux transformatrices, au CLPA. Elle est affichée pour chaque service." },
  { title: "Le reste fait vivre le programme", text: "L'écoute des quais, le suivi des situations, la sécurité en mer, sans dépendre de personne." }
];

export const RULES: Array<{ title: string; text: string }> = [
  { title: "Être entendu reste gratuit", text: "Un pêcheur, une transformatrice, un mareyeur ne paie jamais pour signaler ou être suivi." },
  { title: "Les données ne se vendent pas", text: "Ce que les gens du quai confient à Mbàmbulaan ne sera jamais vendu." },
  { title: "Les plus fragiles ne paient pas", text: "Ce sont les visiteurs, les acheteurs, les parrains et les partenaires qui paient." },
  { title: "Une part pour le quai, affichée", text: "Pour chaque service, on dit ce qui revient au quai et à qui." },
  { title: "Sans endettement", text: "Ni prêt, ni intérêts : seulement des services rendus, des soutiens et des partenariats." },
  { title: "Avec l'accord de chacun", text: "Personne n'est filmé, photographié ou raconté sans son accord." }
];
