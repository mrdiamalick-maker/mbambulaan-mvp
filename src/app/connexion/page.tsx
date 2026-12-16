"use client";

// Connexion à la plateforme Mbàmbulaan (Terrain · Coordination · État), dans la
// Charte Mbàmbulaan. Logique d'authentification inchangée : POST
// /api/auth/login puis redirection vers next ?? /espace (chaque rôle
// arrive dans son espace).
//
// Deux entrées, et deux seulement : « Découvrir » (visite guidée sur les
// données de démonstration, sans identifiant) et la connexion avec
// identifiant, réservée à l'équipe et aux partenaires du pilote.
import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, KeyRound } from "lucide-react";
import s from "./connexion.module.css";
import { inter, poppins } from "@/components/launch/fonts";

const BETA = process.env.MBAMBULAAN_PLATFORM_MODE === "beta";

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
            <h1 className={s.title}>Deux façons d&apos;entrer</h1>
            <p className={s.lead}>Terrain, Coordination et État : une même plateforme, du signal envoyé sur le quai jusqu&apos;à la décision.</p>
            <a href="/visite" className={s.discover}>
              <span className={s.discoverIcon}><Compass size={24} /></span>
              <span className={s.discoverText}>
                <span className={s.discoverOver}>Vous découvrez Mbàmbulaan</span>
                <span className={s.discoverTitle}>Découvrir la plateforme</span>
                <span className={s.discoverNote}>Visite guidée de 5 minutes · données de démonstration · sans identifiant</span>
              </span>
              <ArrowRight size={22} />
            </a>
          </section>

          <section className={s.card}>
            <span className={s.cardOver}><KeyRound size={16} /> Équipe et partenaires du pilote</span>
            <h2 className={s.cardTitle}>Se connecter</h2>
            <p className={s.cardLead}>{BETA ? "Avec l'identifiant remis par l'équipe Mbàmbulaan. Vous travaillez sur les données réelles du pilote." : "Avec l'identifiant remis par l'équipe Mbàmbulaan. Accès réservé à l'équipe et aux partenaires du pilote."}</p>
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
            <p className={s.help}>Pas encore d&apos;identifiant ? <Link href="/contact?profil=organisation" className={s.link}>Demander un accès</Link></p>
          </section>
        </div>
      </div>
    </main>
  );
}
