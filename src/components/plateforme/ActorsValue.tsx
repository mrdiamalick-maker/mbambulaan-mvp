import { Anchor, Fish, Flame, Truck } from "lucide-react";
import s from "./pf.module.css";
import { HeroChat } from "@/components/launch/HeroChat";

// Mbàmbulaan Terrain en bêta : pendant le pilote, l'équipe capte les
// signaux pour les acteurs. Cette page sert à leur montrer, en rendez-vous
// ou sur le quai, ce que Mbàmbulaan leur apporte et comment le joindre.

const VALUE = [
  { icon: Anchor, who: "Capitaines et pêcheurs", gets: ["Trouver de la glace et du carburant avant de sortir", "Trouver un acheteur avant de rentrer", "Être suivi en mer : un retard est signalé et vérifié"] },
  { icon: Fish, who: "Mareyeuses et mareyeurs", gets: ["Glace et chambre froide au bon moment", "Transport vers les marchés", "Des lots tracés, mieux valorisés"] },
  { icon: Flame, who: "Transformatrices et transformateurs", gets: ["Bois de fumage et fumoirs signalés et suivis", "Des débouchés pour les produits transformés", "Des projets collectifs portés auprès de l'État"] },
  { icon: Truck, who: "Prestataires (glace, froid, transport, réparation)", gets: ["De nouveaux clients sur les quais", "Des demandes qualifiées, au bon endroit", "Une activité visible des partenaires"] }
];

export function ActorsValue() {
  return (
    <div className={`${s.grid} stack-mobile`} style={{ gridTemplateColumns: "minmax(0, 360px) minmax(0, 1fr)", alignItems: "start", gap: 24 }}>
      <div style={{ background: "#042442", borderRadius: 16, padding: 20, display: "flex", justifyContent: "center" }}>
        <HeroChat />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className={`${s.grid} ${s.g2}`}>
          {VALUE.map(({ icon: Icon, who, gets }, index) => (
            <section key={who} className={`${s.card} ${index === 0 ? s.cardBlue : ""}`}>
              <span className={s.iconBox} style={index === 0 ? { background: "#009BD1", color: "#042442" } : undefined}><Icon size={20} /></span>
              <h2 className={s.cardTitle}>{who}</h2>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                {gets.map((g) => <li key={g} style={{ font: "400 14.5px/21px var(--font-ui)" }}>{g}</li>)}
              </ul>
            </section>
          ))}
        </div>
        <section className={s.card}>
          <h2 className={s.cardTitle}>Comment joindre Mbàmbulaan</h2>
          <div className={s.list}>
            <div className={s.item}><div className={s.itemBody}><span className={s.itemTitle}>Par téléphone</span><span className={s.itemMeta}>L&apos;équipe note votre appel et vous rappelle avec une réponse.</span></div></div>
            <div className={s.item}><div className={s.itemBody}><span className={s.itemTitle}>Par le relais de votre quai</span><span className={s.itemMeta}>Le relais transmet vos besoins et vos difficultés depuis le poste de quai.</span></div></div>
            <div className={s.item}><div className={s.itemBody}><span className={s.itemTitle}>Par message (WhatsApp)</span><span className={s.itemMeta}>Un message suffit, en quelques mots. Pendant le pilote, les messages sont reçus et saisis par l&apos;équipe Mbàmbulaan, en attendant la ligne WhatsApp officielle.</span></div></div>
          </div>
        </section>
      </div>
    </div>
  );
}
