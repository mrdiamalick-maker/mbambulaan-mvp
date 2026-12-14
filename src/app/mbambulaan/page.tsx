import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass, Eye, Handshake, Landmark, MessageCircle, Radar, Rocket, Sprout } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { LOOP3, PHOTOS } from "@/data/public-v2-content";

// Le programme — Charte Mbàmbulaan (refonte décembre 2026). Reprend le
// propos de l'ancienne page (en quelques mots, pourquoi, comment, qui) et
// l'articule avec les trois espaces du produit et la promesse faite à
// l'État. Aucun partenaire n'est présenté comme engagé.
export const metadata: Metadata = {
  title: "Le programme Mbàmbulaan",
  description: "Mbàmbulaan est un programme de développement et une infrastructure numérique de connaissance, de confiance et de coordination de l’économie maritime.",
  alternates: { canonical: "/mbambulaan" }
};

const SPACES = [
  { icon: <MessageCircle size={22} />, name: "Mbàmbulaan Terrain", text: "Les acteurs écrivent sur WhatsApp, appellent un relais ou passent au poste de quai. Pas d'application à installer, pas de formulaire." },
  { icon: <Radar size={22} />, name: "Mbàmbulaan Hub", text: "La tour de contrôle opérationnelle : chaque message est compris, chaque besoin est relié à une offre, chaque situation est suivie jusqu'au résultat." },
  { icon: <Landmark size={22} />, name: "Mbàmbulaan État", text: "La vue nationale du littoral : Atlas, tableaux de bord, infrastructures, programmes et projets à financer, tous fondés sur des signaux vérifiables." }
];

const PROMISE = [
  { icon: <Eye size={22} />, title: "Mieux voir", text: "Une vision à jour de chaque quai, alimentée par ceux qui y travaillent." },
  { icon: <Compass size={22} />, title: "Mieux agir", text: "Des besoins traités en heures plutôt qu'en semaines, des acteurs reliés entre eux." },
  { icon: <Sprout size={22} />, title: "Mieux développer", text: "Des projets étayés par les données du terrain, présentables aux partenaires techniques et financiers." }
];

export default function MbambulaanPage() {
  return (
    <SitePage>
      <SiteHero
        over="Le programme"
        title="Relier le terrain, la connaissance et l’action"
        lead="Mbàmbulaan rassemble ce que l’on sait de l’économie maritime sénégalaise — territoires, métiers, ressources, équipements, besoins — pour que chacun puisse mieux la comprendre et mieux agir."
        actions={
          <>
            <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnSky}`}>Demander une démonstration</Link>
            <Link href="/#demo" className={`${s.btn} ${s.btnWhite}`}>Essayer en ligne</Link>
          </>
        }
        aside={
          <div style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: 30, overflow: "hidden", background: "#0A2F55" }}>
            <Image src={PHOTOS.rel} alt="Pirogues sur une plage de débarquement" fill sizes="(min-width: 900px) 40vw, 100vw" style={{ objectFit: "cover" }} priority />
          </div>
        }
      />

      <section className={s.section}>
        <div className={`${s.wrap} ${s.grid2}`} style={{ alignItems: "start", gap: "clamp(28px, 5vw, 72px)" }}>
          <div className={s.sectionHead} style={{ marginBottom: 0 }}>
            <span className={s.over}>En quelques mots</span>
            <h2 className={s.h2}>Un programme de développement et un outil numérique</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <p className={s.text}>Mbàmbulaan travaille avec les acteurs du littoral et organise, dans un même outil, la connaissance et la coordination de la filière.</p>
            <p className={s.text}>Son premier terrain est la pêche artisanale sénégalaise. Il a vocation à s’étendre progressivement à l’ensemble de l’économie maritime : ports, transport, tourisme côtier, aquaculture, environnement.</p>
            <p className={s.text}>La pêche artisanale fait vivre des centaines de milliers de personnes au Sénégal. Pourtant, l’information qui la concerne est dispersée entre les quais, les organisations, les institutions et les partenaires. Quand on ne voit pas clairement ce qui existe, ce qui manque et ce qui fonctionne, il devient difficile de bien investir, de bien former ou de bien coordonner.</p>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Le produit</span>
            <h2 className={s.h2}>Trois espaces, une seule chaîne du quai à la décision</h2>
          </div>
          <div className={s.grid3}>
            {SPACES.map((sp, i) => (
              <div key={sp.name} className={`${s.card} ${i === 2 ? s.cardBlue : ""}`}>
                <span className={s.icon}>{sp.icon}</span>
                <h3 className={s.h3}>{sp.name}</h3>
                <p className={s.text}>{sp.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionNight}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over} style={{ color: "#9FD6F2" }}>Comment ça marche</span>
            <h2 className={s.h2}>Connaître, relier, agir</h2>
          </div>
          <div className={s.grid3}>
            {LOOP3.map((step, i) => (
              <div key={step.n} className={`${s.card} ${s.cardNight}`}>
                <span style={{ font: "700 15px var(--display)", color: "#9FD6F2" }}>0{i + 1}</span>
                <h3 className={s.h3}>{step.n}</h3>
                <p className={s.text}>{step.long}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Notre engagement envers l’État</span>
            <h2 className={s.h2}>Relier le quai à l’État</h2>
            <p className={s.text}>Ce que Mbàmbulaan rend possible pour la puissance publique, et que la plateforme montre déjà, données à l’appui.</p>
          </div>
          <div className={s.grid3}>
            {PROMISE.map((p) => (
              <div key={p.title} className={`${s.card} ${s.cardFlat}`}>
                <span className={s.icon}>{p.icon}</span>
                <h3 className={s.h3}>{p.title}</h3>
                <p className={s.text}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.sectionAlt}`}>
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <span className={s.over}>Deux chemins de croissance</span>
            <h2 className={s.h2}>Un produit pensé pour avancer, avec ou sans attendre</h2>
          </div>
          <div className={s.grid2}>
            <div className={s.card}>
              <span className={s.icon}><Handshake size={22} /></span>
              <h3 className={s.h3}>Avec l’État et les partenaires</h3>
              <p className={s.text}>Un programme national de coordination du littoral : déploiement quai par quai, relais terrain formés, tableaux de bord pour les services de l’État et les partenaires techniques et financiers.</p>
            </div>
            <div className={s.card}>
              <span className={s.icon}><Rocket size={22} /></span>
              <h3 className={s.h3}>Pas à pas, par la valeur</h3>
              <p className={s.text}>Commencer avec les acteurs qui y gagnent tout de suite — glace, transport, débouchés — et élargir à mesure que les quais adoptent l’outil, jusqu’à un modèle rentable.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={`${s.wrap} ${s.grid2}`} style={{ alignItems: "center", gap: "clamp(28px, 5vw, 72px)" }}>
          <div className={s.sectionHead} style={{ marginBottom: 0 }}>
            <span className={s.over}>Qui porte Mbàmbulaan</span>
            <h2 className={s.h2}>Une initiative sénégalaise</h2>
            <p className={s.text}>Mbàmbulaan est conçue et développée par EPIC CONSEIL, en dialogue avec les professionnels, les organisations de la filière et les institutions.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/contact?profil=collaboration" className={`${s.btn} ${s.btnBlue}`}>Proposer une collaboration</Link>
            <Link href="/partager" className={`${s.btn} ${s.btnGhost}`}>Partager une information <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
