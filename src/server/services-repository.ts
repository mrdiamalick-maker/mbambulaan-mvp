import "server-only";

import postgres from "postgres";
import { advanceService, simulatedServiceOrders, type ServiceOrder, type ServiceOrderInput, type ServiceStatus, validateServiceInput } from "@/domain/services";
import { isBeta } from "@/server/platform-mode";
import { connectedDatabaseUrl, simulationRequested } from "@/server/database-url";

// Persistance des demandes de services à impact. Même discipline que les
// demandes publiques : PostgreSQL quand la base est configurée, mémoire
// sinon (démonstration).

declare global {
  var mbambulaanServiceOrders: ServiceOrder[] | undefined;
}
const memory = globalThis.mbambulaanServiceOrders ?? [];
globalThis.mbambulaanServiceOrders = memory;

// En démonstration (sans base), des demandes simulées montrent le
// service en marche ; elles sont marquées comme telles partout.
let seeded = false;
function seedDemo() {
  if (seeded || isBeta()) return;
  seeded = true;
  if (!memory.some((o) => o.simulated)) memory.push(...simulatedServiceOrders());
}

// Les vraies demandes vont toujours dans la base branchée, même en
// simulation ; les demandes simulées restent en mémoire, à part.
let sql: ReturnType<typeof postgres> | undefined;
function database() {
  const url = connectedDatabaseUrl();
  if (!url) return undefined;
  sql ??= postgres(url, { max: 2, ssl: process.env.NODE_ENV === "production" && !url.includes("sslmode=disable") ? "require" : false });
  return sql;
}
const simulating = () => simulationRequested();

let ready = false;
async function ensureSchema() {
  const db = database();
  if (!db || ready) return;
  await db`
    create table if not exists mbambulaan_service_orders (
      id text primary key,
      reference text not null unique,
      created_at timestamptz not null default now(),
      data jsonb not null
    )
  `;
  ready = true;
}

function makeReference() {
  return `MBA-SRV-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

export async function createServiceOrder(input: ServiceOrderInput): Promise<ServiceOrder> {
  const clean = validateServiceInput(input);
  const createdAt = new Date().toISOString();
  const order: ServiceOrder = { ...clean, id: crypto.randomUUID(), reference: makeReference(), createdAt, status: "recue", history: [{ at: createdAt, status: "recue" }] };
  const db = database();
  if (!db) {
    seedDemo();
    memory.unshift(order);
    return order;
  }
  await ensureSchema();
  await db`insert into mbambulaan_service_orders (id, reference, created_at, data) values (${order.id}, ${order.reference}, ${createdAt}, ${db.json(order as never)})`;
  return order;
}

// includeReal : les vraies demandes (noms, téléphones) ne sont montrées
// qu'aux vrais comptes, jamais à une visite de démonstration.
export async function listServiceOrders(options: { includeReal?: boolean } = {}): Promise<ServiceOrder[]> {
  const db = database();
  seedDemo();
  const simulated = memory.filter((o) => o.simulated);
  const includeReal = options.includeReal ?? !simulating();
  if (!includeReal) return simulated;
  if (!db) return [...memory];
  await ensureSchema();
  const rows = await db<{ data: ServiceOrder }[]>`select data from mbambulaan_service_orders order by created_at desc limit 500`;
  const real = rows.map((r) => r.data);
  return simulating() ? [...real, ...simulated] : real;
}

export async function getServiceOrderByReference(reference: string): Promise<ServiceOrder | undefined> {
  const ref = reference.trim().toUpperCase();
  if (!/^MBA-SRV-(\d{4}-[0-9A-F]{6}|SIMU-\d{2})$/.test(ref)) return undefined;
  const db = database();
  seedDemo();
  const inMemory = memory.find((o) => o.reference === ref);
  if (inMemory || !db) return inMemory;
  await ensureSchema();
  const rows = await db<{ data: ServiceOrder }[]>`select data from mbambulaan_service_orders where reference = ${ref} limit 1`;
  return rows[0]?.data;
}

export async function updateServiceOrder(id: string, to: ServiceStatus, note: string | undefined, by: string, money?: { amount?: number; quaiShare?: number; quaiShareTo?: string }): Promise<ServiceOrder> {
  const db = database();
  seedDemo();
  const index = memory.findIndex((o) => o.id === id);
  if (index >= 0 || !db) {
    if (index < 0) throw new Error("Demande introuvable.");
    memory[index] = advanceService(memory[index], to, note, by, money);
    return memory[index];
  }
  await ensureSchema();
  const rows = await db<{ data: ServiceOrder }[]>`select data from mbambulaan_service_orders where id = ${id} limit 1`;
  if (!rows[0]) throw new Error("Demande introuvable.");
  const next = advanceService(rows[0].data, to, note, by, money);
  await db`update mbambulaan_service_orders set data = ${db.json(next as never)} where id = ${id}`;
  return next;
}
