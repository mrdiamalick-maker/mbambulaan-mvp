// Toutes les vidéos de Mbàmbulaan, au même endroit : pour ceux qui
// préfèrent regarder plutôt que lire.
export const VIDEOS: Array<{ key: string; group: string; title: string; text: string; src: string; poster: string; duration: string; lang?: string }> = [
  { key: "presentation", group: "Comprendre", title: "Mbàmbulaan, en moins de 4 minutes", text: "Le problème, la réponse, un exemple réel de bout en bout, les quatre missions et les services.", src: "/video/mbambulaan-presentation.mp4", poster: "/video/mbambulaan-presentation.jpg", duration: "3 min 30" },
  { key: "presentation-en", group: "Comprendre", title: "Mbàmbulaan, in English", text: "The full presentation, in English.", src: "/video/mbambulaan-presentation-en.mp4", poster: "/video/mbambulaan-presentation-en.jpg", duration: "3 min 30", lang: "en" },
  { key: "questions", group: "Comprendre", title: "Sept questions, sept réponses", text: "Qui finance, qui y gagne, par où commencer.", src: "/video/questions-reponses.mp4", poster: "/video/questions-reponses.jpg", duration: "1 min 25" },
  { key: "services", group: "Les services à impact", title: "Les services à impact", text: "Visites de quai, produits des transformatrices, parrainages, jumelages, ateliers.", src: "/video/services-impact.mp4", poster: "/video/services-impact.jpg", duration: "1 min" },
  { key: "terrain", group: "Le programme en action", title: "Niveau 1 · Le Terrain", text: "Être entendu, être suivi, être informé.", src: "/video/niveau-terrain.mp4", poster: "/video/niveau-terrain.jpg", duration: "1 min 10" },
  { key: "coordination", group: "Le programme en action", title: "Niveau 2 · La Coordination", text: "Vérifier, suivre, révéler les besoins.", src: "/video/niveau-coordination.mp4", poster: "/video/niveau-coordination.jpg", duration: "1 min" },
  { key: "etat", group: "Le programme en action", title: "Niveau 3 · L'État", text: "Voir, décider, informer, développer.", src: "/video/niveau-etat.mp4", poster: "/video/niveau-etat.jpg", duration: "50 s" },
  { key: "prevention", group: "Prévenir les risques en mer", title: "Prévenir les départs en mer, avec les CLPA", text: "Sensibiliser, alerter, proposer d'autres voies aux jeunes.", src: "/video/prevention-clpa.mp4", poster: "/video/prevention-clpa.jpg", duration: "1 min" }
];
