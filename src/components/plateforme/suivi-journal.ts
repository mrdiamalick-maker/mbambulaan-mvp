// Journal local des saisies faites pendant la visite (navigateur du
// visiteur uniquement). Il ne garde que des références ; l'état réel est
// toujours relu sur le serveur.
export type SuiviEntry = { type: "interaction" | "signal"; id: string; label: string; at: string };

const KEY = "mbambulaan_suivi";
export const SUIVI_EVENT = "mbambulaan-suivi";

export function readSuivi(): SuiviEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as SuiviEntry[]) : [];
    return Array.isArray(list) ? list.filter((e) => e && (e.type === "interaction" || e.type === "signal") && typeof e.id === "string") : [];
  } catch {
    return [];
  }
}

export function recordSuivi(entry: Omit<SuiviEntry, "at">) {
  try {
    const list = readSuivi().filter((e) => !(e.type === entry.type && e.id === entry.id));
    list.unshift({ ...entry, label: entry.label.slice(0, 140), at: new Date().toISOString() });
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 8)));
    window.dispatchEvent(new Event(SUIVI_EVENT));
  } catch {
    /* stockage indisponible : le suivi est simplement absent */
  }
}

export function clearSuivi() {
  try {
    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(SUIVI_EVENT));
  } catch {
    /* rien */
  }
}
