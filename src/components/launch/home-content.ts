// Contenus partagés par l'accueil et la page « Le programme » : les trois
// espaces, les six impacts et les trois piliers, avec leurs photos.
import type { PhotoTab } from "./PhotoTabs";

export const SPACES: PhotoTab[] = [
  {
    key: "terrain", label: "Le quai signale", over: "Sur le quai · par WhatsApp, appel ou relais",
    title: "Un appel, un relais, un message vocal",
    text: "Pêcheurs, mareyeurs et transformatrices signalent ce qu'ils vivent sur le quai, dans leur langue. Aucune application à installer : ce qui compte, c'est le signal.",
    photo: "/images/photos/terrain-signal.jpg", alt: "Une transformatrice signale un problème par téléphone depuis son site de fumage"
  },
  {
    key: "hub", label: "Le Guichet", over: "Le Guichet · on lit, on répond, on règle",
    title: "Un guichet pour chaque quai, et pour tout le littoral",
    text: "Le relais, le CLPA et l'équipe Mbàmbulaan traitent au même Guichet ce qui remonte : répondre, transmettre à l'État ou régler, puis prévenir celui qui a signalé.",
    tag: "Des emplois pour les jeunes du littoral",
    photo: "/images/photos/hub-coordination.jpg", alt: "L'équipe du Guichet suit les remontées sur une carte du littoral"
  },
  {
    key: "etat", label: "L'État", over: "L'État · il voit et décide",
    title: "Une vue nationale, quai par quai",
    text: "Ce qui remonte, ce qui est urgent, ce qui est réglé : l'État voit l'essentiel, décide, et dispose de projets étayés pour ses partenaires.",
    photo: "/images/photos/etat-decision.jpg", alt: "Des responsables étudient une carte du littoral en réunion"
  },
  {
    key: "retour", label: "Retour au quai", over: "Retour au terrain · la boucle se referme",
    title: "Celui qui a signalé est prévenu",
    text: "La machine est réparée, la pirogue est rentrée : le relais revient vers celui qui a donné l'alerte. C'est ce qui crée la confiance, et l'envie de signaler à nouveau.",
    photo: "/images/photos/hub-relais.jpg", alt: "Une relais terrain revient vers deux pêcheurs sur la plage"
  },
  {
    key: "informer", label: "L'État informe", over: "De l'État au quai · l'information descend",
    title: "Les dispositifs de l'État arrivent sur le quai",
    text: "Permis de pêche, gilets de sauvetage, financements des groupements : beaucoup d'acteurs ignorent ce qui existe pour eux. Les relais l'expliquent sur le quai, dans leur langue, et les questions remontent.",
    photo: "/images/photos/jeunes-formation.jpg", alt: "Une séance d'information avec des jeunes du littoral",
    href: "/visite", cta: "Voir le parcours complet"
  }
];

export const IMPACTS: PhotoTab[] = [
  { key: "proximite", label: "Proximité", title: "L'État présent sur chaque quai", text: "Écouter ce que vit chaque quai, faire savoir ce que l'État décide, annoncer les résultats à ceux qui les attendaient. Sans intermédiaire, et sans politique : Mbàmbulaan sert le lien, quel que soit le gouvernement.", photo: "/images/photos/hub-relais.jpg", alt: "Un relais du quai échange avec deux pêcheurs" },
  { key: "emploi", label: "Emploi des jeunes", title: "Des métiers sur place", text: "Un relais de confiance par quai, des opérateurs formés au Guichet : une perspective locale pour les jeunes du littoral.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage" },
  { key: "securite", label: "Sécurité en mer", title: "Une alerte donnée tôt, suivie jusqu'au retour", text: "Une pirogue sans nouvelles, un équipement de sécurité manquant : l'alerte part du quai et ne se perd plus.", photo: "/images/photos/accueil-littoral.jpg", alt: "Débarquement du poisson à l'aube sur une plage du littoral" },
  { key: "climat", label: "Climat et littoral", title: "Là où frappe le climat, daté et localisé", text: "Érosion, houle, pollution : chaque quai exposé est connu, pour orienter les investissements d'adaptation.", photo: "/images/photos/littoral-climat.jpg", alt: "Un village de pêcheurs protège son quai de l'érosion" },
  { key: "eco", label: "Économie bleue", title: "Moins de poisson perdu, plus de valeur", text: "Une chaîne du froid qui tient, des débouchés vers les marchés et les ports : des revenus préservés.", photo: "/images/photos/quai-froid.jpg", alt: "De la glace versée sur le poisson frais au quai" },
  { key: "femmes", label: "Femmes transformatrices", title: "Des besoins enfin visibles", text: "Sites, équipements, besoins des femmes transformatrices : recensés, portés en projets finançables.", photo: "/images/photos/femmes-transformation.jpg", alt: "Des femmes trient du poisson dans une aire de transformation moderne" },
  { key: "transparence", label: "Transparence", title: "Chaque franc relié à un résultat", text: "Signaux datés, décisions tracées, résultats mesurés : l'État et les partenaires voient ce qui a changé sur le terrain.", photo: "/images/photos/etat-decision.jpg", alt: "Des responsables étudient une carte du littoral en réunion", href: "/visite", cta: "Voir les impacts dans la visite" }
];

