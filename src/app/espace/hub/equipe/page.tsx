import { redirect } from "next/navigation";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { TeamManager } from "@/components/plateforme/TeamManager";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { listAccounts } from "@/server/accounts-repository";
import { hubCounts } from "@/domain/plateforme-live";

export const dynamic = "force-dynamic";

export default async function EquipePage() {
  const ctx = await requireSpace("hub", "/espace/hub/equipe");
  if (ctx.session.role !== "administrateur" || ctx.session.demo) redirect("/espace/hub");
  const state = await getState();
  const accounts = await listAccounts();
  const self = accounts.find((a) => a.actorId === ctx.session.actorId);
  const territories = [...state.territories].sort((a, b) => a.name.localeCompare(b.name, "fr")).map((t) => ({ id: t.id, name: t.name }));
  return (
    <Shell space="hub" active="equipe" ctx={ctx} counts={{ relations: hubCounts(state).toProcess }}>
      <div className={pf.page}>
        <PageHead
          over="Équipe et accès"
          title="Qui accède à Mbàmbulaan, et à quoi"
          lead="Créez les accès de votre équipe (coordination, relais) et des institutions ou partenaires qui consultent Mbàmbulaan État. Chaque personne ne voit que l'espace de son rôle."
          aside={<span />}
        />
        <TeamManager initial={accounts.map(({ id, email, role, fullName, status, lastLoginAt }) => ({ id, email, role, fullName, status, lastLoginAt }))} territories={territories} selfEmail={self?.email} />
      </div>
    </Shell>
  );
}
