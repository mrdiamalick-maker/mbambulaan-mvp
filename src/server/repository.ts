import "server-only";

import postgres from "postgres";
import { createDemoState } from "@/data/demo-state";
import { applyDemoProgramOpportunities } from "@/data/demo-program-opportunities";
import { applyDemoTerrainScenarios } from "@/data/demo-terrain-scenarios";
import { applyDemoHistory, shiftDemoDates } from "@/data/demo-history";
import { createBetaState } from "@/data/beta-state";
import { isBeta } from "@/server/platform-mode";
import type { MbambulaanEvent } from "@/domain/events";
import type { Command, ProductState } from "@/domain/types";
import { applyCommand } from "@/domain/rules";
import { applyEvent } from "@/runtime/event-engine";
import { databaseUrl } from "@/server/database-url";
import { withDeterministicIds } from "@/domain/uid";

// seedTenantState (G2.1, mandat "Vision territoriale" §4/§7) — le tenant
// de démonstration réellement servi par l'application inclut désormais
// les opportunités territoriales de démonstration (Joal, Kayar, Mbour),
// appliquées via les mêmes commandes qu'un geste humain
// (create_program_opportunity/update_program_opportunity_status) —
// jamais un objet construit à la main. createDemoState() elle-même reste
// pure et n'en contient aucune (doctrine testée, "le Demo World ne
// contient aucune ProgramOpportunity au chargement",
// tests/program-opportunity.test.ts TEST D) : seul ce point d'entrée
// serveur, qui décide ce qu'« être le tenant de démonstration servi »
// signifie réellement, les ajoute explicitement.
// Scénarios terrain de démonstration (messages WhatsApp rejoués dans le
// vrai pipeline, cf. demo-terrain-scenarios.ts) : uniquement en mode
// démonstration, jamais quand une vraie base de données est branchée.
function demoScenariosAllowed() {
  return !databaseUrl() && (process.env.NODE_ENV !== "production" || process.env.DEMO_MODE === "true") && process.env.MBAMBULAAN_DEMO_SCENARIOS !== "off";
}

function seedTenantState(): ProductState {
  return withDeterministicIds(buildSeedState);
}

function buildSeedState(): ProductState {
  if (isBeta()) return createBetaState();
  const base = applyDemoProgramOpportunities(createDemoState(), "act-coordinateur");
  // Démonstration riche : dates recalées sur aujourd'hui, scénarios du jour,
  // puis douze semaines d'activité rejouées dans le pipeline.
  return demoScenariosAllowed() ? applyDemoHistory(applyDemoTerrainScenarios(shiftDemoDates(base))) : base;
}

declare global {
  var mbambulaanState: ProductState | undefined;
  var mbambulaanCommands: Set<string> | undefined;
  var mbambulaanEvents: Set<string> | undefined;
}

const memoryCommands = globalThis.mbambulaanCommands ?? new Set<string>();
globalThis.mbambulaanCommands = memoryCommands;

const memoryEvents = globalThis.mbambulaanEvents ?? new Set<string>();
globalThis.mbambulaanEvents = memoryEvents;

let sql: ReturnType<typeof postgres> | undefined;

function database() {
  if (!databaseUrl()) return undefined;
  sql ??= postgres(databaseUrl()!, {
    max: 4,
    ssl: process.env.NODE_ENV === "production" ? "require" : false
  });
  return sql;
}

async function ensureSchema() {
  const db = database();
  if (!db) return;
  await db`
    create table if not exists mbambulaan_tenant_state (
      tenant_id text primary key,
      revision integer not null,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
  await db`
    create table if not exists mbambulaan_command_log (
      idempotency_key text primary key,
      tenant_id text not null,
      command_type text not null,
      created_at timestamptz not null default now()
    )
  `;
  await db`
    create table if not exists mbambulaan_outbox (
      event_id text primary key,
      tenant_id text not null,
      event_type text not null,
      payload jsonb not null,
      created_at timestamptz not null default now(),
      published_at timestamptz
    )
  `;
}

export async function getState(): Promise<ProductState> {
  const db = database();
  if (!db) {
    globalThis.mbambulaanState ??= seedTenantState();
    return structuredClone(globalThis.mbambulaanState);
  }

  await ensureSchema();
  const rows = await db<{ payload: ProductState }[]>`
    select payload from mbambulaan_tenant_state where tenant_id = 'tenant-demo'
  `;
  if (rows[0]) return rows[0].payload;

  const initial = seedTenantState();
  const payload = JSON.parse(JSON.stringify(initial)) as never;
  await db`
    insert into mbambulaan_tenant_state (tenant_id, revision, payload)
    values (${initial.tenant.id}, ${initial.revision}, ${db.json(payload)})
  `;
  return initial;
}

async function saveState(state: ProductState) {
  const db = database();
  if (!db) {
    globalThis.mbambulaanState = structuredClone(state);
    return;
  }
  const payload = JSON.parse(JSON.stringify(state)) as never;
  await db`
    insert into mbambulaan_tenant_state (tenant_id, revision, payload, updated_at)
    values (${state.tenant.id}, ${state.revision}, ${db.json(payload)}, now())
    on conflict (tenant_id) do update
      set revision = excluded.revision, payload = excluded.payload, updated_at = now()
  `;
}

async function writeOutbox(eventId: string, eventType: string, payload: unknown) {
  const db = database();
  if (!db) return;
  const eventPayload = JSON.parse(JSON.stringify(payload)) as never;
  await db`
    insert into mbambulaan_outbox (event_id, tenant_id, event_type, payload)
    values (${eventId}, 'tenant-demo', ${eventType}, ${db.json(eventPayload)})
    on conflict do nothing
  `;
}

export async function dispatch(command: Command, idempotencyKey: string) {
  const db = database();
  if (db) {
    await ensureSchema();
    const inserted = await db`
      insert into mbambulaan_command_log (idempotency_key, tenant_id, command_type)
      values (${idempotencyKey}, 'tenant-demo', ${command.type})
      on conflict do nothing
      returning idempotency_key
    `;
    if (!inserted.length) return getState();
    await writeOutbox(crypto.randomUUID(), `command.${command.type}`, command);
  } else {
    if (memoryCommands.has(idempotencyKey)) return getState();
    memoryCommands.add(idempotencyKey);
  }

  if (command.type === "reset_demo") {
    const initial = seedTenantState();
    await saveState(initial);
    return initial;
  }
  const next = applyCommand(await getState(), command);
  await saveState(next);
  return next;
}

export async function dispatchEvent(event: MbambulaanEvent) {
  const db = database();
  const idempotencyKey = `event:${event.id}`;

  if (db) {
    await ensureSchema();
    const inserted = await db`
      insert into mbambulaan_command_log (idempotency_key, tenant_id, command_type)
      values (${idempotencyKey}, 'tenant-demo', ${`event.${event.type}`})
      on conflict do nothing
      returning idempotency_key
    `;
    if (!inserted.length) return getState();
    await writeOutbox(event.id, `event.${event.type}`, event);
  } else {
    if (memoryEvents.has(idempotencyKey)) return getState();
    memoryEvents.add(idempotencyKey);
  }

  const next = applyEvent(await getState(), event);
  await saveState(next);
  return next;
}

export function persistenceMode() {
  return databaseUrl() ? "postgresql" : "memoire_locale_demo";
}
