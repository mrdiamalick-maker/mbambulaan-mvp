import Link from "next/link";
import { ArrowRight, ExternalLink, GraduationCap, LifeBuoy, Megaphone } from "lucide-react";
import { Card, Pill, pf } from "@/components/plateforme/ui";
import { CHANNELS, DISPOSITIFS, campaignStatusLabels, type campaigns } from "@/domain/dispositifs";

const channelLabel = (k: string) => CHANNELS.find((c) => c.key === k)?.label ?? k;

export function DispositifCards({ forField = false }: { forField?: boolean }) {
  return (
    <div className={`${pf.grid} ${pf.g2}`}>
      {DISPOSITIFS.map((d) => (
        <Card key={d.id} title={d.title} sub={`${d.porteur} · pour : ${d.pourQui}`}>
          <span style={{ font: "400 14.5px/22px var(--font-ui)" }}>{d.ceQueCestQuoi}</span>
          <span style={{ font: "600 13.5px/20px var(--font-ui)", color: "#004C93" }}>{d.fait}</span>
          {forField && <span className={pf.small}>Pour en bénéficier : votre relais de quai vous oriente vers le service régional des pêches, la CLPA ou l&apos;organisme porteur.</span>}
          <a href={d.source.url} target="_blank" rel="noopener" className={pf.link} style={{ fontSize: 13 }}>Source : {d.source.label} <ExternalLink size={13} /></a>
        </Card>
      ))}
    </div>
  );
}

export function CampaignCards({ list, forRelay = false }: { list: ReturnType<typeof campaigns>; forRelay?: boolean }) {
  return (
    <div className={pf.list} style={{ gap: 14, display: "flex", flexDirection: "column" }}>
      {list.map((c) => (
        <Card key={c.id} title={c.dispositif.title} sub={`Porté par : ${c.dispositif.porteur}`} action={<Pill tone={c.status === "diffusion" ? "stable" : c.status === "validee" ? "neutral" : "grey"}>{campaignStatusLabels[c.status]}</Pill>}>
          <div style={{ padding: "12px 14px", borderRadius: 12, background: "#F6F6F6", font: "500 14.5px/22px var(--font-ui)", color: "#042442" }}>
            <span className={pf.over} style={{ display: "block", marginBottom: 4 }}>{forRelay ? "Message à relayer sur le quai" : "Message"}</span>
            « {c.message} »
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {c.channels.map((ch) => <span key={ch} style={{ padding: "4px 10px", borderRadius: 999, background: "#E7F0F8", font: "600 12.5px/18px var(--font-ui)", color: "#004C93" }}>{channelLabel(ch)}</span>)}
          </div>
          <div className={`${pf.grid} ${pf.g4}`} style={{ gap: 10 }}>
            {[
              [c.targets, "acteurs ciblés"],
              [c.quais, "quais concernés"],
              [c.reached, "personnes informées"],
              [c.steps, "démarches engagées"]
            ].map(([v, l]) => (
              <div key={String(l)} style={{ display: "flex", flexDirection: "column" }}>
                <b style={{ font: "700 22px/1.1 var(--font-display, Poppins)", color: "#042442" }}>{v}</b>
                <span className={pf.small}>{l}</span>
              </div>
            ))}
          </div>
          {c.questions > 0 && <span className={pf.small}>{c.questions} questions remontées du terrain, traitées par la Coordination.</span>}
        </Card>
      ))}
    </div>
  );
}

// Prévention des départs en mer : les CLPA, relais de prévention, avec
// les trois gestes que la ministre leur demande et ce que Mbàmbulaan apporte.
export function PreventionPanel({ view }: { view: { informed: number; quais: number; seaAlerts: number; training: number } }) {
  const items = [
    { icon: <Megaphone size={18} />, title: "Sensibiliser", text: "La campagne de prévention relayée par les CLPA et les relais de quai.", value: `${view.informed} personnes informées · ${view.quais} quais`, href: "/espace/hub/campagnes" },
    { icon: <LifeBuoy size={18} />, title: "Veiller et alerter", text: "Les alertes de sécurité en mer remontées des quais et suivies jusqu'à l'État.", value: `${view.seaAlerts} alertes sur 30 jours`, href: "/espace/etat/decisions" },
    { icon: <GraduationCap size={18} />, title: "Proposer d'autres voies", text: "Formations et financements reliés aux besoins exprimés par les jeunes.", value: `${view.training} besoins de formation`, href: "/espace/etat/capacites" }
  ];
  return (
    <Card title="Prévenir les départs en mer : les CLPA en première ligne" sub="Le 21 décembre 2026, la ministre a demandé aux CLPA de devenir des relais de prévention. Mbàmbulaan leur en donne les moyens, et rend compte de leur action.">
      <div className={`${pf.grid} ${pf.g3}`} style={{ gap: 12 }}>
        {items.map((it) => (
          <Link key={it.title} href={it.href} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "14px 16px", borderRadius: 12, background: "#F6F6F6", color: "#042442", textDecoration: "none" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, font: "700 15px var(--font-display, Poppins)", color: "#004C93" }}><span aria-hidden="true">{it.icon}</span>{it.title}</span>
            <span style={{ font: "400 14px/21px var(--font-ui)" }}>{it.text}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, font: "600 13.5px/20px var(--font-ui)", color: "#004C93" }}>{it.value} <ArrowRight size={14} /></span>
          </Link>
        ))}
      </div>
      <span className={pf.small}>Mbàmbulaan agit pour la prévention et la sécurité en mer. Il ne suit aucune personne : le renseignement relève des forces de défense et de sécurité.</span>
    </Card>
  );
}
