import Link from "next/link";
import { QUAIS_MUSEE } from "@/domain/musee";
import { ArrowRight, ArrowUpRight, Inbox, Landmark, MessageCircle, PlayCircle, ShieldCheck } from "lucide-react";
import s from "./launch.module.css";
import { PARTNERS } from "./home-content";
import h from "./home.module.css";
import { inter, poppins } from "./fonts";
import { PARTNERS_EN } from "./content-en";

const UI = {
  fr: {
    home: "/", homeAria: "Mbàmbulaan, accueil", navAria: "Navigation principale",
    navVideo: "Pour les gens du quai", navNews: "Actualités", navHow: "Comment ça marche", navImpacts: "Pour qui", navProgramme: "Le programme", navQuestions: "Questions",
    login: "Connexion", discover: "Découvrir",
    otherHref: "/en", otherLang: "en", otherLabel: "EN", otherAria: "English version",
    pill: "Pêche artisanale et économie maritime · Sénégal", h1: "Du quai à la décision.",
    lead: "Les acteurs du quai signalent un problème sur WhatsApp, par un message ou un vocal. Le Guichet le traite. L\u2019État décide sur des faits. Et la personne est prévenue.",
    access: "Accéder au Guichet",
    steps: [
      { title: "Le quai signale", text: "Sur WhatsApp, par un message ou un vocal, ou par un appel au relais. Rien à installer." },
      { title: "Le Guichet traite", text: "Le Guichet, c\u2019est l\u2019accueil de chaque quai, sur WhatsApp et à l\u2019écran. Le relais, le CLPA ou l\u2019équipe répond, envoie à l\u2019État ou règle. Rien ne se perd." },
      { title: "L\u2019État décide", text: "Il voit chaque quai sur la carte, décide sur des faits, et la personne est prévenue du résultat." }
    ],
    servicesOver: "Services à impact", servicesH2: "Agir pour un quai, dès aujourd\u2019hui.",
    servicesP: "Chaque service fait vivre le quai : une part revient aux gens du quai, le reste finance le programme, sans aucun endettement.",
    servicesAll: "Tous les services",
    supportLink: "Tout pour agir : services, cagnottes, ateliers",
    doors: [
      { href: "/soutenir/activites", icon: "🚣🏾", title: "Vivre le quai", text: "Activités et événements : découvrir un quai, venir en groupe, apprendre.", cta: "Voir les activités" },
      { href: "/soutenir/cagnottes", icon: "🛠️", title: "Soutenir un quai", text: "Du matériel utile financé sans intérêt, un parrainage, un jumelage.", cta: "Voir les cagnottes" },
      { href: "/soutenir/produits", icon: "🐟", title: "Acheter au quai", text: "Les produits des femmes transformatrices, au juste prix.", cta: "Voir les produits" }
    ],
    museumOver: "Les quais", museumH2: "Le musée vivant des quais de pêche.", museumP: "Chaque quai a son histoire, ses métiers, ses couleurs. Venez les découvrir avec ceux qui y vivent.", museumCta: "Entrer dans le musée",
    services: [
      { key: "visite", icon: "🚣🏾", title: "Activités et événements", text: "Découvrir un quai, venir en groupe, partager un moment avec les gens du quai.", cta: "Voir les activités" },
      { key: "commande", icon: "🐟", title: "Du quai à l\u2019assiette", text: "Les produits des femmes transformatrices, achetés au juste prix.", cta: "Commander" },
      { key: "parrainage", icon: "🤝🏾", title: "Parrainer un quai", text: "Pour la diaspora et les entreprises : du matériel utile, suivi jusqu\u2019au quai.", cta: "Parrainer" },
      { key: "jumelage", icon: "🔗", title: "Jumeler deux quais", text: "Deux quais, ou une ville et un quai, qui partagent leurs savoir-faire.", cta: "Proposer" },
      { key: "atelier", icon: "🎓", title: "Ateliers et formations", text: "Sécurité en mer, hygiène, gestion : des formations courtes, sur place.", cta: "Voir les ateliers" },
      { key: "recit", icon: "🎙️", title: "Raconter la filière", text: "Reportages et récits, faits avec les gens du quai, qui en sont les auteurs.", cta: "Proposer" }
    ],
    pledgesOver: "Nos engagements", pledgesH2: "Un outil public, sobre et digne de confiance.",
    pledges: [
      { title: "Gratuit", text: "pour les gens du quai." },
      { title: "Au service du quai", text: "les informations servent d\u2019abord la sécurité, la prévention et de meilleures décisions, dans un cadre fixé avec l\u2019État." },
      { title: "Sans endettement", text: "pas de prêt, pas d\u2019intérêts." },
      { title: "Rien d\u2019inventé", text: "aucun résultat n\u2019est annoncé avant d\u2019être réel." }
    ],
    cta: "Ouvrir le Guichet", ctaNote: "Démonstration ouverte à tous · sans inscription · visite guidée de 5 minutes",
    poster: "/video/mbambulaan-presentation.jpg", video: "/video/mbambulaan-presentation.mp4",
    videoLabel: "Comprendre Mbàmbulaan en 4 minutes", videoAltHref: "/video/mbambulaan-presentation-en.mp4", videoAlt: "Watch in English",
    newsH2: "L\u2019actualité du secteur, et ce que Mbàmbulaan y répond.",
    howH2: "Trois étapes, une seule chaîne.", levels: "Chaque niveau, en vidéo",
    peopleOver: "Le dispositif humain", peopleH2: "Des femmes et des hommes sur chaque quai.",
    peopleP: "Mbàmbulaan n\u2019est pas qu\u2019un site ou une application. C\u2019est un dispositif humain, outillé par le numérique, qui crée des emplois et redonne confiance.",
    peopleNote: "Le numérique est l\u2019outil. Le programme, ce sont eux.", quotes: "Paroles du terrain",
    pillarsOver: "Nos missions", pillarsH2: "Quatre missions, au service du quai et du pays.",
    pillarsP: "Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l\u2019État.",
    partnersOver: "Pour qui", partnersH2: "Ce que Mbàmbulaan apporte à chacun.", partnersSub: "Chaque carte mène à ce que vous pouvez faire dès maintenant.",
    impactsOver: "Pour l\u2019État et ses partenaires", impactsH2: "Un programme qui se finance par ses impacts.",
    impactsSub: "Emploi, prévention, climat, économie bleue, inclusion : ce que financent les partenaires du Sénégal, mesuré en continu sur les quais.",
    modelOver: "Le modèle", modelH2: "Une fabrique de projets finançables, au service du pays.",
    modelP: "Les partenaires de l\u2019État financent déjà la filière ; ce qui leur manque, ce sont des projets prêts, prouvés et suivis. Mbàmbulaan les fait naître du terrain et les suit jusqu\u2019au résultat.",
    finalH2: "Voyez par vous-même.",
    finalP: "Le quai sur WhatsApp, le Guichet, le tableau de bord du quai : la visite guidée montre toute la chaîne en cinq minutes.",
    publicNote: "Un programme d\u2019intérêt public, conçu par Mbàmbulaan et proposé à l\u2019État et à la filière.",
    pilot: "Devenir partenaire pilote",
    footerTag: "Du quai à la décision. Un programme de développement de la pêche artisanale et de l\u2019économie maritime, proposé à l\u2019État.",
    fPlatform: "Le programme en action", navServices: "Agir pour un quai", navVideos: "Vidéos", servicesCta: "Voir les services", track: "Suivre ma demande", fTour: "Visite guidée", fProgramme: "Programme", fWrite: "Nous écrire", fReport: "Signaler une situation",
    fBottom: "Une initiative sénégalaise · Plateforme conçue par Epic Conseil · Dakar", fLegal: "Mentions légales", fPrivacy: "Confidentialité"
  },
  en: {
    home: "/en", homeAria: "Mbàmbulaan, home", navAria: "Main navigation",
    navVideo: "For landing-site people", navNews: "News", navHow: "How it works", navImpacts: "Who it is for", navProgramme: "The programme (FR)", navQuestions: "FAQ (FR)",
    login: "Sign in", discover: "Explore",
    otherHref: "/", otherLang: "fr", otherLabel: "FR", otherAria: "Version française",
    pill: "Artisanal fishing and the maritime economy · Senegal", h1: "From the landing site to the decision.",
    lead: "People on the landing site report a problem on WhatsApp, by text or voice message. The Guichet handles it. The State decides on facts. And the person is told.",
    access: "Open the Guichet",
    steps: [
      { title: "The landing site reports", text: "On WhatsApp, by text or voice message, or by a call to the relay. Nothing to install." },
      { title: "The Guichet handles it", text: "The Guichet is each landing site\u2019s front desk, on WhatsApp and on screen. The relay, the CLPA or the team replies, passes it on to the State or settles it. Nothing gets lost." },
      { title: "The State decides", text: "It sees every landing site on the map, decides on facts, and the person is told the result." }
    ],
    servicesOver: "Impact services", servicesH2: "Act for a landing site, starting today.",
    servicesP: "Every service keeps the landing site alive: a share goes to the people of the landing site, the rest funds the programme, with no debt at all.",
    servicesAll: "All services (in French)",
    supportLink: "All the ways to act (in French)",
    doors: [
      { href: "/soutenir/activites", icon: "🚣🏾", title: "Live the landing site", text: "Activities and events: discover a landing site, come as a group, learn.", cta: "See the activities (FR)" },
      { href: "/soutenir/cagnottes", icon: "🛠️", title: "Support a landing site", text: "Useful equipment funded without interest, a sponsorship, a twinning.", cta: "See the funds (FR)" },
      { href: "/soutenir/produits", icon: "🐟", title: "Buy from the landing site", text: "Products from women processors, at a fair price.", cta: "See the products (FR)" }
    ],
    museumOver: "The landing sites", museumH2: "The living museum of fishing landing sites.", museumP: "Each landing site has its history, its trades, its colours. Come and discover them with the people who live there.", museumCta: "Enter the museum (FR)",
    services: [
      { key: "visite", icon: "🚣🏾", title: "Activities and events", text: "Discover a landing site, come as a group, share a moment with the people of the site.", cta: "See the activities" },
      { key: "commande", icon: "🐟", title: "From the quay to the plate", text: "Products from women processors, bought at a fair price.", cta: "Order" },
      { key: "parrainage", icon: "🤝🏾", title: "Sponsor a landing site", text: "For the diaspora and companies: useful equipment, followed all the way to the site.", cta: "Sponsor" },
      { key: "jumelage", icon: "🔗", title: "Twin two landing sites", text: "Two sites, or a town and a site, sharing their know-how.", cta: "Propose" },
      { key: "atelier", icon: "🎓", title: "Workshops and training", text: "Safety at sea, hygiene, management: short, on-site training.", cta: "See the workshops" },
      { key: "recit", icon: "🎙️", title: "Tell the sector's story", text: "Reports and stories, made with the people of the site, who are their authors.", cta: "Propose" }
    ],
    pledgesOver: "Our commitments", pledgesH2: "A public tool, sober and trustworthy.",
    pledges: [
      { title: "Free", text: "for people on the landing site." },
      { title: "In service of the landing site", text: "information serves safety, prevention and better decisions first, within a framework set with the State." },
      { title: "No debt", text: "no loans, no interest." },
      { title: "Nothing made up", text: "no result is announced before it is real." }
    ],
    cta: "Open the Guichet", ctaNote: "Demo open to all · no sign-up · 5-minute guided tour · in French",
    poster: "/video/mbambulaan-presentation-en.jpg", video: "/video/mbambulaan-presentation-en.mp4",
    videoLabel: "Understand Mbàmbulaan in 4 minutes", videoAltHref: "/video/mbambulaan-presentation.mp4", videoAlt: "Voir en français",
    newsH2: "Sector news, and how Mbàmbulaan responds.",
    howH2: "Three steps, one chain.", levels: "Each level, on video",
    peopleOver: "The human network", peopleH2: "Women and men on every landing site.",
    peopleP: "Mbàmbulaan is more than a website or an app. It is a human network, equipped with digital tools, that creates jobs and rebuilds trust.",
    peopleNote: "Digital is the tool. The programme is the people.", quotes: "Voices from the field",
    pillarsOver: "Our missions", pillarsH2: "Four missions, serving the landing site and the country.",
    pillarsP: "Mbàmbulaan identifies opportunities; priorities are set with the State.",
    partnersOver: "Who it is for", partnersH2: "What Mbàmbulaan brings each of them.", partnersSub: "Each card leads to what you can do right now.",
    impactsOver: "For the State and its partners", impactsH2: "A programme funded by its impact.",
    impactsSub: "Jobs, prevention, climate, blue economy, inclusion: what Senegal\u2019s partners fund, measured continuously on the landing sites.",
    modelOver: "The model", modelH2: "A pipeline of fundable projects, serving the country.",
    modelP: "The State\u2019s partners already fund the sector; what they lack are projects that are ready, proven and followed up. Mbàmbulaan builds them from the ground and follows them through to the result.",
    finalH2: "See for yourself.",
    finalP: "The landing site on WhatsApp, the Guichet, the landing site dashboard: the guided tour shows the whole chain in five minutes. The platform itself is in French.",
    publicNote: "A public-interest programme, designed by Mbàmbulaan and proposed to the State and the sector.",
    pilot: "Become a pilot partner",
    footerTag: "From the landing site to the decision. A development programme for artisanal fishing and the maritime economy, proposed to the State.",
    fPlatform: "The programme in action", navServices: "Act for a landing site (FR)", navVideos: "Videos (FR)", servicesCta: "See the services (FR)", track: "Track my request (FR)", fTour: "Guided tour", fProgramme: "Programme", fWrite: "Contact us", fReport: "Report a situation",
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
            <Link href="/mbambulaan" className={s.navLink}>{T.navProgramme}</Link>
            <Link href="/pour-vous" className={s.navLink}>{T.navVideo}</Link>
            <Link href="/questions" className={s.navLink}>{T.navQuestions}</Link>
            <Link href="/contact" className={`${s.navLink} ${h.hideSm}`}>Contact</Link>
          </nav>
          <div className={h.navActions}>
            <Link href="/connexion" className={`${h.login} ${h.hideSm}`}>{T.login}</Link>
            <Link href={T.otherHref} hrefLang={T.otherLang} lang={T.otherLang} className={h.login} aria-label={T.otherAria}>{T.otherLabel}</Link>
            <a href="/visite" className={`${s.btn} ${s.btnSm} ${s.btnSky}`}>{T.discover}</a>
          </div>
        </div>
      </header>

      <main>
        <section className={s.hero} style={{ background: "linear-gradient(100deg, rgba(4,36,66,0.98) 0%, rgba(4,36,66,0.92) 55%, rgba(4,36,66,0.8) 100%), url('/images/photos/accueil-littoral.jpg') center / cover no-repeat" }}>
          <div className={`${s.wrap} ${h.heroGrid}`}>
            <div className={h.heroCopy}>
              <span className={s.pill}>{T.pill}</span>
              <h1 className={h.h1}>{T.h1}</h1>
              <p className={h.lead}>{T.lead}</p>
              <div className={h.heroActions}>
                <a href="/visite" className={h.pillCta}>
                  {T.cta}
                  <span className={h.pillIcon}><ArrowRight size={20} /></span>
                </a>
              </div>
              <span className={h.ctaNote}>{T.ctaNote}</span>
            </div>
            <div id="video" className={h.videoBox} style={{ scrollMarginTop: 90 }}>
              <video className={h.video} controls preload="metadata" poster={T.poster} playsInline>
                <source src={T.video} type="video/mp4" />
              </video>
              <span className={h.videoLabel}>
                <PlayCircle size={16} /> {T.videoLabel}
                <a href={T.videoAltHref} target="_blank" rel="noopener" lang={T.otherLang} className={h.videoAlt}>{T.videoAlt} <ArrowUpRight size={14} /></a>
              </span>
            </div>
          </div>
        </section>

        <section id="comment" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.navHow}</span>
              <h2 className={h.h2}>{T.howH2}</h2>
            </div>
            <ol className={h.steps}>
              {T.steps.map((step, i) => (
                <li key={step.title} className={`${h.step} ${h.stepPlain} ${i === 1 ? h.stepHub : ""}`}>
                  <span className={h.stepTop}>
                    <span className={h.stepIcon}>{[<MessageCircle key="m" size={24} />, <Inbox key="i" size={24} />, <Landmark key="l" size={24} />][i]}</span>
                    <span className={h.stepNum}>{i + 1}</span>
                  </span>
                  <span className={h.stepBody}>
                    <h3 className={h.h3}>{step.title}</h3>
                    <p className={h.p}>{step.text}</p>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="quais" className={h.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.museumOver}</span>
              <h2 className={h.h2}>{T.museumH2}</h2>
              <p className={h.p}>{T.museumP}</p>
            </div>
            <div className={h.museum}>
              {QUAIS_MUSEE.map((q) => (
                <Link key={q.slug} href={`/quais/${q.slug}`} className={h.museumTile} style={{ backgroundImage: `linear-gradient(180deg, rgba(4,36,66,0) 35%, rgba(4,36,66,0.88) 100%), url('${q.photo}')` }}>
                  <b>{q.name}</b>
                  <span>{q.coast}</span>
                </Link>
              ))}
            </div>
            <Link href="/quais" className={h.secondary} style={{ marginTop: 24, display: "inline-flex" }}>{T.museumCta}</Link>
          </div>
        </section>

        <section id="services" className={h.section} style={{ scrollMarginTop: 72, background: "#f6f6f6" }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.servicesOver}</span>
              <h2 className={h.h2}>{T.servicesH2}</h2>
              <p className={h.p}>{T.servicesP}</p>
            </div>
            <div className={h.services}>
              {T.doors.map((d) => (
                <a key={d.href} href={d.href} className={h.service}>
                  <span className={h.serviceIco} aria-hidden="true">{d.icon}</span>
                  <h3 className={h.h3}>{d.title}</h3>
                  <p className={h.serviceText}>{d.text}</p>
                  <span className={h.serviceCta}>{d.cta} <ArrowRight size={16} /></span>
                </a>
              ))}
            </div>
          </div>
        </section>


        <section id="partenaires" className={`${h.section} ${h.dark}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={`${s.over} ${s.overDark}`}>{T.partnersOver}</span>
              <h2 className={`${h.h2} ${h.h2Dark}`}>{T.partnersH2}</h2>
            </div>
            <div className={h.partners}>
              {(en ? PARTNERS_EN : PARTNERS).map((p) => (
                <article key={p.who} className={h.partner}>
                  <h3 className={h.partnerWho}>{p.who}</h3>
                  <p className={h.partnerGain}>{p.gain}</p>
                  <a href={p.href} className={h.partnerCta}>{p.cta} <ArrowRight size={16} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={h.section}>
          <div className={s.wrap}>
            <div className={h.head}>
              <span className={s.over}>{T.pledgesOver}</span>
              <h2 className={h.h2}>{T.pledgesH2}</h2>
            </div>
            <ul className={h.pledges}>
              {T.pledges.map((item) => (
                <li key={item.title} className={h.pledge}>
                  <ShieldCheck size={22} className={h.pledgeIcon} />
                  <span><strong>{item.title}</strong> {item.text}</span>
                </li>
              ))}
            </ul>
            <div className={h.final} style={{ marginTop: "clamp(32px, 5vw, 56px)" }}>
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
                <Link href="/soutenir" className={s.footerLink}>{T.navServices}</Link>
                <Link href="/pour-vous" className={s.footerLink}>{T.navVideo}</Link>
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
