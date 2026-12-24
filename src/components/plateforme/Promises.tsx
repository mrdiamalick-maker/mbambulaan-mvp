import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PROMISES } from "@/components/site/pour-vous";
import s from "./pf.module.css";

// Les engagements de Mbàmbulaan envers les gens du quai, rappelés dans
// l'espace Terrain : c'est d'eux que dépend la confiance, donc le signal.
export function Promises() {
  return (
    <section className={s.card}>
      <span className={s.over}>Nos engagements envers les gens du quai</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px" }}>
        {PROMISES.map((p) => (
          <span key={p.title} title={p.text} style={{ display: "inline-flex", gap: 6, alignItems: "center", font: "600 14.5px/1.4 var(--font-ui)", color: "#004c93" }}>
            <CheckCircle2 size={16} /> {p.title}
          </span>
        ))}
      </div>
      <Link href="/pour-vous" className={s.link}>Ce que Mbàmbulaan apporte à chacun</Link>
    </section>
  );
}
