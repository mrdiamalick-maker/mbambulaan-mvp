import v from "./videos.module.css";
import { LEVEL_VIDEOS_EN } from "./content-en";

// Les vidéos du programme, niveau par niveau. La vidéo État publique reste
// générale ; la visite détaillée de l'espace État n'est visible que dans
// l'espace État.
export const LEVEL_VIDEOS = [
  { key: "terrain", over: "Niveau 1", title: "Le quai, sur WhatsApp", text: "Un message, une réponse, un résultat.", src: "/video/niveau-terrain.mp4", poster: "/video/niveau-terrain.jpg" },
  { key: "coordination", over: "Niveau 2", title: "Le Guichet", text: "Répondre, envoyer à l'État, régler.", src: "/video/niveau-coordination.mp4", poster: "/video/niveau-coordination.jpg" },
  { key: "etat", over: "Niveau 3", title: "État", text: "Voir, décider, développer.", src: "/video/niveau-etat.mp4", poster: "/video/niveau-etat.jpg" }
];

export function VideoCards({ dark = false, lang = "fr" }: { dark?: boolean; lang?: "fr" | "en" }) {
  const items = lang === "en" ? LEVEL_VIDEOS_EN : LEVEL_VIDEOS;
  return (
    <div className={v.grid}>
      {items.map((item) => (
        <figure key={item.key} className={`${v.card} ${dark ? v.dark : ""}`}>
          <video className={v.video} controls preload="none" poster={item.poster} playsInline>
            <source src={item.src} type="video/mp4" />
          </video>
          <figcaption className={v.cap}>
            <span className={v.over}>{item.over}</span>
            <span className={v.title}>{item.title}</span>
            <span className={v.text}>{item.text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function SpaceVideo({ src, poster, title, text }: { src: string; poster: string; title: string; text: string }) {
  return (
    <details className={v.space}>
      <summary className={v.summary}><span className={v.play} aria-hidden="true">▶</span><span><b>{title}</b> · {text}</span></summary>
      <video className={v.video} controls preload="none" poster={poster} playsInline>
        <source src={src} type="video/mp4" />
      </video>
    </details>
  );
}
