import type { Command, Role } from "@/domain/types";

const all: Command["type"][] = [
  "create_signal",
  "convert_message_to_signal",
  // dismiss_incoming_message (P2.1-B, mandat "Qualification Workspace",
  // §1) — mêmes rôles que convert_message_to_signal : READ ≠ QUALIFY,
  // l'écartement est le même geste de qualification que la conversion,
  // jamais ouvert à un rôle qui ne peut déjà pas convertir.
  "dismiss_incoming_message",
  "qualify",
  "prioritize",
  "coordinate",
  "start_intervention",
  "wait",
  "resume",
  "record_result",
  "close",
  "create_decision",
  "record_evidence",
  "log_communication",
  "create_service_request",
  "plan_field_commitment",
  "announce_return",
  "confirm_arrival",
  "record_landing",
  "confirm_weighing",
  "create_lots",
  "accept_opportunity",
  "complete_logistics",
  "create_community_post",
  "convert_post",
  "record_quai_declaration",
  "record_appui",
  "verify_quai_declaration",
  "flag_price",
  "create_initiative",
  // update_initiative_status (P2.5-A, mandat "Programme Lifecycle
  // Foundation", §13) — mêmes rôles que create_initiative : faire
  // progresser un programme reste le même geste de coordination que le
  // créer, jamais élargi à un rôle qui ne pouvait déjà pas le créer.
  "update_initiative_status",
  // LOT 0 — pipeline de connaissance (mandat "aligner le Core métier avec
  // le Blueprint V1"). report_signal_and_open_situation/
  // convert_message_to_signal_and_situation reprennent respectivement les
  // mêmes mandats que create_signal/convert_message_to_signal (wrappers
  // legacy du même geste) ; les commandes du pipeline lui-même
  // (disposition, Finding, CollectiveNeed, ProgramOpportunity) suivent le
  // même mandat que create_decision/create_initiative — la qualification
  // et la promotion restent des gestes de coordination.
  "report_signal_and_open_situation",
  "convert_message_to_signal_and_situation",
  "update_signal_disposition",
  "promote_signal_to_situation",
  "record_finding",
  "update_finding_status",
  "promote_finding_to_situation",
  // LOT 8 — Maritime Intelligence Engine (mandat "détecter, expliquer,
  // prioriser sans décider à la place de l'humain") : dismiss_detection
  // reste un geste de coordination, même mandat que record_finding/
  // update_finding_status (examiner une détection et décider de son sort).
  "dismiss_detection",
  "create_collective_need",
  "update_collective_need_status",
  "create_program_opportunity",
  "update_program_opportunity_status",
  // LOT 3 — Terrain (mandat "observer, vérifier et fiabiliser la
  // réalité") : create_field_mission suit le même mandat que
  // plan_field_commitment/create_initiative (décision de coordination) ;
  // update_field_mission_status/record_observation sont les gestes de
  // l'agent qui exécute réellement la mission sur le terrain.
  "create_field_mission",
  "update_field_mission_status",
  "record_observation",
  // LOT 4 — Impact & Learning (mandat "de l'action à la valeur
  // démontrable") : mêmes rôles de coordination que create_initiative/
  // create_field_mission — documenter un changement observé, un impact ou
  // un apprentissage reste un geste de coordination, jamais celui d'un
  // acteur de terrain individuel.
  "create_result",
  "record_outcome",
  "record_impact",
  "record_learning",
  // LOT 7 — Actor & Trust Network (mandat "rendre l'écosystème
  // mobilisable") : qualifier un Signal comme capacité réseau reste un
  // geste de coordination, jamais celui d'un acteur de terrain
  // individuel — même mandat que create_initiative/create_field_mission.
  "qualify_signal_as_network_capacity",
  // P2.2-A — Actor & Relationship Foundation (mandat §9) : même famille de
  // gouvernance réseau que qualify_signal_as_network_capacity déjà
  // ci-dessus — enregistrer/vérifier une relation ou l'identité d'une
  // organisation reste un geste de coordination, jamais celui d'un acteur
  // de terrain individuel.
  "create_actor_relationship",
  "update_actor_relationship_verification",
  "update_organization_verification",
  // P2.5-B — Ecosystem Mobilization Foundation (mandat §21) : même
  // cohorte de gouvernance réseau que create_actor_relationship
  // ci-dessus — considérer/faire progresser une organisation pour un
  // programme reste un geste de coordination.
  "create_programme_organization_engagement",
  "update_programme_organization_engagement_status",
  // correct_terrain_interpretation (Sprint T02, mandat §8) — geste humain
  // d'un opérateur Terrain (confirmer/corriger/marquer à revoir une
  // interprétation IA), jamais le pont webhook (apply_terrain_interpretation,
  // lui, n'apparaît dans aucune liste de permissions — mandat T01/T02,
  // "aucun rôle humain ne peut déclencher les commandes webhook").
  "correct_terrain_interpretation",
  // promote_terrain_interaction / refresh_terrain_matches /
  // reject_terrain_match / initiate_terrain_coordination /
  // record_terrain_coordination_response / update_terrain_coordination_status
  // (Sprint T03, mandat §7/§8) — gestes humains d'un opérateur Terrain/
  // Coordination autorisé. record_coordination_notification_result
  // n'apparaît dans aucune liste de permissions (même discipline que
  // apply_terrain_interpretation) : seule l'orchestration serveur
  // (src/server/coordination-notifications.ts) le déclenche, jamais une
  // session humaine.
  "promote_terrain_interaction",
  "refresh_terrain_matches",
  "reject_terrain_match",
  "initiate_terrain_coordination",
  "record_terrain_coordination_response",
  "update_terrain_coordination_status",
  // record_commercial_research / mark_operational_failure_resolved /
  // retry_coordination_notification (Sprint T04, mandat §10/§12) — gestes
  // humains d'un administrateur pilote. record_operational_failure
  // n'apparaît dans aucune liste de permissions (même discipline
  // qu'apply_terrain_interpretation) : seul le pont webhook le déclenche.
  "record_commercial_research",
  "mark_operational_failure_resolved",
  "retry_coordination_notification",
  "reset_demo"
];

