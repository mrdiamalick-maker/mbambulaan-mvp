// Le menu WhatsApp de Mbàmbulaan : quelques mots simples, pour ceux qui
// ne sont pas à l'aise avec le numérique. Écrire ce qui se passe reste
// toujours possible ; ces mots servent seulement à s'orienter.
export type MenuKey = "menu" | "bonjour" | "suivi" | "services" | "etat";

// Marque l'interaction d'un mot du menu : elle n'est pas un signal métier.
export const MENU_SUBJECT = "menu_whatsapp";

function norm(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

const WORDS: Record<string, MenuKey> = {
  menu: "menu", aide: "menu", "0": "menu",
  // Une simple salutation n'est pas une demande : on répond, rien ne part au relais.
  bonjour: "bonjour", salut: "bonjour", bonsoir: "bonjour", hello: "bonjour", coucou: "bonjour", salam: "bonjour",
  "salamalekum": "bonjour", "salamaleykoum": "bonjour", "asalamalekum": "bonjour", "assalamou alaykoum": "bonjour", "salam alaykoum": "bonjour",
  "nanga def": "bonjour", "na nga def": "bonjour", "bonjour mbambulaan": "bonjour", "bonjour a vous": "bonjour",
  suivi: "suivi", "mon suivi": "suivi", "mes demandes": "suivi",
  services: "services", service: "services",
  etat: "etat", "ce que l etat propose": "etat", dispositifs: "etat"
};

export function matchMenuKeyword(text: string): MenuKey | undefined {
  return WORDS[norm(text)];
}

export interface MenuContext {
  name?: string;
  report?: { title: string; step: string } | null;
  services: Array<{ title: string; statusLabel: string; reference: string }>;
  dispositifs: string[];
}

export function menuReply(key: MenuKey, ctx: MenuContext): string {
  const hello = ctx.name ? `${ctx.name}, ` : "";
  if (key === "bonjour") {
    const first = ctx.name?.trim().split(/\s+/)[0];
    return [
      `Bonjour${first ? ` ${first}` : ""} 👋 Ici le Guichet Mbàmbulaan de votre quai.`,
      "Dites ou écrivez ce qui se passe : une panne, un besoin, une alerte, une information. Un message vocal suffit. Le relais du quai vous répond ici.",
      "",
      "Écrivez MENU pour voir tout ce que vous pouvez faire."
    ].join("\n");
  }
  if (key === "menu") {
    return [
      `${hello}que voulez-vous faire ?`,
      "• Dites ou écrivez ce qui se passe sur votre quai : une panne, un besoin, une alerte. Un message vocal suffit.",
      "• SUIVI : où en sont vos demandes.",
      "• SERVICES : visites de quai, commandes, parrainages.",
      "• ETAT : ce que l'État propose pour vous.",
      "• STOP : ne plus recevoir de messages."
    ].join("\n");
  }
  if (key === "suivi") {
    const lines: string[] = [];
    if (ctx.report) lines.push(`• ${ctx.report.title} : ${ctx.report.step}`);
    for (const s of ctx.services.slice(0, 4)) lines.push(`• ${s.title} (${s.reference}) : ${s.statusLabel}`);
    if (lines.length === 0) return "Vous n'avez pas de demande en cours. Dites ou écrivez ce qui se passe sur votre quai, nous vous répondrons.";
    return ["Vos demandes :", ...lines, "Nous vous prévenons ici à chaque étape."].join("\n");
  }
  if (key === "services") {
    return [
      "Les services Mbàmbulaan :",
      "• Visite de quai, pour une école, une famille, la diaspora",
      "• Commande des produits des transformatrices",
      "• Parrainage d'un besoin du quai par un particulier ou une entreprise (gilets, caisses isothermes, formation)",
      "• Jumelage avec un port à l'étranger",
      "• Atelier ou formation",
      "Pour demander : parlez-en au relais de votre quai, ou sur mbambulaan.sn/filiere. Une part revient toujours au quai."
    ].join("\n");
  }
  const list = ctx.dispositifs.slice(0, 4).map((d) => `• ${d}`);
  return ["Ce que l'État propose, expliqué par le relais de votre quai :", ...list, "Écrivez le nom d'un dispositif pour en savoir plus, ou passez voir le relais."].join("\n");
}
