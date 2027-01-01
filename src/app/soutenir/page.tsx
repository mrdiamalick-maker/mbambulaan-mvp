import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { Appuis } from "@/components/appuis/Appuis";
import { mergeAppuis } from "@/domain/appuis";
import { getState } from "@/server/repository";
import { AgirTabs } from "@/components/site/AgirTabs";

export const metadata = { title: "Soutenir un quai · Mbàmbulaan", description: "Cagnottes de matériel et ateliers pour les quais de pêche artisanale." };

// Soutenir un quai : financer du matériel utile, sans intérêt, et venir aux
// ateliers et journées au quai. Démonstration de ce que Mbàmbulaan déploie.
export const dynamic = "force-dynamic";

export default async function SoutenirPage() {
  return (
    <SitePage>
      <SiteHero
        over="Agir pour un quai"
        title="Du matériel utile, des ateliers sur place."
        lead="Diaspora, entreprises, particuliers : financez un besoin réel d'un quai, sans intérêt, et suivez-le jusqu'à la photo du matériel livré. Ou venez apprendre et découvrir, au quai ou en ligne."
      />
      <AgirTabs on="soutenir" />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap}><Appuis mode="public" initial={mergeAppuis((await getState()).appuis)} /></div>
      </section>
    </SitePage>
  );
}
