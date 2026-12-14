import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { fontVars } from "./font-vars";
import s from "./site.module.css";

export { s as site };

// Gabarit commun des pages publiques, à la Charte Mbàmbulaan.
export function SitePage({ children }: { children: ReactNode }) {
  return (
    <div className={`${s.tokens} ${fontVars} ${s.page}`}>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function SiteHero({ over, title, lead, actions, aside }: { over: string; title: ReactNode; lead?: ReactNode; actions?: ReactNode; aside?: ReactNode }) {
  return (
    <section className={s.hero}>
      <div className={`${s.wrap} ${aside ? s.heroGrid : ""}`}>
        <div>
          <span className={s.over}>{over}</span>
          <h1 className={s.h1}>{title}</h1>
          {lead ? <p className={s.lead}>{lead}</p> : null}
          {actions ? <div className={s.heroActions}>{actions}</div> : null}
        </div>
        {aside}
      </div>
    </section>
  );
}
