import Link from "next/link";
import { site as s } from "./SitePage";

// « Agir pour un quai » : trois portes, et le mode d'emploi à part.
export const AGIR_DOORS = [
  { key: "activites", href: "/soutenir/activites", icon: "🚣🏾", title: "Vivre le quai", text: "Activités et événements : découvrir un quai, venir en groupe, apprendre avec ceux qui y travaillent.", cta: "Voir les activités" },
  { key: "cagnottes", href: "/soutenir/cagnottes", icon: "🛠️", title: "Soutenir un quai", text: "Financer du matériel utile, sans intérêt, parrainer un quai, jumeler deux quais.", cta: "Voir les cagnottes" },
  { key: "produits", href: "/soutenir/produits", icon: "🐟", title: "Acheter au quai", text: "Les produits des femmes transformatrices, au juste prix, quai par quai.", cta: "Voir les produits" }
] as const;

export type AgirKey = (typeof AGIR_DOORS)[number]["key"] | "services";

export function AgirTabs({ on }: { on: AgirKey }) {
  const item = (key: AgirKey, href: string, label: string) => (
    <Link key={key} href={href} aria-current={on === key ? "page" : undefined} style={{ padding: "10px 16px", borderRadius: 999, textDecoration: "none", fontWeight: 600, fontSize: 15, border: "1.5px solid #DCE3EA", background: on === key ? "#042442" : "#fff", color: on === key ? "#fff" : "#042442" }}>{label}</Link>
  );
  return (
    <div className={s.wrap} style={{ paddingTop: 24 }}>
      <nav aria-label="Agir pour un quai" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        {AGIR_DOORS.map((d) => item(d.key, d.href, d.title))}
        <Link href="/filiere" aria-current={on === "services" ? "page" : undefined} style={{ marginLeft: 4, fontSize: 14.5, fontWeight: 600, color: on === "services" ? "#042442" : "#004C93" }}>Comment ça marche</Link>
      </nav>
    </div>
  );
}
