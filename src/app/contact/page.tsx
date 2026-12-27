"use client";

// Contact — une seule page pour écrire à l'équipe ou signaler une situation
// (l'ancienne page /partager y renvoie). Tout arrive dans la Coordination, carte
// « Reçu par le site public », via /api/public/requests.
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Building2, Check, HelpCircle, Lightbulb, Mail, MapPin, MessageCircle, Megaphone, Users } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { CONTACT_FIELDS, CONTACT_MSG_LABEL, CONTACT_PROFILES, SITUATION_KINDS, TERRITORIES, type ContactProfileKey, type SituationKind } from "@/data/public-v2-content";
import type { PublicRequestActorType, PublicRequestIntent } from "@/domain/public/request";

const PROFILE_INTENT: Record<ContactProfileKey, PublicRequestIntent> = {
  pro: "autre",
  organisation: "organisation",
  signaler: "autre",
  collaboration: "partenariat",
  info: "programme",
  autre: "autre"
};
const PROFILE_ACTOR: Record<ContactProfileKey, PublicRequestActorType> = {
  pro: "particulier",
  organisation: "institution",
  signaler: "particulier",
  collaboration: "organisation_professionnelle",
  info: "particulier",
  autre: "autre"
};

const KIND_INTENT: Record<SituationKind, PublicRequestIntent> = {
  quai: "organisation",
  conservation: "conservation",
  besoin: "equipement",
  infra: "maintenance",
  environnement: "autre",
  opportunite: "debouches",
  autre: "autre"
};

export default function ContactPage() {
  return (
    <Suspense fallback={null}>
      <ContactForm />
    </Suspense>
  );
}

