import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BarChart3, HandCoins, Inbox, Smartphone, ListChecks, Map as MapIcon, Users } from "lucide-react";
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
  sub?: Array<{ key: string; label: string; href: string }>; // pages sœurs, montrées en second rang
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
  { key: "whatsapp", label: "Démo en direct", href: "/espace/terrain", icon: <Smartphone {...ICON} />, space: "terrain" },
  { key: "guichet", label: "L'écran du Guichet", href: "/espace/hub", icon: <Inbox {...ICON} />, also: ["tour", "capter", "situations", "quai", "dispositifs"], space: "hub" },
  { key: "tableau", label: "Mon quai", href: "/espace/hub/tableau", icon: <BarChart3 {...ICON} />, space: "hub" },
  { key: "appuis", label: "Appuis", href: "/espace/hub/appuis", icon: <HandCoins {...ICON} />, space: "hub" },
  // Les coulisses, pour l'équipe Mbàmbulaan seulement : un relais ne voit que le Guichet.
  // Quatre rubriques ; chaque page reste, rangée avec ses sœurs.
  {
    key: "equipe-groupe", label: "Équipe", href: "/espace/hub/services", icon: <Users {...ICON} />, space: "hub", team: true,
    tabs: [
      { key: "services", label: "Services", href: "/espace/hub/services" },
      { key: "reseau", label: "Personnes et accès", href: "/espace/hub/reseau", sub: [{ key: "reseau", label: "Relais et partenaires", href: "/espace/hub/reseau" }, { key: "equipe", label: "Accès", href: "/espace/hub/equipe" }] },
      { key: "relations", label: "Besoins et matériel", href: "/espace/hub/relations", sub: [{ key: "relations", label: "Besoins et offres", href: "/espace/hub/relations" }, { key: "equipements", label: "Équipements", href: "/espace/hub/equipements" }] },
      { key: "campagnes", label: "Informer et former", href: "/espace/hub/campagnes", sub: [{ key: "campagnes", label: "Campagnes", href: "/espace/hub/campagnes" }, { key: "formation", label: "Formation", href: "/espace/hub/formation" }] }
    ]
  }
];

// L'espace État : trois menus. Rien n'est retiré : l'Atlas, la Note, les
// campagnes, la formation et les projets sont rangés dans ces trois menus.
export const NAV: Record<Space, NavItem[]> = {
  etat: [
    {
      key: "semaine", label: "Cette semaine", href: "/espace/etat", icon: <MapIcon {...ICON} />, also: ["atlas", "territoires"],
      tabs: [
        { key: "vue", label: "Atlas du littoral", href: "/espace/etat" },
        { key: "note", label: "Note de situation", href: "/espace/etat/note" }
      ]
    },
    {
      key: "decisions-groupe", label: "Décisions", href: "/espace/etat/decisions", icon: <ListChecks {...ICON} />, also: ["tableaux"],
      tabs: [
        { key: "decisions", label: "À décider", href: "/espace/etat/decisions" },
        { key: "informer", label: "Informer le terrain", href: "/espace/etat/informer" },
        { key: "capacites", label: "Former", href: "/espace/etat/capacites" }
      ]
    },
    {
      key: "projets", label: "Projets", href: "/espace/etat/portefeuille", icon: <HandCoins {...ICON} />,
      tabs: [
        { key: "portefeuille", label: "À financer", href: "/espace/etat/portefeuille" },
        { key: "programmes", label: "Lancés", href: "/espace/etat/programmes" },
        { key: "impacts", label: "Effets attendus", href: "/espace/etat/impacts" },
        { key: "accelerateur", label: "Mbàmbulaan Intelligence", href: "/espace/etat/accelerateur" }
      ]
    }
  ],
  hub: GUICHET,
  terrain: GUICHET
};

function owner(items: NavItem[], active: string) {
  return items.find((item) => item.key === active || item.also?.includes(active) || item.tabs?.some((t) => t.key === active || t.sub?.some((x) => x.key === active)));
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
                {current.tabs.map((t) => {
                  const on = t.key === active || Boolean(t.sub?.some((x) => x.key === active));
                  return <Link key={t.key} href={t.href} className={`${s.tab} ${on ? s.tabOn : ""}`} aria-current={on ? "page" : undefined}>{t.label}</Link>;
                })}
              </nav>
              {(() => {
                const sub = current.tabs.find((t) => t.sub?.some((x) => x.key === active))?.sub?.filter((x) => x.key !== "equipe" || admin);
                return sub && sub.length > 1 ? (
                  <nav className={s.subTabs} aria-label="Dans cette rubrique">
                    {sub.map((x) => <Link key={x.key} href={x.href} className={`${s.subTab} ${x.key === active ? s.subTabOn : ""}`} aria-current={x.key === active ? "page" : undefined}>{x.label}</Link>)}
                  </nav>
                ) : null;
              })()}
            </div>
          )}
          {children}{ctx.session.demo && <Suspense fallback={null}><VisiteGuidee /></Suspense>}</main>
      </div>
    </div>
  );
}

