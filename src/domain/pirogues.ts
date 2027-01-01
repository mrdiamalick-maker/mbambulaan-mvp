// Reconnaître une pirogue à partir de ce que dit la personne : son nom ou son
// numéro d'immatriculation. Sert la sécurité en mer (aider les secours à savoir
// de quelle pirogue il s'agit), jamais à surveiller les pêcheurs.
// Dans la démonstration, les pirogues et leurs numéros sont simulés.

import type { ProductState } from "./types";

export interface PirogueInfo {
  name: string;
  registration: string;
  quai: string;
  atSea: boolean;
  late: boolean;
  crew?: number;
  departureAt?: string;
  expectedReturnAt?: string;
}

export interface PirogueMatch {
  recognized: boolean; // la personne a cité le nom ou le numéro
  list: PirogueInfo[];
}

const norm = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function info(state: ProductState, vesselId: string, now: number): PirogueInfo | undefined {
  const vessel = state.vessels.find((v) => v.id === vesselId);
  if (!vessel) return undefined;
  const site = state.sites.find((s) => s.id === vessel.homeSiteId);
  const quai = state.territories.find((t) => t.id === site?.territoryId)?.name ?? site?.name ?? "";
  const trip = state.trips
    .filter((t) => t.vesselId === vessel.id)
    .sort((a, b) => b.departureAt.localeCompare(a.departureAt))[0];
  const atSea = Boolean(trip && (trip.status === "en_mer" || trip.status === "retour_annonce") && !trip.arrivedAt);
  return {
    name: vessel.name,
    registration: vessel.registration,
    quai,
    atSea,
    late: Boolean(atSea && trip && new Date(trip.expectedReturnAt).getTime() < now),
    crew: trip?.crewCount,
    departureAt: trip?.departureAt,
    expectedReturnAt: trip?.expectedReturnAt
  };
}

export function matchPirogue(state: ProductState, territoryId: string | undefined, text: string, now = Date.now()): PirogueMatch | undefined {
  const said = ` ${norm(text)} `;
  const homeIds = new Set(state.sites.filter((s) => s.territoryId === territoryId).map((s) => s.id));
  // 1. Le nom ou le numéro est cité : le nom complet, ou son premier mot pour
  // une pirogue de ce quai (« Naatangué »), le numéro complet ou sa fin (« 043 »).
  const named = state.vessels.filter((v) => {
    const name = norm(v.name);
    const head = name.split(" ")[0];
    const reg = norm(v.registration);
    const tail = v.registration.split("-").pop() ?? "";
    return (
      (name.length > 3 && said.includes(` ${name} `)) ||
      (homeIds.has(v.homeSiteId) && head.length > 4 && said.includes(` ${head} `)) ||
      said.includes(` ${reg} `) ||
      (tail.length >= 3 && said.includes(` ${tail} `))
    );
  });
  if (named.length) {
    return { recognized: true, list: named.slice(0, 3).map((v) => info(state, v.id, now)).filter((x): x is PirogueInfo => Boolean(x)) };
  }
  // 2. Sinon, les pirogues de ce quai encore en mer, les plus en retard d'abord.
  if (!territoryId) return undefined;
  const siteIds = new Set(state.sites.filter((s) => s.territoryId === territoryId).map((s) => s.id));
  const list = state.vessels
    .filter((v) => siteIds.has(v.homeSiteId))
    .map((v) => info(state, v.id, now))
    .filter((x): x is PirogueInfo => Boolean(x?.atSea))
    .sort((a, b) => Number(b.late) - Number(a.late) || (a.expectedReturnAt ?? "").localeCompare(b.expectedReturnAt ?? ""));
  return { recognized: false, list: list.slice(0, 3) };
}

const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function pirogueLine(p: PirogueInfo) {
  const parts = [`${p.name} · ${p.registration}`];
  if (p.crew) parts.push(`${p.crew} à bord`);
  if (p.expectedReturnAt && p.atSea) parts.push(`${p.late ? "retour prévu et dépassé" : "retour prévu"} : ${fmt.format(new Date(p.expectedReturnAt))}`);
  if (!p.atSea) parts.push("rentrée au quai");
  return parts.join(" · ");
}

export const PIROGUE_QUESTION = "Quel est le nom ou le numéro de la pirogue ?";
