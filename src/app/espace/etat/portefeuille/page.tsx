import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LaunchProgrammeButton } from "@/components/plateforme/LaunchProgramme";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, Pill, Stat, pf , More } from "@/components/plateforme/ui";
import { PrintButton } from "@/components/plateforme/PrintButton";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, maturityLabels, projectPortfolio } from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const MATURITY_TONE = { a_documenter: "grey", etaye: "neutral", pret: "stable" } as const;

export default async function PortefeuillePage() {
  const ctx = await requireSpace("etat", "/espace/etat/portefeuille");
  const state = await getState();
  const projects = projectPortfolio(state);
  const launched = new Map(state.initiatives.filter((i) => i.portfolioProjectId).map((i) => [i.portfolioProjectId!, i.title]));
  const canLaunch = ctx.session.role === "institution" || ctx.session.role === "administrateur";
  const ready = projects.filter((p) => p.maturity === "pret").length;
  const territories = new Set(projects.flatMap((p) => p.territories));
  const proofs = projects.reduce((sum, p) => sum + p.field, 0);

  return (
    <Shell space="etat" active="portefeuille" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Portefeuille de projets"
          title="Des besoins du terrain aux projets finançables"
          lead="Chaque projet naît de ce que le terrain remonte, avec ses preuves, ses territoires, les partenaires de développement et les entreprises qu'il serait pertinent d'associer. La priorisation se fait avec l'État ; aucun partenaire n'est engagé à ce jour."
          aside={<PrintButton label="Exporter le portefeuille" />}
          takeaway={`${projects.length} projets nés du terrain, dont ${ready} prêts à présenter aux partenaires, appuyés par ${proofs} preuves venues des quais.`}
        />
        <Link href="/espace/etat/opportunites" className={pf.link} style={{ alignSelf: "flex-start" }}>Voir le détail des besoins remontés <ArrowRight size={16} /></Link>
        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Projets identifiés" value={projects.length} detail="Pistes économiques de la note d'octobre 2026" />
          <Stat tone="blue" label="Prêts à instruire avec l'État" value={ready} detail="Preuves suffisantes sur au moins 3 territoires" />
          <Stat label="Preuves venues du terrain" value={proofs} detail="Signaux, messages et demandes rattachés" />
          <Stat label="Territoires concernés" value={territories.size} detail={`sur ${state.territories.length} suivis`} />
        </div>

        {projects.map((project) => (
          <Card
            key={project.id}
            title={project.title}
            sub={project.territories.length ? `Territoires : ${project.territories.join(", ")}` : "Territoires à préciser"}
            action={<Pill tone={MATURITY_TONE[project.maturity]}>{maturityLabels[project.maturity]}</Pill>}
          >
            <div className={`${pf.grid} ${pf.g3}`}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className={pf.over}>Le problème</span>
                <span style={{ font: "400 14.5px/22px var(--font-ui)" }}>{project.today}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className={pf.over}>Ce que le projet financerait</span>
                <span style={{ font: "400 14.5px/22px var(--font-ui)" }}>{project.tomorrow}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className={pf.over}>Budget</span>
                <span style={{ font: "400 14.5px/22px var(--font-ui)" }}>À estimer avec l&apos;État et les porteurs locaux, lors de l&apos;étude d&apos;opportunité.</span>
              </div>
            </div>
            <More label="Preuves, terrain, partenaires">
            <div className={`${pf.split} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className={pf.statLabel}>Les preuves</span>
                <div className={pf.list}>
                  {project.evidence.map((e) => (
                    <div key={e.label} className={pf.item} style={{ padding: "8px 0" }}>
                      <span className={pf.itemBody}><span className={pf.small} style={{ color: "#042442" }}>{e.label}{e.structural ? " (contexte)" : ""}</span></span>
                      <span style={{ font: "700 16px var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{e.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className={pf.statLabel}>Ce que dit le terrain</span>
                {project.examples.length === 0 ? (
                  <span className={pf.small}>Pas encore de message rattaché.</span>
                ) : (
                  <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                    {project.examples.map((ex) => <li key={ex} style={{ font: "400 13.5px/20px var(--font-ui)" }}>{ex}</li>)}
                  </ul>
                )}
                <span className={pf.statLabel} style={{ marginTop: 8 }}>Partenaires à approcher</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {project.partners.map((p) => <Pill key={p} tone="grey">{p}</Pill>)}
                </div>
                <span className={pf.statLabel} style={{ marginTop: 8 }}>Entreprises à associer</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {project.companies.map((c) => <span key={c} style={{ padding: "4px 10px", borderRadius: 999, background: "#F6F6F6", border: "1px solid #DCE3EA", font: "600 12.5px/18px var(--font-ui)", color: "#042442" }}>{c}</span>)}
                </div>
                <span className={pf.small}>Cibles possibles selon leurs domaines d&apos;intervention habituels (financement, RSE, marchés). Aucun contact ni engagement à ce jour.</span>
              </div>
            </div>
            </More>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", paddingTop: 14, borderTop: "1px solid #DCE3EA" }}>
              {launched.get(project.id) ? (
                <Link href="/espace/etat/programmes" className={pf.link}>Programme en cadrage : {launched.get(project.id)} <ArrowRight size={16} /></Link>
              ) : project.maturity === "a_documenter" ? (
                <span className={pf.small}>À documenter davantage avant de lancer un programme.</span>
              ) : canLaunch ? (
                <LaunchProgrammeButton projectId={project.id} />
              ) : (
                <span className={pf.small}>Le lancement d&apos;un programme est réservé à l&apos;État.</span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
