import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { Appuis } from "@/components/appuis/Appuis";
import { AgirTabs } from "@/components/site/AgirTabs";
import { mergeAppuis } from "@/domain/appuis";
import { getState } from "@/server/repository";

export const dynamic = "force-dynamic";
export const metadata = { title: "Soutenir un quai · Agir pour un quai · Mbàmbulaan" };

export default async function Page() {
  return (
    <SitePage>
      <SiteHero over="Agir pour un quai" title="Soutenir un quai." lead="Du matériel utile, financé sans intérêt, et suivi jusqu'à la photo du matériel livré. Ou parrainer un quai, ou jumeler deux quais." />
      <AgirTabs on="cagnottes" />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap}><Appuis mode="public" only="cagnottes" initial={mergeAppuis((await getState()).appuis)} /></div>
      </section>
    </SitePage>
  );
}