const allowed: Record<Role, Command["type"][]> = {
  administrateur: all,
  operateur: [
    "create_signal",
    "convert_message_to_signal",
    "dismiss_incoming_message",
    "report_signal_and_open_situation",
    "convert_message_to_signal_and_situation",
    "update_signal_disposition",
    "promote_signal_to_situation",
    "record_finding",
    "update_finding_status",
    "promote_finding_to_situation",
    "qualify",
    "confirm_arrival",
    "record_landing",
    "confirm_weighing",
    "create_lots",
    "record_evidence",
    "log_communication",
    "create_service_request",
    "create_community_post",
    "convert_post",
    "flag_price",
    // Relais généralisé, tranche 1/N (arbitrage CEO 2026-08-15) : l'opérateur
    // n'est pas un acteur de la demande (ni mareyeur ni transformateur) et
    // n'a jamais eu de raison légitime d'accepter une opportunité "en son
    // nom propre" — ces deux commandes ne lui sont ouvertes que pour
    // relayer, via onBehalfOfActorId (cf. RELAY_ROLES ci-dessous).
    "accept_opportunity",
    "complete_logistics",
    // LOT 3 — Terrain : "operateur" porte désormais aussi la Fonction
    // Terrain Mbàmbulaan (agent/relais, distincte de l'Acteur de la
    // filière — mandat §2), réutilisé plutôt qu'un nouveau rôle (même
    // discipline que le reste du produit : pas de churn de schéma de
    // permission sans nécessité). Il exécute la mission (démarrer,
    // observer) mais ne la crée pas — la création reste un geste de
    // coordination (create_field_mission, hors de cette liste).
    "update_field_mission_status",
    "record_observation",
    // Le relais déclare les chiffres du jour de son quai (jamais par personne).
    "record_quai_declaration",
    "record_appui",
    "verify_quai_declaration"
  ],
  // log_communication ajouté au Lot 6 : le capitaine simule désormais
  // lui-même un appel/WhatsApp depuis /app/terrain (§11.1 du spec
  // maître), plutôt que ce geste ne soit réservé qu'aux rôles de
  // coordination.
  capitaine: ["announce_return", "create_signal", "report_signal_and_open_situation", "log_communication", "create_community_post"],
  mareyeur: ["accept_opportunity", "complete_logistics", "create_service_request", "create_community_post", "convert_post"],
  transformateur: ["accept_opportunity", "complete_logistics", "create_service_request", "create_community_post", "convert_post"],
  prestataire: ["start_intervention", "wait", "resume", "record_result", "record_evidence", "create_community_post"],
  // complete_logistics ajouté (gap analysis Coordination, arbitrage CEO
  // 2026-08-18) : accept_opportunity seul laissait le mandat de
  // gestionnaire_organisation bloqué à mi-parcours du cycle
  // (Besoin → Capacité → Engagement → Résultat, cf. bande C13 de
  // CoordinationWorkspace.tsx) — il pouvait valider l'engagement mais
  // jamais confirmer le résultat de la même opportunité.
  gestionnaire_organisation: [
    "prioritize",
    "coordinate",
    "create_decision",
    "create_initiative",
    // P2.5-A — même mandat que create_initiative déjà ouvert à ce rôle.
    "update_initiative_status",
    "update_signal_disposition",
    "promote_signal_to_situation",
    "record_finding",
    "update_finding_status",
    "promote_finding_to_situation",
    // LOT 8 — même mandat que record_finding/update_finding_status déjà
    // ouvert à ce rôle.
    "dismiss_detection",
    "create_collective_need",
    "update_collective_need_status",
    "create_program_opportunity",
    "update_program_opportunity_status",
    "accept_opportunity",
    "complete_logistics",
    "create_community_post",
    "convert_post",
    // LOT 3 — même mandat que plan_field_commitment déjà ouvert à ce rôle
    // (décision de coordination), pas d'exécution de mission (réservée à
    // "operateur").
    "create_field_mission",
    "update_field_mission_status",
    // LOT 4 — même mandat que create_initiative déjà ouvert à ce rôle.
    "create_result",
    "record_outcome",
    "record_impact",
    "record_learning",
    // LOT 7 — même mandat que create_initiative déjà ouvert à ce rôle.
    "qualify_signal_as_network_capacity",
    // P2.2-A — même mandat que qualify_signal_as_network_capacity déjà
    // ouvert à ce rôle.
    "create_actor_relationship",
    "update_actor_relationship_verification",
    "update_organization_verification",
    // P2.5-B — même mandat que create_actor_relationship déjà ouvert à ce
    // rôle.
    "create_programme_organization_engagement",
    "update_programme_organization_engagement_status"
  ],
  coordinateur: all,
  institution: [
    "create_signal",
    "report_signal_and_open_situation",
    "prioritize",
    "coordinate",
    "create_decision",
    "create_initiative",
    // P2.5-A — même mandat que create_initiative déjà ouvert à ce rôle.
    "update_initiative_status",
    "update_signal_disposition",
    "promote_signal_to_situation",
    "record_finding",
    "update_finding_status",
    "promote_finding_to_situation",
    // LOT 8 — même mandat que record_finding/update_finding_status déjà
    // ouvert à ce rôle.
    "dismiss_detection",
    "create_collective_need",
    "update_collective_need_status",
    "create_program_opportunity",
    "update_program_opportunity_status",
    "log_communication",
    "plan_field_commitment",
    "close",
    "flag_price",
    // LOT 3 — même mandat que plan_field_commitment, déjà ouvert à ce rôle.
    "create_field_mission",
    "update_field_mission_status",
    // LOT 4 — même mandat que create_initiative, déjà ouvert à ce rôle
    // (institution porte le programme init-immatriculation dans le Demo
    // World, vertical slice Programme).
    "create_result",
    "record_outcome",
    "record_impact",
    "record_learning",
    // LOT 7 — même mandat que create_initiative déjà ouvert à ce rôle
    // (institution porte aussi la gouvernance du réseau de partenaires).
    "qualify_signal_as_network_capacity",
    // P2.2-A — même mandat que qualify_signal_as_network_capacity déjà
    // ouvert à ce rôle.
    "create_actor_relationship",
    "update_actor_relationship_verification",
    "update_organization_verification",
    // P2.5-B — même mandat que create_actor_relationship déjà ouvert à ce
    // rôle.
    "create_programme_organization_engagement",
    "update_programme_organization_engagement_status",
    "reset_demo"
  ],
  partenaire: ["create_community_post"]
};

