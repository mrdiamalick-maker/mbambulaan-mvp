import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { QUESTIONS } from "@/components/site/questions";
import q from "./questions.module.css";

// Questions fréquentes : les réponses aux doutes d'un décideur pressé, en
// trois lignes chacune, avec une vidéo d'une minute et demie et une fiche
// à télécharger.
export const metadata: Metadata = {
  title: "Mbàmbulaan — Questions fréquentes",
  description: "Pourquoi maintenant, pourquoi pas l'État seul, qui finance, qu'est-ce que chacun y gagne : les réponses courtes sur Mbàmbulaan."
};

export default function QuestionsPage() {
  return (
    <SitePage>
      <SiteHero
        over="Questions fréquentes"
        title="Dix questions, des réponses courtes"
        lead="Ce qu'on nous demande le plus souvent, et ce que nous répondons. Mbàmbulaan propose ; l'État décide."
        actions={
          <>
            <a href="/docs/Mbambulaan-questions-reponses.pdf" download className={`${s.btn} ${s.btnSky}`}><Download size={18} /> Télécharger la fiche (PDF)</a>
            <a href="#video" className={`${s.btn} ${s.btnWhite}`}>La vidéo, 1 min 20</a>
          </>
        }
      />

      <section className={s.section}>
        <div className={s.wrap}>
          <p className={q.printOnly}><b>Mbàmbulaan · Questions fréquentes</b> · mbambulaan-mvp.vercel.app/questions</p>
          <div className={q.grid}>
            {QUESTIONS.map((item, i) => (
              <article key={item.q} className={q.item}>
                <h2 className={q.q}><span className={q.num}>{i + 1}</span>{item.q}</h2>
                <ul className={q.list}>
                  {item.a.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="video" className={`${s.section} ${s.sectionAlt} ${q.noPrint}`} style={{ scrollMarginTop: 72 }}>
        <div className={s.wrap} style={{ maxWidth: 900 }}>
          <span className={s.over}>En vidéo</span>
          <h2 className={s.h2} style={{ margin: "8px 0 20px" }}>L&apos;essentiel en sept questions</h2>
          <video className={q.video} controls preload="none" poster="/video/questions-reponses.jpg" playsInline>
            <source src="/video/questions-reponses.mp4" type="video/mp4" />
          </video>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={q.start}>
            <div>
              <h2>Par où commencer ?</h2>
              <p>Un pilote sur un ou deux quais, pendant quelques mois. On mesure les résultats. Puis l&apos;État décide de la suite.</p>
            </div>
            <div className={`${q.startActions} ${q.noPrint}`}>
              <a href="/visite" className={`${s.btn} ${s.btnSky}`}>Voir la plateforme en 5 minutes <ArrowRight size={18} /></a>
              <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnWhite}`}>Nous écrire</Link>
            </div>
          </div>
          <p className={q.note}>Un programme d&apos;intérêt public, initié et opéré par Epic Conseil, entreprise sénégalaise. Les partenaires cités sont des pistes ; aucun n&apos;est engagé à ce jour.</p>
        </div>
      </section>
    </SitePage>
  );
}
