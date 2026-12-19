"use client";

// « Mon suivi » : un bandeau en haut de chaque page qui rappelle ce que le
// visiteur a saisi et où chaque saisie en est, niveau par niveau.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronUp, Route } from "lucide-react";
import { SUIVI_EVENT, clearSuivi, readSuivi, type SuiviEntry } from "./suivi-journal";
import u from "./suivi.module.css";

interface Step { done: boolean; label: string; href?: string }
interface Item { ref: { type: string; id: string }; found: boolean; title: string; terrain: Step; coordination: Step; etat: Step }

const LEVELS: Array<{ key: "terrain" | "coordination" | "etat"; name: string }> = [
  { key: "terrain", name: "Terrain" },
  { key: "coordination", name: "Coordination" },
  { key: "etat", name: "État" }
];

export function SuiviBar() {
  const pathname = usePathname();
  const [entries, setEntries] = useState<SuiviEntry[]>([]);
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async (list: SuiviEntry[]) => {
    if (list.length === 0) { setItems([]); return; }
    try {
      const r = list.map((e) => `${e.type}~${e.id}`).join(",");
      const response = await fetch(`/api/plateforme/suivi?r=${encodeURIComponent(r)}`, { cache: "no-store" });
      if (response.ok) setItems(((await response.json()) as { items: Item[] }).items);
    } catch {
      /* affichage conservé */
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      const list = readSuivi();
      setEntries(list);
      refresh(list);
    };
    sync();
    const onNew = () => { sync(); setOpen(true); };
    window.addEventListener(SUIVI_EVENT, onNew);
    return () => window.removeEventListener(SUIVI_EVENT, onNew);
  }, [refresh, pathname]);

  if (entries.length === 0) return null;

  return (
    <section className={u.bar} aria-label="Mon suivi">
      <button type="button" className={u.head} onClick={() => setOpen((x) => !x)} aria-expanded={open}>
        <Route size={17} aria-hidden="true" />
        <span className={u.headText}>
          <b>Mon suivi</b> · {entries.length} saisie{entries.length > 1 ? "s" : ""} : voyez où {entries.length > 1 ? "elles en sont" : "elle en est"}
        </span>
        {open ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
      </button>
      {open && (
        <div className={u.body}>
          {entries.map((entry) => {
            const item = items?.find((x) => x.ref.type === entry.type && x.ref.id === entry.id);
            return (
              <article key={`${entry.type}-${entry.id}`} className={u.item}>
                <p className={u.title}>{entry.label}</p>
                {item ? (
                  item.found ? (
                    <ol className={u.steps}>
                      {LEVELS.map(({ key, name }) => {
                        const step = item[key];
                        const inner = (
                          <>
                            <span className={`${u.dot} ${step.done ? u.dotOn : ""}`} aria-hidden="true" />
                            <span className={u.level}>{name}</span>
                            <span className={u.label}>{step.label}</span>
                          </>
                        );
                        return (
                          <li key={key} className={u.step}>
                            {step.href ? <Link href={step.href} className={u.link}>{inner}</Link> : <span className={u.link}>{inner}</span>}
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className={u.muted}>{item.terrain.label}.</p>
                  )
                ) : (
                  <p className={u.muted}>Chargement…</p>
                )}
              </article>
            );
          })}
          <button type="button" className={u.clear} onClick={clearSuivi}>Effacer mon suivi</button>
        </div>
      )}
    </section>
  );
}
