import Link from "next/link";
import { Shell } from "@/components/plateforme/Shell";
import { Bar, Card, PageHead, Pill, Stat, pf } from "@/components/plateforme/ui";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import {
  STALE_AFTER_DAYS,
  decisionQueue,
  infrastructureRows,
  infrastructureStatusLabels,
  infrastructureTotals,
  infrastructureTypeLabels
} from "@/domain/plateforme";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "difficulte", label: "En difficulté" },
  { key: "tous", label: "Tous" },
  ...Object.entries(infrastructureTypeLabels)
    .filter(([key]) => ["fabrique_glace", "chambre_froide", "transport", "balance"].includes(key))
    .map(([key, label]) => ({ key, label }))
];

export default async function InfrastructuresPage({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const { filtre = "difficulte" } = await searchParams;
  const ctx = await requireSpace("etat", "/espace/etat/infrastructures");
  const state = await getState();
  const rows = infrastructureRows(state);
  const totals = infrastructureTotals(rows);
  const shown = rows.filter((r) => (filtre === "tous" ? true : filtre === "difficulte" ? r.status !== "operationnelle" : r.typeKey === filtre));

  const lost = new Map<string, { label: string; lost: number; total: number; unit: string }>();
  for (const infra of state.infrastructures) {
    if (infra.theoreticalCapacity <= 0) continue;
    const entry = lost.get(infra.type) ?? { label: infrastructureTypeLabels[infra.type], lost: 0, total: 0, unit: infra.unit };
    entry.lost += Math.max(0, infra.theoreticalCapacity - infra.availableCapacity);
    entry.total += infra.theoreticalCapacity;
    lost.set(infra.type, entry);
  }

  return (
    <Shell space="etat" active="infrastructures" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Infrastructures du littoral"
          title="Froid, glace, pesée, transport : ce qui tient et ce qui lâche"
          lead="L'état de chaque équipement, la capacité réellement disponible, et depuis quand l'information n'a pas été mise à jour. C'est la base pour prévenir les pannes et prioriser les investissements."
          takeaway={`${totals.indisponible} équipements à l'arrêt et ${totals.fragile} fragiles sur ${totals.total} suivis : chaque panne de froid, c'est du poisson perdu.`}
        />

        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Équipements suivis" value={totals.total} detail={`${totals.byType.length} familles d'équipements`} />
          <Stat label="Fragiles" value={totals.fragile} detail="Fonctionnent, mais avec une capacité réduite" />
          <Stat tone="blue" label="À l'arrêt" value={totals.indisponible} detail="Aucune capacité disponible" />
          <Stat label="Informations à actualiser" value={totals.stale} detail={`Sans mise à jour depuis plus de ${STALE_AFTER_DAYS} jours`} />
        </div>

        <Card title="Capacité perdue par famille d'équipements" sub="Écart entre la capacité théorique et la capacité disponible déclarée.">
          <div className={`${pf.grid} ${pf.g4}`}>
            {[...lost.values()].map((entry) => (
              <div key={entry.label} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className={pf.statLabel}>{entry.label}</span>
                <span style={{ font: "700 22px/28px var(--font-sans)" }}>{Math.round((entry.lost / entry.total) * 100)} %</span>
                <Bar ratio={entry.lost / entry.total} />
                <span className={pf.small}>{entry.lost.toLocaleString("fr-FR")} sur {entry.total.toLocaleString("fr-FR")} {entry.unit} indisponibles</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Registre des équipements" sub={`${shown.length} équipement${shown.length > 1 ? "s" : ""} affiché${shown.length > 1 ? "s" : ""}`}>
          <nav className={pf.tabs} aria-label="Filtrer les équipements">
            {FILTERS.map((f) => (
              <Link key={f.key} href={`/espace/etat/infrastructures?filtre=${f.key}`} className={`${pf.tab} ${filtre === f.key ? pf.tabOn : ""}`} aria-current={filtre === f.key ? "page" : undefined}>
                {f.label}
              </Link>
            ))}
          </nav>
          <div className={pf.tableBox}>
            <table className={pf.table}>
              <thead>
                <tr><th>Équipement</th><th>Territoire</th><th>État</th><th>Capacité disponible</th><th className={pf.num}>Dernière information</th></tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.id}>
                    <td><span style={{ fontWeight: 600 }}>{row.name}</span><div className={pf.small}>{row.type}</div></td>
                    <td><Link href={`/espace/etat/territoires/${row.territoryId}`} className={pf.rowLink}>{row.territory}</Link></td>
                    <td><Pill tone={row.status === "operationnelle" ? "stable" : row.status === "fragile" ? "vigilance" : "critique"}>{infrastructureStatusLabels[row.status]}</Pill></td>
                    <td style={{ minWidth: 180 }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <span>{row.capacityLabel}</span>
                        {row.capacityRatio !== null && <Bar ratio={row.capacityRatio} />}
                      </div>
                    </td>
                    <td className={pf.num}>{row.stale ? <Pill tone="grey">il y a {row.ageDays} j</Pill> : `il y a ${row.ageDays} j`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={pf.note}>Âge de l&apos;information calculé à la date de référence du jeu de données. Les dates d&apos;installation et l&apos;historique de maintenance seront collectés pendant le pilote : ils permettront de suivre le vieillissement des équipements.</p>
        </Card>
      </div>
    </Shell>
  );
}
