import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileStack, GraduationCap, Map as MapIcon, Megaphone } from "lucide-react";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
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
  { title: "Glace et froid solaires", text: "Des fabriques de glace et chambres froides alimentées au solaire sur les quais mal desservis.", who: "Pêcheurs, mareyeurs" },
  { title: "Transformation modernisée", text: "Des aires de transformation équipées et salubres, gérées par les groupements de femmes.", who: "Femmes transformatrices" },
  { title: "Transport frigorifique mutualisé", text: "Acheminer le poisson frais vers les marchés de l'intérieur sans rupture du froid.", who: "Mareyeurs, transporteurs" },
  { title: "Valorisation des coproduits", text: "Écailles, têtes, viscères : des produits à valeur ajoutée plutôt que des déchets.", who: "Jeunes entrepreneurs, GIE" },
  { title: "Aquaculture et algues", text: "Diversifier les revenus du littoral et réduire la pression sur la ressource.", who: "Jeunes, coopératives" },
  { title: "Tourisme côtier", text: "Faire des villages de pêcheurs et de leur patrimoine une source de revenus.", who: "Communautés, collectivités" }
];

const CONSEIL = [
  { icon: ClipboardCheck, title: "Pilotage de programmes", text: "Gouvernance, suivi des engagements et tableaux de bord : un appui au ministère et à sa Delivery Unit." },
  { icon: FileStack, title: "Montage de projets finançables", text: "Des dossiers prêts pour les partenaires : besoin prouvé, cadre de résultats, budget, suivi." },
  { icon: MapIcon, title: "Études et cartographie", text: "Infrastructures, filières, quais : des diagnostics fondés sur le terrain." },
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
        />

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
