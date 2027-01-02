import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PhotoTabs } from "@/components/launch/PhotoTabs";
import { PILLARS, SPACES } from "@/components/launch/home-content";
import { Cercle, Sources } from "@/components/launch/Modele";
import h from "@/components/launch/home.module.css";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

// Le programme : pourquoi maintenant, les étapes, les quatre missions, le financement et qui porte
// Mbàmbulaan. Aucun partenaire n'est présenté comme engagé ; les faits de
// contexte sont sourcés.
export const metadata: Metadata = {
  title: "Le programme Mbàmbulaan",
  description: "Mbàmbulaan, du quai à la décision : un programme sénégalais de développement de la pêche artisanale et de l’économie maritime, avec quatre missions et des services à impact.",
  alternates: { canonical: "/mbambulaan" }
};

const CONTEXT = [
  { value: "718 km", text: "de littoral, et une économie bleue que le Président a placée parmi les priorités.", source: "Ministère des Pêches, 2025 ; Présidence, mai 2026" },
  { value: "2025-2029", text: "La Lettre de politique sectorielle fixe le cap : moderniser la pêche artisanale, rendre le secteur transparent.", source: "Ministère des Pêches et de l’Économie maritime" },
  { value: "+42 %", text: "de ressources extérieures au budget 2027 du ministère : l’État compte sur ses partenaires.", source: "Rapport de présentation du budget 2027" },
  { value: "Urgence", text: "Après les naufrages, le ministère a engagé des concertations avec la pêche artisanale sur la prévention des risques en mer.", source: "Ministère des Pêches, novembre et décembre 2026" }
];




export default function MbambulaanPage() {
  return (
    <SitePage>
      <SiteHero
        over="Le programme"
        title="Mbàmbulaan, du quai à la décision"
        lead="Un programme sénégalais de développement de la pêche artisanale et de l’économie maritime : quatre missions, des services à impact, et des femmes et des hommes sur chaque quai. Un projet proposé à l’État."
        actions={
          <>
            <a href="/visite" className={`${s.btn} ${s.btnSky}`}>Ouvrir le Guichet <ArrowRight size={18} /></a>
            <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnWhite}`}>Nous écrire</Link>
          </>
        }
        aside={
          <div style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: 30, overflow: "hidden", background: "#0A2F55" }}>
            <Image src="/images/photos/accueil-littoral.jpg" alt="Débarquement du poisson à l'aube sur une plage du littoral sénégalais" fill sizes="(min-width: 900px) 40vw, 100vw" style={{ objectFit: "cover" }} priority />
          </div>
        }
      />

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Pourquoi maintenant</span>
            <h2 className={s.h2}>L’État a fixé le cap. Il manque l’information du terrain.</h2>
          </div>
          <div className={s.grid4}>
            {CONTEXT.map((c) => (
              <div key={c.value} className={`${s.card} ${s.cardFlat}`}>
                <span style={{ font: "700 30px/1.1 var(--display)", color: "#004C93" }}>{c.value}</span>
                <p className={s.text}>{c.text}</p>
                <span style={{ fontSize: 12.5, color: "#69727D", marginTop: "auto" }}>{c.source}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Comment ça marche</span>
            <h2 className={s.h2}>Du quai à la décision, et de l’État au quai</h2>
          </div>
          <PhotoTabs items={SPACES} />
        </div>
      </section>


      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Nos missions</span>
            <h2 className={s.h2}>Quatre missions, au service du quai et du pays</h2>
            <p className={s.text}>Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l’État.</p>
          </div>
          <div className={h.photoCards} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
            {PILLARS.map((item) => (
              <a key={item.title} href={item.href} className={h.photoCard}>
                <Image src={item.photo} alt={item.alt} fill sizes="(min-width: 960px) 33vw, 100vw" className={h.photoCardImg} />
                <span className={h.photoCardShade} aria-hidden="true" />
                <span className={h.photoCardBody}>
                  <span className={h.photoCardTitle}>{item.title}</span>
                  <span className={h.photoCardText}>{item.text}</span>
                </span>
                <span className={h.roundArrow} aria-hidden="true"><ArrowUpRight size={18} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>


      <section id="intelligence" className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Mbàmbulaan Intelligence</span>
            <h2 className={s.h2}>Du terrain aux programmes, accompagnés jusqu’au résultat</h2>
            <p className={s.text}>Ce que les quais font remonter, vérifié avec les CLPA, devient une connaissance : l’Atlas du littoral, les besoins récurrents, les projets à financer. Mbàmbulaan Intelligence accompagne ensuite l’État et ses partenaires dans la conduite des programmes et des projets : cadrage, pilotage, suivi, mesure des résultats.</p>
          </div>
          <div className={s.grid3}>
            <div className={s.card}><h3 className={s.h3}>Voir</h3><p className={s.text}>L’Atlas du littoral : chaque quai, ses signaux, ses équipements, ses chiffres vérifiés.</p></div>
            <div className={s.card}><h3 className={s.h3}>Décider</h3><p className={s.text}>Des problèmes répétés aux projets à financer, avec leurs preuves venues du terrain.</p></div>
            <div className={s.card}><h3 className={s.h3}>Conduire</h3><p className={s.text}>La gestion de programmes et de projets, du lancement au résultat, au service de l’État.</p></div>
          </div>
        </div>
      </section>

      <section id="financement" className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Le modèle de financement</span>
            <h2 className={s.h2}>Un programme qui capte des financements, sans endettement</h2>
            <p className={s.text}>Les partenaires de l’État financent déjà la filière et cherchent des projets prêts, prouvés et suivis. Mbàmbulaan les fait naître du terrain, les fait prioriser par l’État et les suit jusqu’au résultat : chaque projet réussi attire le suivant.</p>
          </div>
          <Cercle />
          <div style={{ marginTop: 36 }}>
            <Sources />
          </div>
          <p className={s.text} style={{ marginTop: 18 }}>Les partenaires et entreprises cités sont des cibles à approcher avec l’État ; aucun n’est engagé à ce jour.</p>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Un programme d’intérêt public</span>
            <h2 className={s.h2}>Le programme appartient au pays</h2>
            <p className={s.text}>Mbàmbulaan est une initiative sénégalaise : son équipe, issue d’Epic Conseil, a conçu le programme, ses services et sa plateforme. Le programme, lui, est proposé à l’État : il a vocation à se construire et à se piloter avec lui et avec la filière.</p>
          </div>
          <div className={s.grid3}>
            {[
              { title: "À co-construire", text: "Avec le ministère, les CLPA, les organisations professionnelles et les collectivités du littoral." },
              { title: "Copiloté", text: "Nous proposons un comité de pilotage avec l’État, la filière et les partenaires, pour fixer les priorités et suivre les résultats." },
              { title: "Au service du Sénégal", text: "Les données servent les décideurs et les communautés, dans un cadre de protection à définir avec la Commission des données personnelles." }
            ].map((item) => (
              <div key={item.title} className={`${s.card} ${s.cardFlat}`}>
                <h3 className={s.h3}>{item.title}</h3>
                <p className={s.text}>{item.text}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
            <a href="/visite" className={`${s.btn} ${s.btnBlue}`}>Ouvrir le Guichet</a>
            <Link href="/filiere" className={`${s.btn} ${s.btnGhost}`}>Services à impact</Link>
            <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnGhost}`}>Parler du programme <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
