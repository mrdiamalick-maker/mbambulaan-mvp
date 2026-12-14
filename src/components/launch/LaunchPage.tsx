import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock3,
  EyeOff,
  Handshake,
  LifeBuoy,
  Landmark,
  MessageCircle,
  Phone,
  Store,
  UserRound,
  Radar,
  SearchX,
  Users,
  Waves
} from "lucide-react";
import s from "./launch.module.css";
import { inter, poppins } from "./fonts";
import { HeroChat } from "./HeroChat";
import { LiveDemo } from "./LiveDemo";
import { Reveal } from "./Reveal";
import { Check } from "./icons";

const BAND = ["Pêche artisanale", "Sécurité en mer", "Transformation", "Glace et froid", "Infrastructures de quai", "Emploi des jeunes", "Économie bleue"];

// Priorités publiques de l'État (Lettre de politique sectorielle 2025-2029,
// Conseils des ministres) et ce que Mbàmbulaan y apporte.
const PRIORITIES: Array<{ icon: React.ReactNode; title: string; text: string }> = [
  { icon: <LifeBuoy size={22} color="#004C93" />, title: "Sécurité en mer", text: "Une pirogue qui ne rentre pas, un chavirement : l'alerte part du quai et ouvre une situation suivie, en appui des services compétents." },
  { icon: <Building2 size={22} color="#004C93" />, title: "Carte des infrastructures", text: "Quais, froid, fumoirs, marchés : leur état réel, en service, fragile ou à l'arrêt, remonté par ceux qui les utilisent." },
  { icon: <Users size={22} color="#004C93" />, title: "Transformatrices et transformation", text: "Les sites, les équipements et les besoins des femmes transformatrices, enfin visibles et portés en projets." },
  { icon: <Waves size={22} color="#004C93" />, title: "Marché et souveraineté alimentaire", text: "Débarquements, prix, disponibilité de la sardinelle : les tensions du marché, vues depuis les quais." },
  { icon: <UserRound size={22} color="#004C93" />, title: "Emploi des jeunes du littoral", text: "Des relais terrain et des opérateurs formés sur chaque quai, et des débouchés locaux rendus visibles." },
  { icon: <Landmark size={22} color="#004C93" />, title: "Transparence et pilotage", text: "Chaque signal est daté et suivi jusqu'au résultat : l'État voit ce qui est signalé, décidé et réglé." }
];

// Chiffres du jeu de démonstration (pipeline Signal → Résultat de l'Espace
// État). Affichés comme tels, jamais comme des résultats de terrain.
const DEMO_PIPELINE: Array<[string, number]> = [
  ["Signaux", 30],
  ["Qualifiés", 30],
  ["Situations", 26],
  ["Décisions", 15],
  ["Résultats", 13]
];

const GAINS: Array<{ icon: React.ReactNode; who: string; gain: string }> = [
  { icon: <Landmark size={22} color="#004C93" />, who: "L'État et ses services", gain: "Une vue nationale à jour, des problèmes suivis jusqu'au résultat, des projets étayés à présenter aux partenaires." },
  { icon: <Building2 size={22} color="#004C93" />, who: "Les partenaires techniques et financiers", gain: "Des besoins documentés par le terrain et des indicateurs pour suivre l'impact de leurs projets." },
  { icon: <Users size={22} color="#004C93" />, who: "CLPA, collectivités, organisations", gain: "Une voix qui remonte, des tableaux de bord sur leur territoire, des données pour leurs plaidoyers." },
  { icon: <Waves size={22} color="#004C93" />, who: "Pêcheurs et capitaines", gain: "Des alertes prises au sérieux — sécurité, panne, carburant — et des réponses plus rapides." },
  { icon: <Store size={22} color="#004C93" />, who: "Transformatrices et mareyeurs", gain: "Des sites et des besoins enfin visibles, moins de pertes, des projets portés pour eux." },
  { icon: <Phone size={22} color="#004C93" />, who: "Jeunes du littoral", gain: "Des emplois de relais terrain et d'opérateurs du Hub, et des perspectives sur place." }
];

