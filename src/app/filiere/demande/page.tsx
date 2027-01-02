import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { ServiceForm } from "@/components/site/ServiceForm";
import { QUAIS, serviceDef } from "@/domain/services";
import { EVENTS, EVENT_KIND, fcfa } from "@/domain/appuis";

export const metadata: Metadata = { title: "Mbàmbulaan — Demande de service" };

const THEMES: Record<string, string> = { atelier: "Sécurité en mer", "evt-hygiene-yoff": "Hygiène et conservation", "evt-caisse-joal": "Gestion et ventes", "evt-diaspora-ligne": "Rencontre en ligne" };

export default async function DemandeServicePage({ searchParams }: { searchParams: Promise<{ service?: string; evenement?: string; produit?: string }> }) {
  const { service, evenement, produit } = await searchParams;
  const def = serviceDef(service ?? "");
  if (!def) redirect("/soutenir");
  // Réserver une sortie ou un atelier précis : le formulaire est pré-rempli.
  const event = EVENTS.find((e) => e.id === evenement && e.service === def.key);
  const initial: Record<string, string> = {};
  if (event) {
    if (QUAIS.includes(event.quai)) initial.quai = event.quai;
    initial.date = event.date.slice(0, 10);
    if (event.publicType) initial.public = event.publicType;
    if (def.key === "atelier") initial.theme = THEMES[event.id] ?? THEMES[event.kind] ?? "Autre thème";
  }
  const produitField = def.fields.find((f) => f.key === "produit");
  if (produit && produitField?.options?.includes(produit)) initial.produit = produit;
  const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return (
    <SitePage>
      <SiteHero over="Agir pour un quai" title={event ? "Réserver une activité" : def.title} lead={<>{def.text}<br /><span style={{ fontSize: "0.85em", opacity: 0.85 }}>{def.who}</span></>} />
      <section className={s.section}>
        <div className={s.wrap} style={{ maxWidth: 860 }}>
          {event && (
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px 16px", borderRadius: 16, background: "#E8F4FB", marginBottom: 20, color: "#042442" }}>
              <span style={{ fontSize: 26 }} aria-hidden="true">{EVENT_KIND[event.kind].icon}</span>
              <span style={{ fontSize: 15.5, lineHeight: 1.5 }}><strong>{event.title}</strong><br />{dayFmt.format(new Date(event.date))} · {event.kind === "en-ligne" ? "En ligne" : event.quai} · {event.price ? fcfa(event.price) : event.priceNote ?? "Gratuit"}</span>
            </div>
          )}
          <ServiceForm def={def} initial={initial} initialMessage={event ? `Réservation : ${event.title}` : undefined} eventId={event?.id} />
          <p className={s.text} style={{ marginTop: 18 }}>Vous avez déjà une référence ? <Link href="/suivi" style={{ color: "#004C93", fontWeight: 600 }}>Suivre ma demande</Link></p>
        </div>
      </section>
    </SitePage>
  );
}
