import { ExternalLink } from "lucide-react";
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
