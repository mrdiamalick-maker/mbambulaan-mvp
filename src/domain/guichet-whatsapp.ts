// Le Guichet par WhatsApp : le relais d'un quai traite les remontées sans
// ouvrir de site. Mêmes trois gestes que sur l'écran (Répondre, Envoyer à
// l'État, C'est réglé), mêmes phrases toutes prêtes, en boutons ou en
// chiffres. Fonction pure : elle lit le Guichet et dit quoi répondre et quelle
// action faire ; le serveur exécute l'action avec les mêmes contrôles.

import { GUICHET_REPLIES, GUICHET_STATE_REASONS, resultsFor, type GuichetItem } from "./guichet";
import { PIROGUE_QUESTION, pirogueLine } from "./pirogues";
import { DECLARATION_KINDS, QUANTITY_BANDS, SENSITIZATION_TOPICS, readChoices, readNumber } from "./quai-declarations";
import type { QuaiDeclarationKind, QuaiQuantityBand } from "./types";

export type RelaisStep =
  | "menu" | "item" | "repondre" | "etat" | "regle" | "regle_comment" | "signaler"
  | "decl_menu" | "decl_sorties" | "decl_deb_pirogues" | "decl_deb_especes" | "decl_deb_quantite"
  | "decl_prix_espece" | "decl_prix_montant" | "decl_sensi_sujet" | "decl_sensi_personnes";

export const RELAIS_STEPS: RelaisStep[] = [
  "menu", "item", "repondre", "etat", "regle", "regle_comment", "signaler",
  "decl_menu", "decl_sorties", "decl_deb_pirogues", "decl_deb_especes", "decl_deb_quantite",
  "decl_prix_espece", "decl_prix_montant", "decl_sensi_sujet", "decl_sensi_personnes"
];

export interface RelaisContext {
  step: RelaisStep;
  key?: string;
  seen: string[];
  result?: string;
  decl?: { pirogues?: number; speciesIds?: string[]; topic?: string };
}

export interface WaOut {
  text: string;
  buttons?: string[]; // 3 au plus, comme les boutons de réponse WhatsApp
  // Un choix dans une liste (le « message liste » de WhatsApp, 10 lignes au
  // plus) : on touche une ligne, ou on écrit son chiffre.
  choices?: string[];
}

export type RelaisAction =
  | { kind: "reply"; key: string; text: string; actor: string }
  | { kind: "transmit"; key: string; text: string; territoryId?: string }
  | { kind: "settle"; key: string; text: string; informedBy: string; territoryId?: string; actor: string }
  | { kind: "inform"; situationId: string; informedBy: string; actor: string }
  | { kind: "signal"; text: string }
  | { kind: "help" }
  | {
      kind: "declare";
      declaration: { kind: QuaiDeclarationKind; pirogues?: number; speciesIds?: string[]; quantityBand?: QuaiQuantityBand; priceFcfaKg?: number; people?: number; topic?: string };
    };

export type RelaisSpecies = Array<{ id: string; label: string }>;

export interface RelaisTurn {
  replies: WaOut[];
  ctx: RelaisContext;
  action?: RelaisAction;
}

export const START: RelaisContext = { step: "menu", seen: [] };

const MENU_BUTTONS = ["Voir la suivante", "Déclarer la journée", "Signaler un problème"];
export const HELP_OUT: WaOut = { text: "Besoin d'aide ?", buttons: ["Appeler l'équipe"] };
const AFTER_DECL = ["Déclarer autre chose", "Menu"];
const AFTER_BUTTONS = ["Voir la suivante", "Menu"];

const norm = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();


function pick(text: string, options: string[]) {
  const n = Number(norm(text));
  if (Number.isInteger(n) && n >= 1 && n <= options.length) return options[n - 1];
  return options.find((o) => norm(o) === norm(text));
}

export function relaisMenu(items: GuichetItem[], quaiName: string): WaOut {
  const todo = items.length;
  const urgent = items.filter((i) => i.urgent && i.stage !== "regle").length;
  const line = todo === 0
    ? "Rien à faire pour le moment."
    : `Vous avez *${todo}* chose${todo > 1 ? "s" : ""} à faire${urgent ? `, dont *${urgent} urgente${urgent > 1 ? "s" : ""}*` : ""}.`;
  return { text: `*Guichet de ${quaiName}*\n\n${line}\n\nTouchez un bouton, ou envoyez un message vocal.\nPensez aussi à déclarer les chiffres du jour.`, buttons: MENU_BUTTONS };
}

