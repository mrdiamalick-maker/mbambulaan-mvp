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
import { IMPACTS_EN, PEOPLE_EN, PILLARS_EN, SPACES_EN } from "./content-en";
import { Quai } from "./Quai";

const UI = {
  fr: {
    home: "/", homeAria: "Mbàmbulaan, accueil", navAria: "Navigation principale",
    navVideo: "Pour les gens du quai", navNews: "Actualités", navHow: "Comment ça marche", navImpacts: "Impacts", navProgramme: "Le programme", navQuestions: "Questions",
    login: "Connexion", discover: "Découvrir",
    otherHref: "/en", otherLang: "en", otherLabel: "EN", otherAria: "English version",
    pill: "Plateforme · Accélérateur · Conseil · Sénégal", h1: "Du quai à la décision.",
    lead: "Mbàmbulaan est un programme de développement de la pêche artisanale. Il fait remonter ce qui se passe sur chaque quai jusqu\u2019à l\u2019État, le suit jusqu\u2019au résultat et en fait des projets finançables.",
    cta: "Découvrir la plateforme", ctaNote: "Visite guidée de 5 minutes · sans inscription · données de démonstration",
    poster: "/video/mbambulaan-presentation.jpg", video: "/video/mbambulaan-presentation.mp4",
    videoLabel: "Comprendre Mbàmbulaan en moins de 4 minutes", videoAltHref: "/video/mbambulaan-presentation-en.mp4", videoAlt: "Watch in English",
    newsH2: "L\u2019actualité du secteur, et ce que Mbàmbulaan y répond.",
    howH2: "Du quai à la décision, et de l\u2019État au quai.", levels: "Chaque niveau, en vidéo",
    peopleOver: "Le dispositif humain", peopleH2: "Des femmes et des hommes sur chaque quai.",
    peopleP: "Mbàmbulaan n\u2019est pas qu\u2019un site ou une application. C\u2019est un dispositif humain, outillé par le numérique, qui crée des emplois et redonne confiance.",
    peopleNote: "Le numérique est l\u2019outil. Le programme, ce sont eux.", quotes: "Paroles du terrain",
    pillarsOver: "Plus qu\u2019une plateforme", pillarsH2: "Voir, accélérer, accompagner.",
    pillarsP: "Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l\u2019État.",
    impactsOver: "Pour l\u2019État et ses partenaires", impactsH2: "Un programme qui se finance par ses impacts.",
    impactsSub: "Emploi, prévention, climat, économie bleue, inclusion : ce que financent les partenaires du Sénégal, mesuré en continu sur les quais.",
    modelOver: "Le modèle", modelH2: "Une fabrique de projets finançables, au service du pays.",
    modelP: "Les partenaires de l\u2019État financent déjà la filière ; ce qui leur manque, ce sont des projets prêts, prouvés et suivis. Mbàmbulaan les fait naître du terrain et les suit jusqu\u2019au résultat.",
    finalH2: "Voyez par vous-même.",
    finalP: "Ce que vit le terrain, ce que fait la Coordination, ce que voit l\u2019État : la visite guidée montre tout en cinq minutes.",
    publicNote: "Un programme d\u2019intérêt public, co-construit avec l\u2019État et la filière, porté par Mbàmbulaan.",
    pilot: "Devenir partenaire pilote",
    footerTag: "Du quai à la décision. Un programme de développement de la pêche artisanale et de l\u2019économie maritime.",
    fPlatform: "Plateforme", fTour: "Visite guidée", fProgramme: "Programme", fWrite: "Nous écrire", fReport: "Signaler une situation",
    fBottom: "Une initiative sénégalaise · Plateforme conçue par Epic Conseil · Dakar", fLegal: "Mentions légales", fPrivacy: "Confidentialité"
  },
  en: {
    home: "/en", homeAria: "Mbàmbulaan, home", navAria: "Main navigation",
    navVideo: "For landing-site people", navNews: "News", navHow: "How it works", navImpacts: "Impact", navProgramme: "The programme (FR)", navQuestions: "FAQ (FR)",
    login: "Sign in", discover: "Explore",
    otherHref: "/", otherLang: "fr", otherLabel: "FR", otherAria: "Version française",
    pill: "Platform · Accelerator · Advisory · Senegal", h1: "From the landing site to the decision.",
    lead: "Mbàmbulaan is a development programme for artisanal fishing in Senegal. It brings what happens on each landing site up to the State, follows it through to the result, and turns it into fundable projects.",
    cta: "Explore the platform", ctaNote: "5-minute guided tour · no sign-up · demo data · in French",
    poster: "/video/mbambulaan-presentation-en.jpg", video: "/video/mbambulaan-presentation-en.mp4",
    videoLabel: "Understand Mbàmbulaan in under 4 minutes", videoAltHref: "/video/mbambulaan-presentation.mp4", videoAlt: "Voir en français",
    newsH2: "Sector news, and how Mbàmbulaan responds.",
    howH2: "From the landing site to the decision, and from the State back to the site.", levels: "Each level, on video",
    peopleOver: "The human network", peopleH2: "Women and men on every landing site.",
    peopleP: "Mbàmbulaan is more than a website or an app. It is a human network, equipped with digital tools, that creates jobs and rebuilds trust.",
    peopleNote: "Digital is the tool. The programme is the people.", quotes: "Voices from the field",
    pillarsOver: "More than a platform", pillarsH2: "See, accelerate, support.",
    pillarsP: "Mbàmbulaan identifies opportunities; priorities are set with the State.",
    impactsOver: "For the State and its partners", impactsH2: "A programme funded by its impact.",
    impactsSub: "Jobs, prevention, climate, blue economy, inclusion: what Senegal\u2019s partners fund, measured continuously on the landing sites.",
    modelOver: "The model", modelH2: "A pipeline of fundable projects, serving the country.",
    modelP: "The State\u2019s partners already fund the sector; what they lack are projects that are ready, proven and followed up. Mbàmbulaan builds them from the ground and follows them through to the result.",
    finalH2: "See for yourself.",
    finalP: "What the field experiences, what the Coordination does, what the State sees: the guided tour shows it all in five minutes. The platform itself is in French.",
    publicNote: "A public-interest programme, co-designed with the State and the sector, led by Mbàmbulaan.",
    pilot: "Become a pilot partner",
    footerTag: "From the landing site to the decision. A development programme for artisanal fishing and the maritime economy.",
    fPlatform: "Platform", fTour: "Guided tour", fProgramme: "Programme", fWrite: "Contact us", fReport: "Report a situation",
    fBottom: "A Senegalese initiative · Platform designed by Epic Conseil · Dakar", fLegal: "Legal notice", fPrivacy: "Privacy"
  }
} as const;

