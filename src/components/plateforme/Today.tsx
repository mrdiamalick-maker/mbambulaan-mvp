import Link from "next/link";
import { ArrowRight } from "lucide-react";

// « Aujourd'hui, ce qui compte » : trois points au plus, calculés, en tête
// de chaque espace. Le produit dit lui-même ce qui mérite l'attention.
export interface TodayItem { text: string; href?: string; cta?: string; tone?: "red" | "blue" | "green" }

const DOT: Record<NonNullable<TodayItem["tone"]>, string> = { red: "#C62828", blue: "#009BD1", green: "#1A7346" };

export function Today({ items }: { items: TodayItem[] }) {
  const shown = items.filter(Boolean).slice(0, 3);
  if (!shown.length) return null;
  return (
    <section aria-label="Aujourd'hui, ce qui compte" style={{ background: "#042442", color: "#fff", borderRadius: 18, padding: "18px 22px", display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ font: "600 12.5px var(--font-ui)", letterSpacing: "0.06em", textTransform: "uppercase", color: "#9fd8f0" }}>Aujourd&apos;hui, ce qui compte</span>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {shown.map((item) => (
          <li key={item.text} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 14px", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "flex-start", gap: 10, font: "600 16.5px/1.4 var(--font-display, Poppins)" }}>
              <i aria-hidden="true" style={{ flex: "none", width: 10, height: 10, borderRadius: 5, marginTop: 8, background: DOT[item.tone ?? "blue"] }} />
              {item.text}
            </span>
            {item.href && <Link href={item.href} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#fff", background: "rgba(255,255,255,0.12)", borderRadius: 999, padding: "8px 14px", font: "600 14px var(--font-ui)", textDecoration: "none" }}>{item.cta ?? "Voir"} <ArrowRight size={15} /></Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}