export function relaisCard(item: GuichetItem): WaOut {
  const head = item.urgent && item.stage !== "regle" ? "🔴 *URGENT*\n" : "";
  const who = [item.territory, item.actor].filter(Boolean).join(" · ");
  const raw = (item.said ?? "").replace(/^🎤 \[v:[a-z0-9]+\] ?/u, "🎤 ");
  const quote = (t: string) => `« ${t.length > 280 ? `${t.slice(0, 277)}…` : t} »`;
  const said = !raw ? ""
    : raw.startsWith("🎤 ") ? (raw.slice(3).trim() && raw.slice(3).trim() !== "Message vocal" ? `\n\n🎤 Message vocal, transcrit :\n${quote(raw.slice(3))}` : "\n\n🎤 Message vocal : écoutez-le juste au-dessus.")
      : raw.startsWith("📷 ") ? `\n\n📷 ${raw.slice(3)}`
        : raw.startsWith("📎 ") ? `\n\n📎 Fichier : ${raw.slice(3)}`
          : `\n\n${quote(raw)}`;
  if (item.toInform) {
    return {
      text: `${head}*${item.title}*\n📍 ${who}\n\n✅ Réglé : ${item.result ?? "le résultat est noté"}.\nIl reste à prévenir la personne.`,
      buttons: item.replyTo ? ["Répondre", "C'est réglé", "Voir la suivante"] : ["C'est réglé", "Voir la suivante", "Menu"]
    };
  }
  const state = item.decided ? `\n\n🏛️ Décision de l'État : ${item.decided}` : item.transmitted ? "\n\n🏛️ Déjà envoyé à l'État." : "";
  const pir = item.pirogues;
  const boat = !pir
    ? ""
    : pir.recognized
      ? `\n\n🚤 *Pirogue reconnue* : ${pir.list.slice(0, 2).map(shortPirogue).join(" ; ")}`
      : pir.list.length
        ? `\n\n🚤 Encore en mer : ${pir.list.slice(0, 2).map(shortPirogue).join(" ; ")}${pir.list.length > 2 ? ` (+${pir.list.length - 2})` : ""}\nDemandez le nom ou le numéro de la pirogue.`
        : "\n\n🚤 Demandez le nom ou le numéro de la pirogue.";
  return {
    text: `${head}*${item.title}*\n📍 ${who}${said}${boat}${state}\n\nQue faites-vous ?`,
    buttons: ["Répondre", "Envoyer à l'État", "C'est réglé"]
  };
}

// Sur un téléphone, l'essentiel : le nom, les personnes à bord, le retard.
function shortPirogue(p: Parameters<typeof pirogueLine>[0]) {
  return [p.name, p.crew ? `${p.crew} à bord` : "", p.atSea && p.late ? "retour dépassé" : !p.atSea ? "rentrée" : ""].filter(Boolean).join(" · ");
}

const SEA = /securite en mer|naufrage|disparu|pas rentre|homme a la mer/;
const isSea = (item: GuichetItem) => SEA.test(norm(`${item.title} ${item.type} ${item.said ?? ""}`));

// Les réponses toutes prêtes qui ont du sens pour CE message.
export function repliesFor(item: GuichetItem): string[] {
  if (isSea(item)) {
    const base = ["Bien reçu. Nous prévenons tout de suite les services de l'État.", "Restez joignable : nous vous rappelons dans quelques minutes."];
    return item.pirogues && !item.pirogues.recognized ? [PIROGUE_QUESTION, ...base] : base;
  }
  if (/Besoin|Offre/.test(item.type)) return ["Bien reçu. Nous cherchons et revenons vers vous.", "Merci. Nous vous rappelons aujourd'hui.", "Pouvez-vous préciser la quantité et le délai ?"];
  return GUICHET_REPLIES;
}

function resultsOf(item: GuichetItem): string[] {
  return isSea(item) ? ["La pirogue est rentrée, tout le monde va bien.", "Les services de l'État ont pris le relais.", "Le problème est résolu."] : resultsFor(item);
}

