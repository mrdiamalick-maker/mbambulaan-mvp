import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { ServiceForm } from "@/components/site/ServiceForm";
import { serviceDef } from "@/domain/services";

export const metadata: Metadata = { title: "Mbàmbulaan — Demande de service" };

export default async function DemandeServicePage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const def = serviceDef(service ?? "");
  if (!def) redirect("/filiere#services");
  return (
    <SitePage>
      <SiteHero over="Services à impact" title={def.title} lead={<>{def.text}<br /><span style={{ fontSize: "0.85em", opacity: 0.85 }}>{def.who}</span></>} />
      <section className={s.section}>
        <div className={s.wrap} style={{ maxWidth: 860 }}>
          <ServiceForm def={def} />
          <p className={s.text} style={{ marginTop: 18 }}>Vous avez déjà une référence ? <Link href="/suivi" style={{ color: "#004C93", fontWeight: 600 }}>Suivre ma demande</Link></p>
        </div>
      </section>
    </SitePage>
  );
}
