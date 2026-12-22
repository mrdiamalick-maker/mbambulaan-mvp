import type { Metadata } from "next";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

export const metadata: Metadata = {
  title: "Mentions légales | Mbàmbulaan",
  description: "Mentions légales du site Mbàmbulaan.sn.",
  alternates: { canonical: "/mentions-legales" }
};

export default function LegalNoticePage() {
  return (
    <SitePage>
      <SiteHero over="Informations légales" title="Mentions légales" />
      <div className={s.section}>
        <div className={`${s.wrap} ${s.narrow} ${s.prose}`}>
          <span className={`${s.tag} ${s.tagNeutral}`}>Version de prépublication : certaines informations juridiques seront complétées avant ouverture publique.</span>
          <section><h2>Éditeur du site</h2><p>Mbàmbulaan est une initiative privée sénégalaise, conçue et développée par EPIC CONSEIL. Les informations d’immatriculation complètes (raison sociale, forme juridique, siège social, numéro d’immatriculation) seront précisées ici lors de l’ouverture publique du site.</p></section>
          <section><h2>Contact</h2><p>malick_dia@hotmail.com</p></section>
          <section><h2>Hébergement</h2><p>Les informations relatives à l’hébergeur du site seront précisées ici lors de l’ouverture publique.</p></section>
          <section><h2>Propriété intellectuelle</h2><p>Les contenus publiés sur ce site (textes, données territoriales, identité visuelle) sont la propriété de Mbàmbulaan sauf mention contraire. Toute reproduction sans autorisation est interdite.</p></section>
          <section><h2>Données de démonstration</h2><p>Certains contenus, opportunités ou repères territoriaux affichés sur ce site sont explicitement identifiés comme des exemples ou des démonstrations éditoriales. Ils ne constituent pas des données officielles ou des engagements contractuels.</p></section>
          <section><h2>Canal WhatsApp</h2><p>Le canal WhatsApp n’est pas encore activé publiquement. La page Contact oriente vers un rappel qualifié (téléphone, e-mail) en attendant l’ouverture d’un numéro WhatsApp officiel.</p></section>
        </div>
      </div>
    </SitePage>
  );
}