function stateReasonsFor(item: GuichetItem): string[] {
  return isSea(item) ? ["C'est une urgence pour la sécurité en mer.", ...GUICHET_STATE_REASONS.filter((r) => !/sécurité en mer/.test(r))] : GUICHET_STATE_REASONS;
}

function nextItem(items: GuichetItem[], seen: string[]) {
  return items.find((i) => !seen.includes(i.key)) ?? items[0];
}

function showNext(items: GuichetItem[], ctx: RelaisContext, quaiName: string): RelaisTurn {
  if (items.length === 0) return { replies: [{ text: "👏 Rien à faire pour le moment au Guichet. Bravo !", buttons: ["Signaler un problème", "Menu"] }], ctx: { ...START } };
  const seen = items.every((i) => ctx.seen.includes(i.key)) ? [] : ctx.seen;
  const item = nextItem(items, seen);
  void quaiName;
  // WhatsApp ne permet que 3 boutons par message : la suite vient dans un second message.
  return { replies: [relaisCard(item), { text: "Pas maintenant ?", buttons: AFTER_BUTTONS }], ctx: { step: "item", key: item.key, seen: [...seen, item.key] } };
}

// Les mots que l'on comprend, en boutons, en chiffres ou dits à voix haute.
const SAYS = {
  menu: /^(0|menu|bonjour|salut|bonsoir|salam|salamalekum|asalamalekum|nanga def|retour|accueil)\b/,
  next: /^(voir la suivante|suivante|suivant|la suivante|voir|next)\b/,
  signal: /^(signaler un probleme|signaler|probleme|nouveau probleme)\b/,
  help: /^(appeler l equipe|aide|au secours|equipe|appeler|help|je n y arrive pas)\b/,
  reply: /^(repondre|reponse|reponds)\b/,
  state: /^(envoyer a l etat|etat|l etat|envoyer)\b/,
  settle: /^(c est regle|regle|c est fait|fini|termine)\b/,
  declare: /^(declarer la journee|declarer autre chose|declarer|declaration|chiffres du jour)\b/
};

function declarationMenu(ctx: RelaisContext): RelaisTurn {
  const list = DECLARATION_KINDS.map((k, i) => `${i + 1}. ${k.icon} ${k.label}`).join("\n");
  return { replies: [{ text: `Que voulez-vous déclarer ?\n\n${list}\n\n_Touchez un chiffre._` }], ctx: { ...ctx, step: "decl_menu", key: undefined, decl: {} } };
}

const numberedList = (labels: string[]) => labels.map((l, i) => `${i + 1}. ${l}`).join("\n");

