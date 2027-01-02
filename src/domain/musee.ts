// Le musée vivant des quais : chaque quai, son originalité, ce qu'on y
// voit, ce qu'on y fait, et comment y venir. Les faits viennent de sources
// publiques citées en bas de chaque page ; ils seront enrichis avec les
// CLPA. Les dates, prix et places des activités sont de démonstration.

export interface QuaiMusee {
  slug: string;
  name: string; // nom affiché
  quai: string; // nom utilisé par les activités et les cagnottes
  coast: string;
  fromDakar: string;
  tagline: string; // son originalité, en une phrase
  intro: string;
  photo: string;
  identity: string[]; // ce qui le rend unique
  toSee: Array<{ icon: string; title: string; text: string }>;
  trades: string[]; // les métiers qu'on y rencontre
  products: string[]; // ce qu'on peut goûter ou commander
  shuttle?: number; // navette aller-retour depuis Dakar, FCFA par personne (démonstration)
  sources: Array<{ label: string; url: string }>;
}

export const QUAIS_MUSEE: QuaiMusee[] = [
  {
    slug: "saint-louis",
    name: "Saint-Louis · Guet Ndar",
    quai: "Saint-Louis",
    coast: "Grande-Côte, au nord",
    fromDakar: "environ 260 km",
    tagline: "Le quartier des pêcheurs entre le fleuve et l'océan, et ses pirogues à perte de vue.",
    intro: "Sur la Langue de Barbarie, Guet Ndar vit au rythme des moteurs, des filets et du retour des pirogues. Tout un quartier travaille avec la mer, des hommes qui sortent aux femmes qui transforment le poisson.",
    photo: "/images/public-v2/pirogues.jpg",
    identity: [
      "Un quartier de pêcheurs serré sur une bande de sable, entre le fleuve Sénégal et l'océan Atlantique.",
      "Trois sous-quartiers : Lodo, Pondo Kholé et Dakk.",
      "Des pirogues peintes et ornées de drapeaux, alignées sur les berges.",
      "Chaque année, des régates de grandes pirogues menées par des dizaines de rameurs.",
      "Saint-Louis, l'ancienne capitale, est inscrite au patrimoine mondial de l'UNESCO depuis 2000."
    ],
    toSee: [
      { icon: "🚣🏾", title: "Le retour des pirogues", text: "Le matin, sur la plage de la Langue de Barbarie, quand les prises arrivent." },
      { icon: "🎨", title: "Les pirogues peintes", text: "Couleurs, noms, drapeaux : chaque pirogue raconte une famille." },
      { icon: "🐟", title: "Les sites de transformation", text: "Là où les femmes sèchent, salent et fument le poisson." },
      { icon: "🏁", title: "Les régates", text: "Un grand rendez-vous populaire sur le fleuve, préparé des jours à l'avance." }
    ],
    trades: ["Pêcheurs en mer et sur le fleuve", "Transformatrices", "Mareyeurs", "Charpentiers de pirogues", "Peintres de pirogues"],
    products: ["Poisson séché et salé", "Poisson fumé", "Produits des transformatrices de Guet Ndar"],
    shuttle: 15_000,
    sources: [
      { label: "Le Soleil, « Au rythme des pirogues »", url: "https://lesoleil.sn/feuilles-dhivernage/au-rythme-des-pirogues-1-2/" },
      { label: "Le Soleil, « Entre fleuve et océan, à Saint-Louis »", url: "https://lesoleil.sn/feuilles-dhivernage/entre-fleuve-et-ocean-a-saint-louis-leau-rythme-la-vie/" },
      { label: "Wikivoyage, Saint-Louis", url: "https://en.wikivoyage.org/wiki/Saint-Louis" },
      { label: "Wikipédia, Saint-Louis (Sénégal)", url: "https://en.wikipedia.org/wiki/Saint-Louis,_Senegal" }
    ]
  },
  {
    slug: "kayar",
    name: "Kayar",
    quai: "Kayar",
    coast: "Grande-Côte, au nord de Dakar",
    fromDakar: "environ 1 h 30 de route",
    tagline: "Le quai qui a appris à se donner ses propres règles de pêche.",
    intro: "À la lisière des Niayes, Kayar est l'un des grands centres de pêche de la Grande-Côte. Ses pêcheurs ont été parmi les premiers à s'organiser pour fixer des règles locales, une expérience qui a compté dans la création des CLPA.",
    photo: "/images/public-v2/quai.jpg",
    identity: [
      "Un pionnier des règles locales de pêche, décidées par les pêcheurs eux-mêmes.",
      "Une expérience qui a compté dans la création des conseils locaux de pêche artisanale (CLPA).",
      "Chaque saison, des pêcheurs venus de Guet Ndar y rejoignent ceux de Kayar.",
      "Entre la mer et les Niayes, la grande zone maraîchère du pays.",
      "Une ferme piscicole pionnière, installée à l'intérieur des terres."
    ],
    toSee: [
      { icon: "🚣🏾", title: "Le grand débarquement", text: "Les pirogues qui reviennent et le poisson qui part vers les marchés." },
      { icon: "🤝🏾", title: "L'organisation du quai", text: "Comment les pêcheurs s'accordent sur leurs règles, avec le CLPA." },
      { icon: "🦺", title: "La sécurité en mer", text: "Gilets, radios, signal : ce que le quai met en place." },
      { icon: "🥬", title: "Les Niayes, à deux pas", text: "La mer et le maraîchage, côte à côte." }
    ],
    trades: ["Pêcheurs", "Mareyeurs", "Transformatrices", "Membres du CLPA", "Pisciculteurs"],
    products: ["Poisson frais du jour", "Produits transformés du quai"],
    shuttle: 5_000,
    sources: [
      { label: "Le Soleil, « Kayar, un navire amiral nommé convention locale »", url: "https://lesoleil.sn/actualites/environnement/kayar-un-navire-amiral-nomme-convention-locale-la-chronique-environnement-de-moustapha-sene/" },
      { label: "Bocoum et Vivien, gouvernance locale à Kayar (Natures Sciences Sociétés)", url: "https://www.nss-journal.org/articles/nss/pdf/first/nss260018.pdf" },
      { label: "Seneweb, l'aquaculture à Kayar", url: "https://seneweb.com/fr/news/Politique/-focus-l-aquaculture-cherche-son-cap_n_452184.html" }
    ]
  },
  {
    slug: "yoff",
    name: "Yoff",
    quai: "Yoff",
    coast: "Presqu'île du Cap-Vert, à Dakar",
    fromDakar: "dans Dakar",
    tagline: "Un village de pêcheurs lébous au cœur de la capitale, face à son île.",
    intro: "Yoff est né village de pêcheurs lébous, les premiers habitants de la presqu'île du Cap-Vert. Aujourd'hui encore, c'est l'un des grands ports de pêche traditionnels du pays, à quelques minutes du centre de Dakar.",
    photo: "/images/public-v2/marche.jpg",
    identity: [
      "Un village lébou, peuple des premiers habitants de la presqu'île du Cap-Vert.",
      "L'un des grands ports de pêche traditionnels du Sénégal, en pleine ville.",
      "L'île de Yoff, inhabitée, à quelques centaines de mètres du quai.",
      "Des micro-mareyeuses qui font vivre le commerce du poisson.",
      "Un des lieux de fabrication de pirogues de la région de Dakar."
    ],
    toSee: [
      { icon: "🚣🏾", title: "L'arrivée des pirogues", text: "En fin d'après-midi, toute la plage s'anime." },
      { icon: "🏝️", title: "L'île de Yoff", text: "Vue depuis le quai, à quelques minutes de pirogue." },
      { icon: "🪚", title: "Le chantier de pirogues", text: "Comment on construit une pirogue, de la planche à la mer." },
      { icon: "🧺", title: "Les micro-mareyeuses", text: "Le commerce du poisson, tenu par les femmes du quai." }
    ],
    trades: ["Pêcheurs", "Micro-mareyeuses", "Charpentiers de pirogues", "Transformatrices"],
    products: ["Poisson frais du jour", "Poisson transformé par les femmes du quai"],
    sources: [
      { label: "Au Sénégal, plage de Yoff", url: "https://au-senegal.com/plage-de-yoff,2911.html" },
      { label: "AllAfrica, le littoral de Yoff (2025)", url: "https://fr.allafrica.com/stories/202506030447.html" },
      { label: "Mundus maris, rapport Yoff 2022", url: "https://mundusmaris.org/wp-content/uploads/2024/03/Rapport_Yoff_2022.pdf" },
      { label: "Vikidia, île de Yoff", url: "https://fr.vikidia.org/wiki/Ile_de_Yoff" },
      { label: "Culture Trip, les constructeurs de pirogues", url: "https://theculturetrip.com/articles/meet-the-pirogue-builders-of-senegal" }
    ]
  },
  {
    slug: "joal-fadiouth",
    name: "Joal-Fadiouth",
    quai: "Joal-Fadiouth",
    coast: "Petite-Côte, au sud",
    fromDakar: "environ 2 h de route",
    tagline: "Un grand quai de pêche, et une île faite de coquillages.",
    intro: "Joal est l'un des plus grands quais de la Petite-Côte. En face, Fadiouth est une île façonnée par des coquillages accumulés au fil des siècles, reliée à la ville par un long pont de bois.",
    photo: "/images/photos/femmes-transformation.jpg",
    identity: [
      "Fadiouth, une île faite de coquillages, reliée à Joal par un pont de bois de plus de 600 mètres.",
      "Des greniers à mil sur pilotis, et la mangrove à découvrir en pirogue.",
      "Les femmes ramassent les coques à marée basse.",
      "Le département de Mbour, avec Joal, assure une grande part de la pêche artisanale du pays.",
      "Joal est la ville natale de Léopold Sédar Senghor. Un nouveau quai de pêche moderne y est en construction."
    ],
    toSee: [
      { icon: "🐚", title: "L'île aux coquillages", text: "Des ruelles où les coquillages craquent sous les pas." },
      { icon: "🌉", title: "Le pont de bois", text: "Plus de 600 mètres à pied, entre la ville et l'île." },
      { icon: "🛶", title: "Les greniers et la mangrove", text: "Une balade en pirogue autour de l'île." },
      { icon: "🐟", title: "Le quai de Joal", text: "Le débarquement et la transformation, parmi les plus actifs du pays." }
    ],
    trades: ["Pêcheurs", "Transformatrices", "Ramasseuses de coques", "Mareyeurs", "Guides"],
    products: ["Poisson séché et fumé", "Kéthiakh", "Coquillages"],
    shuttle: 8_000,
    sources: [
      { label: "Routard, île de Fadiouth", url: "https://www.routard.com/fr/guide/afrique/senegal/petite-cote/ile-de-fadiouth" },
      { label: "Le Petit Journal, Fadiouth", url: "https://lepetitjournal.com/dakar/a-voir-a-faire/fadiouth-la-decouverte-de-lile-aux-coquillages-245194" },
      { label: "JICA, étude du quai de pêche de Joal-Fadiouth", url: "https://openjicareport.jica.go.jp/pdf/12382347.pdf" },
      { label: "AllAfrica, nouveau quai de pêche à Joal-Fadiouth (2025)", url: "https://fr.allafrica.com/stories/202505160520.html" }
    ]
  }
];

export const quaiMusee = (slug: string) => QUAIS_MUSEE.find((q) => q.slug === slug);
