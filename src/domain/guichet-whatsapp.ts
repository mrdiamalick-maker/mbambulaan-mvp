// Le Guichet par WhatsApp : le relais d'un quai traite les remontées sans
// ouvrir de site. Mêmes trois gestes que sur l'écran (Répondre, Envoyer à
// l'État, C'est réglé), mêmes phrases toutes prêtes, en boutons ou en
// chiffres. Fonction pure : elle lit le Guichet et dit quoi répondre et quelle
// action faire ; le serveur exécute l'action avec les mêmes contrôles.

import { GUICHET_REPLIES, GUICHET_RESULTS, GUICHET_STATE_REASONS, type GuichetItem } from "./guichet";

export type RelaisStep = "menu" | "item" | "repondre" | "etat" | "regle" | "regle_comment" | "signaler";

export interface RelaisContext {
  step: RelaisStep;
  key?: string;
  seen: string[];
  result?: string;
}

export interface WaOut {
  text: string;
  buttons?: string[]; // 3 au plus, comme les boutons de réponse WhatsApp
}

export type RelaisAction =
  | { kind: "reply"; key: string; text: string; actor: string }
  | { kind: "transmit"; key: string; text: string; territoryId?: string }
  | { kind: "settle"; key: string; text: string; informedBy: string; territoryId?: string; actor: string }
  | { kind: "inform"; situationId: string; informedBy: string; actor: string }
  | { kind: "signal"; text: string }
  | { kind: "help" };

export interface RelaisTurn {
  replies: WaOut[];
  ctx: RelaisContext;
  action?: RelaisAction;
}

export const START: RelaisContext = { step: "menu", seen: [] };

const MENU_BUTTONS = ["Voir la suivante", "Signaler un problème", "Appeler l'équipe"];
const AFTER_BUTTONS = ["Voir la suivante", "Menu"];

const norm = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

function numbered(lines: string[]) {
  return lines.map((line, i) => `${i + 1}. ${line}`).join("\n");
}

function pick(text: string, options: string[]) {
  const n = Number(norm(text));
  if (Number.isInteger(n) && n >= 1 && n <= options.length) return options[n - 1];
  return undefined;
}

export function relaisMenu(items: GuichetItem[], quaiName: string): WaOut {
  const todo = items.length;
  const urgent = items.filter((i) => i.urgent && i.stage !== "regle").length;
  const line = todo === 0
    ? "Rien à faire pour le moment."
    : `Vous avez *${todo}* chose${todo > 1 ? "s" : ""} à faire${urgent ? `, dont *${urgent} urgente${urgent > 1 ? "s" : ""}*` : ""}.`;
  return { text: `*Guichet de ${quaiName}*\n\n${line}\n\nTouchez un bouton, ou envoyez un message vocal.`, buttons: MENU_BUTTONS };
}

export function relaisCard(item: GuichetItem): WaOut {
  const head = item.urgent && item.stage !== "regle" ? "🔴 *URGENT*\n" : "";
  const who = [item.territory, item.actor].filter(Boolean).join(" · ");
  const said = item.said ? `\n\n« ${item.said.length > 280 ? `${item.said.slice(0, 277)}…` : item.said} »` : "";
  if (item.toInform) {
    return {
      text: `${head}*${item.title}*\n📍 ${who}\n\n✅ Réglé : ${item.result ?? "le résultat est noté"}.\nIl reste à prévenir la personne.`,
      buttons: item.replyTo ? ["Répondre", "C'est réglé", "Voir la suivante"] : ["C'est réglé", "Voir la suivante", "Menu"]
    };
  }
  const state = item.decided ? `\n\n🏛️ Décision de l'État : ${item.decided}` : item.transmitted ? "\n\n🏛️ Déjà envoyé à l'État." : "";
  return {
    text: `${head}*${item.title}*\n📍 ${who}${said}${state}\n\nQue faites-vous ?`,
    buttons: ["Répondre", "Envoyer à l'État", "C'est réglé"]
  };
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
  settle: /^(c est regle|regle|c est fait|fini|termine)\b/
};

