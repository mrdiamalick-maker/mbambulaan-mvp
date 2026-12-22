"use client";

// Actualités en carrousel : une rangée qui défile (au doigt sur mobile,
// avec les flèches sur ordinateur). Ajouter une actualité n'allonge pas la
// page d'accueil.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ACTUS } from "./actus";
import a from "./actus.module.css";

export function Actus() {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: ACTUS.length <= 1 });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("article");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className={a.wrap}>
      <div className={a.controls}>
        <span className={a.count}>{ACTUS.length} actualités · la plus récente en premier</span>
        <div className={a.arrows}>
          <button type="button" className={a.arrow} onClick={() => go(-1)} disabled={edge.start} aria-label="Actualité précédente"><ArrowLeft size={20} /></button>
          <button type="button" className={a.arrow} onClick={() => go(1)} disabled={edge.end} aria-label="Actualité suivante"><ArrowRight size={20} /></button>
        </div>
      </div>
      <div ref={track} className={a.track} onScroll={update} tabIndex={0} aria-label="Actualités, faire défiler">
        {ACTUS.map((item) => (
          <article key={item.date} className={a.card}>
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
    </div>
  );
}
