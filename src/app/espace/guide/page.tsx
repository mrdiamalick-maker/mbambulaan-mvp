import Link from "next/link";
import { redirect } from "next/navigation";
import { Shell } from "@/components/plateforme/Shell";
import { Card, PageHead, pf } from "@/components/plateforme/ui";
import { currentSession } from "@/server/session";
import { homeSpaceFor, requireSpace } from "@/server/plateforme-access";

export const dynamic = "force-dynamic";

const GUIDE = [
  {
    space: "Mbàmbulaan Terrain",
    who: "Les acteurs du quai et les relais",
    steps: [
      ["Un acteur signale", "Un problème, un besoin ou une offre : par appel au Hub, auprès de son relais, au poste de quai ou par message. Pendant le pilote, l'équipe Mbàmbulaan reçoit ces signaux et les saisit."],
      ["Le relais déclare depuis le poste de quai", "Panne, besoin, offre, débarquement ou pirogue en retard : un formulaire simple, sur téléphone."],
      ["L'acteur reçoit une réponse", "Une intervention, une capacité mobilisée ou un suivi : il voit ce que Mbàmbulaan lui apporte."]
    ]
  },
  {
    space: "Mbàmbulaan Hub",
    who: "L'équipe Mbàmbulaan, qui opère la plateforme",
    steps: [
      ["Capter un signal", "Menu « Capter un signal » : recopiez un message WhatsApp reçu ou décrivez un appel, une visite. Mbàmbulaan le qualifie."],
      ["Répondre aux besoins", "Menu « Besoins et capacités » : cherchez une capacité du réseau, validez, puis enregistrez la réponse des acteurs."],
      ["Suivre les situations", "Ouvrez une situation depuis le flux. Faites-la avancer étape par étape, enregistrez les décisions, puis le résultat."],
      ["Gérer les accès", "Menu « Équipe et accès » (administration) : créez les comptes de l'équipe, des institutions et des partenaires."]
    ]
  },
  {
    space: "Mbàmbulaan État",
    who: "Le Ministère, les institutions et les partenaires",
    steps: [
      ["Voir", "La vue nationale et la carte : ce qui remonte, où, ce qui bloque. Chaque fiche territoire raconte son quai."],
      ["Décider", "« Décisions et alertes » : ce qui attend un arbitrage, et ce qu'il faut anticiper."],
      ["Développer", "« Projets à financer » : les projets nés des besoins du terrain, avec leurs preuves, exportables pour les partenaires."],
      ["Suivre", "« Programmes » et « Du signal au résultat » : chaque engagement est suivi jusqu'à son résultat."]
    ]
  }
];

export default async function GuidePage() {
  const session = await currentSession();
  if (!session) redirect("/connexion?next=/espace/guide");
  const space = homeSpaceFor(session.role);
  const ctx = await requireSpace(space, "/espace/guide");
  return (
    <Shell space={space} active="guide" ctx={ctx}>
      <div className={pf.page}>
        <PageHead
          over="Guide d'utilisation"
          title="Comment utiliser Mbàmbulaan"
          lead="Un signal du terrain traverse trois espaces : il est capté (Terrain), traité (Hub), puis éclaire les décisions et les projets (État)."
          aside={<span />}
        />
        <div className={`${pf.grid} ${pf.g3}`} style={{ alignItems: "start" }}>
          {GUIDE.map((block, index) => (
            <Card key={block.space} tone={index === 1 ? "blue" : undefined} title={block.space} sub={block.who}>
              <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                {block.steps.map(([title, text]) => (
                  <li key={title}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
                    <div style={{ font: "400 14px/21px var(--font-ui)", color: index === 1 ? "#E7F0F8" : "#69727D" }}>{text}</div>
                  </li>
                ))}
              </ol>
            </Card>
          ))}
        </div>
        <Link href={`/espace/${space}`} className={pf.link}>Revenir à mon espace</Link>
      </div>
    </Shell>
  );
}