export const PILLARS: Array<{ title: string; text: string; photo: string; alt: string; href: string }> = [
  { title: "Écouter chaque quai", text: "Chaque pêcheur, transformatrice ou mareyeur est entendu dans sa langue, et reçoit une réponse.", photo: "/images/photos/hub-relais.jpg", alt: "Une relais de quai échange avec des pêcheurs", href: "/pour-vous" },
  { title: "Prévenir les risques en mer", text: "Sensibiliser sur chaque quai et faire remonter vite les alertes aux services de l'État chargés des secours.", photo: "/images/photos/accueil-littoral.jpg", alt: "Des pirogues au débarquement, au lever du jour", href: "/mbambulaan" },
  { title: "Des problèmes aux opportunités", text: "Une panne, un manque de froid, une perte : chaque signal devient une solution, un projet, un service ou un emploi. C'est l'accélérateur Mbàmbulaan.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage", href: "/filiere" },
  { title: "Développer la filière", text: "Froid, transformation, infrastructures : des projets nés du terrain, priorisés avec l'État, prêts à être financés.", photo: "/images/photos/quai-froid.jpg", alt: "De la glace versée sur du poisson frais au quai", href: "/mbambulaan#financement" }
];

// Le dispositif humain : le programme, ce sont d'abord des personnes.
export const PEOPLE: Array<{ title: string; text: string; photo: string; alt: string }> = [
  { title: "Les relais de quai", text: "Recrutés dans la communauté et formés, ils recueillent les signaux, vérifient sur place et reviennent vers chacun.", photo: "/images/photos/hub-relais.jpg", alt: "Une relais de quai échange avec des pêcheurs" },
  { title: "L'équipe du Guichet", text: "De jeunes opérateurs qui répondent à chaque remontée et la suivent avec les services concernés, jusqu'au résultat.", photo: "/images/photos/hub-coordination.jpg", alt: "De jeunes opérateurs suivent les signaux sur une carte du littoral" },
  { title: "Les comités de quai", text: "Avec les CLPA, relais de prévention sur chaque quai, les organisations professionnelles et les collectivités : le programme se construit avec ceux qui vivent le quai.", photo: "/images/photos/femmes-transformation.jpg", alt: "Des femmes transformatrices au travail dans une aire aménagée" },
  { title: "La formation", text: "Mbàmbulaan repère les besoins en formation sur chaque quai et les relie aux formations existantes, comme celles du 3FPT.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage" }
];

// Paroles du terrain : uniquement des citations réelles, recueillies avec
// l'accord des personnes. La section reste masquée tant que la liste est vide.
export const TEMOIGNAGES: Array<{ quote: string; who: string; place: string }> = [];

// Pour qui : ce que Mbàmbulaan apporte à chaque type de partenaire, avec le
// cas à voir de ses yeux. Des catégories, jamais un partenaire nommé : aucun
// n'est engagé à ce jour.
export const PARTNERS: Array<{ who: string; gain: string; proof: string; href: string; cta: string }> = [
  { who: "L'État et ses services", gain: "Voir chaque quai sur la carte, décider sur des faits, informer le terrain et annoncer les résultats, sans endettement.", proof: "Le cas : une machine à glace en panne à Joal, du message du mareyeur à la décision, puis au quai prévenu.", href: "/espace-etat", cta: "Demander une présentation" },
  { who: "Bailleurs, agences et ONG", gain: "Cibler les dons et les investissements, suivre l'usage du matériel remis, prouver l'impact quai par quai.", proof: "Le cas : des pannes répétées deviennent un projet de chambres froides partagées, avec ses preuves venues du terrain.", href: "/soutenir", cta: "Voir les cagnottes de matériel" },
  { who: "Entreprises", gain: "Parrainer un quai dans une démarche RSE, avec une preuve à l'appui ; répondre aux besoins : froid, équipements, achat de produits.", proof: "Le cas : une entreprise parraine des caisses isothermes à Kayar et reçoit le compte rendu.", href: "/filiere/demande?service=parrainage", cta: "Parrainer un quai" },
  { who: "CLPA, collectivités et communautés", gain: "Être entendu dans sa langue, suivi, prévenu ; prévenir les risques en mer ; une part des services revient au quai.", proof: "Le cas : un pêcheur signale une pirogue sans nouvelles à Saint-Louis ; l'alerte part tout de suite.", href: "/pour-vous", cta: "Ce que Mbàmbulaan apporte au quai" }
];
