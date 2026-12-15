import { Shell } from "@/components/plateforme/Shell";
import { Bar, Card, PageHead, Pill, Stat, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import Link from "next/link";
import { decisionQueue, formatFcfa, initiativeStatusLabels, programmeViews } from "@/domain/plateforme";
import { isBeta } from "@/server/platform-mode";

export const dynamic = "force-dynamic";

const STATUS_TONE = { cadrage: "grey", financee: "neutral", execution: "stable", terminee: "stable" } as const;

export default async function ProgrammesPage() {
  const ctx = await requireSpace("etat", "/espace/etat/programmes");
  const state = await getState();
  const programmes = programmeViews(state);
  const budget = programmes.reduce((s, p) => s + (p.budgetFcfa ?? 0), 0);
  const confirmed = programmes.reduce((s, p) => s + p.funding.confirmed, 0);
  const instruction = programmes.reduce((s, p) => s + p.funding.instruction, 0);
  const toMobilize = programmes.reduce((s, p) => s + p.funding.toMobilize, 0);

  return (
    <Shell space="etat" active="programmes" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Suivi des programmes"
          title="Des situations du terrain aux programmes financés"
          lead={`Chaque programme garde le lien avec les situations qui l'ont fait naître, son budget, ses financements et ses indicateurs. ${isBeta() ? "Les montants sont ceux saisis lors de l'instruction." : "Les montants sont ceux du jeu de démonstration."}`}
          takeaway={`${programmes.length} programmes pour ${formatFcfa(budget)} ; ${formatFcfa(toMobilize)} restent à mobiliser auprès des partenaires.`}
        />

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Programmes" value={programmes.length} detail={`${programmes.filter((p) => p.status === "execution").length} en exécution · ${programmes.filter((p) => p.status === "cadrage").length} en cadrage`} />
          <Stat label="Budget chiffré" value={formatFcfa(budget)} detail={`${programmes.filter((p) => p.budgetFcfa === null).length} programme(s) à estimer`} />
          <Stat tone="blue" label="Financements confirmés" value={formatFcfa(confirmed)} detail={budget ? `${Math.round((confirmed / budget) * 100)} % du budget chiffré` : undefined} />
          <Stat label="En instruction ou à mobiliser" value={formatFcfa(instruction + toMobilize)} detail={`${formatFcfa(instruction)} en instruction`} />
        </div>

        {programmes.length === 0 && (
          <div className={pf.empty}>
            Aucun programme pour l&apos;instant. Les programmes naîtront des projets du portefeuille, une fois instruits avec l&apos;État.{" "}
            <Link href="/espace/etat/portefeuille" className={pf.link}>Voir les projets à financer</Link>
          </div>
        )}
        <div className={`${pf.grid} ${pf.g2}`}>
          {programmes.map((p) => {
            const funded = p.funding.confirmed + p.funding.instruction + p.funding.toMobilize;
            return (
              <Card key={p.id} title={p.title} sub={p.territories.join(" · ")} action={<Pill tone={STATUS_TONE[p.status]}>{initiativeStatusLabels[p.status]}</Pill>}>
                <p className={pf.small} style={{ color: "#042442", margin: 0, fontSize: 14, lineHeight: "21px" }}>{p.objective}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <span className={pf.statLabel}>Budget</span>
                    <span style={{ font: "700 16px var(--font-sans)" }}>{p.budgetFcfa !== null ? formatFcfa(p.budgetFcfa) : "À estimer"}</span>
                  </div>
                  {p.budgetFcfa !== null && funded > 0 && (
                    <>
                      <div className="" style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", background: "#E7F0F8" }} role="img" aria-label="Répartition des financements">
                        <span style={{ display: "block", width: `${(p.funding.confirmed / p.budgetFcfa) * 100}%`, background: "#004C93" }} />
                        <span style={{ display: "block", width: `${(p.funding.instruction / p.budgetFcfa) * 100}%`, background: "#009BD1" }} />
                        <span style={{ display: "block", width: `${(p.funding.toMobilize / p.budgetFcfa) * 100}%`, background: "#9FD6F2" }} />
                      </div>
                      <span className={pf.small}>
                        Confirmé {formatFcfa(p.funding.confirmed)} · En instruction {formatFcfa(p.funding.instruction)} · À mobiliser {formatFcfa(p.funding.toMobilize)}
                      </span>
                    </>
                  )}
                </div>
                {p.indicators.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <span className={pf.statLabel}>Indicateurs</span>
                    {p.indicators.map((ind) => (
                      <div key={ind.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <span className={pf.small} style={{ color: "#042442" }}>{ind.label}</span>
                          <span className={pf.small} style={{ color: "#042442", fontWeight: 600, whiteSpace: "nowrap" }}>{ind.current} / {ind.target} {ind.unit}</span>
                        </div>
                        {ind.progress !== null && <Bar ratio={ind.progress} tone="sky" />}
                      </div>
                    ))}
                  </div>
                )}
                <span className={pf.small}>{p.situations} situation{p.situations > 1 ? "s" : ""} d&apos;origine · {p.results} résultat{p.results > 1 ? "s" : ""} documenté{p.results > 1 ? "s" : ""}</span>
              </Card>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
