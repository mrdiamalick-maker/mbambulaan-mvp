import v from "./videos.module.css";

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
