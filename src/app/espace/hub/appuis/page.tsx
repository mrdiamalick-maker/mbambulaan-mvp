import { Shell } from "@/components/plateforme/Shell";
import { pf } from "@/components/plateforme/ui";
import { requireSpace } from "@/server/plateforme-access";
import { Appuis } from "@/components/appuis/Appuis";
import { mergeAppuis } from "@/domain/appuis";
import { getState } from "@/server/repository";
import g from "@/components/plateforme/guichet.module.css";

export const dynamic = "force-dynamic";

// Les appuis, vus du Guichet : le relais et le CLPA suivent les cagnottes de
// leur quai et les inscriptions, et partagent les messages sur WhatsApp.
export default async function AppuisGuichet() {
  const ctx = await requireSpace("hub", "/espace/hub/appuis");
  return (
    <Shell space="hub" active="appuis" ctx={ctx}>
      <div className={pf.page}>
        <div className={g.top} data-visite="appuis">
          <div>
            <h1 className={g.title}>Appuis aux quais</h1>
            <p className={pf.lead}>Cagnottes de matériel, ateliers et événements : suivre, partager sur WhatsApp, proposer un besoin.</p>
          </div>
        </div>
        <Appuis mode="guichet" initial={mergeAppuis((await getState()).appuis)} />
      </div>
    </Shell>
  );
}