export function LaunchPage() {
  return (
    <div className={`${s.page} ${poppins.variable} ${inter.variable}`}>
      {/* Navigation */}
      <header className={s.nav}>
        <div className={`${s.wrap} ${s.navInner}`}>
          <Link href="/" className={s.brand} aria-label="Mbàmbulaan, accueil">
            Mbàmbulaan
          </Link>
          <nav className={s.navLinks} aria-label="Navigation principale">
            <a href="#demo" className={s.navLink}>Essayer</a>
            <a href="#fonctionnement" className={s.navLink}>Comment ça marche</a>
            <a href="#produit" className={s.navLink}>Produit</a>
            <a href="#priorites" className={s.navLink}>Pour l&apos;État</a>
          </nav>
          <div className={s.navActions}>
            <Link href="/connexion" className={`${s.btn} ${s.btnSm} ${s.btnTextDark} ${s.navLogin}`}>Se connecter</Link>
            <Link href="/contact" className={`${s.btn} ${s.btnSm} ${s.btnSky}`}><span className={s.labelLong}>Demander une démo</span><span className={s.labelShort}>Démo</span></Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className={s.hero}>
          <div className={`${s.wrap} ${s.heroGrid}`}>
            <div className={s.heroCopy}>
              <span className={s.pill}>
                <span className={`${s.dot} ${s.dotLive}`} />
                Programme de développement · Pêche artisanale · Sénégal
              </span>
              <h1 className={s.h1}>
                Du quai à la décision, <span className={s.h1Accent}>la filière enfin visible.</span>
              </h1>
              <p className={s.lead}>
                Mbàmbulaan est un programme de développement de la pêche artisanale et de l&apos;économie maritime. Il recueille les signaux de chaque quai — par appel, relais, poste de quai ou message — les suit jusqu&apos;à leur règlement et donne à l&apos;État et à ses partenaires une vision fiable pour décider et investir.
              </p>
              <div className={s.ctaRow}>
                <a href="#demo" className={`${s.btn} ${s.btnLg} ${s.btnSky}`}>
                  Essayer maintenant <ArrowRight size={18} />
                </a>
                <Link href="/contact" className={`${s.btn} ${s.btnLg} ${s.btnGhostDark}`}>Devenir partenaire pilote</Link>
              </div>
              <div className={s.checks}>
                <span className={s.check}><Check size={17} color="#4CC3EE" strokeWidth={2.6} /> Tous les canaux du terrain</span>
                <span className={s.check}><Check size={17} color="#4CC3EE" strokeWidth={2.6} /> Chaque signal suivi jusqu&apos;au résultat</span>
                <span className={s.check}><Check size={17} color="#4CC3EE" strokeWidth={2.6} /> Au service des priorités de l&apos;État</span>
              </div>
            </div>

            <div className={s.phoneStage}>
              <HeroChat />
              <div className={`${s.float} ${s.floatA}`} aria-hidden="true">
                <span className={s.floatIcon} style={{ background: "#E7F0F8" }}><Radar size={18} color="#004C93" /></span>
                <span style={{ display: "flex", flexDirection: "column" }}>
                  <span className={s.floatLabel}>Signal qualifié</span>
                  <span className={s.floatValue}>Chambre froide · Kayar</span>
                </span>
              </div>
              <div className={`${s.float} ${s.floatB}`} aria-hidden="true">
                <span className={s.floatIcon} style={{ background: "#E3F4EA" }}><Landmark size={18} color="#1A7346" /></span>
                <span style={{ display: "flex", flexDirection: "column" }}>
                  <span className={s.floatLabel}>Vue nationale</span>
                  <span className={s.floatValue}>Situation suivie</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Bandeau défilant */}
        <div className={s.band} aria-hidden="true">
          <div className={s.bandTrack}>
            {[...BAND, ...BAND, ...BAND, ...BAND].map((item, index) => (
              <span key={`${item}-${index}`} className={s.bandItem}>{item}</span>
            ))}
          </div>
        </div>

        {/* Constat */}
        <section className={s.section}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={s.over}>Le constat</span>
                  <h2 className={s.h2}>Une filière vitale, pilotée sans voir le terrain.</h2>
                </div>
                <p className={s.sub}>Les quais savent ce qui ne va pas. Cette connaissance n&apos;arrive presque jamais jusqu&apos;à ceux qui décident et financent.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className={s.grid3}>
                <article className={s.card}>
                  <span className={s.cardIcon}><SearchX size={24} color="#004C93" /></span>
                  <h3 className={s.h3}>Les signaux se perdent</h3>
                  <p className={s.p}>Une chambre froide en panne, une pirogue sans nouvelles, un quai rongé par la houle : l&apos;information reste sur la plage.</p>
                </article>
                <article className={s.card}>
                  <span className={s.cardIcon}><Clock3 size={24} color="#004C93" /></span>
                  <h3 className={s.h3}>Le temps coûte cher</h3>
                  <p className={s.p}>Sans froid, sans transport, sans débouché au bon moment, le poisson perd sa valeur et les revenus s&apos;effondrent.</p>
                </article>
                <article className={s.card}>
                  <span className={s.cardIcon}><EyeOff size={24} color="#004C93" /></span>
                  <h3 className={s.h3}>La filière reste invisible</h3>
                  <p className={s.p}>État et partenaires investissent sans données de terrain fiables, à jour et vérifiables, quai par quai.</p>
                </article>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Démo live */}
        <section id="demo" className={`${s.section} ${s.sectionDark}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={`${s.over} ${s.overDark}`}>Essayez maintenant</span>
                  <h2 className={`${s.h2} ${s.h2Dark}`}>Décrivez une situation de quai. Voyez ce que la plateforme comprend.</h2>
                </div>
                <p className={`${s.sub} ${s.subDark}`}>Le même moteur traite un message, un appel retranscrit ou une déclaration au poste de quai. Ici en direct, ce n&apos;est pas une animation.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <LiveDemo />
            </Reveal>
          </div>
        </section>

        {/* Comment ça marche */}
        <section id="fonctionnement" className={`${s.section} ${s.sectionAlt}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={s.over}>Comment ça marche</span>
                  <h2 className={s.h2}>Un signal entre. Une réponse sort.</h2>
                </div>
                <p className={s.sub}>Quel que soit le canal, chaque remontée suit le même chemin, du premier signal au résultat vérifié.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className={s.grid4}>
                <article className={`${s.card} ${s.cardWhite}`}>
                  <span className={s.stepNum}>01</span>
                  <MessageCircle size={28} color="#009BD1" />
                  <h3 className={s.h3}>Signal</h3>
                  <p className={s.p}>Un acteur du quai appelle, passe au poste de quai, prévient son relais ou envoie un message, même vocal, dans sa langue.</p>
                </article>
                <article className={`${s.card} ${s.cardWhite}`}>
                  <span className={s.stepNum}>02</span>
                  <Radar size={28} color="#009BD1" />
                  <h3 className={s.h3}>Qualification</h3>
                  <p className={s.p}>Le Hub comprend, vérifie et classe : quoi, où, quelle urgence, qui est concerné.</p>
                </article>
                <article className={`${s.card} ${s.cardBlue}`}>
                  <span className={`${s.stepNum} ${s.stepNumOnBlue}`}>03</span>
                  <Handshake size={28} color="#9FD6F2" />
                  <h3 className={s.h3}>Action</h3>
                  <p className={`${s.p} ${s.pOnBlue}`}>Alerte aux services compétents, intervention, capacité mobilisée sur le réseau, décision de l&apos;État.</p>
                </article>
                <article className={`${s.card} ${s.cardWhite}`}>
                  <span className={s.stepNum}>04</span>
                  <Waves size={28} color="#009BD1" />
                  <h3 className={s.h3}>Résultat et connaissance</h3>
                  <p className={s.p}>Chaque situation réglée nourrit la vision nationale et fonde des projets à financer.</p>
                </article>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Priorités de l'État */}
        <section id="priorites" className={s.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={s.over}>Au service des priorités nationales</span>
                  <h2 className={s.h2}>Ce que l&apos;État demande, le terrain peut le dire.</h2>
                </div>
                <p className={s.sub}>Relancer la pêche artisanale, protéger les pêcheurs, connaître les infrastructures, rendre le secteur transparent : Mbàmbulaan donne à chaque priorité une remontée continue du terrain.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className={s.grid3}>
                {PRIORITIES.map((p) => (
                  <article key={p.title} className={s.card}>
                    <span className={s.cardIcon}>{p.icon}</span>
                    <h3 className={s.h3}>{p.title}</h3>
                    <p className={s.p}>{p.text}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Produit */}
        <section id="produit" className={s.section} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={s.over}>Le produit</span>
                  <h2 className={s.h2}>Un réseau, trois points d&apos;entrée.</h2>
                </div>
                <p className={s.sub}>Le terrain signale. Le Hub coordonne. L&apos;État voit, décide et investit.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className={s.product}>
                <article className={s.productCard}>
                  <div className={s.productShot} aria-hidden="true">
                    <div className={s.bubbleOut} style={{ fontFamily: "var(--ui)", fontSize: 13, animation: "none" }}>Glace disponible à Mbour, 3 tonnes</div>
                    <div className={s.bubbleIn} style={{ fontFamily: "var(--ui)", fontSize: 13, animation: "none" }}>Merci. Offre enregistrée, je vous préviens dès qu&apos;un besoin correspond.</div>
                  </div>
                  <div className={s.productBody}>
                    <span className={s.over}>Mbàmbulaan Terrain</span>
                    <h3 className={s.h3}>Le quai, par tous les canaux</h3>
                    <p className={s.p}>Appel, relais terrain, poste de quai ou message vocal : chacun signale comme il sait le faire, dans sa langue. Rien à installer, rien à apprendre.</p>
                  </div>
                </article>

                <article className={s.productCard}>
                  <div className={s.productShot} aria-hidden="true">
                    <div className={s.miniRow}><span className={s.miniTime}>05:42</span><span><b>Besoin</b> · glace</span><span className={s.tag} style={{ background: "#E3F4EA", color: "#1A7346" }}>Relié</span></div>
                    <div className={s.miniRow}><span className={s.miniTime}>05:21</span><span><b>Besoin</b> · acheteur</span><span className={s.tag} style={{ background: "#E7F0F8", color: "#004C93" }}>En recherche</span></div>
                    <div className={s.miniRow}><span className={s.miniTime}>04:47</span><span><b>Signal</b> · chambre froide</span><span className={s.tag} style={{ background: "#FBE9E7", color: "#C0362C" }}>Critique</span></div>
                    <div className={s.miniRow}><span className={s.miniTime}>04:30</span><span><b>Besoin</b> · carburant</span><span className={s.tag} style={{ background: "#FFF3DC", color: "#985A00" }}>Vigilance</span></div>
                  </div>
                  <div className={s.productBody}>
                    <span className={s.over}>Mbàmbulaan Hub</span>
                    <h3 className={s.h3}>La tour de contrôle opérationnelle</h3>
                    <p className={s.p}>Les coordinateurs vérifient chaque signal, ouvrent les situations, mobilisent les bons acteurs et suivent chaque dossier jusqu&apos;au résultat.</p>
                  </div>
                </article>

                <article className={s.productCard}>
                  <div className={`${s.productShot} ${s.productShotDark}`} aria-hidden="true">
                    <div className={s.bars}>
                      {DEMO_PIPELINE.map(([label, value]) => (
                        <div key={label} className={s.barRow}>
                          <span>{label}</span>
                          <span className={s.barTrack}><span className={s.barFill} style={{ display: "block", width: `${(value / 30) * 100}%` }} /></span>
                          <span className={s.barNum}>{value}</span>
                        </div>
                      ))}
                      <span style={{ fontSize: 11.5, color: "#AEB9C5" }}>Jeu de démonstration</span>
                    </div>
                  </div>
                  <div className={s.productBody}>
                    <span className={s.over}>Mbàmbulaan État</span>
                    <h3 className={s.h3}>La vision nationale et l&apos;aide à la décision</h3>
                    <p className={s.p}>Atlas du littoral, priorités nationales, infrastructures, programmes et projets à financer : l&apos;État et ses partenaires décident sur des données qui remontent du terrain.</p>
                  </div>
                </article>
              </div>
            </Reveal>
            <div className={s.ctaCenter}>
              <Link href="/connexion" className={`${s.btn} ${s.btnLg} ${s.btnBlue}`}>
                Ouvrir la plateforme de démonstration <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Engagement */}
        <section className={`${s.section} ${s.sectionDark}`}>
          <div className={`${s.wrap} ${s.trustGrid}`}>
            <Reveal>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <span className={`${s.over} ${s.overDark}`}>Notre engagement</span>
                <h2 className={`${s.h2} ${s.h2Dark}`}>Zéro donnée inventée.</h2>
                <p className={`${s.p} ${s.pOnNight}`} style={{ fontSize: 18, maxWidth: 560 }}>
                  Chaque chiffre affiché remonte à un signal réel, daté et traçable. Pas de projection gonflée, pas d&apos;estimation présentée comme un fait. C&apos;est ce qui rend les données de Mbàmbulaan utilisables pour décider.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className={s.trace}>
                {[
                  ["Signal", "appel, relais, poste de quai ou message"],
                  ["Source", "acteur, date, heure"],
                  ["Qualification", "besoin, lieu, moment"],
                  ["Décision", "qui, quand, pourquoi"],
                  ["Résultat", "vérifié"]
                ].map(([key, value], index, all) => (
                  <div key={key} className={s.traceRow}>
                    <div className={s.traceRail}>
                      <span className={s.traceDot} />
                      {index < all.length - 1 && <span className={s.traceLine} />}
                    </div>
                    <div className={s.traceCard}>
                      <span className={s.traceKey}>{key}</span>
                      <span style={index === all.length - 1 ? { color: "#5CCB8F", fontWeight: 600 } : undefined}>{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Acteurs */}
        <section id="acteurs" className={`${s.section} ${s.sectionAlt}`} style={{ scrollMarginTop: 72 }}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.head}>
                <div className={s.headText}>
                  <span className={s.over}>Pour qui</span>
                  <h2 className={s.h2}>Chacun y gagne quelque chose de concret.</h2>
                </div>
                <p className={s.sub}>La pêche artisanale est le point de départ. L&apos;ambition : toute l&apos;économie maritime qui l&apos;entoure.</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className={s.grid3}>
                {GAINS.map((g) => (
                  <article key={g.who} className={`${s.card} ${s.cardWhite}`}>
                    <span className={s.cardIcon}>{g.icon}</span>
                    <h3 className={s.h3}>{g.who}</h3>
                    <p className={s.p}>{g.gain}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA final */}
        <section className={s.section}>
          <div className={s.wrap}>
            <Reveal>
              <div className={s.cta}>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <span className={`${s.over} ${s.overDark}`}>Programme pilote</span>
                  <h2 className={`${s.h2} ${s.h2Dark}`}>Construisons ensemble le premier quai connecté.</h2>
                  <p className={`${s.p} ${s.pOnBlue}`} style={{ fontSize: 17, maxWidth: 560 }}>
                    Nous ouvrons le programme pilote à nos premiers partenaires opérationnels, techniques et financiers. Parlons de votre territoire.
                  </p>
                </div>
                <div className={s.ctaActions}>
                  <Link href="/contact" className={`${s.btn} ${s.btnLg} ${s.btnWhite}`}>Demander une démo</Link>
                  <Link href="/connexion" className={`${s.btn} ${s.btnLg} ${s.btnGhostDark}`}>Accéder à la plateforme</Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.footerTop}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
              <Link href="/" className={s.brand}>Mbàmbulaan</Link>
              <span>Connecter les acteurs. Organiser la filière. Créer de nouvelles opportunités.</span>
            </div>
            <div className={s.footerCols}>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Produit</span>
                <a href="#demo" className={s.footerLink}>Essayer</a>
                <a href="#fonctionnement" className={s.footerLink}>Comment ça marche</a>
                <Link href="/connexion" className={s.footerLink}>Se connecter</Link>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Explorer</span>
                <Link href="/atlas" className={s.footerLink}>Atlas des territoires</Link>
                <Link href="/decouvrir" className={s.footerLink}>Découvrir la filière</Link>
                <Link href="/mbambulaan" className={s.footerLink}>Le programme</Link>
              </div>
              <div className={s.footerCol}>
                <span className={s.footerTitle}>Contact</span>
                <Link href="/contact" className={s.footerLink}>Nous écrire</Link>
                <Link href="/partager" className={s.footerLink}>Partager une information</Link>
              </div>
            </div>
          </div>
          <div className={s.footerBottom}>
            <span>Un produit d&apos;Epic Conseil · Dakar, Sénégal</span>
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
