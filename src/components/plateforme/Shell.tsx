import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BarChart3, FileText, HandCoins, Inbox, ListChecks, Map as MapIcon, Megaphone, Users } from "lucide-react";
import s from "./pf.module.css";
import { inter, poppins } from "@/components/launch/fonts";
import { LogoutButton } from "./LogoutButton";
import { VisiteGuidee } from "./VisiteGuidee";
import { SuiviBar } from "./SuiviBar";
import { ScrollActive } from "./ScrollActive";
import { roleLabels } from "@/domain/plateforme";
import type { Space, SpaceContext } from "@/server/plateforme-access";
import { isBeta } from "@/server/platform-mode";

const SPACE_NAMES: Record<Space, string> = { terrain: "Le Guichet", hub: "Le Guichet", etat: "L'État" };

interface NavTab {
  key: string;
  label: string;
  href: string;
}

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  // Pages complémentaires du même menu, montrées en onglets visibles en
  // tête de page : jamais de menu caché.
  tabs?: NavTab[];
  // Autres pages qui allument ce menu (fiches, détails).
  also?: string[];
  // Espace d'accès de la page (le Guichet réunit Terrain et Coordination).
  space?: Space;
  // Réservé à l'équipe Mbàmbulaan.
  team?: boolean;
}

const ICON = { size: 18, strokeWidth: 1.9 } as const;

// Le Guichet réunit le Terrain et la Coordination : là où arrive ce que le
// terrain fait remonter, et où on le traite. Chacun n'en voit que les pages
// de son rôle.
const GUICHET: NavItem[] = [
  { key: "guichet", label: "Le Guichet", href: "/espace/hub", icon: <Inbox {...ICON} />, also: ["tour", "capter", "situations", "quai", "whatsapp", "dispositifs"], space: "hub" },
  { key: "tableau", label: "Tableau de bord", href: "/espace/hub/tableau", icon: <BarChart3 {...ICON} />, space: "hub" },
  { key: "appuis", label: "Appuis", href: "/espace/hub/appuis", icon: <HandCoins {...ICON} />, space: "hub" },
  // Les coulisses, pour l'équipe Mbàmbulaan seulement : un relais ne voit que le Guichet.
  {
    key: "equipe-groupe", label: "Équipe", href: "/espace/hub/services", icon: <Users {...ICON} />, space: "hub", team: true,
    tabs: [
      { key: "services", label: "Services à impact", href: "/espace/hub/services" },
      { key: "reseau", label: "Relais et partenaires", href: "/espace/hub/reseau" },
      { key: "relations", label: "Besoins et offres", href: "/espace/hub/relations" },
      { key: "equipements", label: "Équipements", href: "/espace/hub/equipements" },
      { key: "campagnes", label: "Campagnes", href: "/espace/hub/campagnes" },
      { key: "formation", label: "Formation", href: "/espace/hub/formation" },
      { key: "equipe", label: "Accès", href: "/espace/hub/equipe" }
    ]
  }
];

// Deux espaces, un menu court chacun, sans « Autres vues » : chaque menu
// est une étape de la chaîne (signalé, traité, décidé, réglé, prévenu).
export const NAV: Record<Space, NavItem[]> = {
  etat: [
    { key: "vue", label: "Vue nationale", href: "/espace/etat", icon: <MapIcon {...ICON} />, also: ["atlas", "territoires"] },
    { key: "decisions", label: "Décisions", href: "/espace/etat/decisions", icon: <ListChecks {...ICON} />, also: ["tableaux"] },
    {
      key: "projets", label: "Projets à financer", href: "/espace/etat/portefeuille", icon: <HandCoins {...ICON} />,
      tabs: [
        { key: "portefeuille", label: "Projets", href: "/espace/etat/portefeuille" },
        { key: "programmes", label: "Programmes lancés", href: "/espace/etat/programmes" },
        { key: "impacts", label: "Impacts", href: "/espace/etat/impacts" },
        { key: "accelerateur", label: "Accélérateur", href: "/espace/etat/accelerateur" }
      ]
    },
    {
      key: "informer-groupe", label: "Informer le terrain", href: "/espace/etat/informer", icon: <Megaphone {...ICON} />,
      tabs: [
        { key: "informer", label: "Campagnes", href: "/espace/etat/informer" },
        { key: "capacites", label: "Formation", href: "/espace/etat/capacites" }
      ]
    },
    { key: "note", label: "Note de situation", href: "/espace/etat/note", icon: <FileText {...ICON} /> }
  ],
  hub: GUICHET,
  terrain: GUICHET
};

