"use client";

// Sur mobile, la navigation défile horizontalement : on amène l'entrée
// active dans le champ pour que l'utilisateur voie où il se trouve.
import { useEffect } from "react";

export function ScrollActive() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("[data-pf-nav] [aria-current='page']");
    const list = el?.parentElement;
    if (!el || !list || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft = Math.max(0, el.offsetLeft - 16);
  }, []);
  return null;
}
