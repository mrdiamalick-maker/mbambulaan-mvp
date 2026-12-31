import Image from "next/image";
import Link from "next/link";
import { SERVICES } from "@/domain/services";
import { ImpactCounter } from "@/components/site/ImpactCounter";
import { ArrowRight, ArrowUpRight, PlayCircle } from "lucide-react";
import s from "./launch.module.css";
import { PhotoTabs } from "./PhotoTabs";
import { PARTNERS, PILLARS, SPACES, TEMOIGNAGES } from "./home-content";
import { VideoCards } from "./VideoCards";
import { Actus } from "./Actus";
import h from "./home.module.css";
import { inter, poppins } from "./fonts";
import { PARTNERS_EN, PILLARS_EN, SPACES_EN } from "./content-en";
import { Quai } from "./Quai";

const UI = {
  fr: {
    home: "/", homeAria: "Mbàmbulaan, accueil", navAria: "Navigation principale",
    navVideo: "Pour les gens du quai", navNews: "Actualités", navHow: "Comment ça marche", navImpacts: "Pour qui", navProgramme: "Le programme", navQuestions: "Questions",
    login: "Connexion", discover: "Découvrir",
    otherHref: "/en", otherLang: "en", otherLabel: "EN", otherAria: "English version",
    pill: "Programme de développement · Services à impact · Sénégal", h1: "Du quai à la décision.",
    lead: "Mbàmbulaan est un programme de développement de la pêche artisanale et de l\u2019économie maritime. Il écoute chaque quai, porte ce qui s\u2019y passe jusqu\u2019à l\u2019État, le suit jusqu\u2019au résultat, et propose des services à impact qui font vivre les quais.",
    cta: "Voir le programme en action", ctaNote: "Visite guidée de 5 minutes · sans inscription · données de démonstration",
    poster: "/video/mbambulaan-presentation.jpg", video: "/video/mbambulaan-presentation.mp4",
    videoLabel: "Comprendre Mbàmbulaan en moins de 4 minutes", videoAltHref: "/video/mbambulaan-presentation-en.mp4", videoAlt: "Watch in English",
    newsH2: "L\u2019actualité du secteur, et ce que Mbàmbulaan y répond.",
    howH2: "Du quai à la décision, et de l\u2019État au quai.", levels: "Chaque niveau, en vidéo",
    peopleOver: "Le dispositif humain", peopleH2: "Des femmes et des hommes sur chaque quai.",
    peopleP: "Mbàmbulaan n\u2019est pas qu\u2019un site ou une application. C\u2019est un dispositif humain, outillé par le numérique, qui crée des emplois et redonne confiance.",
    peopleNote: "Le numérique est l\u2019outil. Le programme, ce sont eux.", quotes: "Paroles du terrain",
    pillarsOver: "Nos missions", pillarsH2: "Quatre missions, au service du quai et du pays.",
    pillarsP: "Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l\u2019État.",
    partnersOver: "Pour qui", partnersH2: "Ce que Mbàmbulaan apporte à chaque partenaire.", partnersSub: "Chaque carte renvoie à un cas que vous pouvez voir de vos yeux, de bout en bout.",
    impactsOver: "Pour l\u2019État et ses partenaires", impactsH2: "Un programme qui se finance par ses impacts.",
    impactsSub: "Emploi, prévention, climat, économie bleue, inclusion : ce que financent les partenaires du Sénégal, mesuré en continu sur les quais.",
    modelOver: "Le modèle", modelH2: "Une fabrique de projets finançables, au service du pays.",
    modelP: "Les partenaires de l\u2019État financent déjà la filière ; ce qui leur manque, ce sont des projets prêts, prouvés et suivis. Mbàmbulaan les fait naître du terrain et les suit jusqu\u2019au résultat.",
    finalH2: "Voyez par vous-même.",
    finalP: "Ce que vit le terrain, ce que fait la Coordination, ce que voit l\u2019État : la visite guidée montre tout en cinq minutes.",
    publicNote: "Un programme d\u2019intérêt public, co-construit avec l\u2019État et la filière, porté par Mbàmbulaan.",
    pilot: "Devenir partenaire pilote",
    footerTag: "Du quai à la décision. Un programme de développement de la pêche artisanale et de l\u2019économie maritime.",
    fPlatform: "Le programme en action", navServices: "Services à impact", navVideos: "Vidéos", servicesOver: "Services à impact", servicesH2: "Des services qui font vivre les quais, ouverts dès maintenant.", servicesP: "La mission passe d\u2019abord : les revenus des services reviennent en partie au quai et font vivre le programme. Sans endettement.", servicesCta: "Voir les services", track: "Suivre ma demande", fTour: "Visite guidée", fProgramme: "Programme", fWrite: "Nous écrire", fReport: "Signaler une situation",
    fBottom: "Une initiative sénégalaise · Plateforme conçue par Epic Conseil · Dakar", fLegal: "Mentions légales", fPrivacy: "Confidentialité"
  },
  en: {
    home: "/en", homeAria: "Mbàmbulaan, home", navAria: "Main navigation",
    navVideo: "For landing-site people", navNews: "News", navHow: "How it works", navImpacts: "Who it is for", navProgramme: "The programme (FR)", navQuestions: "FAQ (FR)",
    login: "Sign in", discover: "Explore",
    otherHref: "/", otherLang: "fr", otherLabel: "FR", otherAria: "Version française",
    pill: "Development programme · Impact services · Senegal", h1: "From the landing site to the decision.",
    lead: "Mbàmbulaan is a development programme for artisanal fishing and the maritime economy in Senegal. It listens to every landing site, carries what happens there up to the State, follows it through to the result, and offers impact services that keep landing sites alive.",
    cta: "See the programme in action", ctaNote: "5-minute guided tour · no sign-up · demo data · in French",
    poster: "/video/mbambulaan-presentation-en.jpg", video: "/video/mbambulaan-presentation-en.mp4",
    videoLabel: "Understand Mbàmbulaan in under 4 minutes", videoAltHref: "/video/mbambulaan-presentation.mp4", videoAlt: "Voir en français",
    newsH2: "Sector news, and how Mbàmbulaan responds.",
    howH2: "From the landing site to the decision, and from the State back to the site.", levels: "Each level, on video",
    peopleOver: "The human network", peopleH2: "Women and men on every landing site.",
    peopleP: "Mbàmbulaan is more than a website or an app. It is a human network, equipped with digital tools, that creates jobs and rebuilds trust.",
    peopleNote: "Digital is the tool. The programme is the people.", quotes: "Voices from the field",
    pillarsOver: "Our missions", pillarsH2: "Four missions, serving the landing site and the country.",
    pillarsP: "Mbàmbulaan identifies opportunities; priorities are set with the State.",
    partnersOver: "Who it is for", partnersH2: "What Mbàmbulaan brings each partner.", partnersSub: "Each card leads to a case you can see for yourself, end to end.",
    impactsOver: "For the State and its partners", impactsH2: "A programme funded by its impact.",
    impactsSub: "Jobs, prevention, climate, blue economy, inclusion: what Senegal\u2019s partners fund, measured continuously on the landing sites.",
    modelOver: "The model", modelH2: "A pipeline of fundable projects, serving the country.",
    modelP: "The State\u2019s partners already fund the sector; what they lack are projects that are ready, proven and followed up. Mbàmbulaan builds them from the ground and follows them through to the result.",
    finalH2: "See for yourself.",
    finalP: "What the field experiences, what the Coordination does, what the State sees: the guided tour shows it all in five minutes. The platform itself is in French.",
    publicNote: "A public-interest programme, co-designed with the State and the sector, led by Mbàmbulaan.",
    pilot: "Become a pilot partner",
    footerTag: "From the landing site to the decision. A development programme for artisanal fishing and the maritime economy.",
    fPlatform: "The programme in action", navServices: "Impact services (FR)", navVideos: "Videos (FR)", servicesOver: "Impact services", servicesH2: "Services that keep landing sites alive, open now.", servicesP: "The mission comes first: part of the revenue goes back to the landing site, the rest keeps the programme running. No debt.", servicesCta: "See the services (FR)", track: "Track my request (FR)", fTour: "Guided tour", fProgramme: "Programme", fWrite: "Contact us", fReport: "Report a situation",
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
            <Link href="/mbambulaan" className={s.navLink}>{T.navProgramme}</Link>
            <Link href="/filiere" className={s.navLink}>{T.navServices}</Link>
            <Link href="/videos" className={`${s.navLink} ${h.hideSm}`}>{T.navVideos}</Link>
            <Link href="/questions" className={s.navLink}>{T.navQuestions}</Link>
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

        <section id="missions" className={`${h.section} ${h.alt}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.pillarsOver}</span>
              <h2 className={h.h2}>{T.pillarsH2}</h2>
              <p className={h.p}>{T.pillarsP}</p>
            </div>
            <div className={h.photoCards} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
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

        <section id="services" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.servicesOver}</span>
              <h2 className={h.h2}>{T.servicesH2}</h2>
              <p className={h.p}>{T.servicesP}</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
              {SERVICES.map((item) => (
                <Link key={item.key} href={`/filiere/demande?service=${item.key}`} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "18px 20px", borderRadius: 18, border: "1px solid #DCE3EA", background: "#fff", textDecoration: "none", color: "#042442" }}>
                  <span style={{ font: "700 17px/1.3 var(--font-launch-display, Poppins)" }}>{item.title}</span>
                  <span style={{ font: "600 14px/1.4 var(--font-launch-ui, Inter)", color: "#004C93", display: "inline-flex", alignItems: "center", gap: 6 }}>{item.action} <ArrowRight size={15} /></span>
                </Link>
              ))}
            </div>
            {!en && <div style={{ marginTop: 18 }}><ImpactCounter link={false} /></div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20 }}>
              <Link href="/filiere" className={`${s.btn} ${s.btnBlue}`}>{T.servicesCta}</Link>
              <Link href="/suivi" className={s.btn} style={{ border: "1.5px solid #DCE3EA", color: "#004C93", background: "#fff" }}>{T.track}</Link>
            </div>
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

        <section id="partenaires" className={`${h.section} ${h.dark}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={`${s.over} ${s.overDark}`}>{T.partnersOver}</span>
              <h2 className={`${h.h2} ${h.h2Dark}`}>{T.partnersH2}</h2>
              <p className={h.sub}>{T.partnersSub}</p>
            </div>
            <div className={h.partners}>
              {(en ? PARTNERS_EN : PARTNERS).map((p) => (
                <article key={p.who} className={h.partner}>
                  <h3 className={h.partnerWho}>{p.who}</h3>
                  <p className={h.partnerGain}>{p.gain}</p>
                  <p className={h.partnerProof}>{p.proof}</p>
                  <a href={p.href} className={h.partnerCta}>{p.cta} <ArrowRight size={16} /></a>
                </article>
              ))}
            </div>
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
                <Link href="/filiere" className={s.footerLink}>{T.navServices}</Link>
                <a href="#partenaires" className={s.footerLink}>{T.navImpacts}</a>
                <Link href="/videos" className={s.footerLink}>{T.navVideos}</Link>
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
