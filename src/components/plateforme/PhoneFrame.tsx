import type { CSSProperties, ReactNode } from "react";
import p from "./phone.module.css";

// Un téléphone récent, sans marque, autour des démonstrations : les gens
// reconnaissent leur propre téléphone et s'y retrouvent.

export function PhoneFrame({
  children,
  statusBg = "#008069",
  statusInk = "#ffffff",
  homeBg = "#efeae2",
  height,
  time = "09:41",
  label,
  displayClassName
}: {
  children: ReactNode;
  statusBg?: string;
  statusInk?: string;
  homeBg?: string;
  height?: string;
  time?: string;
  label?: string;
  displayClassName?: string;
}) {
  return (
    <div className={p.device} role={label ? "img" : undefined} aria-label={label}>
      <span className={`${p.btn} ${p.btnAction}`} aria-hidden="true" />
      <span className={`${p.btn} ${p.btnVolUp}`} aria-hidden="true" />
      <span className={`${p.btn} ${p.btnVolDown}`} aria-hidden="true" />
      <span className={`${p.btn} ${p.btnPower}`} aria-hidden="true" />
      <div className={`${p.display} ${displayClassName ?? ""}`} style={{ height } as CSSProperties}>
        <span className={p.island} aria-hidden="true" />
        <div className={p.status} style={{ background: statusBg, color: statusInk }} aria-hidden="true">
          <span>{time}</span>
          <span className={p.statusIcons}>
            <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .4 10.3 10.3 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4c-1.8 0-3.4.7-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3Zm0 3.5c-.6 0-1.1.2-1.5.6L8 11.6l1.5-1.7c-.4-.4-.9-.6-1.5-.6Z" /></svg>
            <span className={p.battery} />
          </span>
        </div>
        {children}
        <div className={p.homeBar} style={{ background: homeBg }} aria-hidden="true" />
      </div>
    </div>
  );
}
