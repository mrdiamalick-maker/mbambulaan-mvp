import type { ReplyIntent } from "@/domain/channel-interaction";
import { roleChoicesList, territoryChoicesList } from "@/domain/channel-interaction";
import type { Territory } from "@/domain/types";

// Gabarits de message — mandat T01 §8 / T02 §7, "keep message
// templates/configuration outside core domain logic". Le domaine
// (channel-interaction.ts) décide seulement QUEL type de réponse envoyer
// (ReplyIntent) ; le texte littéral vit ici, volontairement hors de
// src/domain. Lecture conservative de T02 §7 ("the system MAY
// generate/suggest a concise reply") : même confirm_interpretation reste
// un gabarit déterministe rempli de champs déjà validés, jamais un texte
// généré par un modèle — "do not build an open-ended autonomous agent"
// (§7/§14) s'applique aussi au texte renvoyé à l'acteur, pas seulement à
// la décision métier.
export function renderReplyText(intent: ReplyIntent, territories: Territory[]): string {
  if (intent.kind === "ask_prenom") {
    // Mention consentement/vie privée (Sprint T04, mandat §11) — ajoutée
    // au tout premier message plutôt qu'à un endroit séparé : c'est le
    // seul moment garanti où un nouveau contact lit effectivement un
    // message avant d'avoir donné la moindre information. Formulation
    // courte, adaptée au terrain (jamais un texte juridique) : divulgue
    // texte/voix/image + le mot-clé STOP (mandat "provide a simple
    // mechanism/flag to stop pilot communications").
    return "Bienvenue sur Mbàmbulaan. Vos messages (texte, voix, photo) peuvent être traités pour vous mettre en relation avec d'autres acteurs. Répondez STOP à tout moment pour arrêter. Quel est votre prénom ?";
  }
  if (intent.kind === "ask_role") {
    const choices = roleChoicesList().map((choice) => `${choice.index}. ${choice.label}`).join("\n");
    return `Merci. Quel est votre rôle ?\n${choices}\nRépondez avec le numéro.`;
  }
  if (intent.kind === "ask_site") {
    const choices = territoryChoicesList(territories).map((choice) => `${choice.index}. ${choice.name}`).join("\n");
    return `Sur quel quai ou localité travaillez-vous principalement ?\n${choices}\nRépondez avec le numéro ou le nom exact.`;
  }
  if (intent.kind === "welcome") {
    const who = intent.firstName ? `Merci ${intent.firstName}, votre` : "Merci, votre";
    const where = intent.territoryLabel ? ` du quai de ${intent.territoryLabel}` : "";
    return `${who} numéro est enregistré au Guichet${where}.\n\nQuand vous avez un problème, un besoin ou une information, écrivez-le ici ou envoyez un vocal. Le relais du quai le lit et vous répond ici. Rien ne se perd.\n\nÉcrivez MENU pour voir tout ce que vous pouvez faire.`;
  }
  if (intent.kind === "confirm_interpretation") {
    const where = intent.territoryLabel ? ` de ${intent.territoryLabel}` : "";
    const topic = (intent.subject ?? intent.intentLabel).trim();
    const sea = /s[ée]curit[ée] en mer|naufrage|disparu|pas rentr/i.test(`${intent.subject ?? ""} ${intent.intentLabel}`);
    const unclear = !topic || /non class|inconnu|autre/i.test(topic);
    const lines = [
      `✅ Bien reçu. Votre message est arrivé au Guichet${where}.`,
      ...(unclear ? ["Si besoin, ajoutez quelques mots pour expliquer."] : [`Sujet : ${topic.charAt(0).toUpperCase()}${topic.slice(1)}.`]),
      "Le relais du quai vous répond ici."
    ];
    if (sea) lines.push("", "En cas de danger immédiat, appelez aussi les secours en mer.");
    if (!unclear) lines.push("", "Ce n'est pas le bon sujet ? Répondez NON.");
    return lines.join("\n");
  }
  // confirmed / ask_clarification (Sprint T04, mandat §7) — réponses à la
  // confirmation ci-dessus, gabarits déterministes courts, même discipline
  // que le reste de ce fichier (jamais un texte généré).
  if (intent.kind === "confirmed") {
    return "Merci. Le relais du quai vous répond ici.";
  }
  if (intent.kind === "ask_clarification") {
    return "D'accord. Dites en quelques mots ce qui se passe : le relais du quai le lira.";
  }
  return "✅ Bien reçu. Votre message est arrivé au Guichet. Le relais du quai vous répond ici.";
}

// Gabarits de coordination — mandat T03 §8, mêmes exemples que le mandat,
// remplis par des champs déjà structurés (jamais une génération libre).
// Appelés par la couche UI/orchestration AVANT de dispatcher
// initiate_terrain_coordination (requesterMessage/providerMessage,
// types.ts) — le domaine ne construit jamais ce texte lui-même.
export function renderCoordinationRequesterMessage(subjectLabel: string, territoryLabel: string): string {
  return `Mbàmbulaan a identifié une possibilité pour votre besoin (${subjectLabel}) à ${territoryLabel}. Souhaitez-vous être mis en relation ?`;
}

export function renderCoordinationProviderMessage(subjectLabel: string, territoryLabel: string): string {
  return `Un acteur à ${territoryLabel} recherche : ${subjectLabel}. Souhaitez-vous recevoir la demande ?`;
}
