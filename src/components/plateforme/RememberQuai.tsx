"use client";

import { useEffect } from "react";

// Le quai choisi est gardé sur ce téléphone : on ne le redemande pas.
export function RememberQuai({ quai }: { quai?: string }) {
  useEffect(() => {
    if (!quai) return;
    document.cookie = `mbambulaan_quai=${encodeURIComponent(quai)}; path=/; max-age=${180 * 86400}; samesite=lax`;
  }, [quai]);
  return null;
}
