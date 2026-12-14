"use client";

import { Printer } from "lucide-react";
import s from "./pf.module.css";

export function PrintButton({ label = "Imprimer ou enregistrer en PDF" }: { label?: string }) {
  return (
    <button type="button" className={`${s.btn} ${s.btnLine} ${s.noPrint}`} onClick={() => window.print()}>
      <Printer size={16} /> {label}
    </button>
  );
}
