import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Fish,
  Handshake,
  HandHeart,
  Landmark,
  LifeBuoy,
  MessageCircle,
  PlayCircle,
  Radar,
  Rocket,
  Scale,
  Waves
} from "lucide-react";
import s from "./launch.module.css";
import h from "./home.module.css";
import { inter, poppins } from "./fonts";

// Page d'accueil : une seule action principale (« Découvrir la plateforme »,
// visite guidée sans identifiant), une vidéo de 3 minutes, le
// fonctionnement en trois étapes et les impacts qui intéressent l'État et
// ses partenaires. Le reste du site vit dans les pages dédiées.

const STEPS: Array<{ icon: ReactNode; space: string; title: string; text: string; jobs?: string; photo: string; alt: string }> = [
  { icon: <MessageCircle size={26} />, space: "Terrain", title: "Le terrain signale", text: "Pêcheurs, mareyeurs, transformatrices : par un appel, le relais du quai ou un message vocal, dans leur langue.", photo: "/images/photos/terrain-signal.jpg", alt: "Une transformatrice signale un problème par téléphone depuis son site de fumage" },
  { icon: <Radar size={26} />, space: "Hub", title: "Le Hub vérifie et suit", text: "Relais et opérateurs formés qualifient chaque signal, le suivent jusqu'au résultat et préviennent celui qui a signalé.", jobs: "Des emplois pour les jeunes du littoral", photo: "/images/photos/hub-relais.jpg", alt: "Une relais terrain échange avec deux pêcheurs, tablette en main" },
  { icon: <Landmark size={26} />, space: "État", title: "L'État décide", text: "Une vue nationale à jour, quai par quai, et des projets étayés pour les partenaires.", photo: "/images/photos/etat-decision.jpg", alt: "Des responsables étudient une carte du littoral en réunion" }
];

const PILLARS: Array<{ icon: ReactNode; title: string; text: string; photo: string; alt: string }> = [
  { icon: <Radar size={24} />, title: "Une plateforme", text: "Voir le littoral quai par quai et suivre chaque signal jusqu'au résultat.", photo: "/images/photos/hub-coordination.jpg", alt: "Une équipe de coordination devant une carte du littoral" },
  { icon: <Rocket size={24} />, title: "Un accélérateur d'opportunités", text: "Repérer dans le terrain les opportunités économiques, en faire des projets et accompagner ceux qui les portent.", photo: "/images/photos/quai-froid.jpg", alt: "De la glace versée sur le poisson frais au quai" },
  { icon: <Handshake size={24} />, title: "Un partenaire conseil de l'État", text: "Pilotage de programmes, montage de projets finançables, études, formation, concertation nationale.", photo: "/images/photos/jeunes-formation.jpg", alt: "Une formation de jeunes du littoral sur la plage" }
];

const IMPACTS: Array<{ icon: ReactNode; title: string; text: string }> = [
  { icon: <BriefcaseBusiness size={22} />, title: "Emploi des jeunes", text: "Des relais sur chaque quai, des opérateurs au Hub : des métiers sur place." },
  { icon: <LifeBuoy size={22} />, title: "Sécurité en mer", text: "Une alerte donnée tôt depuis le quai et suivie jusqu'au retour." },
  { icon: <Waves size={22} />, title: "Climat et littoral", text: "Érosion, houle, pollution : là où frappe le climat, daté et localisé." },
  { icon: <Fish size={22} />, title: "Économie bleue", text: "Moins de poisson perdu, une chaîne du froid qui tient, des revenus préservés." },
  { icon: <HandHeart size={22} />, title: "Femmes transformatrices", text: "Leurs sites et leurs besoins, enfin visibles et portés en projets." },
  { icon: <Scale size={22} />, title: "Transparence", text: "Chaque franc investi se relie à des signaux, des décisions et des résultats." }
];

