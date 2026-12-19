import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Card, Empty, Pill, pf } from "./ui";
import { formatDate } from "@/domain/plateforme";
import type { TrainingNeed, TrainingThemeView } from "@/domain/formation";

export function TrainingNeedList({ needs }: { needs: TrainingNeed[] }) {
  if (needs.length === 0) return <Empty>Aucun besoin de formation remonté pour l&apos;instant.</Empty>;
  return (
    <div className={pf.list}>
      {needs.map((n) => (
        <div key={n.id} className={pf.item}>
          <span className={pf.iconBox} aria-hidden="true"><GraduationCap size={18} /></span>
          <div className={pf.itemBody}>
            <span className={pf.itemTitle}>{n.title}</span>
            <span className={pf.itemMeta}>{n.territoryName} · {formatDate(n.at)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrainingThemeCards({ themes, forState = false }: { themes: TrainingThemeView[]; forState?: boolean }) {
  if (themes.length === 0) return <Empty>Aucun besoin de formation remonté pour l&apos;instant.</Empty>;
  return (
    <div className={`${pf.grid} ${pf.g2}`}>
      {themes.map((t) => (
        <Card key={t.theme} title={t.label} sub={`${t.needs} besoin${t.needs > 1 ? "s" : ""} · ${t.quais.join(", ")}`}>
          {t.offers.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Pill tone="stable">Une formation existe déjà</Pill>
              {t.offers.slice(0, 2).map((o) => (
                <span key={o.id} className={pf.note}>
                  {o.title}, par {o.porteur}. <a href={o.source.url} target="_blank" rel="noreferrer">Source</a>
                </span>
              ))}
              {forState && <span className={pf.note}>Mbàmbulaan relie les acteurs du quai à cette offre.</span>}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Pill tone="vigilance">Aucune offre repérée</Pill>
              <span className={pf.note}>
                Un manque à combler : un projet de formation finançable.{forState && <> <Link href="/espace/etat/portefeuille">Voir les projets</Link></>}
              </span>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