function declarationTurn(text: string, said: string, ctx: RelaisContext, quaiName: string, species: RelaisSpecies): RelaisTurn | undefined {
  const decl = ctx.decl ?? {};
  const again = (message: string): RelaisTurn => ({ replies: [{ text: message }], ctx });
  const done = (summary: string, declaration: Extract<RelaisAction, { kind: "declare" }>["declaration"]): RelaisTurn => ({
    replies: [{ text: `✅ Noté pour ${quaiName} : ${summary}.\nMerci ! Ce chiffre va à l'espace de l'État.`, buttons: AFTER_DECL }],
    ctx: { ...START, seen: ctx.seen },
    action: { kind: "declare", declaration }
  });
  const speciesLabels = species.map((sp) => sp.label);
  switch (ctx.step) {
    case "decl_menu": {
      const n = readChoices(said, DECLARATION_KINDS.length)[0];
      const kind = n ? DECLARATION_KINDS[n - 1].kind : undefined;
      if (kind === "sorties") return { replies: [{ text: "🚤 Combien de pirogues sont sorties aujourd'hui ?\n_Écrivez un nombre, par exemple 40._" }], ctx: { ...ctx, step: "decl_sorties" } };
      if (kind === "debarquement") return { replies: [{ text: "🐟 Combien de pirogues sont rentrées aujourd'hui ?\n_Écrivez un nombre._" }], ctx: { ...ctx, step: "decl_deb_pirogues" } };
      if (kind === "prix") return { replies: [{ text: `💰 Pour quelle espèce ?\n\n${numberedList(speciesLabels)}\n\n_Touchez un chiffre._` }], ctx: { ...ctx, step: "decl_prix_espece" } };
      if (kind === "sensibilisation") return { replies: [{ text: `📣 Sur quel sujet ?\n\n${numberedList(SENSITIZATION_TOPICS)}\n\n_Touchez un chiffre._` }], ctx: { ...ctx, step: "decl_sensi_sujet" } };
      return again("Touchez un chiffre de 1 à 4.");
    }
    case "decl_sorties": {
      const n = readNumber(said);
      if (n === undefined || n > 2000) return again("Écrivez le nombre de pirogues, par exemple 40.");
      return done(`${n} pirogue${n > 1 ? "s" : ""} sortie${n > 1 ? "s" : ""} aujourd'hui`, { kind: "sorties", pirogues: n });
    }
    case "decl_deb_pirogues": {
      const n = readNumber(said);
      if (n === undefined || n > 2000) return again("Écrivez le nombre de pirogues rentrées, par exemple 35.");
      return { replies: [{ text: `Quelles espèces surtout ?\n\n${numberedList(speciesLabels)}\n\n_Touchez un ou plusieurs chiffres, par exemple : 1 3._` }], ctx: { ...ctx, step: "decl_deb_especes", decl: { ...decl, pirogues: n } } };
    }
    case "decl_deb_especes": {
      const picks = readChoices(said, species.length);
      if (picks.length === 0) return again("Touchez un ou plusieurs chiffres de la liste, par exemple : 1 3.");
      return {
        replies: [{ text: `À peu près combien, en tout ?\n\n${numberedList(QUANTITY_BANDS.map((b) => b.label))}\n\n_Touchez un chiffre._` }],
        ctx: { ...ctx, step: "decl_deb_quantite", decl: { ...decl, speciesIds: picks.map((i) => species[i - 1].id) } }
      };
    }
    case "decl_deb_quantite": {
      const n = readChoices(said, QUANTITY_BANDS.length)[0];
      if (!n) return again("Touchez un chiffre de 1 à 4.");
      const band = QUANTITY_BANDS[n - 1];
      const names = (decl.speciesIds ?? []).map((sid) => species.find((sp) => sp.id === sid)?.label.split(" (")[0]).filter(Boolean).join(", ");
      return done(`${decl.pirogues} pirogues rentrées · ${names} · ${band.label.toLowerCase()}`, { kind: "debarquement", pirogues: decl.pirogues, speciesIds: decl.speciesIds, quantityBand: band.band });
    }
    case "decl_prix_espece": {
      const n = readChoices(said, species.length)[0];
      if (!n) return again("Touchez le chiffre de l'espèce.");
      return { replies: [{ text: `Quel prix au kilo pour ${species[n - 1].label.split(" (")[0]}, en francs CFA ?\n_Écrivez un nombre, par exemple 1500._` }], ctx: { ...ctx, step: "decl_prix_montant", decl: { ...decl, speciesIds: [species[n - 1].id] } } };
    }
    case "decl_prix_montant": {
      const n = readNumber(said);
      if (n === undefined || n < 50 || n > 50000) return again("Écrivez le prix au kilo en francs CFA, par exemple 1500.");
      const name = species.find((sp) => sp.id === decl.speciesIds?.[0])?.label.split(" (")[0] ?? "";
      return done(`${name} à ${n.toLocaleString("fr-FR")} FCFA le kilo`, { kind: "prix", speciesIds: decl.speciesIds, priceFcfaKg: n });
    }
    case "decl_sensi_sujet": {
      const n = readChoices(said, SENSITIZATION_TOPICS.length)[0];
      const topic = n ? SENSITIZATION_TOPICS[n - 1] : text.trim();
      if (!topic) return again("Touchez un chiffre de la liste.");
      return { replies: [{ text: "Combien de personnes environ ont été informées ?\n_Écrivez un nombre._" }], ctx: { ...ctx, step: "decl_sensi_personnes", decl: { ...decl, topic } } };
    }
    case "decl_sensi_personnes": {
      const n = readNumber(said);
      if (n === undefined || n > 5000) return again("Écrivez le nombre de personnes, par exemple 25.");
      return done(`${n} personnes informées · ${(decl.topic ?? "").toLowerCase()}`, { kind: "sensibilisation", people: n, topic: decl.topic });
    }
    default:
      return undefined;
  }
}

