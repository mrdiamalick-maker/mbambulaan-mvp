"use client";

// Connexion à la plateforme Mbàmbulaan (Terrain · Hub · État), dans la
// Charte Mbàmbulaan. Logique d'authentification inchangée : POST
// /api/auth/login puis redirection vers next ?? /espace (chaque rôle
// arrive dans son espace).
//
// En mode démonstration uniquement (DEMO_MODE, les mêmes comptes que ceux
// que crée ensureDemoAccount), trois accès directs permettent de dérouler
// le parcours devant un partenaire sans taper d'identifiant.
import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Landmark, Loader2, Radar, Smartphone } from "lucide-react";
import s from "./connexion.module.css";
import { inter, poppins } from "@/components/launch/fonts";

const DEMO = process.env.DEMO_MODE === "true" && process.env.MBAMBULAAN_PLATFORM_MODE !== "beta";
const DEMO_PASSWORD = "demo-mbambulaan-2026";

const DEMO_ACCESS = [
  { email: "ministere@mbambulaan.sn", space: "Mbàmbulaan État", who: "Compte Ministère", icon: Landmark },
  { email: "administrateur@mbambulaan.sn", space: "Mbàmbulaan Hub", who: "Administration · accès aux trois espaces", icon: Radar },
  { email: "capitaine@mbambulaan.sn", space: "Mbàmbulaan Terrain", who: "Compte capitaine", icon: Smartphone }
];

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const login = async (id: string, secret: string, key: string) => {
    setPending(key);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: id, password: secret })
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Une erreur est survenue.");
        return;
      }
      router.push(searchParams.get("next") ?? "/espace");
    } catch {
      setError("Connexion impossible pour le moment. Réessayez.");
    } finally {
      setPending(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    login(email, password, "form");
  };

  return (
    <main className={`${s.page} ${poppins.variable} ${inter.variable}`}>
      <div className={s.wrap}>
        <Link href="/" className={s.back}><ArrowLeft size={16} /> Retour au site</Link>
        <div className={s.grid}>
          <section className={s.intro}>
            <span className={s.brand}>Mbàmbulaan</span>
            <h1 className={s.title}>Accéder à la plateforme</h1>
            <p className={s.lead}>Terrain, Hub et État : une même plateforme, du message envoyé sur le quai jusqu&apos;à la décision.</p>
            <p className={s.lead} style={{ fontSize: 15 }}>
              Vous découvrez Mbàmbulaan ? <a href="/visite" style={{ color: "inherit", fontWeight: 600 }}>Lancer la visite guidée</a>, sans identifiant.
            </p>
            {DEMO && (
              <div className={s.demo}>
                <span className={s.over}>Accès de démonstration</span>
                {DEMO_ACCESS.map((access) => {
                  const Icon = access.icon;
                  return (
                    <button key={access.email} type="button" className={s.demoBtn} onClick={() => login(access.email, DEMO_PASSWORD, access.email)} disabled={pending !== null}>
                      <span className={s.demoIcon}><Icon size={20} /></span>
                      <span className={s.demoText}>
                        <span className={s.demoSpace}>{access.space}</span>
                        <span className={s.demoWho}>{access.who}</span>
                      </span>
                      {pending === access.email ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                    </button>
                  );
                })}
                <p className={s.demoNote}>Données de démonstration, non officielles.</p>
              </div>
            )}
          </section>

          <section className={s.card}>
            <h2 className={s.cardTitle}>Se connecter avec un identifiant</h2>
            <form onSubmit={submit} className={s.form}>
              <label className={s.label}>
                Adresse e-mail
                <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={s.input} />
              </label>
              <label className={s.label}>
                Mot de passe
                <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className={s.input} />
              </label>
              {error ? <p role="alert" className={s.error}>{error}</p> : null}
              <button disabled={pending !== null} className={s.submit}>
                {pending === "form" ? "Connexion…" : "Se connecter"}
              </button>
            </form>
            <p className={s.help}>Pas encore d&apos;accès ? <Link href="/contact?profil=organisation" className={s.link}>Nous contacter</Link></p>
          </section>
        </div>
      </div>
    </main>
  );
}
