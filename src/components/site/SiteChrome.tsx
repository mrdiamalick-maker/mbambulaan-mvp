"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { fontVars } from "./font-vars";
import s from "./site.module.css";

function isOn(pathname: string | null, href: string) {
  return pathname === href || (href === "/soutenir" && Boolean(pathname?.startsWith("/filiere"))) || (href === "/quais" && Boolean(pathname?.startsWith("/quais/")));
}

const LINKS: Array<{ href: string; label: string }> = [
  { href: "/mbambulaan", label: "Le programme" },
  { href: "/quais", label: "Les quais" },
  { href: "/soutenir", label: "Agir pour un quai" },
  { href: "/questions", label: "Questions" },
  { href: "/contact", label: "Contact" }
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className={`${s.tokens} ${fontVars} ${s.nav}`}>
      <div className={`${s.wrap} ${s.navInner}`}>
        <Link href="/" className={s.brand} aria-label="Mbàmbulaan, accueil">Mbàmbulaan</Link>
        <nav className={s.navLinks} aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`${s.navLink} ${isOn(pathname, l.href) ? s.navOn : ""}`} aria-current={isOn(pathname, l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={s.navActions}>
          <Link href="/connexion" className={s.navLogin}>Connexion</Link>
          <a href="/visite" className={`${s.btn} ${s.btnSky} ${s.btnSm}`}>Découvrir</a>
          <button className={s.menuBtn} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className={s.drawer} aria-label="Menu">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={s.drawerLink}>{l.label}</Link>
          ))}
          <Link href="/connexion" className={s.drawerLink}>Connexion</Link>
          <a href="/visite" className={`${s.btn} ${s.btnSky}`}>Ouvrir le Guichet</a>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={`${s.tokens} ${fontVars} ${s.footer}`}>
      <div className={s.wrap}>
        <div className={s.footerTop}>
          <div className={s.footerIntro}>
            <Link href="/" className={s.brand}>Mbàmbulaan</Link>
            <span>Du quai à la décision. Un programme de développement de la pêche artisanale et de l&apos;économie maritime, proposé à l&apos;État.</span>
          </div>
          <div className={s.footerCols}>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Le programme en action</span>
              <a href="/visite" className={s.footerLink}>Visite guidée</a>
              <Link href="/connexion" className={s.footerLink}>Connexion</Link>
            </div>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Programme</span>
              <Link href="/mbambulaan" className={s.footerLink}>Le programme</Link>
              <Link href="/pour-vous" className={s.footerLink}>Pour les gens du quai</Link>
              <Link href="/quais" className={s.footerLink}>Les quais</Link>
              <Link href="/soutenir" className={s.footerLink}>Agir pour un quai</Link>
              <Link href="/suivi" className={s.footerLink}>Suivre ma demande</Link>
              <Link href="/videos" className={s.footerLink}>Vidéos</Link>
              <Link href="/questions" className={s.footerLink}>Questions fréquentes</Link>
            </div>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Contact</span>
              <Link href="/contact" className={s.footerLink}>Nous écrire</Link>
              <Link href="/contact?profil=signaler" className={s.footerLink}>Signaler une situation</Link>
            </div>
          </div>
        </div>
        <div className={s.footerBottom}>
          <span>Une initiative sénégalaise · Plateforme conçue par Epic Conseil · Dakar</span>
          <span className={s.footerLegal}>
            <Link href="/mentions-legales" className={s.footerLink}>Mentions légales</Link>
            <Link href="/confidentialite" className={s.footerLink}>Confidentialité</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
