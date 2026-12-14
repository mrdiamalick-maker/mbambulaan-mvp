"use client";

// Partager une information — Public V2, écran "07 Partager une information".
// Assistant à 4 étapes (quoi → où → description → coordonnées ou anonyme),
// branché sur le backend réel /api/public/requests (createPublicRequest) :
// aucune nouvelle table, le champ "anonymous" de la route autorise une
// soumission sans nom ni téléphone en forçant contactName="Anonyme" côté
// serveur, quoi que le client ait pu envoyer.
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { SINCE_OPTIONS, SITUATION_KINDS, TERRITORIES, WHO_OPTIONS, type SituationKind } from "@/data/public-v2-content";
import type { PublicRequestIntent } from "@/domain/public/request";

const KIND_INTENT: Record<SituationKind, PublicRequestIntent> = {
  quai: "organisation",
  conservation: "conservation",
  besoin: "equipement",
  infra: "maintenance",
  environnement: "autre",
  opportunite: "debouches",
  autre: "autre"
};

const STEP_NAMES = ["Quoi", "Où", "Description", "Coordonnées"];

export default function PartagerPage() {
  return (
    <Suspense fallback={null}>
      <PartagerForm />
    </Suspense>
  );
}

function PartagerForm() {
  const searchParams = useSearchParams();
  const prefTerritoire = searchParams.get("territoire") ?? "";

  const [step, setStep] = useState(1);
  const [kind, setKind] = useState<SituationKind | null>(null);
  const [territoire, setTerritoire] = useState(prefTerritoire);
  const [lieu, setLieu] = useState("");
  const [desc, setDesc] = useState("");
  const [since, setSince] = useState<string | null>(null);
  const [who, setWho] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [anon, setAnon] = useState(false);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);


  function toggleWho(label: string) {
    setWho((prev) => (prev.includes(label) ? prev.filter((w) => w !== label) : [...prev, label]));
  }

  function back() {
    setError("");
    setStep((n) => Math.max(1, n - 1));
  }

  function next() {
    setError("");
    if (step === 1 && !kind) return setError("Choisissez ce qui se passe.");
    if (step === 2 && !territoire) return setError("Choisissez un territoire, ou « Autre lieu ».");
    if (step === 3 && desc.trim().length < 8) return setError("Décrivez en quelques mots ce que vous avez observé.");
    if (step < 4) return setStep((n) => n + 1);
    void submit();
  }

  async function submit() {
    if (!anon) {
      const hasPhone = tel.replace(/[^0-9+]/g, "").length >= 8;
      const hasEmail = /^\S+@\S+\.\S+$/.test(email);
      if (!hasPhone && !hasEmail) {
        setError("Indiquez un téléphone ou un e-mail, ou cochez « Je préfère rester anonyme ».");
        return;
      }
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/public/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "web",
          intent: kind ? KIND_INTENT[kind] : "autre",
          category: kind ? SITUATION_KINDS.find(([k]) => k === kind)?.[1] : undefined,
          territory: territoire === "autre" ? undefined : territoire,
          description: desc.trim(),
          actorType: role === "Organisation / institution" ? "institution" : role === "Autre" ? "autre" : "particulier",
          anonymous: anon,
          contactName: nom.trim(),
          phone: tel.trim(),
          email: email.trim() || undefined,
          preferredChannel: tel.trim() ? "whatsapp" : email.trim() ? "email" : "whatsapp",
          consent: true,
          context: { page: "partager", lieu: lieu.trim() || undefined, since: since ?? undefined, who: who.length ? who.join(", ") : undefined, role: role || undefined },
          attachmentNote: fileName ? `Pièce jointe annoncée par la personne (non transmise techniquement à ce stade) : ${fileName}` : undefined
        })
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Une erreur est survenue.");
        return;
      }
      setReference(payload.reference);
    } catch {
      setError("La connexion a échoué. Merci de réessayer.");
    } finally {
      setPending(false);
    }
  }

  function reset() {
    setStep(1);
    setKind(null);
    setTerritoire("");
    setLieu("");
    setDesc("");
    setSince(null);
    setWho([]);
    setFileName(null);
    setAnon(false);
    setNom("");
    setTel("");
    setEmail("");
    setRole("");
    setError("");
    setReference(null);
  }

  return (
    <SitePage>
      <SiteHero
        over="Partager une information"
        title="Ce qui se passe sur votre quai compte"
        lead="Un problème, un besoin, une opportunité, une situation que d'autres devraient connaître ? Dites-le simplement : quelques minutes suffisent, et l'équipe Mbàmbulaan s'en saisit."
      />
      <section className={s.section}>
        <div className={`${s.wrap} ${s.formLayout}`}>
          <aside className={s.aside}>
            <div className={`${s.card} ${s.cardFlat}`}>
              <span className={s.icon}><ShieldCheck size={22} /></span>
              <h2 className={s.h3}>Ce que devient votre information</h2>
              <ul className={s.list}>
                {["L'équipe lit chaque information reçue.", "Elle est vérifiée, complétée ou recoupée avec d'autres sources.", "Si elle demande une suite, elle devient une situation suivie jusqu'au résultat."].map((t) => (
                  <li key={t}><Check size={18} />{t}</li>
                ))}
              </ul>
              <p className={s.hint}>Partager une information ne la rend pas officielle. Vos coordonnées ne sont jamais publiées ; vous pouvez rester anonyme.</p>
            </div>
          </aside>

          <div className={s.wizard}>
            {!reference ? (
              <>
                <div className={s.stepper} aria-label={`Étape ${step} sur 4`}>
                  {STEP_NAMES.map((name, i) => (
                    <span key={name} className={`${s.stepItem} ${i < step ? s.stepDone : ""}`}><i />{name}</span>
                  ))}
                </div>

                {step === 1 && (
                  <fieldset className={s.choices} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <legend className={s.stepTitle}>Que se passe-t-il ?</legend>
                    <div className={s.kinds}>
                      {SITUATION_KINDS.map(([k, label, hint]) => (
                        <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k} className={`${s.choice} ${kind === k ? s.choiceOn : ""}`}>
                          <span className={s.choiceText}>
                            <span className={s.choiceTitle}>{label}</span>
                            <span className={s.choiceHint}>{hint}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <fieldset className={s.choices} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    <legend className={s.stepTitle}>Où ?</legend>
                    <label className={s.field}>
                      Territoire
                      <select className={s.select} value={territoire} onChange={(e) => setTerritoire(e.target.value)}>
                        <option value="">Choisir un territoire</option>
                        {TERRITORIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                        <option value="autre">Autre lieu</option>
                      </select>
                    </label>
                    <label className={s.field}>
                      Lieu précis <small>Quai, plage, marché, quartier… (facultatif)</small>
                      <input className={s.input} value={lieu} onChange={(e) => setLieu(e.target.value)} placeholder="Ex. : quai de pêche, côté marché" />
                    </label>
                  </fieldset>
                )}

                {step === 3 && (
                  <fieldset className={s.choices} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                    <legend className={s.stepTitle}>Décrivez simplement</legend>
                    <label className={s.field}>
                      Ce que vous avez observé
                      <textarea className={s.textarea} value={desc} onChange={(e) => setDesc(e.target.value)} rows={5} placeholder="Avec vos mots : ce qui se passe, ce que cela change pour les personnes concernées." />
                    </label>
                    <div className={s.field}>
                      <span>Depuis quand ? <small>si vous le savez</small></span>
                      <div className={s.pills}>
                        {SINCE_OPTIONS.map((o) => (
                          <button key={o} type="button" onClick={() => setSince(o)} aria-pressed={since === o} className={`${s.pill} ${since === o ? s.pillOn : ""}`}>{o}</button>
                        ))}
                      </div>
                    </div>
                    <div className={s.field}>
                      <span>Qui est concerné ? <small>plusieurs choix possibles</small></span>
                      <div className={s.pills}>
                        {WHO_OPTIONS.map((o) => (
                          <button key={o} type="button" onClick={() => toggleWho(o)} aria-pressed={who.includes(o)} className={`${s.pill} ${who.includes(o) ? s.pillOn : ""}`}>{o}</button>
                        ))}
                      </div>
                    </div>
                    <label className={s.field}>
                      Photo ou document <small>facultatif · JPG, PNG ou PDF</small>
                      <span className={s.file}>
                        <b>Ajouter un fichier</b>
                        <span style={{ fontSize: 14, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fileName ?? "Aucun fichier choisi"}</span>
                        <input type="file" accept="image/*,.pdf" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
                      </span>
                    </label>
                  </fieldset>
                )}

                {step === 4 && (
                  <fieldset className={s.choices} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    <legend className={s.stepTitle}>Comment pouvons-nous vous recontacter ?</legend>
                    <p className={s.text}>Facultatif. Cela nous permet de vous poser une question si besoin. Vos coordonnées ne sont jamais publiées.</p>
                    <label className={s.check}>
                      <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
                      Je préfère rester anonyme
                    </label>
                    {!anon && (
                      <div className={s.fields}>
                        <label className={s.field}>Nom<input className={s.input} value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
                        <label className={s.field}>Téléphone / WhatsApp<input className={s.input} value={tel} onChange={(e) => setTel(e.target.value)} inputMode="tel" placeholder="+221" autoComplete="tel" /></label>
                        <label className={s.field}>E-mail<input className={s.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
                        <label className={s.field}>Vous êtes
                          <select className={s.select} value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="">Choisir…</option>
                            <option>Professionnel·le de la filière</option>
                            <option>Habitant·e</option>
                            <option>Organisation / institution</option>
                            <option>Autre</option>
                          </select>
                        </label>
                      </div>
                    )}
                  </fieldset>
                )}

                {error && <p role="alert" className={s.error}>{error}</p>}

                <div className={s.wizardFoot}>
                  {step > 1 ? <button type="button" onClick={back} className={s.back}>← Retour</button> : null}
                  <span style={{ flex: 1 }} />
                  <button type="button" onClick={next} disabled={pending} className={`${s.btn} ${s.btnSky}`}>
                    {pending ? "Envoi…" : step < 4 ? "Continuer" : "Envoyer"}
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }} role="status">
                <span className={s.successIcon}><Check size={28} /></span>
                <h2 className={s.h2}>Merci, votre information a bien été reçue.</h2>
                <p className={s.text}>Conservez cette référence si vous souhaitez nous en reparler : <strong style={{ color: "#042442" }}>{reference}</strong></p>
                <ol className={s.steps}>
                  <li>Notre équipe lit chaque information reçue.</li>
                  <li>Elle peut être vérifiée, complétée ou recoupée avec d’autres sources.</li>
                  <li>Si vous avez laissé vos coordonnées, nous pourrons vous recontacter.</li>
                </ol>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <button type="button" onClick={reset} className={`${s.btn} ${s.btnBlue}`}>Partager autre chose</button>
                  <Link href="/atlas" className={`${s.btn} ${s.btnGhost}`}>Explorer l’Atlas</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </SitePage>
  );
}
