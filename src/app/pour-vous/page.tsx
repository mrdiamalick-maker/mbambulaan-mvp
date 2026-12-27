import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Megaphone } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { HOW, PAINS, PROFILES, PROMISES } from "@/components/site/pour-vous";
import p from "./pourvous.module.css";

// Page pour ceux qui vivent du quai. Sans leur confiance, aucun signal ne
// remonte : c'est ici qu'on leur dit, simplement, ce que Mbàmbulaan leur
// apporte et ce qu'il s'engage à ne jamais faire.
export const metadata: Metadata = {
  title: "Mbàmbulaan — Pour les gens du quai",
  description: "Pêcheurs, transformatrices, mareyeurs, jeunes, CLPA : ce que Mbàmbulaan vous apporte, comment ça marche, et nos engagements."
};

export default function PourVousPage() {
  return (
    <SitePage>
      <SiteHero
        over="Pour les gens du quai"
        title="Vous parlez. Quelqu'un répond."
        lead={<>Pêcheurs, transformatrices, mareyeurs, jeunes, CLPA : Mbàmbulaan fait remonter ce que vous vivez jusqu&apos;à ceux qui peuvent agir, et revient vers vous avec la suite.<br /><span style={{ fontSize: "0.85em", opacity: 0.85 }}>Mbàmbulaan se prépare aujourd&apos;hui sur un premier quai pilote, avec le CLPA.</span></>}
        actions={
          <>
            <Link href="/contact?profil=signaler" className={`${s.btn} ${s.btnSky}`}><Megaphone size={18} /> Signaler une situation</Link>
            <Link href="/contact?profil=signaler" className={`${s.btn} ${s.btnWhite}`}>Nous écrire</Link>
          </>
        }
      />

      <section className={s.section}>
        <div className={s.wrap}>
          <span className={s.over}>Ce qu&apos;on entend sur les quais</span>
          <h2 className={s.h2} style={{ margin: "8px 0 8px" }}>Ce que vous vivez, nous l&apos;avons entendu.</h2>
          <p className={s.text} style={{ margin: "0 0 20px" }}>Ce que disent les pêcheurs, les transformatrices et leurs organisations, résumé d&apos;après la presse sénégalaise de 2025 et 2026.</p>
          <div className={p.pains}>
            {PAINS.map((line) => <p key={line} className={p.pain}>{line}</p>)}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <span className={s.over}>Ce que Mbàmbulaan vous apporte</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Pour chacun, quelque chose de concret.</h2>
          <div className={p.profiles}>
            {PROFILES.map((item) => (
              <article key={item.key} id={item.key} className={p.profile}>
                <Image src={item.photo} alt={item.alt} width={640} height={360} />
                <div className={p.profileBody}>
                  <h3>{item.who}</h3>
                  <ul>{item.gets.map((g) => <li key={g}>{g}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <span className={s.over}>Comment ça marche</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Trois étapes, et vous savez toujours où on en est.</h2>
          <div className={p.how}>
            {HOW.map((step, i) => (
              <div key={step.title} className={p.step}>
                <b>Étape {i + 1}</b>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <span className={s.over}>Nos engagements envers vous</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>Six promesses, écrites noir sur blanc.</h2>
          <div className={p.promises}>
            {PROMISES.map((item) => (
              <div key={item.title} className={p.promise}>
                <h3><CheckCircle2 size={18} /> {item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className={p.cta}>
            <Link href="/contact?profil=signaler" className={`${s.btn} ${s.btnBlue}`}>Signaler une situation <ArrowRight size={18} /></Link>
            <Link href="/contact?profil=signaler" className={`${s.btn} ${s.btnGhost}`}>Devenir relais sur mon quai</Link>
            <Link href="/filiere" className={`${s.btn} ${s.btnGhost}`}>Services à impact</Link>
            <Link href="/questions" className={`${s.btn} ${s.btnGhost}`}>Questions fréquentes</Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
