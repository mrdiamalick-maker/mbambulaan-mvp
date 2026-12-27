import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Boxes, Database, Network, Recycle, Ship, Warehouse } from "lucide-react";
import { PhotoTabs } from "@/components/launch/PhotoTabs";
import { PEOPLE, PILLARS, SPACES } from "@/components/launch/home-content";
import { Cercle, Sources } from "@/components/launch/Modele";
import { VideoCards } from "@/components/launch/VideoCards";
import h from "@/components/launch/home.module.css";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

// Le programme : pourquoi maintenant, les trois espaces, les quatre missions, la vision de l'équipe et qui porte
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



const VISION = [
  { icon: <Boxes size={22} />, title: "Un jumeau numérique du littoral", text: "Une réplique vivante des quais, des équipements et des flux, pour simuler avant d’investir." },
  { icon: <Database size={22} />, title: "Une plateforme de données", text: "Les données de la filière réunies, fiables et partagées, avec l’IA pour comprendre les messages et repérer les tendances." },
  { icon: <Warehouse size={22} />, title: "De vraies infrastructures", text: "Quais, froid, aires de transformation : des équipements à la bonne échelle, là où le terrain en a besoin." },
  { icon: <Ship size={22} />, title: "La connexion aux ports", text: "Relier la pêche artisanale aux ports de Dakar et de Ndayane : logistique, débouchés, valeur ajoutée." },
  { icon: <Recycle size={22} />, title: "Une économie circulaire et solidaire", text: "Valoriser les coproduits, renforcer les groupements de femmes et de jeunes, partager la valeur." },
  { icon: <Network size={22} />, title: "La petite échelle d’abord", text: "Des solutions pensées pour la pêche artisanale, quai par quai, avant de les étendre." }
];

export default function MbambulaanPage() {
  return (
    <SitePage>
      <SiteHero
        over="Le programme"
        title="Mbàmbulaan, du quai à la décision"
        lead="Un programme sénégalais de développement de la pêche artisanale et de l’économie maritime : quatre missions, des services à impact, et des femmes et des hommes sur chaque quai, avec l’État."
        actions={
          <>
            <a href="/visite" className={`${s.btn} ${s.btnSky}`}>Voir le programme en action <ArrowRight size={18} /></a>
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
          <h3 style={{ margin: "clamp(32px, 4vw, 48px) 0 16px", font: "700 22px/1.3 var(--font-launch-display, var(--display, Poppins))", color: "#042442" }}>Chaque niveau, en vidéo</h3>
          <VideoCards />
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Le dispositif humain</span>
            <h2 className={s.h2}>Des femmes et des hommes sur chaque quai</h2>
            <p className={s.text}>Le numérique est l’outil. Le programme, ce sont eux : il crée des emplois sur place, s’appuie sur les organisations de la filière et redonne confiance à ceux qui signalent.</p>
          </div>
          <div className={h.peopleCards}>
            {PEOPLE.map((item) => (
              <div key={item.title} className={h.personCard}>
                <Image src={item.photo} alt={item.alt} fill sizes="(min-width: 960px) 25vw, (min-width: 640px) 50vw, 100vw" className={h.photoCardImg} />
                <span className={h.photoCardShade} aria-hidden="true" />
                <span className={h.photoCardBody} style={{ paddingRight: 26 }}>
                  <span className={h.photoCardTitle}>{item.title}</span>
                  <span className={h.photoCardText}>{item.text}</span>
                </span>
              </div>
            ))}
          </div>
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

      <section className={`${s.section} ${s.sectionNight}`} style={{ background: "linear-gradient(rgba(4,36,66,0.93), rgba(4,36,66,0.96)), url('/images/photos/port-connexion.jpg') center / cover no-repeat" }}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over} style={{ color: "#9FD6F2" }}>Notre vision</span>
            <h2 className={s.h2}>Vers le jumeau numérique du littoral sénégalais</h2>
            <p className={s.text} style={{ color: "#C8D6E3" }}>Le dispositif d’aujourd’hui est la première brique. Voici ce que l’équipe construit ensuite, avec l’État et ses partenaires.</p>
          </div>
          <div className={s.grid3}>
            {VISION.map((v) => (
              <div key={v.title} className={`${s.card} ${s.cardNight}`}>
                <span className={s.icon}>{v.icon}</span>
                <h3 className={s.h3}>{v.title}</h3>
                <p className={s.text}>{v.text}</p>
              </div>
            ))}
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
            <p className={s.text}>Mbàmbulaan est une initiative sénégalaise : son équipe, issue d’Epic Conseil, a conçu le programme, ses services et sa plateforme. Le programme, lui, se construit et se pilote avec l’État et la filière.</p>
          </div>
          <div className={s.grid3}>
            {[
              { title: "Co-construit", text: "Avec le ministère, les CLPA, les organisations professionnelles et les collectivités du littoral." },
              { title: "Copiloté", text: "Un comité de pilotage proposé avec l’État, la filière et les partenaires fixe les priorités et suit les résultats." },
              { title: "Au service du Sénégal", text: "Les données servent les décideurs et les communautés, dans un cadre de protection défini avec la Commission des données personnelles." }
            ].map((item) => (
              <div key={item.title} className={`${s.card} ${s.cardFlat}`}>
                <h3 className={s.h3}>{item.title}</h3>
                <p className={s.text}>{item.text}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
            <a href="/visite" className={`${s.btn} ${s.btnBlue}`}>Voir le programme en action</a>
            <Link href="/filiere" className={`${s.btn} ${s.btnGhost}`}>Services à impact</Link>
            <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnGhost}`}>Parler du programme <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
