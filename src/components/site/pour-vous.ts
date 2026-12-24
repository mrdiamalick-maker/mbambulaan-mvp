// « Pour vous » : ce que Mbàmbulaan apporte à ceux qui vivent du quai, dans
// leurs mots. Règles : rien de promis que le programme ne fasse, aucun
// chiffre inventé, aucune surveillance des personnes.

export const PAINS = [
  "On sort plus loin, on dépense plus de carburant, et on rentre avec moins.",
  "Quand une pirogue ne rentre pas, ce sont souvent les pêcheurs eux-mêmes qui partent la chercher.",
  "On nous demande notre avis, mais on ne sait jamais ce qu'il devient.",
  "Les gilets, les formations, les financements existent, mais l'information n'arrive pas jusqu'à nous."
];

export const PROFILES: Array<{ key: string; who: string; photo: string; alt: string; gets: string[] }> = [
  {
    key: "pecheurs",
    who: "Pêcheurs et capitaines",
    photo: "/images/photos/accueil-littoral.jpg",
    alt: "Des pirogues au débarquement, au lever du jour",
    gets: [
      "Une pirogue sans nouvelles ? L'alerte part tout de suite vers la Coordination, qui prévient les secours.",
      "Une panne de moteur ou de glace : on vous met en relation avec quelqu'un du réseau.",
      "Les gilets gratuits, les permis, les formations : on vous dit où et comment, dans votre langue."
    ]
  },
  {
    key: "transformatrices",
    who: "Femmes transformatrices",
    photo: "/images/photos/femmes-transformation.jpg",
    alt: "Des femmes trient le poisson dans une aire de transformation",
    gets: [
      "Vos besoins (site aménagé, froid, accès au poisson) sont enregistrés au nom de votre groupement.",
      "Ils deviennent des projets présentés à l'État et à ses partenaires, avec des preuves datées.",
      "Vous savez à chaque étape ce que devient votre demande."
    ]
  },
  {
    key: "mareyeurs",
    who: "Mareyeurs et commerçants",
    photo: "/images/photos/quai-froid.jpg",
    alt: "De la glace versée sur du poisson frais au quai",
    gets: [
      "Trouver de la glace, un camion, un acheteur, près de votre quai.",
      "Signaler une chaîne du froid qui lâche avant de perdre la marchandise.",
      "Être prévenu des contrôles et des règles qui changent."
    ]
  },
  {
    key: "jeunes",
    who: "Jeunes du littoral",
    photo: "/images/photos/jeunes-formation.jpg",
    alt: "Une formation en plein air pour des jeunes du littoral",
    gets: [
      "Devenir relais sur votre quai ou opérateur à la Coordination : un travail près de chez vous.",
      "Connaître les formations qui existent, comme celles du 3FPT pour les marins.",
      "D'autres chemins que la pirogue vers l'Europe, avec des gens qui vous connaissent."
    ]
  },
  {
    key: "clpa",
    who: "CLPA, GIE et organisations",
    photo: "/images/photos/hub-relais.jpg",
    alt: "Un relais du quai échange avec deux pêcheurs",
    gets: [
      "Un tableau de votre quai : ce qui est signalé, ce qui est réglé, ce qui attend.",
      "Des preuves datées pour défendre vos demandes devant l'État et les partenaires.",
      "Un relais pour faire passer vos messages de prévention, quai par quai."
    ]
  }
];

export const HOW = [
  { title: "Vous parlez", text: "Un message vocal, un appel, ou un mot au relais de votre quai. Pas d'application à installer, pas besoin de savoir écrire." },
  { title: "Quelqu'un vérifie et suit", text: "Le relais et la Coordination vérifient, trouvent qui peut agir, et transmettent à l'État quand une décision est nécessaire." },
  { title: "On revient vers vous", text: "Vous êtes prévenu de ce qui se passe, et du résultat. Votre parole compte, et vous le voyez." }
];

export const PROMISES = [
  { title: "C'est gratuit", text: "Signaler, demander, être mis en relation : rien à payer pour les acteurs du quai." },
  { title: "Dans votre langue", text: "Par la voix, dans la langue de votre quai. Le relais vous connaît et vous répond comme vous parlez." },
  { title: "On vous répond toujours", text: "Chaque signalement reçoit une suite, et vous en êtes informé." },
  { title: "Vos informations ne servent pas contre vous", text: "Mbàmbulaan ne suit personne et ne sert pas à contrôler ni à sanctionner. Elles servent la prévention et l'aide." },
  { title: "Votre nom reste à vous", text: "Vous décidez s'il apparaît. Ce qui remonte à l'État, ce sont des situations, pas des dossiers sur des personnes." },
  { title: "Pas de politique", text: "Mbàmbulaan sert le lien entre le quai et l'État, quel que soit le gouvernement." }
];
