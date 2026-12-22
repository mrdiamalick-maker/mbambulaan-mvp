import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, PlayCircle } from "lucide-react";
import s from "./launch.module.css";
import { PhotoTabs } from "./PhotoTabs";
import { IMPACTS, PEOPLE, PILLARS, SPACES, TEMOIGNAGES } from "./home-content";
import { Cercle, Gains } from "./Modele";
import { VideoCards } from "./VideoCards";
import { Actus } from "./Actus";
import h from "./home.module.css";
import { inter, poppins } from "./fonts";

// Page d'accueil : une seule action principale (« Découvrir la plateforme »,
// visite guidée sans identifiant), une vidéo de 3 minutes, le
// fonctionnement en trois étapes et les impacts qui intéressent l'État et
// ses partenaires. Le reste du site vit dans les pages dédiées.

export function LaunchPage() {
  return (
    <div className={`${s.page} ${poppins.variable} ${inter.variable}`}>
      <header className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Link href="/" className={s.brand} aria-label="Mbàmbulaan, accueil">Mbàmbulaan</Link>
          <nav className={s.navLinks} aria-label="Navigation principale">
            <a href="#video" className={s.navLink}>Vidéo</a>
            <a href="#actus" className={s.navLink}>Actualités</a>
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
                <a href="/visite" className={h.pillCta}>
                  Découvrir la plateforme
                  <span className={h.pillIcon}><ArrowRight size={20} /></span>
                </a>
                <span className={h.ctaNote}>Visite guidée de 5 minutes · sans inscription · données de démonstration</span>
              </div>
            </div>

            <div id="video" className={h.videoBox} style={{ scrollMarginTop: 90 }}>
              <video className={h.video} controls preload="none" poster="/video/mbambulaan-presentation.jpg" playsInline>
                <source src="/video/mbambulaan-presentation.mp4" type="video/mp4" />
              </video>
              <span className={h.videoLabel}>
                <PlayCircle size={16} /> Comprendre Mbàmbulaan en moins de 4 minutes
                <a href="/video/mbambulaan-presentation-en.mp4" target="_blank" rel="noopener" lang="en" className={h.videoAlt}>Watch in English <ArrowUpRight size={14} /></a>
              </span>
            </div>
          </div>
        </section>

        <section id="actus" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Actualités</span>
              <h2 className={h.h2}>L&apos;actualité du secteur, et ce que Mbàmbulaan y répond.</h2>
            </div>
            <Actus />
          </div>
        </section>

        <section id="programme" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Comment ça marche</span>
              <h2 className={h.h2}>Du quai à la décision, et de l&apos;État au quai.</h2>
            </div>
            <PhotoTabs items={SPACES} />
            <h3 style={{ margin: "clamp(32px, 4vw, 48px) 0 16px", font: "700 22px/1.3 var(--font-launch-display, var(--display, Poppins))", color: "#042442" }}>Chaque niveau, en vidéo</h3>
            <VideoCards />
          </div>
        </section>

        <section className={h.section} style={{ paddingTop: 0 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Le dispositif humain</span>
              <h2 className={h.h2}>Des femmes et des hommes sur chaque quai.</h2>
              <p className={h.p}>Mbàmbulaan n&apos;est pas qu&apos;un site ou une application. C&apos;est un dispositif humain, outillé par le numérique, qui crée des emplois et redonne confiance.</p>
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
            <p className={h.peopleNote}>Le numérique est l&apos;outil. Le programme, ce sont eux.</p>
          </div>
        </section>

        {TEMOIGNAGES.length > 0 && (
          <section className={`${h.section} ${h.alt}`}>
            <div className={s.wrap}>
              <div className={h.head}>
                <span className={s.over}>Paroles du terrain</span>
              </div>
              <div className={h.quotes}>
                {TEMOIGNAGES.map((q) => (
                  <figure key={q.quote} className={h.quote}>
                    <blockquote>« {q.quote} »</blockquote>
                    <figcaption>{q.who} · {q.place}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className={`${h.section} ${h.alt}`}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Plus qu&apos;une plateforme</span>
              <h2 className={h.h2}>Voir, accélérer, accompagner.</h2>
              <p className={h.p}>Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l&apos;État.</p>
            </div>
            <div className={h.photoCards}>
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

        <section id="impacts" className={`${h.section} ${h.dark}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={`${s.over} ${s.overDark}`}>Pour l&apos;État et ses partenaires</span>
              <h2 className={`${h.h2} ${h.h2Dark}`}>Un programme qui se finance par ses impacts.</h2>
              <p className={h.sub}>Emploi, prévention, climat, économie bleue, inclusion : ce que financent les partenaires du Sénégal, mesuré en continu sur les quais.</p>
            </div>
            <PhotoTabs items={IMPACTS} dark />
          </div>
        </section>

        <section id="modele" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>Le modèle</span>
              <h2 className={h.h2}>Une fabrique de projets finançables, au service du pays.</h2>
              <p className={h.p}>Les partenaires de l&apos;État financent déjà la filière ; ce qui leur manque, ce sont des projets prêts, prouvés et suivis. Mbàmbulaan les fait naître du terrain et les suit jusqu&apos;au résultat.</p>
            </div>
            <Cercle />
            <div style={{ marginTop: "clamp(28px, 4vw, 44px)" }}>
              <Gains />
            </div>
          </div>
        </section>

        <section className={h.section}>
          <div className={s.wrap}>
            <div className={h.final}>
              <div className={h.finalText}>
                <h2 className={h.h2}>Voyez par vous-même.</h2>
                <p className={h.p}>Ce que vit le terrain, ce que fait la Coordination, ce que voit l&apos;État : la visite guidée montre tout en cinq minutes.</p>
                <p className={h.publicNote}>Un programme d&apos;intérêt public, co-construit avec l&apos;État et la filière, initié et opéré par Epic Conseil, entreprise sénégalaise.</p>
              </div>
              <div className={h.finalActions}>
                <a href="/visite" className={`${h.pillCta} ${h.pillBlue}`}>Découvrir la plateforme<span className={h.pillIcon}><ArrowRight size={18} /></span></a>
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
