import type { Metadata } from "next";
import Link from "next/link";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { publicServiceView } from "@/domain/services";
import { getServiceOrderByReference } from "@/server/services-repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mbàmbulaan — Suivre ma demande" };

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function SuiviPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const order = ref ? await getServiceOrderByReference(ref) : undefined;
  const view = order ? publicServiceView(order) : undefined;
  return (
    <SitePage>
      <SiteHero over="Services à impact" title="Suivre ma demande" lead="Entrez la référence reçue après votre demande : vous voyez où elle en est, étape par étape." />
      <section className={s.section}>
        <div className={s.wrap} style={{ maxWidth: 760, display: "flex", flexDirection: "column", gap: 22 }}>
          <form method="get" className={s.form} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end" }}>
            <label className={s.field} style={{ flex: "1 1 260px" }}>Référence
              <input className={s.input} name="ref" defaultValue={ref ?? ""} placeholder="MBA-SRV-2026-XXXXXX" autoCapitalize="characters" />
            </label>
            <button type="submit" className={`${s.btn} ${s.btnBlue}`}>Voir</button>
          </form>
          {ref && !view && <p role="alert" className={s.error}>Aucune demande ne correspond à cette référence. Vérifiez-la, ou écrivez-nous.</p>}
          {view && (
            <div className={s.success}>
              <span className={s.over}>{view.service} · {view.reference}</span>
              <h2 className={s.h2}>Étape actuelle : {view.statusLabel}</h2>
              <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
                {view.history.map((h, i) => (
                  <li key={i} className={s.text} style={{ margin: 0 }}>
                    <strong style={{ color: "#042442" }}>{h.statusLabel}</strong> · {fmt.format(new Date(h.at))}{h.note ? ` — ${h.note}` : ""}
                  </li>
                ))}
              </ol>
              {view.quaiShare !== undefined && <p className={s.text} style={{ margin: 0 }}>Part revenue au quai : <strong style={{ color: "#042442" }}>{view.quaiShare.toLocaleString("fr-FR")} FCFA</strong>{view.quaiShareTo ? ` · ${view.quaiShareTo}` : ""}</p>}
              {order?.simulated && <p className={s.text} style={{ margin: 0, fontWeight: 600 }}>Demande simulée, pour la démonstration : ce n&apos;est pas une demande réelle.</p>}
            </div>
          )}
          <Link href="/filiere" className={`${s.btn} ${s.btnGhost}`} style={{ alignSelf: "flex-start" }}>Voir les services à impact</Link>
        </div>
      </section>
    </SitePage>
  );
}
