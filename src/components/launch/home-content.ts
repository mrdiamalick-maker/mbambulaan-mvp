// Contenus partagés par l'accueil et la page « Le programme » : les trois
// espaces, les six impacts et les trois piliers, avec leurs photos.
import type { PhotoTab } from "./PhotoTabs";

export const SPACES: PhotoTab[] = [
  {
    key: "terrain", label: "Terrain", over: "Espace Terrain · le terrain signale",
    title: "Un appel, un relais, un message vocal",
    text: "Pêcheurs, mareyeurs et transformatrices signalent ce qu'ils vivent sur le quai, dans leur langue. Aucune application à installer : ce qui compte, c'est le signal.",
    photo: "/images/photos/terrain-signal.jpg", alt: "Une transformatrice signale un problème par téléphone depuis son site de fumage"
  },
  {
    key: "hub", label: "Hub", over: "Espace Hub · le Hub vérifie et suit",
    title: "Chaque signal vérifié, suivi jusqu'au résultat",
    text: "Des relais sur chaque quai et des opérateurs formés vérifient, qualifient et suivent chaque signal, puis préviennent celui qui l'a donné.",
    tag: "Des emplois pour les jeunes du littoral",
    photo: "/images/photos/hub-relais.jpg", alt: "Une relais terrain échange avec deux pêcheurs, tablette en main"
  },
  {
    key: "etat", label: "État", over: "Espace État · l'État décide",
    title: "Une vue nationale, quai par quai",
    text: "Ce qui remonte, ce qui est urgent, ce qui est réglé : l'État voit l'essentiel, décide, et dispose de projets étayés pour ses partenaires.",
    photo: "/images/photos/etat-decision.jpg", alt: "Des responsables étudient une carte du littoral en réunion",
    href: "/visite", cta: "Voir le parcours complet"
  }
];

export const IMPACTS: PhotoTab[] = [
  { key: "emploi", label: "Emploi des jeunes", title: "Des métiers sur place", text: "Un relais de confiance par quai, des opérateurs formés au Hub : une perspective locale pour les jeunes du littoral.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage" },
  { key: "securite", label: "Sécurité en mer", title: "Une alerte donnée tôt, suivie jusqu'au retour", text: "Une pirogue sans nouvelles, un équipement de sécurité manquant : l'alerte part du quai et ne se perd plus.", photo: "/images/photos/accueil-littoral.jpg", alt: "Débarquement du poisson à l'aube sur une plage du littoral" },
  { key: "climat", label: "Climat et littoral", title: "Là où frappe le climat, daté et localisé", text: "Érosion, houle, pollution : chaque quai exposé est connu, pour orienter les investissements d'adaptation.", photo: "/images/photos/littoral-climat.jpg", alt: "Un village de pêcheurs protège son quai de l'érosion" },
  { key: "eco", label: "Économie bleue", title: "Moins de poisson perdu, plus de valeur", text: "Une chaîne du froid qui tient, des débouchés vers les marchés et les ports : des revenus préservés.", photo: "/images/photos/quai-froid.jpg", alt: "De la glace versée sur le poisson frais au quai" },
  { key: "femmes", label: "Femmes transformatrices", title: "Des besoins enfin visibles", text: "Sites, équipements, besoins des femmes transformatrices : recensés, portés en projets finançables.", photo: "/images/photos/femmes-transformation.jpg", alt: "Des femmes trient du poisson dans une aire de transformation moderne" },
  { key: "transparence", label: "Transparence", title: "Chaque franc relié à un résultat", text: "Signaux datés, décisions tracées, résultats mesurés : l'État et les partenaires voient ce qui a changé sur le terrain.", photo: "/images/photos/etat-decision.jpg", alt: "Des responsables étudient une carte du littoral en réunion", href: "/visite", cta: "Voir les impacts dans la visite" }
];

export const PILLARS: Array<{ title: string; text: string; photo: string; alt: string; href: string }> = [
  { title: "Une plateforme", text: "Voir le littoral quai par quai et suivre chaque signal jusqu'au résultat.", photo: "/images/photos/hub-coordination.jpg", alt: "Une équipe de coordination devant une carte du littoral", href: "/visite" },
  { title: "Un accélérateur d'opportunités", text: "Repérer dans le terrain les opportunités économiques, en faire des projets et accompagner ceux qui les portent.", photo: "/images/photos/port-connexion.jpg", alt: "Des pirogues au premier plan, un grand port de commerce au loin", href: "/mbambulaan" },
  { title: "Un partenaire conseil de l'État", text: "Pilotage de programmes, montage de projets finançables, études, formation, concertation nationale.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage", href: "/contact?profil=organisation" }
];
