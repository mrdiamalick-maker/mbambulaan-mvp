import Link from "next/link";
import { ArrowRight, Lock, UserRound } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";

export const metadata = { title: "Espace État · sur invitation · Mbàmbulaan" };

// L'espace État est privé : présenté sur invitation (facilitateurs,
// partenaires, et l'État). Ici, on entre le code reçu de l'équipe.
export default async function EspaceEtatPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <SitePage>
      <SiteHero
        over="Espace État"
        title="Un espace réservé, sur invitation."
        lead="L'espace État est le cockpit du programme : l'Atlas du littoral, les décisions et le suivi. Il est présenté sur invitation à nos facilitateurs et à nos partenaires, puis ouvert à l'État dans le cadre d'un accord."
      />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap} style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "start" }}>
          <div className={s.card}>
            <h2 className={s.h3} style={{ display: "flex", alignItems: "center", gap: 10, margin: 0 }}><UserRound size={20} /> Vous avez un compte ?</h2>
            <p className={s.text}>Chaque invité reçoit un accès à son nom, avec son adresse e-mail et son mot de passe.</p>
            <Link href="/connexion?next=/espace/etat" className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start" }}>Se connecter <ArrowRight size={16} /></Link>
          </div>
          <form className={s.card} method="post" action="/api/acces-etat">
            <h2 className={s.h3} style={{ display: "flex", alignItems: "center", gap: 10, margin: 0 }}><Lock size={20} /> Vous avez reçu un code de présentation ?</h2>
            <label className={s.field}>
              Code d&apos;invitation
              <input className={s.input} name="code" type="password" autoComplete="off" required minLength={6} maxLength={80} />
            </label>
            {erreur && <p className={s.error} role="alert">Ce code n&apos;est pas valable. Vérifiez-le auprès de l&apos;équipe Mbàmbulaan.</p>}
            <button type="submit" className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start" }}>Entrer <ArrowRight size={16} /></button>
          </form>
          <div className={s.card}>
            <h2 className={s.h3} style={{ margin: 0 }}>Demander une présentation</h2>
            <p className={s.text}>Vous êtes un facilitateur, un partenaire ou une institution ? Écrivez-nous : nous vous présentons l&apos;espace État.</p>
            <Link href="/contact" className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start" }}>Nous écrire <ArrowRight size={16} /></Link>
            <p className={s.text}>En attendant, le Guichet est ouvert à tous en démonstration.</p>
            <a href="/visite" className={s.btn} style={{ alignSelf: "flex-start", border: "1.5px solid #DCE3EA" }}>Ouvrir le Guichet</a>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