function owner(items: NavItem[], active: string) {
  return items.find((item) => item.key === active || item.also?.includes(active) || item.tabs?.some((t) => t.key === active));
}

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
  const admin = ctx.session.role === "administrateur" && !ctx.session.demo;
  const visible = NAV[space]
    .filter((item) => !item.space || ctx.spaces.includes(item.space))
    .filter((item) => !item.team || ctx.session.role === "administrateur" || ctx.session.role === "coordinateur")
    .map((item) => ({ ...item, tabs: item.tabs?.filter((t) => t.key !== "equipe" || admin) }));
  // Le sélecteur montre deux espaces : le Guichet (Terrain et Coordination) et l'État.
  const switches: Array<{ key: string; label: string; href: string; on: boolean }> = [];
  if (ctx.spaces.includes("hub") || ctx.spaces.includes("terrain")) switches.push({ key: "guichet", label: "Le Guichet", href: ctx.spaces.includes("hub") ? "/espace/hub" : "/espace/terrain", on: space !== "etat" });
  if (ctx.spaces.includes("etat")) switches.push({ key: "etat", label: "L'État", href: "/espace/etat", on: space === "etat" });
  const current = owner(visible, active);
  const on = current?.key;
  return (
    <div className={`${s.root} ${poppins.variable} ${inter.variable}`}>
      <div className={s.layout}>
        <aside className={`${s.sidebar} ${s.noPrint}`}>
          <Link href="/" className={s.brand}>
            <span className={s.brandName}>Mbàmbulaan</span>
            <span className={s.brandSpace}>{SPACE_NAMES[space]}</span>
          </Link>

          {switches.length > 1 && (
            <nav className={s.switcher} aria-label="Changer d'espace">
              {switches.map((item) => (
                <Link key={item.key} href={item.href} className={`${s.switch} ${item.on ? s.switchOn : ""}`} aria-current={item.on ? "page" : undefined}>
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          <nav className={s.navList} data-pf-nav aria-label={`Navigation ${SPACE_NAMES[space]}`}>
            {visible.map((item) => {
              const count = counts?.[item.key] ?? 0;
              return (
                <Link key={item.key} href={item.href} className={`${s.navItem} ${item.key === on ? s.navOn : ""}`} aria-current={item.key === on ? "page" : undefined}>
                  {item.icon}
                  {item.label}
                  {count ? <span className={s.navCount}>{count}</span> : null}
                </Link>
              );
            })}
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
            <LogoutButton className={s.logout} />
          </div>
        </aside>
        <main className={s.content}><ScrollActive /><SuiviBar />
          {current?.tabs && current.tabs.length > 1 && (
            <div className={`${s.tabsWrap} ${s.noPrint}`}>
              <nav className={s.tabs} aria-label={current.label}>
                {current.tabs.map((t) => (
                  <Link key={t.key} href={t.href} className={`${s.tab} ${t.key === active ? s.tabOn : ""}`} aria-current={t.key === active ? "page" : undefined}>{t.label}</Link>
                ))}
              </nav>
            </div>
          )}
          {children}{ctx.session.demo && <Suspense fallback={null}><VisiteGuidee /></Suspense>}</main>
      </div>
    </div>
  );
}

