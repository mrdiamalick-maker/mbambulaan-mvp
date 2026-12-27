import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { FLOW, RULES, SERVICES } from "@/components/site/filiere";
import p from "../pour-vous/pourvous.module.css";

// Découvrir la filière : les services qui ouvrent les quais au public et
// rendent Mbàmbulaan autonome. Tout est présenté comme « à venir ».
export const metadata: Metadata = {
  title: "Mbàmbulaan — Découvrir la filière",
  description: "Visites de quai, produits des transformatrices, parrainages, jumelages : les services Mbàmbulaan qui font vivre les quais et le programme."
};

export default function FilierePage() {
  return (
    <SitePage>
      <SiteHero
        over="Découvrir la filière"
        title="La mer nous nourrit. Apprenons à la connaître."
        lead={<>Mbàmbulaan ouvre les quais à tous les Sénégalais, à la diaspora et au monde. Une entreprise à impact : la mission passe d&apos;abord, et les revenus servent la mission.<br /><span style={{ fontSize: "0.85em", opacity: 0.85 }}>Ces services se préparent avec le premier quai pilote. Aucun n&apos;est encore lancé.</span></>}
        actions={
          <>
            <Link href="/contact?profil=collaboration" className={`${s.btn} ${s.btnSky}`}>Devenir partenaire</Link>
            <Link href="/contact?profil=autre" className={`${s.btn} ${s.btnWhite}`}>Être tenu informé</Link>
          </>
        }
      />

      <section className={s.section}>
        <div className={s.wrap}>
          <span className={s.over}>Les services Mbàmbulaan</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Six façons de découvrir la filière, et de la faire vivre.</h2>
          <div className={p.promises}>
            {SERVICES.map((item) => (
              <div key={item.title} className={p.promise}>
                <span className={s.over} style={{ fontSize: 12 }}>À venir</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <p style={{ fontWeight: 600, color: "#042442" }}>{item.who}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <span className={s.over}>Où va l&apos;argent</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Les revenus servent la mission.</h2>
          <div className={p.how}>
            {FLOW.map((step, i) => (
              <div key={step.title} className={p.step}>
                <b>Étape {i + 1}</b>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <span className={s.over}>Nos règles</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Six règles, pour rester un programme au service du quai.</h2>
          <div className={p.promises}>
            {RULES.map((item) => (
              <div key={item.title} className={p.promise}>
                <h3><CheckCircle2 size={18} /> {item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className={p.cta}>
            <Link href="/contact?profil=collaboration" className={`${s.btn} ${s.btnBlue}`}>Devenir partenaire <ArrowRight size={18} /></Link>
            <Link href="/pour-vous" className={`${s.btn} ${s.btnGhost}`}>Pour les gens du quai</Link>
            <Link href="/questions" className={`${s.btn} ${s.btnGhost}`}>Questions fréquentes</Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