export function LaunchPage() {
  return (
    <div className={`${s.page} ${poppins.variable} ${inter.variable}`}>
      <header className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Link href="/" className={s.brand} aria-label="Mbàmbulaan, accueil">Mbàmbulaan</Link>
          <nav className={s.navLinks} aria-label="Navigation principale">
            <a href="#video" className={s.navLink}>Vidéo</a>
            <a href="#programme" className={s.navLink}>Comment ça marche</a>
            <a href="#impacts" className={s.navLink}>Impacts</a>
            <Link href="/mbambulaan" className={s.navLink}>Le programme</Link>
          </nav>
          <div className={h.navActions}>
            <Link href="/connexion" className={h.login}>Connexion</Link>
            <a href="/visite" className={`${s.btn} ${s.btnSm} ${s.btnSky}`}>Découvrir</a>
          </div>
        </div>
      </header>

      <main>
        <section className={s.hero} style={{ background: "linear-gradient(100deg, rgba(4,36,66,0.97) 0%, rgba(4,36,66,0.88) 50%, rgba(4,36,66,0.72) 100%), url('/images/photos/accueil-littoral.jpg') center / cover no-repeat" }}>
          <div className={`${s.wrap} ${h.heroGrid}`}>
            <div className={h.heroCopy}>
              <span className={s.pill}>
                <span className={`${s.dot} ${s.dotLive}`} />
                Plateforme · Accélérateur · Conseil · Sénégal
              </span>
              <h1 className={h.h1}>Du quai à la décision.</h1>
              <p className={h.lead}>
                Mbàmbulaan est un programme de développement de la pêche artisanale. Il fait remonter ce qui se passe sur chaque quai jusqu&apos;à l&apos;État, le suit jusqu&apos;au résultat et en fait des projets finançables.
              </p>
              <div className={h.ctaBlock}>
                <a href="/visite" className={`${s.btn} ${s.btnLg} ${s.btnSky} ${h.mainCta}`}>
                  Découvrir la plateforme <ArrowRight size={20} />
                </a>
                <span className={h.ctaNote}>Visite guidée de 5 minutes · sans inscription · données de démonstration</span>
              </div>
            </div>

            <div id="video" className={h.videoBox} style={{ scrollMarginTop: 90 }}>
              <video className={h.video} controls preload="none" poster="/video/mbambulaan-presentation.jpg" playsInline>
                <source src="/video/mbambulaan-presentation.mp4" type="video/mp4" />
              </video>
              <span className={h.videoLabel}><PlayCircle size={16} /> Comprendre Mbàmbulaan en 3 minutes</span>
            </div>
          </div>
        </section>

        <section id="programme" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Comment ça marche</span>
              <h2 className={h.h2}>Trois espaces, un seul fil : du quai à la décision.</h2>
            </div>
            <ol className={h.steps}>
              {STEPS.map((step, index) => (
                <li key={step.title} className={`${h.step} ${step.jobs ? h.stepHub : ""}`}>
                  <span className={h.stepPhoto}>
                    <Image src={step.photo} alt={step.alt} fill sizes="(min-width: 960px) 33vw, 100vw" style={{ objectFit: "cover" }} />
                  </span>
                  <span className={h.stepTop}>
                    <span className={h.stepIcon}>{step.icon}</span>
                    <span className={h.stepNum}>{index + 1}</span>
                  </span>
                  <span className={h.stepBody}>
                    <span className={h.space}>Espace {step.space}</span>
                    <h3 className={h.h3}>{step.title}</h3>
                    <p className={h.p}>{step.text}</p>
                    {step.jobs && <span className={h.jobs}>{step.jobs}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${h.section} ${h.alt}`}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Plus qu&apos;une plateforme</span>
              <h2 className={h.h2}>Voir, accélérer, accompagner.</h2>
              <p className={h.p}>Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l&apos;État.</p>
            </div>
            <div className={h.pillars}>
              {PILLARS.map((item) => (
                <article key={item.title} className={h.pillar}>
                  <span className={h.pillarPhoto}><Image src={item.photo} alt={item.alt} fill sizes="(min-width: 960px) 33vw, 100vw" style={{ objectFit: "cover" }} /></span>
                  <span className={h.stepIcon}>{item.icon}</span>
                  <h3 className={h.h3}>{item.title}</h3>
                  <p className={h.p}>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="impacts" className={`${h.section} ${h.dark}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={`${s.over} ${s.overDark}`}>Pour l&apos;État et ses partenaires</span>
              <h2 className={`${h.h2} ${h.h2Dark}`}>Un programme qui se finance par ses impacts.</h2>
              <p className={h.sub}>Emploi, prévention, climat, économie bleue, inclusion : ce que financent les partenaires du Sénégal, mesuré en continu sur les quais.</p>
            </div>
            <div className={h.impacts}>
              {IMPACTS.map((item) => (
                <article key={item.title} className={h.impact}>
                  <span className={h.impactIcon}>{item.icon}</span>
                  <h3 className={h.impactTitle}>{item.title}</h3>
                  <p className={h.impactText}>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={h.section}>
          <div className={s.wrap}>
            <div className={h.final}>
              <div className={h.finalText}>
                <h2 className={h.h2}>Voyez par vous-même.</h2>
                <p className={h.p}>Ce que voit l&apos;État, ce que fait le Hub, ce que vit le terrain : la visite guidée montre tout en cinq minutes.</p>
              </div>
              <div className={h.finalActions}>
                <a href="/visite" className={`${s.btn} ${s.btnLg} ${s.btnBlue}`}>Découvrir la plateforme <ArrowRight size={18} /></a>
                <Link href="/contact" className={h.secondary}>Devenir partenaire pilote</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.footerTop}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
              <Link href="/" className={s.brand}>Mbàmbulaan</Link>
              <span>Du quai à la décision. Un programme de développement de la pêche artisanale et de l&apos;économie maritime.</span>
            </div>
            <div className={s.footerCols}>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Plateforme</span>
                <a href="/visite" className={s.footerLink}>Visite guidée</a>
                <Link href="/connexion" className={s.footerLink}>Connexion</Link>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Programme</span>
                <Link href="/mbambulaan" className={s.footerLink}>Le programme</Link>
                <a href="#impacts" className={s.footerLink}>Impacts</a>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Contact</span>
                <Link href="/contact" className={s.footerLink}>Nous écrire</Link>
                <Link href="/contact?profil=signaler" className={s.footerLink}>Signaler une situation</Link>
              </div>
            </div>
          </div>
          <div className={s.footerBottom}>
            <span>Une initiative sénégalaise portée par Epic Conseil · Dakar</span>
            <span style={{ display: "flex", gap: 20 }}>
              <Link href="/mentions-legales" className={s.footerLink}>Mentions légales</Link>
              <Link href="/confidentialite" className={s.footerLink}>Confidentialité</Link>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
