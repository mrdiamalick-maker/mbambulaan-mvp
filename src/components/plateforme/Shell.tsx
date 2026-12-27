import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { HandHeart,
  Megaphone,
  ArrowLeftRight,
  ClipboardList,
  ClipboardPen,
  HandCoins,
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
  ChartColumn,
  GraduationCap
} from "lucide-react";
import s from "./pf.module.css";
import { inter, poppins } from "@/components/launch/fonts";
import { LogoutButton } from "./LogoutButton";
import { VisiteGuidee } from "./VisiteGuidee";
import { SuiviBar } from "./SuiviBar";
import { ScrollActive } from "./ScrollActive";
import { roleLabels } from "@/domain/plateforme";
import type { Space, SpaceContext } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";

const SPACE_NAMES: Record<Space, string> = { terrain: "Terrain", hub: "Coordination", etat: "État" };

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  group?: string;
  // Vue secondaire : rangée sous « Autres vues » pour garder un menu court.
  more?: boolean;
}

const ICON = { size: 18, strokeWidth: 1.9 } as const;

export const NAV: Record<Space, NavItem[]> = {
  etat: [
    { key: "vue", group: "Voir", label: "Vue nationale", href: "/espace/etat", icon: <Landmark {...ICON} /> },
    { key: "atlas", group: "Voir", label: "Atlas du littoral", href: "/espace/etat/atlas", icon: <MapIcon {...ICON} />, more: true },
    { key: "priorites", group: "Voir", label: "Priorités nationales", href: "/espace/etat/priorites", icon: <Target {...ICON} />, more: true },
    { key: "territoires", group: "Voir", label: "Quais et territoires", href: "/espace/etat/territoires", icon: <MapPinned {...ICON} />, more: true },
    { key: "tableaux", group: "Voir", label: "Tableaux de bord", href: "/espace/etat/tableaux", icon: <ChartColumn {...ICON} />, more: true },
    { key: "decisions", group: "Décider", label: "Décisions et alertes", href: "/espace/etat/decisions", icon: <ListChecks {...ICON} /> },
    { key: "infrastructures", group: "Décider", label: "Infrastructures", href: "/espace/etat/infrastructures", icon: <Snowflake {...ICON} />, more: true },
    { key: "programmes", group: "Décider", label: "Programmes", href: "/espace/etat/programmes", icon: <ClipboardList {...ICON} />, more: true },
    { key: "portefeuille", group: "Développer", label: "Projets à financer", href: "/espace/etat/portefeuille", icon: <HandCoins {...ICON} /> },
    { key: "informer", group: "Informer", label: "Informer le terrain", href: "/espace/etat/informer", icon: <Megaphone {...ICON} /> },
    { key: "capacites", group: "Informer", label: "Capacités à renforcer", href: "/espace/etat/capacites", icon: <GraduationCap {...ICON} />, more: true },
    { key: "impacts", group: "Développer", label: "Impacts et financements", href: "/espace/etat/impacts", icon: <Leaf {...ICON} />, more: true },
    { key: "accelerateur", group: "Développer", label: "Accélérateur et conseil", href: "/espace/etat/accelerateur", icon: <Rocket {...ICON} />, more: true },
    { key: "note", group: "Développer", label: "Note de situation", href: "/espace/etat/note", icon: <FileText {...ICON} />, more: true }
  ],
  hub: [
    { key: "tour", group: "Traiter", label: "Tour de contrôle", href: "/espace/hub", icon: <Gauge {...ICON} /> },
    { key: "capter", group: "Traiter", label: "Capter un signal", href: "/espace/hub/capter", icon: <ClipboardPen {...ICON} />, more: true },
    { key: "relations", group: "Traiter", label: "Besoins et capacités", href: "/espace/hub/relations", icon: <ArrowLeftRight {...ICON} /> },
    { key: "situations", group: "Traiter", label: "Situations", href: "/espace/hub/situations", icon: <Waypoints {...ICON} /> },
    { key: "formation", group: "Traiter", label: "Besoins en formation", href: "/espace/hub/formation", icon: <GraduationCap {...ICON} />, more: true },
    { key: "equipements", group: "Le réseau", label: "Équipements", href: "/espace/hub/equipements", icon: <Snowflake {...ICON} />, more: true },
    { key: "reseau", group: "Le réseau", label: "Réseau et relais", href: "/espace/hub/reseau", icon: <Network {...ICON} />, more: true },
    { key: "campagnes", group: "Le réseau", label: "Campagnes à relayer", href: "/espace/hub/campagnes", icon: <Megaphone {...ICON} /> },
    { key: "services", group: "Le réseau", label: "Services à impact", href: "/espace/hub/services", icon: <HandHeart {...ICON} /> },
    { key: "equipe", group: "Le réseau", label: "Équipe et accès", href: "/espace/hub/equipe", icon: <UsersRound {...ICON} />, more: true }
  ],
  terrain: [
    { key: "whatsapp", label: "Pour les acteurs", href: "/espace/terrain", icon: <MessageCircle {...ICON} /> },
    { key: "quai", label: "Poste de quai", href: "/espace/terrain/quai", icon: <Radio {...ICON} /> },
    { key: "dispositifs", label: "Ce que l'État propose", href: "/espace/terrain/dispositifs", icon: <Megaphone {...ICON} /> },
    { key: "services", label: "Services à impact", href: "/filiere", icon: <HandHeart {...ICON} /> }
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
  const visible = NAV[space].filter((item) => item.key !== "equipe" || (ctx.session.role === "administrateur" && !ctx.session.demo));
  const secondary = visible.filter((item) => item.more);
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
            {visible.filter((item) => !item.more).map((item) => (
              <Fragment key={item.key}>
              <Link href={item.href} className={`${s.navItem} ${item.key === active ? s.navOn : ""}`} aria-current={item.key === active ? "page" : undefined}>
                {item.icon}
                {item.label}
                {counts?.[item.key] ? <span className={s.navCount}>{counts[item.key]}</span> : null}
              </Link>
              </Fragment>
            ))}
          </nav>
          {secondary.length > 0 && (
            <details className={s.moreNav} open={secondary.some((item) => item.key === active)}>
              <summary className={s.moreNavSummary}>Autres vues ({secondary.length})</summary>
              <div className={s.moreNavList}>
                {secondary.map((item) => (
                  <Link key={item.key} href={item.href} className={`${s.navItem} ${item.key === active ? s.navOn : ""}`} aria-current={item.key === active ? "page" : undefined}>
                    {item.icon}
                    {item.label}
                    {counts?.[item.key] ? <span className={s.navCount}>{counts[item.key]}</span> : null}
                  </Link>
                ))}
              </div>
            </details>
          )}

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
            <LogoutButton className={s.logout} />
          </div>
        </aside>
        <main className={s.content}><ScrollActive /><SuiviBar />{children}{ctx.session.demo && <VisiteGuidee />}</main>
      </div>
    </div>
  );
}

