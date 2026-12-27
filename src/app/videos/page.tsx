import type { Metadata } from "next";
import Link from "next/link";
import { SitePage, SiteHero, site as s } from "@/components/site/SitePage";
import { VIDEOS } from "@/components/site/videos";

export const metadata: Metadata = {
  title: "Mbàmbulaan — Vidéos",
  description: "Toutes les vidéos de Mbàmbulaan : le programme, les quatre missions, les services à impact, chaque niveau, la prévention en mer."
};

const GROUPS = ["Comprendre", "Les services à impact", "Le programme en action", "Prévenir les risques en mer"];

export default function VideosPage() {
  return (
    <SitePage>
      <SiteHero over="Vidéos" title="Mbàmbulaan, en images." lead="Pas le temps de lire ? Tout le programme est ici, en courtes vidéos : commencez par la première." />
      {GROUPS.map((group, gi) => (
        <section key={group} className={`${s.section} ${gi % 2 ? s.sectionAlt : ""}`}>
          <div className={s.wrap}>
            <span className={s.over}>{group}</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: 20, marginTop: 16 }}>
              {VIDEOS.filter((v) => v.group === group).map((v) => (
                <figure key={v.key} lang={v.lang} style={{ margin: 0, background: "#fff", border: "1px solid #DCE3EA", borderRadius: 22, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <video controls preload="none" poster={v.poster} playsInline style={{ width: "100%", aspectRatio: "16 / 9", background: "#042442", display: "block" }}>
                    <source src={v.src} type="video/mp4" />
                  </video>
                  <figcaption style={{ padding: "16px 18px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ font: "600 12.5px var(--ui)", color: "#69727D" }}>{v.duration}</span>
                    <span style={{ font: "700 18px/1.3 var(--display)", color: "#042442" }}>{v.title}</span>
                    <span className={s.text} style={{ margin: 0, fontSize: 15 }}>{v.text}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ))}
      <section className={s.section}>
        <div className={s.wrap} style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <a href="/visite" className={`${s.btn} ${s.btnBlue}`}>Voir le programme en action</a>
          <Link href="/filiere" className={`${s.btn} ${s.btnGhost}`}>Services à impact</Link>
          <Link href="/questions" className={`${s.btn} ${s.btnGhost}`}>Questions fréquentes</Link>
        </div>
      </section>
    </SitePage>
  );
}
