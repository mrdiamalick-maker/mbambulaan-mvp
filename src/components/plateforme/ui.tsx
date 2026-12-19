import type { ReactNode } from "react";
import s from "./pf.module.css";
import type { Health } from "@/domain/plateforme";
import type { Priority } from "@/domain/types";
import { isBeta } from "@/server/platform-mode";

export { s as pf };

export function PageHead({ over, title, lead, aside, takeaway }: { over: string; title: string; lead?: ReactNode; aside?: ReactNode; takeaway?: ReactNode }) {
  return (
    <header className={s.headWrap}>
      <div className={s.head}>
        <div className={s.headText}>
          <span className={s.over}>{over}</span>
          <h1 className={s.title}>{title}</h1>
          {lead && !takeaway && <p className={s.lead}>{lead}</p>}
        </div>
        {aside ?? <span className={s.demoTag}>{isBeta() ? "Version bêta · pilote" : "Données de démonstration"}</span>}
      </div>
      {takeaway && (
        <p className={s.takeaway}><span className={s.takeawayLabel}>À retenir</span>{takeaway}</p>
      )}
    </header>
  );
}

// Allègement : le détail secondaire d'une page reste accessible, replié.
export function More({ label = "Voir le détail", children }: { label?: string; children: ReactNode }) {
  return (
    <details className={s.more}>
      <summary className={s.moreSummary}>{label}</summary>
      <div className={s.moreBody}>{children}</div>
    </details>
  );
}

export function Card({ title, sub, action, tone, children, style }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; tone?: "blue" | "night"; children?: ReactNode; style?: React.CSSProperties }) {
  const toneClass = tone === "blue" ? s.cardBlue : tone === "night" ? s.cardNight : "";
  return (
    <section className={`${s.card} ${toneClass}`} style={style}>
      {(title || action) && (
        <div className={s.cardHead}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            {title && <h2 className={s.cardTitle}>{title}</h2>}
            {sub && <p className={`${s.cardSub} ${tone ? s.cardSubDark : ""}`}>{sub}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ value, label, detail, tone }: { value: ReactNode; label: string; detail?: ReactNode; tone?: "blue" | "night" }) {
  return (
    <div className={`${s.card} ${tone === "blue" ? s.cardBlue : tone === "night" ? s.cardNight : ""}`} style={{ gap: 6 }}>
      <span className={s.statLabel} style={tone ? { color: "#9FD6F2" } : { color: "#69727D" }}>{label}</span>
      <span className={s.statValue}>{value}</span>
      {detail && <span className={`${s.statDetail} ${tone ? s.statDetailDark : ""}`}>{detail}</span>}
    </div>
  );
}

const HEALTH_CLASS: Record<Health, string> = { critique: s.pCritique, vigilance: s.pVigilance, stable: s.pStable };
const HEALTH_LABEL: Record<Health, string> = { critique: "Critique", vigilance: "Vigilance", stable: "Stable" };

export function HealthPill({ health }: { health: Health }) {
  return (
    <span className={`${s.pill} ${HEALTH_CLASS[health]}`}>
      <span className={s.pillDot} aria-hidden="true" />
      {HEALTH_LABEL[health]}
    </span>
  );
}

const PRIORITY_HEALTH: Record<Priority, Health | null> = { critique: "critique", haute: "vigilance", moyenne: null, faible: null };
const PRIORITY_LABEL: Record<Priority, string> = { critique: "Critique", haute: "Haute", moyenne: "Moyenne", faible: "Faible" };

export function PriorityPill({ priority }: { priority: Priority }) {
  const health = PRIORITY_HEALTH[priority];
  return (
    <span className={`${s.pill} ${health ? HEALTH_CLASS[health] : s.pGrey}`}>
      {health && <span className={s.pillDot} aria-hidden="true" />}
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "grey" | "critique" | "vigilance" | "stable" }) {
  const cls = tone === "grey" ? s.pGrey : tone === "neutral" ? s.pNeutral : HEALTH_CLASS[tone];
  return <span className={`${s.pill} ${cls}`}>{children}</span>;
}

export function Bar({ ratio, tone = "blue", dark }: { ratio: number; tone?: "blue" | "sky"; dark?: boolean }) {
  const pct = Math.max(0, Math.min(1, ratio)) * 100;
  return (
    <div className={`${s.bar} ${dark ? s.barOnDark : ""}`} role="img" aria-label={`${Math.round(pct)} %`}>
      <div className={`${s.barFill} ${tone === "sky" ? s.barSky : ""}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className={s.empty}>{children}</div>;
}

// Bandeau photo : une image du terrain et une phrase, pour donner un visage
// aux chiffres. Les photos sont des illustrations.
export function PhotoBand({ src, alt, title, text }: { src: string; alt: string; title: string; text?: string }) {
  return (
    <section className={s.photoBand} style={{ backgroundImage: `linear-gradient(100deg, rgba(4,36,66,0.94) 25%, rgba(4,36,66,0.35) 100%), url(${src})` }} role="img" aria-label={alt}>
      <span className={s.photoTitle}>{title}</span>
      {text && <span className={s.photoText}>{text}</span>}
    </section>
  );
}
