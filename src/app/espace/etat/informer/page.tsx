import { Shell } from "@/components/plateforme/Shell";
import { PageHead, Stat, pf , More } from "@/components/plateforme/ui";
import { CampaignCards, DispositifCards, PreventionPanel } from "@/components/plateforme/Informer";
import { preventionView } from "@/domain/prevention";
import { SpaceVideo } from "@/components/launch/VideoCards";
import { CampaignComposer } from "@/components/plateforme/CampaignComposer";
import { getState } from "@/server/repository";
import { requireSpace } from "@/server/plateforme-access";
import { decisionQueue, roleLabels } from "@/domain/plateforme";
import { CHANNELS, DISPOSITIFS, QUESTION_TYPES, campaigns } from "@/domain/dispositifs";
import { isBeta } from "@/server/platform-mode";

export const dynamic = "force-dynamic";

const FIELD_ROLES = ["capitaine", "mareyeur", "transformateur", "prestataire"];

export default async function InformerPage() {
  const ctx = await requireSpace("etat", "/espace/etat/informer");
  const state = await getState();
  const list = campaigns(state);
  const roles = FIELD_ROLES.map((k) => ({ key: k, label: roleLabels[k] ?? k, count: state.actors.filter((a) => a.role === k).length }));
  const territories = state.territories.map((t) => ({ id: t.id, name: t.name, actors: state.actors.filter((a) => a.territoryIds.includes(t.id) && FIELD_ROLES.includes(a.role)).length }));
  const reached = list.reduce((n, c) => n + c.reached, 0);
  const steps = list.reduce((n, c) => n + c.steps, 0);

  return (
    <Shell space="etat" active="informer" ctx={ctx} counts={{ decisions: decisionQueue(state).length }}>
      <div className={pf.page}>
        <PageHead
          over="Mbàmbulaan État · Informer le terrain"
          title="Proche de chaque quai : écouter, informer, rendre compte"
          lead="Beaucoup d'acteurs ignorent les dispositifs que l'État a mis en place. Mbàmbulaan les relaie par les relais de quai, les comités de quai et des messages ciblés en wolof et en français, puis mesure qui a été informé et qui a engagé la démarche."
          takeaway="Sans intermédiaire et sans politique : ce que l'État décide et réalise arrive sur le quai, et le quai sait que l'État l'a entendu."
        />
        <div className={`${pf.grid} ${pf.g4}`}>
          <Stat label="Dispositifs à relayer" value={DISPOSITIFS.length} detail="Sourcés, portés par l'État" />
          <Stat label="Campagnes" value={list.length} detail="Préparées, validées ou en diffusion" />
          <Stat tone="blue" label="Personnes informées" value={reached} detail={isBeta() ? "Pilote" : "Données de démonstration"} />
          <Stat label="Démarches engagées" value={steps} detail="Suite à une campagne" />
        </div>

        <PreventionPanel view={preventionView(state)} />
        <SpaceVideo src="/video/prevention-clpa.mp4" poster="/video/prevention-clpa.jpg" title="Prévenir les départs en mer avec les CLPA" text="la vidéo, une minute" />

        <h2 style={{ margin: "8px 0 0", font: "700 20px/28px var(--font-display, Poppins)", color: "#042442" }}>Campagnes en cours</h2>
        <CampaignCards list={list.filter((c) => c.status === "diffusion")} />
        <More label="Campagnes en préparation ou validées">
          <CampaignCards list={list.filter((c) => c.status !== "diffusion")} />
        </More>

        <More label="Préparer une campagne, et les dispositifs à relayer">
        <div className={pf.split}>
          <CampaignComposer
            dispositifs={DISPOSITIFS.map((d) => ({ id: d.id, title: d.title, roles: d.roles }))}
            channels={CHANNELS.map((c) => ({ key: c.key, label: c.label }))}
            roles={roles}
            territories={territories}
          />
          <div className={pf.card} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 style={{ margin: 0, font: "700 18px/26px var(--font-ui)" }}>Ce que le terrain demande en retour</h2>
            <span className={pf.small}>Les questions reviennent comme des signaux : l&apos;État voit ce qui bloque, par exemple un guichet trop loin ou un dossier trop complexe.</span>
            <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6, font: "400 14px/21px var(--font-ui)" }}>
              {QUESTION_TYPES.map((q) => <li key={q}>{q}</li>)}
            </ul>
            <span className={pf.small}>Types de questions illustratifs.</span>
          </div>
        </div>

        <h2 style={{ margin: "8px 0 0", font: "700 20px/28px var(--font-display, Poppins)", color: "#042442" }}>Les dispositifs à relayer</h2>
        <DispositifCards />
        </More>
      </div>
    </Shell>
  );
}