// Page d'accueil : une seule action principale (« Découvrir la plateforme »,
// visite guidée sans identifiant), une vidéo de 3 minutes, le
// fonctionnement en trois étapes et les impacts qui intéressent l'État et
// ses partenaires. Le reste du site vit dans les pages dédiées.

export function LaunchPage({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const en = lang === "en";
  const T = en ? UI.en : UI.fr;
  return (
    <div lang={lang} className={`${s.page} ${poppins.variable} ${inter.variable}`}>
      <header className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Link href={T.home} className={s.brand} aria-label={T.homeAria}>Mbàmbulaan</Link>
          <nav className={s.navLinks} aria-label={T.navAria}>
            <Link href={en ? "/en#quai" : "/pour-vous"} className={s.navLink}>{T.navVideo}</Link>
            <Link href="/questions" className={s.navLink}>{T.navQuestions}</Link>
            <Link href="/mbambulaan" className={s.navLink}>{T.navProgramme}</Link>
          </nav>
          <div className={h.navActions}>
            <Link href="/connexion" className={`${h.login} ${h.hideSm}`}>{T.login}</Link>
            <Link href={T.otherHref} hrefLang={T.otherLang} lang={T.otherLang} className={h.login} aria-label={T.otherAria}>{T.otherLabel}</Link>
            <a href="/visite" className={`${s.btn} ${s.btnSm} ${s.btnSky}`}>{T.discover}</a>
          </div>
        </div>
      </header>

      <main>
        <section className={s.hero} style={{ background: "linear-gradient(100deg, rgba(4,36,66,0.97) 0%, rgba(4,36,66,0.88) 50%, rgba(4,36,66,0.72) 100%), url('/images/photos/accueil-littoral.jpg') center / cover no-repeat" }}>
          <div className={`${s.wrap} ${h.heroGrid}`}>
            <div className={h.heroCopy}>
              <span className={s.pill}>
                <span className={`${s.dot} ${s.dotLive}`} />
                {T.pill}
              </span>
              <h1 className={h.h1}>{T.h1}</h1>
              <p className={h.lead}>
                {T.lead}
              </p>
              <div className={h.ctaBlock}>
                <a href="/visite" className={h.pillCta}>
                  {T.cta}
                  <span className={h.pillIcon}><ArrowRight size={20} /></span>
                </a>
                <span className={h.ctaNote}>{T.ctaNote}</span>
              </div>
            </div>

            <div id="video" className={h.videoBox} style={{ scrollMarginTop: 90 }}>
              <video className={h.video} controls preload="none" poster={T.poster} playsInline>
                <source src={T.video} type="video/mp4" />
              </video>
              <span className={h.videoLabel}>
                <PlayCircle size={16} /> {T.videoLabel}
                <a href={T.videoAltHref} target="_blank" rel="noopener" lang={T.otherLang} className={h.videoAlt}>{T.videoAlt} <ArrowUpRight size={14} /></a>
              </span>
            </div>
          </div>
        </section>

        <section id="quai" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Quai lang={lang} />
          </div>
        </section>

        <section id="actus" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.navNews}</span>
              <h2 className={h.h2}>{T.newsH2}</h2>
            </div>
            <Actus lang={lang} />
          </div>
        </section>

        <section id="programme" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.navHow}</span>
              <h2 className={h.h2}>{T.howH2}</h2>
            </div>
            <PhotoTabs items={en ? SPACES_EN : SPACES} lang={lang} />
            <h3 style={{ margin: "clamp(32px, 4vw, 48px) 0 16px", font: "700 22px/1.3 var(--font-launch-display, var(--display, Poppins))", color: "#042442" }}>{T.levels}</h3>
            <VideoCards lang={lang} />
          </div>
        </section>

        <section className={h.section} style={{ paddingTop: 0 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.peopleOver}</span>
              <h2 className={h.h2}>{T.peopleH2}</h2>
              <p className={h.p}>{T.peopleP}</p>
            </div>
            <div className={h.peopleCards}>
              {(en ? PEOPLE_EN : PEOPLE).map((item) => (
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
            <p className={h.peopleNote}>{T.peopleNote}</p>
          </div>
        </section>

        {TEMOIGNAGES.length > 0 && (
          <section className={`${h.section} ${h.alt}`}>
            <div className={s.wrap}>
              <div className={h.head}>
                <span className={s.over}>{T.quotes}</span>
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
              <span className={s.over}>{T.pillarsOver}</span>
              <h2 className={h.h2}>{T.pillarsH2}</h2>
              <p className={h.p}>{T.pillarsP}</p>
            </div>
            <div className={h.photoCards}>
              {(en ? PILLARS_EN : PILLARS).map((item) => (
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
              <span className={`${s.over} ${s.overDark}`}>{T.impactsOver}</span>
              <h2 className={`${h.h2} ${h.h2Dark}`}>{T.impactsH2}</h2>
              <p className={h.sub}>{T.impactsSub}</p>
            </div>
            <PhotoTabs items={en ? IMPACTS_EN : IMPACTS} dark lang={lang} />
          </div>
        </section>

        <section id="modele" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.modelOver}</span>
              <h2 className={h.h2}>{T.modelH2}</h2>
              <p className={h.p}>{T.modelP}</p>
            </div>
            <Cercle lang={lang} />
            <div style={{ marginTop: "clamp(28px, 4vw, 44px)" }}>
              <Gains lang={lang} />
            </div>
          </div>
        </section>

        <section className={h.section}>
          <div className={s.wrap}>
            <div className={h.final}>
              <div className={h.finalText}>
                <h2 className={h.h2}>{T.finalH2}</h2>
                <p className={h.p}>{T.finalP}</p>
                <p className={h.publicNote}>{T.publicNote}</p>
              </div>
              <div className={h.finalActions}>
                <a href="/visite" className={`${h.pillCta} ${h.pillBlue}`}>{T.cta}<span className={h.pillIcon}><ArrowRight size={18} /></span></a>
                <Link href="/contact" className={h.secondary}>{T.pilot}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.footerTop}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
              <Link href={T.home} className={s.brand}>Mbàmbulaan</Link>
              <span>{T.footerTag}</span>
            </div>
            <div className={s.footerCols}>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>{T.fPlatform}</span>
                <a href="/visite" className={s.footerLink}>{T.fTour}</a>
                <Link href="/connexion" className={s.footerLink}>{T.login}</Link>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>{T.fProgramme}</span>
                <Link href="/mbambulaan" className={s.footerLink}>{T.navProgramme}</Link>
                <a href="#impacts" className={s.footerLink}>{T.navImpacts}</a>
                <Link href="/questions" className={s.footerLink}>{T.navQuestions}</Link>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Contact</span>
                <Link href="/contact" className={s.footerLink}>{T.fWrite}</Link>
                <Link href="/contact?profil=signaler" className={s.footerLink}>{T.fReport}</Link>
              </div>
            </div>
          </div>
          <div className={s.footerBottom}>
            <span>{T.fBottom}</span>
            <span style={{ display: "flex", gap: 20 }}>
              <Link href="/mentions-legales" className={s.footerLink}>{T.fLegal}</Link>
              <Link href="/confidentialite" className={s.footerLink}>{T.fPrivacy}</Link>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
