import { ArrowUpRight } from "lucide-react";
import { ACTUS } from "./actus";
import a from "./actus.module.css";

export function Actus() {
  return (
    <div className={a.grid}>
      {ACTUS.map((item, i) => (
        <article key={item.date} className={`${a.card} ${i === 0 ? a.lead : ""}`}>
          {item.video && (
            <video className={a.video} controls preload="none" poster={item.video.poster} playsInline>
              <source src={item.video.src} type="video/mp4" />
            </video>
          )}
          <div className={a.body}>
            <span className={a.meta}><span className={a.tag}>{item.tag}</span>{item.date}</span>
            <h3 className={a.title}>{item.title}</h3>
            <p className={a.answer}><b>Ce que fait Mbàmbulaan.</b> {item.answer}</p>
            <a href={item.source.url} target="_blank" rel="noopener" className={a.source}>Source : {item.source.label} <ArrowUpRight size={14} /></a>
          </div>
        </article>
      ))}
    </div>
  );
}
