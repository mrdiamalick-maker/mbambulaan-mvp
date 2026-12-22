"use client";

// Onglets numérotés (01, 02, 03…) avec une grande photo et le texte posé
// dessus : un seul bloc pour présenter plusieurs éléments, sans faire
// défiler la page. Utilisé pour les trois espaces et les impacts.
import Image from "next/image";
import { useId, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import t from "./tabs.module.css";

export type PhotoTab = {
  key: string;
  label: string;
  over?: string;
  title: string;
  text: string;
  photo: string;
  alt: string;
  tag?: string;
  href?: string;
  cta?: string;
};

export function PhotoTabs({ items, dark = false, lang = "fr" }: { items: PhotoTab[]; dark?: boolean; lang?: "fr" | "en" }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const item = items[active];

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (active + (event.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className={`${t.wrap} ${dark ? t.dark : ""}`}>
      <div className={t.tabs} role="tablist" aria-label={lang === "en" ? "Choose" : "Choisir"}>
        {items.map((it, i) => (
          <button
            key={it.key}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={`${t.tab} ${i === active ? t.tabOn : ""}`}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
          >
            <span className={t.num}>{String(i + 1).padStart(2, "0")}</span>
            <span className={t.label}>{it.label}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className={t.panel}>
        {items.map((it, i) => (
          <Image
            key={it.key}
            src={it.photo}
            alt={i === active ? it.alt : ""}
            fill
            sizes="(min-width: 1200px) 1140px, 100vw"
            className={`${t.photo} ${i === active ? t.photoOn : ""}`}
            priority={i === 0}
          />
        ))}
        <div className={t.shade} aria-hidden="true" />
        <div className={t.content} key={item.key}>
          {item.over && <span className={t.over}>{item.over}</span>}
          <h3 className={t.title}>{item.title}</h3>
          <p className={t.text}>{item.text}</p>
          <span className={t.foot}>
            {item.tag && <span className={t.tag}>{item.tag}</span>}
            {item.href && (
              <a href={item.href} className={t.cta}>
                {item.cta ?? (lang === "en" ? "Learn more" : "En savoir plus")}
                <span className={t.ctaIcon}><ArrowRight size={16} /></span>
              </a>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
