import Link from "next/link";
import type { ReactNode } from "react";
import { FileText, HandCoins, HandHeart, ListChecks, Map as MapIcon, Megaphone, MessageCircle, Network, Radio } from "lucide-react";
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
}

const ICON = { size: 18, strokeWidth: 1.9 } as const;

// Un menu court par espace, sans « Autres vues » : chaque menu est une
// étape de la chaîne de valeur (signalé, traité, décidé, réglé, prévenu).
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
  hub: [
    { key: "tour", label: "Suivi", href: "/espace/hub", icon: <ListChecks {...ICON} />, also: ["capter", "situations"] },
    { key: "services", label: "Services à impact", href: "/espace/hub/services", icon: <HandHeart {...ICON} /> },
    {
      key: "reseau-groupe", label: "Réseau", href: "/espace/hub/reseau", icon: <Network {...ICON} />,
      tabs: [
        { key: "reseau", label: "Relais et partenaires", href: "/espace/hub/reseau" },
        { key: "relations", label: "Besoins et offres", href: "/espace/hub/relations" },
        { key: "equipements", label: "Équipements", href: "/espace/hub/equipements" },
        { key: "campagnes", label: "Campagnes à relayer", href: "/espace/hub/campagnes" },
        { key: "formation", label: "Formation", href: "/espace/hub/formation" },
        { key: "equipe", label: "Équipe et accès", href: "/espace/hub/equipe" }
      ]
    }
  ],
  terrain: [
    { key: "whatsapp", label: "Téléphone des acteurs", href: "/espace/terrain", icon: <MessageCircle {...ICON} />, also: ["dispositifs"] },
    { key: "quai", label: "Poste de quai", href: "/espace/terrain/quai", icon: <Radio {...ICON} /> }
  ]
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
  const visible = NAV[space].map((item) => ({ ...item, tabs: item.tabs?.filter((t) => t.key !== "equipe" || admin) }));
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
          {children}{ctx.session.demo && <VisiteGuidee />}</main>
      </div>
    </div>
  );
}

