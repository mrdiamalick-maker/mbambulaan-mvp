import Link from "next/link";
import { site as s } from "./SitePage";

// « Agir pour un quai » : une seule entrée, deux volets.
export function AgirTabs({ on }: { on: "services" | "soutenir" }) {
  const item = (key: "services" | "soutenir", href: string, label: string) => (
    <Link href={href} aria-current={on === key ? "page" : undefined} style={{ padding: "10px 18px", borderRadius: 999, textDecoration: "none", fontWeight: 600, fontSize: 15, border: "1.5px solid #DCE3EA", background: on === key ? "#042442" : "#fff", color: on === key ? "#fff" : "#042442" }}>{label}</Link>
  );
  return (
    <div className={s.wrap} style={{ paddingTop: 24 }}>
      <nav aria-label="Agir pour un quai" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {item("soutenir", "/soutenir", "Cagnottes et ateliers")}
        {item("services", "/filiere", "Visites, produits, parrainages")}
      </nav>
    </div>
  );
}
