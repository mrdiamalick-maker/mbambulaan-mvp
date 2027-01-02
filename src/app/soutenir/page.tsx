import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { AGIR_DOORS } from "@/components/site/AgirTabs";
import { fcfa, mergeAppuis } from "@/domain/appuis";
import { getState } from "@/server/repository";
import m from "@/components/musee/musee.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Agir pour un quai · Mbàmbulaan", description: "Vivre le quai, soutenir un quai, acheter au quai : chaque geste apporte un revenu au quai." };

// Agir pour un quai : trois portes, rien de plus. Chaque geste apporte un
// revenu au quai, et fait vivre Mbàmbulaan.
export default async function AgirPage() {
  const { cagnottes, events } = mergeAppuis((await getState()).appuis);
  const facts: Record<string, string> = {
    activites: `${events.length} activités et événements au programme`,
    cagnottes: `${cagnottes.length} cagnottes · ${fcfa(cagnottes.reduce((n, c) => n + c.collected, 0))} réunis`,
    produits: "Poisson séché, fumé, kéthiakh, coquillages"
  };
  return (
    <SitePage>
      <SiteHero over="Agir pour un quai" title="Trois façons d'agir pour un quai." lead="Le poisson se fait rare. Chaque activité, chaque cagnotte, chaque achat apporte un revenu au quai, et une part lui revient toujours. Choisissez votre porte." />
      <section className={s.section} style={{ paddingTop: 32 }}>
        <div className={s.wrap} style={{ display: "grid", gap: 16 }}>
          {AGIR_DOORS.map((d) => (
            <Link key={d.key} href={d.href} className={m.room} style={{ gridTemplateColumns: "96px minmax(0, 1fr)" }}>
              <div style={{ display: "grid", placeItems: "center", fontSize: 44, background: "#E8F4FB" }} aria-hidden="true">{d.icon}</div>
              <div className={m.roomBody}>
                <h2 className={m.roomName}>{d.title}</h2>
                <p className={m.roomTag}>{d.text}</p>
                <span className={m.roomMeta}>{facts[d.key]}</span>
                <span className={m.roomCta}>{d.cta} <ArrowRight size={16} /></span>
              </div>
            </Link>
          ))}
          <p className={s.text} style={{ fontSize: 14 }}>Aucun paiement en ligne : le Guichet vous recontacte pour tout confirmer. <Link href="/filiere" style={{ color: "#004C93", fontWeight: 600 }}>Comment ça marche</Link></p>
        </div>
      </section>
    </SitePage>
  );
}
