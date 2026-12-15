import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Boxes, Cpu, Database, Handshake, Landmark, MessageCircle, Network, Radar, Recycle, Rocket, Ship, Warehouse } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

// Le programme : pourquoi maintenant, les trois espaces, les trois piliers
// (plateforme, accélérateur, conseil), la vision de l'équipe et qui porte
// Mbàmbulaan. Aucun partenaire n'est présenté comme engagé ; les faits de
// contexte sont sourcés.
export const metadata: Metadata = {
  title: "Le programme Mbàmbulaan",
  description: "Mbàmbulaan, du quai à la décision : un programme sénégalais pour la pêche artisanale et l’économie bleue. Plateforme, accélérateur d’opportunités et conseil à l’État.",
  alternates: { canonical: "/mbambulaan" }
};

const CONTEXT = [
  { value: "718 km", text: "de littoral, et une économie bleue que le Président a placée parmi les priorités.", source: "Ministère des Pêches, 2025 ; Présidence, mai 2026" },
  { value: "2025-2029", text: "La Lettre de politique sectorielle fixe le cap : moderniser la pêche artisanale, rendre le secteur transparent.", source: "Ministère des Pêches et de l’Économie maritime" },
  { value: "+42 %", text: "de ressources extérieures au budget 2027 du ministère : l’État compte sur ses partenaires.", source: "Rapport de présentation du budget 2027" },
  { value: "Urgence", text: "Après les naufrages, le ministère a engagé des concertations avec la pêche artisanale sur la prévention des risques en mer.", source: "Ministère des Pêches, novembre et décembre 2026" }
];

const SPACES = [
  { icon: <MessageCircle size={22} />, name: "Terrain", does: "signale", text: "Pêcheurs, mareyeurs et transformatrices signalent par un appel, le relais de leur quai ou un message vocal, dans leur langue." },
  { icon: <Radar size={22} />, name: "Hub", does: "vérifie et suit", text: "Relais et opérateurs formés, des emplois pour les jeunes du littoral, vérifient chaque signal et le suivent jusqu’au résultat." },
  { icon: <Landmark size={22} />, name: "État", does: "décide", text: "Une vue nationale à jour, quai par quai, les priorités suivies et des projets étayés pour les partenaires." }
];

const PILLARS = [
  { icon: <Radar size={22} />, title: "Une plateforme", text: "Voir le littoral quai par quai et suivre chaque signal jusqu’au résultat." },
  { icon: <Rocket size={22} />, title: "Un accélérateur d’opportunités", text: "Repérer dans le terrain les opportunités économiques, les transformer en projets, accompagner ceux qui les portent." },
  { icon: <Handshake size={22} />, title: "Un partenaire conseil de l’État", text: "Pilotage de programmes, montage de projets finançables, études, formation, concertation nationale." }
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
        lead="Un programme sénégalais pour développer la pêche artisanale et l’économie bleue : une plateforme qui relie le terrain à l’État, un accélérateur d’opportunités et une équipe qui accompagne."
        actions={
          <>
            <a href="/visite" className={`${s.btn} ${s.btnSky}`}>Découvrir la plateforme <ArrowRight size={18} /></a>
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
            <h2 className={s.h2}>Trois espaces, un seul fil</h2>
          </div>
          <div className={s.grid3}>
            {SPACES.map((sp) => (
              <div key={sp.name} className={`${s.card} ${sp.name === "Hub" ? s.cardBlue : ""}`}>
                <span className={s.icon}>{sp.icon}</span>
                <h3 className={s.h3}>{sp.name} <span style={{ fontWeight: 500, opacity: 0.75 }}>{sp.does}</span></h3>
                <p className={s.text}>{sp.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Plus qu’une plateforme</span>
            <h2 className={s.h2}>Voir, accélérer, accompagner</h2>
            <p className={s.text}>Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l’État.</p>
          </div>
          <div className={s.grid3}>
            {PILLARS.map((p) => (
              <div key={p.title} className={`${s.card} ${s.cardFlat}`}>
                <span className={s.icon}>{p.icon}</span>
                <h3 className={s.h3}>{p.title}</h3>
                <p className={s.text}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionNight}`} style={{ background: "linear-gradient(rgba(4,36,66,0.93), rgba(4,36,66,0.96)), url('/images/photos/port-connexion.jpg') center / cover no-repeat" }}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over} style={{ color: "#9FD6F2" }}>Notre vision</span>
            <h2 className={s.h2}>Vers le jumeau numérique du littoral sénégalais</h2>
            <p className={s.text} style={{ color: "#C8D6E3" }}>La plateforme est la première brique. Voici ce que l’équipe construit ensuite, avec l’État et ses partenaires.</p>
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

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Deux chemins de croissance</span>
            <h2 className={s.h2}>Un programme pensé pour avancer, avec ou sans attendre</h2>
          </div>
          <div className={s.grid2}>
            <div className={s.card}>
              <span className={s.icon}><Landmark size={22} /></span>
              <h3 className={s.h3}>Avec l’État et les partenaires</h3>
              <p className={s.text}>Un pilote sur les quais prioritaires, puis un déploiement national : relais formés, Hub opérationnel, tableaux de bord pour les services de l’État et les partenaires.</p>
            </div>
            <div className={s.card}>
              <span className={s.icon}><Cpu size={22} /></span>
              <h3 className={s.h3}>Pas à pas, par la valeur</h3>
              <p className={s.text}>Commencer avec les acteurs qui y gagnent tout de suite (glace, transport, débouchés) et élargir à mesure que les quais adoptent l’outil, jusqu’à un modèle rentable.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={`${s.wrap} ${s.grid2}`} style={{ alignItems: "center", gap: "clamp(28px, 5vw, 72px)" }}>
          <div className={s.sectionHead} style={{ marginBottom: 0 }}>
            <span className={s.over}>Qui porte Mbàmbulaan</span>
            <h2 className={s.h2}>Une initiative sénégalaise</h2>
            <p className={s.text}>Mbàmbulaan est conçu et développé par Epic Conseil, société sénégalaise, en dialogue avec les professionnels, les organisations de la filière et les institutions.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href="/visite" className={`${s.btn} ${s.btnBlue}`}>Découvrir la plateforme</a>
            <Link href="/contact?profil=collaboration" className={`${s.btn} ${s.btnGhost}`}>Proposer une collaboration <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
