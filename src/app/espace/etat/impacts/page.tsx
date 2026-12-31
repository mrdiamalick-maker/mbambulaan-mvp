import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, LifeBuoy, Waves, Fish, HandHeart, Scale } from "lucide-react";
import type { ReactNode } from "react";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf , More } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue } from "@/domain/plateforme";
import { impactViews } from "@/domain/plateforme-analytics";
import { isBeta } from "@/server/platform-mode";
import { Cercle, Gains, Sources } from "@/components/launch/Modele";
import { listServiceOrders } from "@/server/services-repository";
import { impactSummary } from "@/domain/services";
import i from "./impacts.module.css";

export const dynamic = "force-dynamic";

const ICONS: Record<string, ReactNode> = {
  emploi: <BriefcaseBusiness size={22} />,
  securite: <LifeBuoy size={22} />,
  climat: <Waves size={22} />,
  economie_bleue: <Fish size={22} />,
  femmes: <HandHeart size={22} />,
  gouvernance: <Scale size={22} />
};

const WHY = [
  { value: "+42 %", label: "de ressources extérieures dans le budget 2027 du ministère des Pêches : l'État compte sur ses partenaires.", source: "Budget 2027, ministère des Pêches et de l'Économie maritime" },
  { value: "Priorité", label: "présidentielle : l'économie bleue, avec la protection de l'environnement, le progrès économique et le partage des revenus.", source: "Présidence de la République, mai 2026" },
  { value: "100 %", label: "traçable : chaque franc investi se relie à des signaux, des décisions et des résultats sur les quais.", source: "Principe du programme" }
];

const FRAMEWORK = [
  { indicator: "Signaux reçus et qualifiés, par quai et par thème", source: "Plateforme, en continu" },
  { indicator: "Délai entre le signal et le règlement", source: "Plateforme, en continu" },
  { indicator: "Équipements de froid en service", source: "Registre des équipements, mise à jour par les relais" },
  { indicator: "Emplois de relais et d'opérateurs créés", source: "Programme, trimestriel" },
  { indicator: "Part de femmes parmi les acteurs suivis", source: "Plateforme, trimestriel" },
  { indicator: "Acteurs prévenus de l'issue de leur signal", source: "Plateforme, en continu" }
];

export default async function ImpactsPage() {
  const ctx = await requireSpace("etat", "/espace/etat/impacts");
  const state = await getState();
  const views = impactViews(state);
  let svc = impactSummary([]);
  try {
    svc = impactSummary(await listServiceOrders());
  } catch {
    svc = impactSummary([]);
  }

  return (
    <Shell space="etat" active="impacts" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan État · Impacts et financements"
          title="Un programme qui se finance par ses impacts"
          lead="Emploi des jeunes, sécurité en mer, climat, économie bleue, inclusion des femmes, transparence : ce que Mbàmbulaan change sur le littoral, mesuré en continu, et ce que les partenaires peuvent financer."
          takeaway="Chaque franc investi dans Mbàmbulaan se relie à des emplois, des vies protégées, du poisson sauvé et des décisions tracées."
        />

        <section className={i.why} aria-label="Pourquoi maintenant">
          {WHY.map((w) => (
            <div key={w.value} className={i.whyItem}>
              <b>{w.value}</b>
              <p>{w.label}</p>
              <small>{w.source}</small>
            </div>
          ))}
        </section>

        <section className={pf.card} style={{ borderRadius: 16, padding: "18px 22px", display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }} aria-labelledby="services-titre">
          <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className={pf.over}>Services à impact · ce qui revient aux quais</span>
            <span id="services-titre" style={{ font: "600 18px/1.4 var(--font-display, Poppins)", color: "#042442" }}>{svc.asked} demande{svc.asked > 1 ? "s" : ""} · {svc.done} réalisée{svc.done > 1 ? "s" : ""} · {svc.toQuai.toLocaleString("fr-FR")} FCFA revenus aux quais</span>
            {svc.quais.length > 0 && <span style={{ font: "500 14px/1.5 var(--font-ui)", color: "#042442" }}>{svc.quais.map((q) => `${q.quai} : ${q.toQuai.toLocaleString("fr-FR")} FCFA`).join(" · ")}</span>}
            {svc.simulated && <span className={pf.small}>Données simulées : une projection réaliste, pas des résultats réels.</span>}
          </span>
          <Link href="/filiere" className={`${pf.btn} ${pf.btnLine}`}>Voir les services <ArrowRight size={16} /></Link>
        </section>

        <More label="Le modèle de financement">
        <section className={i.frame} aria-labelledby="modele-titre">
          <div className={i.frameHead}>
            <h2 id="modele-titre" className={i.frameTitle}>Le modèle : une fabrique de projets finançables</h2>
            <p className={i.frameLead}>Les partenaires de l&apos;État financent déjà la filière et cherchent des projets prêts. Mbàmbulaan les fait naître du terrain, les fait prioriser par l&apos;État et les suit jusqu&apos;au résultat.</p>
          </div>
          <Cercle />
          <Sources />
          <p className={i.frameLead}>Ce sont des pistes de financement à approcher avec l&apos;État ; aucun partenaire n&apos;est engagé à ce jour.</p>
          <h3 className={i.frameTitle} style={{ fontSize: 18 }}>Ce que chacun y gagne</h3>
          <Gains />
        </section>
        </More>

        <div className={i.grid}>
          {views.map((v) => (
            <article key={v.key} className={i.card}>
              <header className={i.head}>
                <span className={i.icon} aria-hidden="true">{ICONS[v.key]}</span>
                <h2 className={i.title}>{v.title}</h2>
              </header>
              <p className={i.text}>{v.why}</p>
              <small className={i.source}>Source : {v.source}</small>
              <div className={i.figures}>
                {v.indicators.map((ind) => (
                  <div key={ind.label}><b>{ind.value}</b><span>{ind.label}</span></div>
                ))}
              </div>
              <p className={i.levers}><span>Financements à mobiliser</span>{v.levers}</p>
            </article>
          ))}
        </div>

        <More label="Le cadre de résultats du pilote">
        <section className={i.frame}>
          <div className={i.frameHead}>
            <h2 className={i.frameTitle}>Cadre de résultats du pilote</h2>
            <p className={i.frameLead}>Les indicateurs que suivront l&apos;État et les partenaires. Les valeurs de départ et les cibles se fixent avec eux au lancement du pilote.</p>
          </div>
          <div className={i.tableBox}>
            <table className={i.table}>
              <thead><tr><th>Indicateur</th><th>Source et fréquence</th></tr></thead>
              <tbody>
                {FRAMEWORK.map((f) => (
                  <tr key={f.indicator}><td>{f.indicator}</td><td>{f.source}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        </More>

        <div className={i.foot}>
          <span>{isBeta() ? "Indicateurs calculés sur les données du pilote." : "Indicateurs calculés sur les données de démonstration. Aucun partenaire n'est engagé à ce stade."}</span>
          <span className={i.links}>
            <Link href="/espace/etat/portefeuille" className={pf.link}>Projets à financer <ArrowRight size={16} /></Link>
            <Link href="/espace/etat/note" className={pf.link}>Note de situation <ArrowRight size={16} /></Link>
          </span>
        </div>
      </div>
    </Shell>
  );
}
