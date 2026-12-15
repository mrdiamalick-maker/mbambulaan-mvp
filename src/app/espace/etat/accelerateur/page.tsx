import Link from "next/link";
import { ArrowRight, ClipboardCheck, Database, FileStack, GraduationCap, Map as MapIcon, Megaphone } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf, PhotoBand } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, maturityLabels, projectPortfolio } from "@/domain/plateforme";
import { voices } from "@/domain/plateforme-analytics";
import a from "./accelerateur.module.css";

export const dynamic = "force-dynamic";

// Mbàmbulaan Accélérateur : des signaux du terrain aux opportunités, aux
// projets et aux programmes ; puis les pistes de développement proposées
// par l'équipe et l'accompagnement que l'équipe offre à l'État. Mbàmbulaan
// identifie les opportunités ; la priorisation se fait avec l'État.

const PISTES = [
  { title: "Jumeau numérique du littoral", text: "Une réplique vivante des quais, des équipements et des flux, pour simuler un investissement avant de le décider.", who: "État, partenaires" },
  { title: "Plateforme de données de la filière", text: "Les données de la pêche réunies, fiables et partagées, avec l'IA pour comprendre les messages et repérer les tendances.", who: "Ministère, recherche, partenaires" },
  { title: "Infrastructures de quai et froid solaire", text: "Quais, fabriques de glace et chambres froides à la bonne échelle, là où le terrain en montre le besoin.", who: "Pêcheurs, mareyeurs" },
  { title: "Connexion aux ports de Dakar et de Ndayane", text: "Relier la pêche artisanale aux grands ports : logistique, débouchés, valeur ajoutée.", who: "Mareyeurs, transporteurs, exportateurs" },
  { title: "Économie circulaire et solidaire", text: "Valoriser les coproduits, renforcer les groupements de femmes et de jeunes, partager la valeur créée.", who: "Femmes transformatrices, jeunes, GIE" },
  { title: "Solutions à petite échelle", text: "Des équipements et des services pensés pour la pêche artisanale, testés quai par quai avant d'être étendus.", who: "Communautés de pêcheurs" }
];

const CONSEIL = [
  { icon: ClipboardCheck, title: "Pilotage de programmes", text: "Gouvernance, suivi des engagements et tableaux de bord : un appui au ministère et à sa Delivery Unit." },
  { icon: FileStack, title: "Montage de projets finançables", text: "Des dossiers prêts pour les partenaires : besoin prouvé, cadre de résultats, budget, suivi." },
  { icon: MapIcon, title: "Études et cartographie", text: "Infrastructures, filières, quais : des diagnostics fondés sur le terrain." },
  { icon: Database, title: "Données et transformation numérique", text: "Architecture de données, jumeau numérique, IA : des outils au service de la décision publique." },
  { icon: GraduationCap, title: "Formation", text: "Relais terrain, agents et organisations professionnelles, formés aux outils et aux méthodes." },
  { icon: Megaphone, title: "Concertation nationale", text: "Proposition : un Forum national de la pêche artisanale et de l'économie maritime pour lancer le programme." }
];

