import { SpaceVideo } from "@/components/launch/VideoCards";
import { Shell } from "@/components/plateforme/Shell";
import { PageHead, pf } from "@/components/plateforme/ui";
import { TerrainPhone } from "@/components/plateforme/TerrainPhone";
import { requireSpace } from "@/server/plateforme-access";
import { SpaceChain } from "@/components/plateforme/SpaceChain";
import { isBeta } from "@/server/platform-mode";
import { ActorsValue } from "@/components/plateforme/ActorsValue";
import { Promises } from "@/components/plateforme/Promises";
import { RelaisPhone } from "@/components/plateforme/RelaisPhone";
import { getState } from "@/server/repository";
import { guichetQuais } from "@/domain/guichet";
import { cookies } from "next/headers";
import Link from "next/link";
import g from "@/components/plateforme/guichet.module.css";

export const dynamic = "force-dynamic";

export default async function TerrainPage({ searchParams }: { searchParams: Promise<{ cote?: string }> }) {
  const ctx = await requireSpace("terrain", "/espace/terrain");
  if (isBeta()) {
    return (
      <Shell space="terrain" active="whatsapp" ctx={ctx}>
        <div className={pf.page}>
        <SpaceChain current="terrain" spaces={ctx.spaces} />
          <PageHead
            over="Mbàmbulaan Terrain"
            title="Ce que Mbàmbulaan apporte aux acteurs du quai"
            lead="Un appel, un mot au relais, une déclaration au poste de quai ou un message : le signal est pris en charge, l'acteur est tenu informé, et la situation est suivie jusqu'au résultat. À montrer aux acteurs sur le quai."
          />
          <Promises />
          <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
          <ActorsValue />
        </div>
      </Shell>
    );
  }
  const relais = (await searchParams).cote === "relais";
  const quais = relais ? guichetQuais(await getState()) : [];
  const remembered = (await cookies()).get("mbambulaan_quai")?.value;
  const initialQuai = quais.some((q) => q.id === remembered) ? (remembered as string) : quais.some((q) => q.id === "joal") ? "joal" : quais[0]?.id ?? "";
  return (
    <Shell space="terrain" active="whatsapp" ctx={ctx}>
      <div className={pf.page}>
        <SpaceChain current="terrain" spaces={ctx.spaces} />
        <PageHead
          over="Démonstration WhatsApp"
          title={relais ? "Le relais traite le Guichet sur WhatsApp" : "Le quai parle, Mbàmbulaan comprend"}
          lead={relais
            ? "Pas besoin d'aller sur Internet : le relais du quai reçoit ce qui arrive, et le traite en touchant un bouton ou en envoyant un message vocal. Chaque geste arrive au Guichet et chez l'État."
            : "Choisissez un acteur et écrivez comme lui. Son message arrive au Guichet, qui le traite ; la suite et le résultat reviennent sur ce téléphone. L'appel, le relais et le poste de quai arrivent au même endroit."}
          aside={<span className={pf.demoTag}>WhatsApp simulé</span>}
        />
        <nav className={g.tabs} aria-label="Côté du téléphone" style={{ marginBottom: 20 }}>
          <Link href="/espace/terrain" className={`${g.tab} ${!relais ? g.tabOn : ""}`} aria-current={!relais ? "page" : undefined}>Le pêcheur écrit</Link>
          <Link href="/espace/terrain?cote=relais" className={`${g.tab} ${relais ? g.tabOn : ""}`} aria-current={relais ? "page" : undefined}>Le relais traite</Link>
        </nav>
        {relais ? <RelaisPhone quais={quais} initialQuai={initialQuai} /> : <TerrainPhone />}
        {!relais && <Promises />}
        <SpaceVideo src="/video/niveau-terrain.mp4" poster="/video/niveau-terrain.jpg" title="L'espace Terrain en vidéo" text="environ une minute" />
      </div>
    </Shell>
  );
}
