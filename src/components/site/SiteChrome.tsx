"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { fontVars } from "./font-vars";
import s from "./site.module.css";

const LINKS: Array<{ href: string; label: string }> = [
  { href: "/#produit", label: "Produit" },
  { href: "/atlas", label: "Atlas" },
  { href: "/decouvrir", label: "Découvrir la filière" },
  { href: "/mbambulaan", label: "Le programme" },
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
            <Link key={l.href} href={l.href} className={`${s.navLink} ${pathname === l.href ? s.navOn : ""}`} aria-current={pathname === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={s.navActions}>
          <Link href="/connexion" className={s.navLogin}>Se connecter</Link>
          <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnSky} ${s.btnSm}`}>Demander une démo</Link>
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
          <Link href="/partager" className={s.drawerLink}>Partager une information</Link>
          <Link href="/connexion" className={s.drawerLink}>Se connecter</Link>
          <Link href="/contact?profil=organisation" className={`${s.btn} ${s.btnSky}`}>Demander une démo</Link>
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
            <span>Connecter les acteurs. Organiser la filière. Créer de nouvelles opportunités.</span>
          </div>
          <div className={s.footerCols}>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Produit</span>
              <Link href="/#demo" className={s.footerLink}>Essayer</Link>
              <Link href="/solutions" className={s.footerLink}>Comment ça marche</Link>
              <Link href="/connexion" className={s.footerLink}>Se connecter</Link>
            </div>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Explorer</span>
              <Link href="/atlas" className={s.footerLink}>Atlas des territoires</Link>
              <Link href="/decouvrir" className={s.footerLink}>Découvrir la filière</Link>
              <Link href="/opportunites" className={s.footerLink}>Opportunités</Link>
              <Link href="/mbambulaan" className={s.footerLink}>Le programme</Link>
            </div>
            <div className={s.footerCol}>
              <span className={s.footerTitle}>Contact</span>
              <Link href="/contact" className={s.footerLink}>Nous écrire</Link>
              <Link href="/partager" className={s.footerLink}>Partager une information</Link>
            </div>
          </div>
        </div>
        <div className={s.footerBottom}>
          <span>Un produit d&apos;Epic Conseil · Dakar, Sénégal</span>
          <span className={s.footerLegal}>
            <Link href="/mentions-legales" className={s.footerLink}>Mentions légales</Link>
            <Link href="/confidentialite" className={s.footerLink}>Confidentialité</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