export function relaisTurn(items: GuichetItem[], quaiName: string, input: string, ctx: RelaisContext = START): RelaisTurn {
  const text = input.trim();
  const said = norm(text);
  const item = ctx.key ? items.find((i) => i.key === ctx.key) : undefined;
  const menu = (): RelaisTurn => ({ replies: [relaisMenu(items, quaiName)], ctx: { ...START, seen: ctx.seen } });

  // Ce qui marche partout, à n'importe quel moment.
  if (SAYS.help.test(said) || said === "9") {
    return { replies: [{ text: "📞 C'est noté. L'équipe Mbàmbulaan vous rappelle très vite.", buttons: AFTER_BUTTONS }], ctx: { ...START, seen: ctx.seen }, action: { kind: "help" } };
  }
  if (SAYS.menu.test(said) && ctx.step !== "signaler") return menu();

  // Une réponse attendue (phrase toute prête ou texte libre).
  if (ctx.step === "repondre" && item) {
    const answer = pick(text, GUICHET_REPLIES) ?? text;
    if (!answer) return { replies: [{ text: "Écrivez la réponse, ou touchez un chiffre." }], ctx };
    return {
      replies: [{ text: `✅ Réponse envoyée à ${item.actor || "la personne"} sur WhatsApp.`, buttons: ["C'est réglé", "Voir la suivante", "Menu"] }],
      ctx: { ...ctx, step: "item" },
      action: { kind: "reply", key: item.key, text: answer, actor: item.actor }
    };
  }
  if (ctx.step === "etat" && item) {
    const reason = pick(text, GUICHET_STATE_REASONS) ?? text;
    return {
      replies: [{ text: "🏛️ Envoyé à l'État. Vous serez prévenu de sa décision ici.", buttons: AFTER_BUTTONS }],
      ctx: { ...ctx, step: "menu", key: undefined },
      action: { kind: "transmit", key: item.key, text: reason, territoryId: item.territoryId }
    };
  }
  if (ctx.step === "regle" && item) {
    const result = pick(text, GUICHET_RESULTS) ?? text;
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
  if (SAYS.signal.test(said) || (ctx.step === "menu" && said === "2")) {
    return { replies: [{ text: "Dites le problème en une phrase.\nÉcrivez-le, ou envoyez un message vocal 🎤." }], ctx: { ...ctx, step: "signaler", key: undefined } };
  }
  if (ctx.step === "menu" && said === "3") return relaisTurn(items, quaiName, "Appeler l'équipe", ctx);

  if (item && (ctx.step === "item" || ctx.step === "menu")) {
    if (SAYS.reply.test(said) || (ctx.step === "item" && said === "1")) {
      if (!item.replyTo) return { replies: [{ text: "📞 Cette personne n'a pas WhatsApp. Appelez-la, puis touchez « C'est réglé ».", buttons: ["C'est réglé", "Voir la suivante", "Menu"] }], ctx: { ...ctx, step: "item" } };
      return { replies: [{ text: `Quelle réponse envoyer à ${item.actor || "la personne"} ?\n\n${numbered(GUICHET_REPLIES)}\n\n_Touchez un chiffre, écrivez autre chose, ou envoyez un vocal._` }], ctx: { ...ctx, step: "repondre" } };
    }
    if (SAYS.state.test(said) || (ctx.step === "item" && said === "2")) {
      if (item.transmitted || item.stage === "regle") return { replies: [{ text: item.stage === "regle" ? "C'est déjà réglé." : "🏛️ C'est déjà chez l'État.", buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "item" } };
      return { replies: [{ text: `Pourquoi l'État doit-il décider ?\n\n${numbered(GUICHET_STATE_REASONS)}\n\n_Touchez un chiffre, ou dites-le autrement._` }], ctx: { ...ctx, step: "etat" } };
    }
    if (SAYS.settle.test(said) || (ctx.step === "item" && said === "3")) {
      if (item.toInform) return { replies: [{ text: "Comment la personne a-t-elle été prévenue ?", buttons: ["Je l'ai appelée", "Vue au quai", "Pas encore"] }], ctx: { ...ctx, step: "regle_comment" } };
      if (item.stage === "regle") return { replies: [{ text: "C'est déjà réglé. Merci !", buttons: AFTER_BUTTONS }], ctx: { ...ctx, step: "menu", key: undefined } };
      return { replies: [{ text: `Qu'est-ce qui a été fait ?\n\n${numbered(GUICHET_RESULTS)}\n\n_Touchez un chiffre, ou dites-le autrement._` }], ctx: { ...ctx, step: "regle" } };
    }
  }

  // Pas compris : on ne laisse jamais la personne seule.
  return {
    replies: [{ text: "Je n'ai pas compris 🙏\nTouchez un bouton. Si vous êtes bloqué, touchez « Appeler l'équipe ».", buttons: ctx.step === "item" && item ? ["Répondre", "Envoyer à l'État", "C'est réglé"] : MENU_BUTTONS }],
    ctx
  };
}

// Ce qui se traite par WhatsApp : tout sauf les mises en relation (elles
// demandent l'accord des deux personnes, sur l'écran du Guichet).
export function relaisItems(afaire: GuichetItem[], quaiId: string) {
  return afaire.filter((i) => i.kind !== "relation" && i.territoryId === quaiId);
}
