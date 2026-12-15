import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeftRight,
  ClipboardList,
  ClipboardPen,
  HandCoins,
  BookOpen,
  UsersRound,
  Gauge,
  Landmark,
  ListChecks,
  MapPinned,
  MessageCircle,
  Network,
  Radio,
  Snowflake,
  Waypoints,
  Map as MapIcon,
  FileText,
  Leaf,
  Rocket,
  Target,
  ChartColumn
} from "lucide-react";
import s from "./pf.module.css";
import { inter, poppins } from "@/components/launch/fonts";
import { LogoutButton } from "./LogoutButton";
import { VisiteGuidee } from "./VisiteGuidee";
import { ScrollActive } from "./ScrollActive";
import { roleLabels } from "@/domain/plateforme";
import type { Space, SpaceContext } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";

const SPACE_NAMES: Record<Space, string> = { terrain: "Terrain", hub: "Hub", etat: "État" };

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
}

const ICON = { size: 18, strokeWidth: 1.9 } as const;

export const NAV: Record<Space, NavItem[]> = {
  etat: [
    { key: "vue", label: "Vue nationale", href: "/espace/etat", icon: <Landmark {...ICON} /> },
    { key: "priorites", label: "Priorités nationales", href: "/espace/etat/priorites", icon: <Target {...ICON} /> },
    { key: "atlas", label: "Atlas du littoral", href: "/espace/etat/atlas", icon: <MapIcon {...ICON} /> },
    { key: "tableaux", label: "Tableaux de bord", href: "/espace/etat/tableaux", icon: <ChartColumn {...ICON} /> },
    { key: "territoires", label: "Quais et territoires", href: "/espace/etat/territoires", icon: <MapPinned {...ICON} /> },
    { key: "infrastructures", label: "Infrastructures", href: "/espace/etat/infrastructures", icon: <Snowflake {...ICON} /> },
    { key: "portefeuille", label: "Projets à financer", href: "/espace/etat/portefeuille", icon: <HandCoins {...ICON} /> },
    { key: "programmes", label: "Programmes", href: "/espace/etat/programmes", icon: <ClipboardList {...ICON} /> },
    { key: "decisions", label: "Décisions et alertes", href: "/espace/etat/decisions", icon: <ListChecks {...ICON} /> },
    { key: "impacts", label: "Impacts et financements", href: "/espace/etat/impacts", icon: <Leaf {...ICON} /> },
    { key: "accelerateur", label: "Accélérateur et conseil", href: "/espace/etat/accelerateur", icon: <Rocket {...ICON} /> },
    { key: "note", label: "Note pour le cabinet", href: "/espace/etat/note", icon: <FileText {...ICON} /> }
  ],
  hub: [
    { key: "tour", label: "Tour de contrôle", href: "/espace/hub", icon: <Gauge {...ICON} /> },
    { key: "capter", label: "Capter un signal", href: "/espace/hub/capter", icon: <ClipboardPen {...ICON} /> },
    { key: "relations", label: "Besoins et capacités", href: "/espace/hub/relations", icon: <ArrowLeftRight {...ICON} /> },
    { key: "situations", label: "Situations", href: "/espace/hub/situations", icon: <Waypoints {...ICON} /> },
    { key: "equipements", label: "Équipements", href: "/espace/hub/equipements", icon: <Snowflake {...ICON} /> },
    { key: "reseau", label: "Réseau et relais", href: "/espace/hub/reseau", icon: <Network {...ICON} /> },
    { key: "equipe", label: "Équipe et accès", href: "/espace/hub/equipe", icon: <UsersRound {...ICON} /> }
  ],
  terrain: [
    { key: "whatsapp", label: "Pour les acteurs", href: "/espace/terrain", icon: <MessageCircle {...ICON} /> },
    { key: "quai", label: "Poste de quai", href: "/espace/terrain/quai", icon: <Radio {...ICON} /> }
  ]
};

export function Shell({
  space,
  active,
  ctx,
  counts,
  children
}: {
  space: Space;
  active: string;
  ctx: SpaceContext;
  counts?: Record<string, number>;
  children: ReactNode;
}) {
  const initials = ctx.actorName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className={`${s.root} ${poppins.variable} ${inter.variable}`}>
      <div className={s.layout}>
        <aside className={`${s.sidebar} ${s.noPrint}`}>
          <Link href="/" className={s.brand}>
            <span className={s.brandName}>Mbàmbulaan</span>
            <span className={s.brandSpace}>{SPACE_NAMES[space]}</span>
          </Link>

          {ctx.spaces.length > 1 && (
            <nav className={s.switcher} aria-label="Changer d'espace">
              {ctx.spaces.map((item) => (
                <Link key={item} href={`/espace/${item}`} className={`${s.switch} ${item === space ? s.switchOn : ""}`} aria-current={item === space ? "page" : undefined}>
                  {SPACE_NAMES[item]}
                </Link>
              ))}
            </nav>
          )}

          <nav className={s.navList} data-pf-nav aria-label={`Navigation ${SPACE_NAMES[space]}`}>
            {NAV[space].filter((item) => item.key !== "equipe" || (ctx.session.role === "administrateur" && !ctx.session.demo)).map((item) => (
              <Link key={item.key} href={item.href} className={`${s.navItem} ${item.key === active ? s.navOn : ""}`} aria-current={item.key === active ? "page" : undefined}>
                {item.icon}
                {item.label}
                {counts?.[item.key] ? <span className={s.navCount}>{counts[item.key]}</span> : null}
              </Link>
            ))}
          </nav>

          <div className={s.sideFoot}>
            {isBeta() ? (
              <div className={s.demoBox}>
                <strong>Version bêta</strong>
                Pilote en cours : les données sont celles captées sur le terrain et saisies par l&apos;équipe Mbàmbulaan. Chaque chiffre est calculé.
              </div>
            ) : (
              <div className={s.demoBox}>
                <strong>Démonstration</strong>
                Données de démonstration : structure réelle, valeurs non officielles. Chaque chiffre est calculé, aucun n&apos;est saisi à la main.
              </div>
            )}
            <div className={s.user}>
              <span className={s.avatar} aria-hidden="true">{initials}</span>
              <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                <span className={s.userName}>{ctx.actorName}</span>
                <span className={s.userRole}>{roleLabels[ctx.session.role] ?? ctx.session.role}</span>
              </span>
            </div>
            <Link href="/espace/guide" className={s.navItem} style={{ padding: "8px 12px" }}><BookOpen {...ICON} /> Guide d&apos;utilisation</Link>
            <LogoutButton className={s.logout} />
          </div>
        </aside>
        <main className={s.content}><ScrollActive />{children}{ctx.session.demo && <VisiteGuidee />}</main>
      </div>
    </div>
  );
}

