import Link from "next/link";
import { ArrowRight, Landmark, Radar, Smartphone } from "lucide-react";
import type { Space } from "@/server/plateforme-access";
import c from "./spacechain.module.css";

// Les trois espaces de Mbàmbulaan et leur frontière, rappelés en tête de
// chaque accueil d'espace : qui y travaille et ce qu'on y fait.
const SPACES: Array<{ key: Space; name: string; who: string; does: string; icon: typeof Radar }> = [
  { key: "terrain", name: "Terrain", who: "Pêcheurs, mareyeurs, transformatrices", does: "signale", icon: Smartphone },
  { key: "hub", name: "Coordination", who: "Relais et opérateurs formés, des emplois pour les jeunes", does: "vérifie et suit", icon: Radar },
  { key: "etat", name: "État", who: "Ministère, services, partenaires", does: "décide et finance", icon: Landmark }
];

export function SpaceChain({ current, spaces }: { current: Space; spaces: Space[] }) {
  return (
    <nav className={c.chain} aria-label="Les trois espaces de Mbàmbulaan">
      {SPACES.map((sp, i) => {
        const Icon = sp.icon;
        const body = (
          <>
            <span className={c.icon}><Icon size={18} /></span>
            <span className={c.text}>
              <span className={c.name}>{sp.name} <em>{sp.does}</em></span>
              <span className={c.who}>{sp.who}</span>
            </span>
          </>
        );
        const cls = `${c.item} ${sp.key === current ? c.on : ""}`;
        return (
          <span key={sp.key} className={c.cell}>
            {spaces.includes(sp.key) && sp.key !== current ? (
              <Link href={`/espace/${sp.key}`} className={cls}>{body}</Link>
            ) : (
              <span className={cls} aria-current={sp.key === current ? "page" : undefined}>{body}</span>
            )}
            {i < SPACES.length - 1 && <ArrowRight size={18} className={c.arrow} aria-hidden="true" />}
          </span>
        );
      })}
    </nav>
  );
}
