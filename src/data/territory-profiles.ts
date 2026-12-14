// Fiches d'identité des 18 territoires du littoral suivis par Mbàmbulaan.
//
// Contenu de CONTEXTE, rédigé à partir de connaissances générales sur le
// littoral sénégalais (vocation des quais, espèces, métiers, difficultés
// connues). Ce ne sont ni des statistiques ni des données officielles : la
// plateforme l'affiche comme « profil à confirmer avec les relais du
// quai ». Aucun chiffre n'y figure volontairement.

export interface TerritoryProfile {
  zone: string;
  vocation: string;
  especes: string[];
  metiers: string[];
  specificites: string[];
  defis: string[];
  opportunites: string[];
}

export const TERRITORY_PROFILES: Record<string, TerritoryProfile> = {
  "saint-louis": {
    zone: "Grande-Côte nord",
    vocation: "Grand centre de pêche de la Grande-Côte, autour du quartier de Guet Ndar.",
    especes: ["Sardinelle", "Mulet", "Poissons démersaux"],
    metiers: ["Grandes pirogues de senne", "Mareyage vers Dakar et l'intérieur", "Transformation artisanale"],
    specificites: ["Passage de la brèche de la Langue de Barbarie, réputé dangereux", "Sorties longues, parfois vers les eaux mauritaniennes sous licence"],
    defis: ["Sécurité en mer au passage de la brèche", "Érosion côtière", "Glace pour les sorties de plusieurs jours"],
    opportunites: ["Services de sécurité et d'alerte en mer", "Froid adapté aux longues marées"]
  },
  lompoul: {
    zone: "Grande-Côte",
    vocation: "Petit centre de pêche entre dunes et océan, éloigné des grands marchés.",
    especes: ["Sardinelle", "Poissons côtiers"],
    metiers: ["Pêche en petites pirogues", "Vente locale"],
    specificites: ["Accès routier difficile", "Programme de géolocalisation des pirogues à l'étude"],
    defis: ["Débouchés pour les prises", "Entretien des moteurs sans mécanicien sur place"],
    opportunites: ["Mise en relation avec des acheteurs extérieurs", "Suivi des sorties en mer"]
  },
  "fass-boye": {
    zone: "Grande-Côte",
    vocation: "Village de pêcheurs de la Grande-Côte, avec des sorties en mer longues et exposées.",
    especes: ["Sardinelle", "Poissons pélagiques"],
    metiers: ["Pêche en pirogue motorisée", "Mareyage"],
    specificites: ["Départs de pirogues à surveiller", "Forte dépendance au carburant"],
    defis: ["Sécurité et suivi des pirogues en mer", "Approvisionnement en carburant et en glace"],
    opportunites: ["Suivi des départs et retours", "Achats groupés de carburant"]
  },
  kayar: {
    zone: "Grande-Côte sud",
    vocation: "L'un des grands centres de pêche à la ligne du pays, très actif en haute saison.",
    especes: ["Thiof", "Sardinelle", "Espèces nobles"],
    metiers: ["Pêche à la ligne", "Mareyage vers Dakar et l'export", "Transformation"],
    specificites: ["Arrivée de pêcheurs saisonniers en haute saison", "Fortes variations du prix du thiof"],
    defis: ["Glace et froid en haute saison", "Motorisation et entretien", "Tension sur les espèces nobles"],
    opportunites: ["Chaîne du froid pour les espèces à forte valeur", "Mise en relation directe avec des acheteurs"]
  },
  yoff: {
    zone: "Cap-Vert (Dakar)",
    vocation: "Quai urbain de Dakar, tourné vers la vente de frais aux restaurants et aux familles.",
    especes: ["Poissons côtiers", "Langoustes"],
    metiers: ["Pêche à la ligne", "Vente directe"],
    specificites: ["Plage de débarquement partagée avec la ville", "Proximité de la demande urbaine"],
    defis: ["Espace et hygiène du débarquement", "Concurrence pour l'accès à la plage"],
    opportunites: ["Vente directe tracée aux restaurants", "Aménagement du point de débarquement"]
  },
  ouakam: {
    zone: "Cap-Vert (Dakar)",
    vocation: "Petit quai traditionnel au pied des falaises, lié à la restauration de Dakar.",
    especes: ["Langoustes", "Poissons de roche"],
    metiers: ["Pêche artisanale de petite échelle", "Vente aux restaurants"],
    specificites: ["Quai exposé à la houle", "Clientèle de restaurants proches"],
    defis: ["Dégâts de houle sur les pirogues", "Accès à la plage"],
    opportunites: ["Débouchés restauration et tourisme", "Protection du point de débarquement"]
  },
  soumbedioune: {
    zone: "Cap-Vert (Dakar)",
    vocation: "Marché au poisson emblématique de Dakar, avec une vente au détail le soir.",
    especes: ["Poissons côtiers", "Sardinelle"],
    metiers: ["Mareyeuses et détaillantes", "Pêche artisanale"],
    specificites: ["Vente du soir au cœur de la ville", "Fréquentation touristique"],
    defis: ["Glace pour la vente du soir", "Hygiène et assainissement du marché"],
    opportunites: ["Traçabilité de la qualité pour les clients", "Glace livrée à la demande"]
  },
  hann: {
    zone: "Cap-Vert (Dakar)",
    vocation: "Quai de la baie de Hann, voisin du port et des zones industrielles.",
    especes: ["Sardinelle", "Poissons côtiers"],
    metiers: ["Pêche artisanale", "Transformation", "Mareyage"],
    specificites: ["Cohabitation avec les activités industrielles", "Proximité du port de Dakar"],
    defis: ["Pollution de la baie", "Transport du poisson transformé"],
    opportunites: ["Suivi de la qualité de l'eau avec les pêcheurs", "Logistique mutualisée vers les marchés"]
  },
  rufisque: {
    zone: "Cap-Vert",
    vocation: "Rufisque et Bargny, avec un site de transformation tenu par des femmes.",
    especes: ["Sardinelle", "Poissons côtiers"],
    metiers: ["Transformatrices (séchage, fumage)", "Pêche artisanale", "Transport"],
    specificites: ["Site de transformation de Bargny menacé par l'avancée de la mer", "Pression foncière des grands aménagements"],
    defis: ["Érosion côtière", "Bois de fumage", "Maintien du site de transformation"],
    opportunites: ["Fours de fumage améliorés", "Valorisation des coproduits"]
  },
  popenguine: {
    zone: "Petite-Côte",
    vocation: "Petit centre de pêche à côté d'une réserve naturelle.",
    especes: ["Poissons côtiers", "Sardinelle"],
    metiers: ["Pêche de petite échelle", "Vente locale"],
    specificites: ["Voisinage d'une aire naturelle protégée", "Fonds rocheux"],
    defis: ["Filets abîmés par les rochers", "Petits volumes peu valorisés"],
    opportunites: ["Pêche durable et écotourisme", "Regroupement de la vente"]
  },
  mbour: {
    zone: "Petite-Côte",
    vocation: "Grand centre de la Petite-Côte : débarquement, marché, mareyage et usines.",
    especes: ["Sardinelle", "Poissons démersaux", "Céphalopodes"],
    metiers: ["Mareyage", "Usines et chambres froides", "Transformation", "Transport"],
    specificites: ["Gros volumes débarqués certains jours", "Présence d'opérateurs du froid"],
    defis: ["Saturation du froid après plusieurs débarquements", "Transport vers Dakar"],
    opportunites: ["Mutualisation des chambres froides", "Mise en relation glace et transport"]
  },
  joal: {
    zone: "Petite-Côte",
    vocation: "L'un des plus grands sites de débarquement de la pêche artisanale du pays.",
    especes: ["Sardinelle", "Poissons pélagiques", "Poissons démersaux"],
    metiers: ["Pêche en senne tournante", "Transformatrices du site de transformation", "Mareyage"],
    specificites: ["Très grand site de transformation artisanale tenu par des femmes", "Jours de surabondance de sardinelle"],
    defis: ["Machine à glace à l'arrêt", "Bois de fumage", "Surplus invendus certains jours"],
    opportunites: ["Valorisation des surplus et des coproduits", "Froid mutualisé"]
  },
  djiffer: {
    zone: "Sine-Saloum",
    vocation: "Pointe de Sangomar, centre de pêche avec de nombreux pêcheurs saisonniers.",
    especes: ["Sardinelle", "Poissons d'estuaire"],
    metiers: ["Pêcheurs saisonniers", "Transformation", "Mareyage"],
    specificites: ["Campements saisonniers", "Site isolé, exposé à l'érosion"],
    defis: ["Eau potable", "Érosion côtière", "Transport vers les marchés"],
    opportunites: ["Services de base pour les campements", "Logistique vers Kaolack et Dakar"]
  },
  foundiougne: {
    zone: "Sine-Saloum",
    vocation: "Pêche d'estuaire dans le Saloum, reliée au continent par le bac.",
    especes: ["Crevettes", "Poissons d'estuaire"],
    metiers: ["Pêche d'estuaire", "Mareyage"],
    specificites: ["Dépendance au bac pour le transport", "Crevettes à forte valeur"],
    defis: ["Transport interrompu quand le bac s'arrête", "Froid pour les crevettes"],
    opportunites: ["Froid et débouchés pour la crevette", "Logistique fluviale"]
  },
  missirah: {
    zone: "Sine-Saloum",
    vocation: "Village du Saloum entre bolongs et mangroves.",
    especes: ["Huîtres", "Coquillages", "Poissons d'estuaire"],
    metiers: ["Récolte d'huîtres et de coquillages par les femmes", "Pêche d'estuaire"],
    specificites: ["Mangroves à préserver", "Activité féminine importante"],
    defis: ["Accès aux marchés", "Pirogues pour accéder aux zones de récolte"],
    opportunites: ["Valorisation des huîtres", "Préservation des mangroves"]
  },
  kafountine: {
    zone: "Casamance",
    vocation: "Le plus grand centre de fumage de poisson de Casamance.",
    especes: ["Sardinelle", "Ethmalose", "Poissons d'estuaire"],
    metiers: ["Fumage et séchage", "Pêcheurs venus de toute la sous-région", "Transport vers Ziguinchor"],
    specificites: ["Fumoirs collectifs", "Forte consommation de bois"],
    defis: ["Bois de fumage et déforestation", "Fumoirs abîmés", "Transport vers les marchés"],
    opportunites: ["Fours de fumage économes en bois", "Coproduits et économie circulaire"]
  },
  elinkine: {
    zone: "Casamance",
    vocation: "Centre de pêche insulaire de l'estuaire de la Casamance.",
    especes: ["Poissons d'estuaire", "Crevettes"],
    metiers: ["Pêche d'estuaire", "Transport en pirogue"],
    specificites: ["Accès par l'eau", "Livraisons irrégulières"],
    defis: ["Glace rarement livrée", "Pirogues de transport fragiles"],
    opportunites: ["Glace livrée par pirogue", "Débouchés vers Ziguinchor"]
  },
  "cap-skirring": {
    zone: "Casamance",
    vocation: "Quai d'une zone touristique, avec une demande des hôtels et restaurants.",
    especes: ["Poissons côtiers", "Capitaine", "Crevettes"],
    metiers: ["Pêche artisanale", "Vente aux hôtels"],
    specificites: ["Demande touristique saisonnière", "Clients exigeants sur la fraîcheur"],
    defis: ["Approvisionnement régulier des hôtels", "Traçabilité de la fraîcheur"],
    opportunites: ["Contrats d'approvisionnement avec les hôtels", "Traçabilité pour la clientèle"]
  }
};