export function relaisTurn(items: GuichetItem[], quaiName: string, input: string, ctx: RelaisContext = START, species: RelaisSpecies = []): RelaisTurn {
  const text = input.trim();
  const said = norm(text);
  const item = ctx.key ? items.find((i) => i.key === ctx.key) : undefined;
  const menu = (): RelaisTurn => ({ replies: [relaisMenu(items, quaiName), HELP_OUT], ctx: { ...START, seen: ctx.seen } });
  const declaring = ctx.step.startsWith("decl_");

  // Ce qui marche partout, à n'importe quel moment.
  if (SAYS.help.test(said) || said === "9") {
    return { replies: [{ text: "📞 C'est noté. L'équipe Mbàmbulaan vous rappelle très vite.", buttons: AFTER_BUTTONS }], ctx: { ...START, seen: ctx.seen }, action: { kind: "help" } };
  }
  // En pleine déclaration, un chiffre est une réponse ; « 0 » reste le menu, sauf quand on compte des pirogues.
  const countingZero = said === "0" && (ctx.step === "decl_sorties" || ctx.step === "decl_deb_pirogues");
  if (SAYS.menu.test(said) && (ctx.step !== "signaler" || said === "menu") && !(declaring && /^\d/.test(said) && (said !== "0" || countingZero))) return menu();

  // Les déclarations du jour.
  const declared = declarationTurn(text, said, ctx, quaiName, species);
  if (declared) return declared;

  // Une réponse attendue (phrase toute prête ou texte libre).
  const replies = item ? repliesFor(item) : GUICHET_REPLIES;
  const reasons = item ? stateReasonsFor(item) : GUICHET_STATE_REASONS;
  if (ctx.step === "repondre" && item) {
    const answer = pick(text, replies) ?? text;
    if (!answer) return { replies: [{ text: "Écrivez la réponse, ou touchez un chiffre." }], ctx };
    return {
      replies: [{ text: `✅ Réponse envoyée à ${item.actor || "la personne"} sur WhatsApp.\nEt maintenant ?`, buttons: item.transmitted ? ["C'est réglé", "Voir la suivante"] : ["Envoyer à l'État", "C'est réglé", "Voir la suivante"] }],
      ctx: { ...ctx, step: "item" },
      action: { kind: "reply", key: item.key, text: answer, actor: item.actor }
    };
  }
  if (ctx.step === "etat" && item) {
    const reason = pick(text, reasons) ?? text;
    return {
      replies: [{ text: `🏛️ Envoyé à l'État. ${item.replyTo ? `${item.actor || "La personne"} reçoit un message sur WhatsApp. ` : ""}Vous recevrez la décision ici.\nQuand c'est fini, touchez « C'est réglé ».`, buttons: ["C'est réglé", "Voir la suivante"] }],
      ctx: { ...ctx, step: "item" },
      action: { kind: "transmit", key: item.key, text: reason, territoryId: item.territoryId }
    };
  }
  if (ctx.step === "regle" && item) {
    const result = pick(text, resultsOf(item)) ?? text;
    if (item.replyTo) {
      return {
        replies: [{ text: `✅ C'est noté. ${item.actor || "La personne"} reçoit le résultat sur WhatsApp.`, buttons: AFTER_BUTTONS }],
        ctx: { ...ctx, step: "menu", key: undefined },
        action: { kind: "settle", key: item.key, text: result, informedBy: "whatsapp", territoryId: item.territoryId, actor: item.actor }
      };
    }
    return { replies: [{ text: "Comment la personne a-t-elle été prévenue ?", buttons: ["Je l'ai appelée", "Vue au quai", "Pas encore"] }], ctx: { ...ctx, step: "regle_comment", result } };
  }
  if (ctx.step === "regle_comment" && item) {
    const how = /^(1|je l ai appele|appel|appele|telephone)/.test(said) ? "appel" : /^(2|vue au quai|vue|quai|visite)/.test(said) ? "visite" : "";
    const done = how ? "✅ C'est noté. Merci !" : "✅ C'est noté. Pensez à prévenir la personne : la carte reste dans « À faire ».";
    if (item.stage === "regle" && item.situationId) {
      if (!how) return { replies: [{ text: "D'accord. La carte reste dans « À faire » tant que la personne n'est pas prévenue.", buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "menu", key: undefined } };
      return { replies: [{ text: done, buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "menu", key: undefined }, action: { kind: "inform", situationId: item.situationId, informedBy: how, actor: item.actor } };
    }
    return {
      replies: [{ text: done, buttons: AFTER_BUTTONS }],
      ctx: { ...ctx, step: "menu", key: undefined, result: undefined },
      action: { kind: "settle", key: item.key, text: ctx.result ?? "Le problème est résolu.", informedBy: how, territoryId: item.territoryId, actor: item.actor }
    };
  }
  if (ctx.step === "signaler") {
    if (!text || SAYS.menu.test(said)) return menu();
    return { replies: [{ text: "✅ C'est noté. Le problème est dans « À faire » au Guichet.", buttons: AFTER_BUTTONS }], ctx: { ...START, seen: ctx.seen }, action: { kind: "signal", text } };
  }

  // Les boutons.
  if (SAYS.next.test(said) || (ctx.step === "item" && said === "4") || (ctx.step === "menu" && said === "1")) return showNext(items, ctx, quaiName);
  if (SAYS.declare.test(said) || (ctx.step === "menu" && said === "2")) return declarationMenu(ctx);
  if (SAYS.signal.test(said) || (ctx.step === "menu" && said === "3")) {
    return { replies: [{ text: "Dites le problème en une phrase.\nÉcrivez-le, ou envoyez un message vocal 🎤." }], ctx: { ...ctx, step: "signaler", key: undefined } };
  }

  if (item && (ctx.step === "item" || ctx.step === "menu")) {
    if (SAYS.reply.test(said) || (ctx.step === "item" && said === "1")) {
      if (!item.replyTo) return { replies: [{ text: "📞 Cette personne n'a pas WhatsApp. Appelez-la, puis touchez « C'est réglé ».", buttons: ["C'est réglé", "Voir la suivante", "Menu"] }], ctx: { ...ctx, step: "item" } };
      return { replies: [{ text: `Quelle réponse envoyer à ${item.actor || "la personne"} ?\n_Touchez une réponse, ou écrivez la vôtre, ou envoyez un vocal._`, choices: replies }], ctx: { ...ctx, step: "repondre" } };
    }
    if (SAYS.state.test(said) || (ctx.step === "item" && said === "2")) {
      if (item.transmitted || item.stage === "regle") return { replies: [{ text: item.stage === "regle" ? "C'est déjà réglé." : "🏛️ C'est déjà chez l'État.", buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "item" } };
      return { replies: [{ text: "Pourquoi l'État doit-il s'en occuper ?\n_Touchez une raison, ou dites-le autrement._", choices: reasons }], ctx: { ...ctx, step: "etat" } };
    }
    if (SAYS.settle.test(said) || (ctx.step === "item" && said === "3")) {
      if (item.toInform) return { replies: [{ text: "Comment la personne a-t-elle été prévenue ?", buttons: ["Je l'ai appelée", "Vue au quai", "Pas encore"] }], ctx: { ...ctx, step: "regle_comment" } };
      if (item.stage === "regle") return { replies: [{ text: "C'est déjà réglé. Merci !", buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "menu", key: undefined } };
      return { replies: [{ text: "Qu'est-ce qui a été fait ?\n_Touchez une ligne, ou dites-le autrement. La personne le recevra._", choices: resultsOf(item) }], ctx: { ...ctx, step: "regle" } };
    }
  }

  // Pas compris : on ne laisse jamais la personne seule.
  return {
    replies: [{ text: "Je n'ai pas compris 🙏\nTouchez un bouton. Si vous êtes bloqué, touchez « Appeler l'équipe ».", buttons: ctx.step === "item" && item ? ["Répondre", "Envoyer à l'État", "C'est réglé"] : MENU_BUTTONS }, HELP_OUT],
    ctx
  };
}

// Ce qui se traite par WhatsApp : tout sauf les mises en relation (elles
// demandent l'accord des deux personnes, sur l'écran du Guichet).
export function relaisItems(afaire: GuichetItem[], quaiId: string) {
  return afaire.filter((i) => i.kind !== "relation" && i.territoryId === quaiId);
}