function ContactForm() {
  const searchParams = useSearchParams();
  const asked = searchParams.get("profil");
  const initial = (asked && asked in CONTACT_FIELDS ? asked : null) as ContactProfileKey | null;

  const [profile, setProfile] = useState<ContactProfileKey | null>(initial);
  const [metier, setMetier] = useState("");
  const [kind, setKind] = useState<SituationKind | "">("");
  const [terr, setTerr] = useState("");
  const [org, setOrg] = useState("");
  const [orgType, setOrgType] = useState("");
  const [fonction, setFonction] = useState("");
  const [collab, setCollab] = useState("");
  const [sujet, setSujet] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const fields = profile ? CONTACT_FIELDS[profile] : [];

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    const hasPhone = tel.replace(/[^0-9+]/g, "").length >= 8;
    const hasEmail = /^\S+@\S+\.\S+$/.test(email);
    // Mêmes règles que le serveur, avec un message précis pour chaque cas.
    if (!nom.trim() || (!hasPhone && !hasEmail)) { setError("Merci d’indiquer votre nom, un moyen de contact (e-mail ou téléphone) et votre message."); return; }
    if (tel.trim() && !hasPhone) { setError("Le numéro de téléphone n’est pas complet : vérifiez-le, ou laissez-le vide si vous donnez un e-mail."); return; }
    if (email.trim() && !hasEmail) { setError("L’adresse e-mail n’est pas valide."); return; }
    if (msg.trim().length < 8) { setError("Votre message est un peu court : ajoutez quelques mots."); return; }
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/public/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "web",
          intent: profile === "signaler" && kind ? KIND_INTENT[kind] : PROFILE_INTENT[profile],
          category: profile === "signaler" && kind ? SITUATION_KINDS.find(([k]) => k === kind)?.[1] : CONTACT_PROFILES.find(([k]) => k === profile)?.[1],
          territory: terr === "autre" ? undefined : terr || undefined,
          description: msg.trim(),
          actorType: PROFILE_ACTOR[profile],
          organization: org.trim() || undefined,
          contactName: nom.trim(),
          phone: tel.trim(),
          email: email.trim() || undefined,
          preferredChannel: hasPhone ? "whatsapp" : "email",
          consent: true,
          context: { page: profile === "signaler" ? "signaler" : "contact", profile, metier: metier || undefined, orgType: orgType || undefined, fonction: fonction.trim() || undefined, collab: collab || undefined, sujet: sujet || undefined }
        })
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(typeof payload?.error === "string" ? payload.error : "L’envoi n’a pas abouti. Réessayez dans un instant.");
        return;
      }
      setReference(payload.reference);
    } catch {
      setError("L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.");
    } finally {
      setPending(false);
    }
  }

  function reset() {
    setProfile(null);
    setMetier(""); setKind(""); setTerr(""); setOrg(""); setOrgType(""); setFonction(""); setCollab(""); setSujet("");
    setNom(""); setEmail(""); setTel(""); setMsg(""); setError(null); setReference(null);
  }

  const PROFILE_ICONS: Record<ContactProfileKey, React.ReactNode> = {
    pro: <Users size={20} />,
    organisation: <Building2 size={20} />,
    signaler: <Megaphone size={20} />,
    collaboration: <Lightbulb size={20} />,
    info: <HelpCircle size={20} />,
    autre: <MessageCircle size={20} />
  };
  const select = (value: string, set: (v: string) => void, options: string[], label: string) => (
    <label className={s.field}>{label}
      <select className={s.select} value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Choisir…</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <SitePage>
      <SiteHero
        over="Contact"
        title="Parlons de votre programme, de votre territoire ou de votre quai"
        lead="Institution, partenaire ou acteur de la filière : votre message arrive directement à l'équipe Mbàmbulaan, qui vous répond et oriente la suite."
      />
      <section className={s.section}>
        <div className={`${s.wrap} ${s.formLayout}`}>
          <aside className={s.aside}>
            <div className={`${s.card} ${s.cardNight}`}>
              <h2 className={s.h3}>Une présentation pour votre institution ?</h2>
              <p className={s.text}>Nous présentons Mbàmbulaan en 30 minutes, sur les quais et les priorités qui vous concernent.</p>
              <ul className={s.list} style={{ color: "#fff" }}>
                {["Vue nationale et Atlas du littoral", "Signaux du terrain suivis jusqu'au résultat", "Projets finançables et accompagnement"].map((t) => (
                  <li key={t} style={{ color: "#fff" }}><Check size={18} />{t}</li>
                ))}
              </ul>
              <a href="/visite" className={`${s.btn} ${s.btnSky}`} style={{ alignSelf: "flex-start" }}>Découvrir la plateforme <ArrowRight size={18} /></a>
            </div>
            <div className={`${s.card} ${s.cardFlat}`}>
              <a href="mailto:malick_dia@hotmail.com" className={s.contactLine}><Mail size={20} />malick_dia@hotmail.com</a>
              <span className={s.contactLine}><MapPin size={20} />Dakar, Sénégal</span>
              <span className={s.hint}>Vos coordonnées servent uniquement à vous répondre.</span>
            </div>
          </aside>

          <div style={{ display: "flex", flexDirection: "column", gap: 28, minWidth: 0 }}>
            {reference ? (
              <div className={s.success} role="status">
                <span className={s.successIcon}><Check size={28} /></span>
                <h2 className={s.h2}>Merci, votre message est bien parti.</h2>
                <p className={s.text}>Nous vous répondons dans les meilleurs délais. Votre référence : <strong style={{ color: "#042442" }}>{reference}</strong></p>
                <button type="button" onClick={reset} className={`${s.btn} ${s.btnBlue}`} style={{ alignSelf: "flex-start" }}>Écrire un autre message</button>
              </div>
            ) : (
              <>
                <fieldset className={s.choices}>
                  <legend className={s.legend}>Vous êtes…</legend>
                  {CONTACT_PROFILES.map(([key, label, hint]) => {
                    const active = profile === key;
                    return (
                      <button key={key} type="button" onClick={() => setProfile(key)} aria-pressed={active} className={`${s.choice} ${active ? s.choiceOn : ""}`}>
                        <span className={s.choiceIcon}>{PROFILE_ICONS[key]}</span>
                        <span className={s.choiceText}>
                          <span className={s.choiceTitle}>{label}</span>
                          {hint && <span className={s.choiceHint}>{hint}</span>}
                        </span>
                      </button>
                    );
                  })}
                </fieldset>

                {profile && (
                  <form onSubmit={submit} className={s.form}>
                    {fields.length > 0 && (
                      <div className={s.fields}>
                        {fields.includes("kind") && (
                          <label className={s.field}>Type de situation
                            <select className={s.select} value={kind} onChange={(e) => setKind(e.target.value as SituationKind)}>
                              <option value="">Choisir…</option>
                              {SITUATION_KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                            </select>
                          </label>
                        )}
                        {fields.includes("metier") && select(metier, setMetier, ["Pêcheur", "Mareyeur·se", "Transformatrice·teur", "Commerçant·e", "Propriétaire de pirogue", "Autre métier"], "Votre métier")}
                        {fields.includes("terr") && (
                          <label className={s.field}>Territoire
                            <select className={s.select} value={terr} onChange={(e) => setTerr(e.target.value)}>
                              <option value="">Choisir…</option>
                              {TERRITORIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                              <option value="autre">Autre</option>
                            </select>
                          </label>
                        )}
                        {fields.includes("org") && <label className={s.field}>Organisation<input className={s.input} value={org} onChange={(e) => setOrg(e.target.value)} /></label>}
                        {fields.includes("orgType") && select(orgType, setOrgType, ["Institution publique", "Collectivité territoriale", "Organisation professionnelle", "ONG / association", "Entreprise", "Partenaire technique ou financier", "Recherche / université"], "Type d’organisation")}
                        {fields.includes("fonction") && <label className={s.field}>Votre fonction<input className={s.input} value={fonction} onChange={(e) => setFonction(e.target.value)} /></label>}
                        {fields.includes("collab") && select(collab, setCollab, ["Projet territorial", "Formation", "Recherche / connaissance", "Contenus / médias", "Financement", "Autre"], "Nature de la collaboration")}
                        {fields.includes("sujet") && select(sujet, setSujet, ["Le programme Mbàmbulaan", "L’Atlas", "Les contenus", "Presse", "Autre"], "Sujet")}
                      </div>
                    )}
                    <div className={s.fields}>
                      <label className={s.field}>Nom<input className={s.input} value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
                      <label className={s.field}>E-mail<input className={s.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
                      <label className={s.field}>Téléphone <small>WhatsApp de préférence</small><input className={s.input} value={tel} onChange={(e) => setTel(e.target.value)} placeholder="+221" autoComplete="tel" inputMode="tel" /></label>
                    </div>
                    <label className={s.field}>{CONTACT_MSG_LABEL[profile]}
                      <textarea className={s.textarea} value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} />
                    </label>
                    {error && <p role="alert" className={s.error}>{error}</p>}
                    <div className={s.formFoot}>
                      <span className={s.hint}>Vos coordonnées servent uniquement à vous répondre.</span>
                      <button type="submit" disabled={pending} className={`${s.btn} ${s.btnSky}`}>{pending ? "Envoi…" : "Envoyer"}</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </SitePage>
  );
}
