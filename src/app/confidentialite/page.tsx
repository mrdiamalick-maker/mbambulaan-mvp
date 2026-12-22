import type { Metadata } from "next";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

export const metadata: Metadata = {
  title: "Confidentialité | Mbàmbulaan",
  description: "Comment Mbàmbulaan traite les informations que vous nous transmettez.",
  alternates: { canonical: "/confidentialite" }
};

const sections = [
  {
    title: "Quelles informations sont collectées",
    text: "Lorsque vous décrivez un besoin, proposez une capacité ou nous contactez, nous collectons les informations que vous transmettez volontairement : nom, organisation, territoire, téléphone, e-mail, canal préféré et description de votre demande."
  },
  {
    title: "Pourquoi ces informations",
    text: "Ces informations servent exclusivement à qualifier votre demande et à organiser la suite avec vous : reprise de contact, mise en relation qualifiée, suivi. Elles ne sont jamais publiées ni utilisées pour constituer un annuaire public."
  },
  {
    title: "Qui y a accès",
    text: "Vos coordonnées sont accessibles uniquement à l’équipe Mbàmbulaan en charge de la qualification et du suivi de votre demande. Elles ne sont ni vendues, ni partagées avec des tiers à des fins commerciales."
  },
  {
    title: "Consentement",
    text: "Chaque formulaire du site demande votre accord explicite avant l’envoi. Vous pouvez à tout moment demander la suppression de vos informations en écrivant à malick_dia@hotmail.com."
  },
  {
    title: "Durée de conservation",
    text: "Les informations sont conservées le temps nécessaire au traitement de votre demande puis archivées ou supprimées selon la nature de la relation avec Mbàmbulaan."
  },
  {
    title: "Mesure d’audience",
    text: "Le site mesure des événements de navigation agrégés (pages consultées, parcours engagés) pour améliorer l’expérience et comprendre les besoins de la filière. Cette mesure n’est pas nominative et ne constitue pas un profilage individuel."
  }
];

export default function PrivacyPage() {
  return (
    <SitePage>
      <SiteHero over="Confidentialité" title="Comment Mbàmbulaan protège vos informations" />
      <div className={s.section}>
        <div className={`${s.wrap} ${s.narrow} ${s.prose}`}>
          <span className={`${s.tag} ${s.tagNeutral}`}>Version de prépublication : certaines informations juridiques seront complétées avant ouverture publique.</span>
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          <section>
            <h2>Qui développe Mbàmbulaan</h2>
            <p>Mbàmbulaan est une initiative privée sénégalaise, conçue et développée par EPIC CONSEIL.</p>
          </section>
        </div>
      </div>
    </SitePage>
  );
}
