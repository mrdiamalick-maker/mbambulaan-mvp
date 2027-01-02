import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { Appuis } from "@/components/appuis/Appuis";
import { AgirTabs } from "@/components/site/AgirTabs";
import { mergeAppuis } from "@/domain/appuis";
import { getState } from "@/server/repository";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vivre le quai · Agir pour un quai · Mbàmbulaan" };

export default async function Page() {
  return (
    <SitePage>
      <SiteHero over="Agir pour un quai" title="Vivre le quai." lead="Découvrir un quai, venir en groupe, partager un moment avec les gens du quai, apprendre : chaque activité fait vivre le quai." />
      <AgirTabs on="activites" />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap}><Appuis mode="public" only="activites" initial={mergeAppuis((await getState()).appuis)} /></div>
      </section>
    </SitePage>
  );
}