export default async function AccelerateurPage() {
  const ctx = await requireSpace("etat", "/espace/etat/accelerateur");
  const state = await getState();
  const portfolio = projectPortfolio(state);
  const documented = portfolio.filter((p) => p.maturity !== "a_documenter");
  const programmes = state.initiatives ?? [];
  const launched = programmes.filter((i) => i.status !== "terminee");
  const steps = [
    { value: voices(state).length, label: "Remontées du terrain", text: "Ce que les quais signalent, tous canaux confondus." },
    { value: portfolio.length, label: "Opportunités repérées", text: "Des besoins récurrents qui appellent une réponse économique." },
    { value: documented.length, label: "Projets étayés", text: "Des projets prouvés par le terrain, prêts à présenter." },
    { value: launched.length, label: "Programmes en cours", text: "Cadrés, financés ou en exécution, suivis dans la plateforme." }
  ];

  return (
    <Shell space="etat" active="accelerateur" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan · Accélérateur et conseil"
          title="Plus qu'une plateforme : un accélérateur d'opportunités"
          lead="Mbàmbulaan ne se contente pas d'observer. L'équipe repère les opportunités économiques dans ce que le terrain remonte, les transforme en projets, accompagne ceux qui les portent et appuie l'État dans le pilotage. Mbàmbulaan identifie ; la priorisation se fait avec l'État."
          takeaway="Mbàmbulaan transforme ce que le terrain signale en opportunités économiques, puis en projets finançables."
        />
        <PhotoBand src="/images/photos/port-connexion.jpg" alt="Des pirogues au premier plan, un grand port de commerce au loin" title="Relier la pêche artisanale aux ports, aux marchés et aux investisseurs." text="Mbàmbulaan identifie les opportunités ; la priorisation se fait avec l'État." />

        <ol className={a.pipe} aria-label="Du signal au programme">
          {steps.map((step, i) => (
            <li key={step.label} className={`${a.stage} ${i === steps.length - 1 ? a.stageLast : ""}`}>
              <b>{step.value}</b>
              <span className={a.stageLabel}>{step.label}</span>
              <span className={a.stageText}>{step.text}</span>
            </li>
          ))}
        </ol>

        <section className={a.block}>
          <div className={a.blockHead}>
            <h2 className={a.h2}>Opportunités repérées par le terrain</h2>
            <Link href="/espace/etat/portefeuille" className={pf.link}>Voir les projets à financer <ArrowRight size={16} /></Link>
          </div>
          <div className={a.opps}>
            {portfolio.map((p) => (
              <article key={p.id} className={a.opp}>
                <span className={`${a.badge} ${p.maturity === "pret" ? a.badgeOn : ""}`}>{maturityLabels[p.maturity]}</span>
                <h3 className={a.h3}>{p.title}</h3>
                <p className={a.text}>{p.tomorrow}</p>
                {p.territories.length > 0 && <span className={a.meta}>{p.territories.slice(0, 3).join(" · ")}</span>}
              </article>
            ))}
          </div>
        </section>

        <section className={a.block}>
          <div className={a.blockHead}>
            <h2 className={a.h2}>Pistes de développement de l&apos;économie bleue</h2>
            <span className={a.note}>Proposées par l&apos;équipe Mbàmbulaan, à prioriser avec l&apos;État</span>
          </div>
          <div className={a.pistes}>
            {PISTES.map((p) => (
              <article key={p.title} className={a.piste}>
                <h3 className={a.h3}>{p.title}</h3>
                <p className={a.text}>{p.text}</p>
                <span className={a.meta}>Pour : {p.who}</span>
              </article>
            ))}
          </div>
        </section>

        <section className={a.conseil}>
          <div className={a.conseilHead}>
            <span className={a.over}>Accompagnement de l&apos;État</span>
            <h2 className={a.h2Dark}>Une équipe qui conseille, pas seulement un outil</h2>
            <p className={a.lead}>Mbàmbulaan est porté par Epic Conseil, une société sénégalaise. Au-delà de la plateforme, l&apos;équipe met son expertise au service de l&apos;État et de ses partenaires.</p>
          </div>
          <div className={a.services}>
            {CONSEIL.map((c) => {
              const Icon = c.icon;
              return (
                <article key={c.title} className={a.service}>
                  <span className={a.icon}><Icon size={20} /></span>
                  <h3 className={a.serviceTitle}>{c.title}</h3>
                  <p className={a.serviceText}>{c.text}</p>
                </article>
              );
            })}
          </div>
          <Link href="/contact" className={a.cta}>Parler d&apos;un besoin d&apos;accompagnement <ArrowRight size={16} /></Link>
        </section>
      </div>
    </Shell>
  );
}
