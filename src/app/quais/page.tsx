import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { QUAIS_MUSEE } from "@/domain/musee";
import m from "@/components/musee/musee.module.css";

export const metadata: Metadata = { title: "Les quais · Mbàmbulaan", description: "Le musée vivant des quais de pêche du Sénégal : l'originalité de chaque quai, ce qu'on y voit, ce qu'on y fait." };

// Le musée vivant des quais : une salle par quai, du nord au sud.
export default function QuaisPage() {
  return (
    <SitePage>
      <SiteHero
        over="Les quais"
        title="Le musée vivant des quais de pêche."
        lead="Chaque quai a son histoire, ses métiers, ses couleurs. Venez les découvrir avec ceux qui y vivent : une découverte, une rencontre, un atelier. Chaque visite fait vivre le quai."
      />
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap}>
          <div className={m.coast} style={{ paddingTop: 32 }}>
            {QUAIS_MUSEE.map((q, i) => (
              <Link key={q.slug} href={`/quais/${q.slug}`} className={m.room}>
                <div className={m.roomImg} style={{ backgroundImage: `url('${q.photo}')` }} role="img" aria-label={`Photo d'illustration, ${q.name}`}>
                  <span className={m.roomNum}>{i + 1}</span>
                </div>
                <div className={m.roomBody}>
                  <span className={m.roomMeta}>{q.coast} · {q.fromDakar === "dans Dakar" ? "dans Dakar" : `${q.fromDakar} de Dakar`}</span>
                  <h2 className={m.roomName}>{q.name}</h2>
                  <p className={m.roomTag}>{q.tagline}</p>
                  <span className={m.roomCta}>Entrer dans le quai <ArrowRight size={16} /></span>
                </div>
              </Link>
            ))}
            <p className={m.soon}>D&apos;autres quais rejoindront le musée, avec leurs CLPA : Mbour, Hann, Soumbédioune, Kafountine…</p>
          </div>
          <p className={s.text} style={{ marginTop: 20, fontSize: 13.5 }}>Du nord au sud. Photos d&apos;illustration. Les faits viennent de sources publiques citées sur chaque page ; les dates, prix et places des activités sont de démonstration.</p>
        </div>
      </section>
    </SitePage>
  );
}
