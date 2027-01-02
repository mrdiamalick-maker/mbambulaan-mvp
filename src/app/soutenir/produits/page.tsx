import Link from "next/link";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { AgirTabs } from "@/components/site/AgirTabs";
import { QUAIS_MUSEE } from "@/domain/musee";
import m from "@/components/musee/musee.module.css";

export const metadata = { title: "Acheter au quai · Agir pour un quai · Mbàmbulaan" };

// Acheter au quai : les produits des transformatrices, quai par quai. La
// commande passe par le Guichet, qui confirme le prix, la quantité et la livraison.
const PRODUCTS = [
  { key: "Poisson séché", icon: "🐟", text: "Séché au soleil, selon les savoir-faire du quai." },
  { key: "Poisson fumé", icon: "🔥", text: "Fumé sur place, pour la cuisine de tous les jours." },
  { key: "Kéthiakh", icon: "🥣", text: "Le poisson braisé et séché, incontournable des plats sénégalais." },
  { key: "Yeet", icon: "🐚", text: "Le mollusque fermenté qui parfume le riz au poisson." },
  { key: "Autre produit transformé", icon: "🧺", text: "Demandez : le quai vous dit ce qui est disponible." }
];

export default function ProduitsPage() {
  return (
    <SitePage>
      <SiteHero over="Agir pour un quai" title="Acheter au quai." lead="Les produits des femmes transformatrices, au juste prix. Elles fixent leur prix ; le Guichet organise la commande groupée et la livraison, d'abord à Dakar." />
      <AgirTabs on="produits" />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap} style={{ display: "grid", gap: 28, paddingTop: 28 }}>
          <div className={m.events}>
            {PRODUCTS.map((p) => (
              <article key={p.key} className={m.event}>
                <span style={{ fontSize: 30 }} aria-hidden="true">{p.icon}</span>
                <h2 className={m.eventTitle}>{p.key}</h2>
                <p className={m.eventFacts}>{p.text}</p>
                <Link href={`/filiere/demande?service=commande&produit=${encodeURIComponent(p.key)}`} className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start", marginTop: "auto" }}>Commander</Link>
              </article>
            ))}
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <h2 className={s.h2}>Ce que chaque quai propose</h2>
            <div className={m.events}>
              {QUAIS_MUSEE.map((q) => (
                <Link key={q.slug} href={`/quais/${q.slug}`} className={m.event} style={{ textDecoration: "none", color: "inherit" }}>
                  <span className={m.eventKind}>{q.coast}</span>
                  <h3 className={m.eventTitle}>{q.name}</h3>
                  <p className={m.eventFacts}>{q.products.join(" · ")}</p>
                </Link>
              ))}
            </div>
          </div>
          <p className={s.text} style={{ fontSize: 14 }}>Aucun paiement en ligne : le prix, la quantité et la livraison sont confirmés avec vous d&apos;abord.</p>
        </div>
      </section>
    </SitePage>
  );
}