// Relais généralisé, tranche 1/N (gap analysis + arbitrage CEO 2026-08-15) :
// qui a le droit d'agir "pour le compte de" un autre acteur. Volontairement
// distinct de `allowed` — ce n'est pas "qui peut soumettre cette commande"
// mais "qui peut la soumettre en désignant quelqu'un d'autre comme
// bénéficiaire". Limité aux rôles qui ont un rôle de relais légitime
// (poste de quai, coordination, supervision), jamais aux rôles de demande
// eux-mêmes (mareyeur/transformateur agissent toujours en leur nom propre).
//
// gestionnaire_organisation ajouté (gap analysis Coordination, arbitrage
// CEO 2026-08-18) : la permission accept_opportunity existe pour lui
// "pour une bonne raison — coordonner au nom d'un membre" (arbitrage),
// mais son absence de ce tableau faisait que CoordinationWorkspace.tsx
// ne lui calculait jamais onBehalfOfActorId (son canRelay était toujours
// faux) — l'opportunité validée pour le compte d'un mareyeur/
// transformateur s'attribuait alors silencieusement à lui-même
// (beneficiaryId = command.onBehalfOfActorId ?? command.actorId,
// rules.ts), sans aucune mention "pour le compte de" affichée nulle
// part. Un vrai bug de mauvaise attribution, pas un lien mort — trouvé
// en lisant la logique de permission jusqu'au bout, pas seulement le
// rendu visuel des boutons.
export const RELAY_ROLES: Role[] = ["operateur", "coordinateur", "administrateur", "gestionnaire_organisation"];

export function assertCan(role: Role, command: Command) {
  if (!allowed[role].includes(command.type)) {
    throw new Error("Votre mandat ne permet pas cette action.");
  }
  if ("onBehalfOfActorId" in command && command.onBehalfOfActorId && !RELAY_ROLES.includes(role)) {
    throw new Error("Votre mandat ne permet pas d’agir pour le compte d’un autre acteur.");
  }
}

// Vérification client de permission (gap analysis Coordination, arbitrage
// CEO 2026-08-18, point 2) : partenaire n'a jamais eu accept_opportunity/
// complete_logistics dans `allowed`, mais CoordinationWorkspace.tsx
// affichait ces deux boutons sans condition de rôle — une affordance qui
// ne mène jamais nulle part pour ce rôle (même principe que le Lot 2 :
// jamais un contrôle visible sans destination réelle). canRole permet aux
// composants client de conditionner l'affichage sur la même source de
// vérité que le serveur (`allowed`), plutôt que de dupliquer une liste de
// rôles en dur dans le composant qui dériverait de celle-ci avec le temps.
export function canRole(role: Role, commandType: Command["type"]) {
  return allowed[role].includes(commandType);
}
