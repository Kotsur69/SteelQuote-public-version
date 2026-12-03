// Fills an already migrated + seeded SteelQuote database with ~12 months of fictional demo
// activity: 40 client companies with contacts and ~250 offers (versions, approvals, sends,
// won/lost decisions), so the analytics page, the admin panel and the offer lists look alive.
//
//   npx tsx scripts/demo-data.ts [--reset] [--allow-remote]
//
//   (no flag)       generate; refuses when demo data is already present
//   --reset         delete only the demo rows (and versions/steps hanging off them), regenerate
//   --allow-remote  required when DATABASE_URL is not localhost; SSL is then switched on
//
// DATABASE_URL comes from the environment, .env.local or .env. Run the migrations and
// scripts/seed.ts first - offers are authored by the seeded accounts.
//
// Deterministic: a fixed seed and the anchor day (today, local time) decide every row, so two
// runs on the same day produce identical data. All prices come from lib/pricingEngine.ts and all
// approval steps from lib/access (see scripts/demo-data/*). Everything runs in one transaction.

import * as dotenv from 'dotenv';
import { Client } from 'pg';
import type { PoolClient } from 'pg';
import { settingsRowToAppSettings } from '@/lib/currency';
import { DEFAULT_PRICE_BOOK, mergePriceBook, type GradeRow, type PriceBookEntry } from '@/lib/priceBook';
import type { SteelType } from '@/lib/calculatorData';
import type { TariffBand } from '@/lib/transportTariff';
import { validateOfferItems } from '@/lib/offerItemValidation';
import { DEMO_MARKER, DEMO_SAP_PREFIX, generateDemoPlan, type DemoPlan, type OfferRowSpec } from './demo-data/generate';
import { loadWorkflowConfig } from './demo-data/workflow';
import type { FlowCode } from './demo-data/catalog';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const SEED = 20261203;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

type Db = Client;

function parseArgs(argv: string[]): { reset: boolean; allowRemote: boolean } {
  const known = new Set(['--reset', '--allow-remote']);
  const unknown = argv.filter((a) => !known.has(a));
  if (unknown.length > 0) throw new Error(`Unknown argument(s): ${unknown.join(' ')}`);
  return { reset: argv.includes('--reset'), allowRemote: argv.includes('--allow-remote') };
}

function connectionConfig(url: string, allowRemote: boolean) {
  const host = new URL(url).hostname;
  const local = LOCAL_HOSTS.has(host);
  if (!local && !allowRemote) {
    throw new Error(`DATABASE_URL points at "${host}", not localhost. Pass --allow-remote if that is intended.`);
  }
  return { host, config: { connectionString: url, ...(local ? {} : { ssl: { rejectUnauthorized: false } }) } };
}

async function demoPresent(db: Db): Promise<{ offers: number; clients: number }> {
  const offers = await db.query(`SELECT COUNT(*)::int AS n FROM offers WHERE offer_data->>'demoData' = $1`, [DEMO_MARKER]);
  const clients = await db.query(`SELECT COUNT(*)::int AS n FROM clients WHERE sap_id LIKE $1`, [`${DEMO_SAP_PREFIX}%`]);
  return { offers: offers.rows[0].n, clients: clients.rows[0].n };
}

/** Deletes the demo offers, every version built on them (also by other users) and the demo clients. */
async function resetDemo(db: Db): Promise<void> {
  const ids = await db.query(
    `WITH RECURSIVE fam AS (
       SELECT id FROM offers WHERE offer_data->>'demoData' = $1
       UNION
       SELECT o.id FROM offers o JOIN fam ON o.root_offer_id = fam.id
     )
     SELECT array_agg(id) AS ids FROM fam`,
    [DEMO_MARKER]
  );
  const offerIds: number[] = ids.rows[0].ids ?? [];
  // Versions first: root_offer_id has no ON DELETE action. Approval steps cascade.
  const versions = await db.query(`DELETE FROM offers WHERE id = ANY($1::int[]) AND root_offer_id IS NOT NULL`, [offerIds]);
  const roots = await db.query(`DELETE FROM offers WHERE id = ANY($1::int[])`, [offerIds]);
  // Contacts cascade; offers of other users pointing at a demo client keep the offer (SET NULL).
  const clients = await db.query(`DELETE FROM clients WHERE sap_id LIKE $1`, [`${DEMO_SAP_PREFIX}%`]);
  console.log(`  removed ${(versions.rowCount ?? 0) + (roots.rowCount ?? 0)} offers and ${clients.rowCount ?? 0} clients`);
}

async function loadInputs(db: Db) {
  const settingsRow = await db.query(`SELECT * FROM app_settings WHERE id = 1`);
  if (settingsRow.rows.length === 0) throw new Error('app_settings has no row 1 - run the migrations first');
  const bandRows = await db.query(
    `SELECT distance_from_km, distance_to_km, flat_price_pln, price_per_km_pln FROM transport_tariff_bands ORDER BY distance_from_km`
  );
  const bands: TariffBand[] = bandRows.rows.map((r) => ({
    fromKm: Number(r.distance_from_km),
    toKm: r.distance_to_km === null ? null : Number(r.distance_to_km),
    flatPln: r.flat_price_pln === null ? null : Number(r.flat_price_pln),
    perKmPln: r.price_per_km_pln === null ? null : Number(r.price_per_km_pln),
  }));
  const settings = settingsRowToAppSettings(settingsRow.rows[0], bands);

  // The same book GET /api/price-book serves the calculator: code defaults + DB overrides.
  const entries = await db.query(`SELECT steel_type, table_key, row_key, col_key, value FROM price_book_entries`);
  const grades = await db.query(
    `SELECT id, steel_type, name, surcharge, has_yield_surcharge, retired_at, sort_order FROM steel_grades`
  );
  const book = mergePriceBook(
    DEFAULT_PRICE_BOOK,
    entries.rows.map((r): PriceBookEntry => ({
      steelType: r.steel_type as SteelType, tableKey: r.table_key, rowKey: r.row_key, colKey: r.col_key, value: Number(r.value),
    })),
    grades.rows.map((r): GradeRow => ({
      id: Number(r.id), steelType: r.steel_type as SteelType, name: String(r.name), surcharge: Number(r.surcharge),
      hasYieldSurcharge: r.has_yield_surcharge === true, retired: r.retired_at !== null, sortOrder: Number(r.sort_order),
    }))
  );

  const flows = await db.query(`SELECT id, code FROM flows WHERE code IN ('FLOW1', 'FLOW2')`);
  const flowIds = Object.fromEntries(flows.rows.map((r) => [r.code, Number(r.id)])) as Record<FlowCode, number>;
  if (!flowIds.FLOW1 || !flowIds.FLOW2) throw new Error('Flows FLOW1/FLOW2 missing - run migrations 025+');

  const reasons = await db.query(`SELECT code FROM lost_reasons WHERE archived_at IS NULL ORDER BY sort_order, code`);
  const cfg = await loadWorkflowConfig(db as unknown as PoolClient, [flowIds.FLOW1, flowIds.FLOW2], settings);
  return { settings, book, flowIds, cfg, lostReasonCodes: reasons.rows.map((r) => String(r.code)) };
}

function assertConsistent(plan: DemoPlan): void {
  for (const offer of plan.offers) {
    const error = validateOfferItems(offer.offerData);
    if (error) throw new Error(`Generated offer (family ${offer.familyIdx}) fails the API item check: ${error}`);
  }
}

async function insertClients(db: Db, plan: DemoPlan, anchor: Date): Promise<number[]> {
  const ids: number[] = [];
  for (const [idx, c] of plan.clients.entries()) {
    const own = plan.offers.filter((o) => o.clientIdx === idx).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    // The directory learns a client from its first offer (lib/clientDirectory.ts); a client nobody
    // has quoted yet was entered by its account owner some months ago.
    const createdAt = own[0] ? new Date(own[0].createdAt.getTime() - 15 * 60 * 1000) : new Date(anchor.getTime() - (60 + idx) * 86400000);
    const createdBy = own[0]?.ownerId ?? c.primaryOwnerId;
    const first = c.contacts[0];
    const res = await db.query(
      `INSERT INTO clients (company, nip, address, sap_id, first_name, last_name, phone, email,
                            payment_term_days, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11) RETURNING id`,
      [c.company, c.nip, c.address, c.sapId, first.firstName, first.lastName, first.phone, first.email,
        c.paymentTermDays, createdBy, createdAt]
    );
    const clientId = Number(res.rows[0].id);
    ids.push(clientId);
    for (const p of c.contacts) {
      await db.query(
        `INSERT INTO client_contacts (client_id, first_name, last_name, phone, email, created_by, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)`,
        [clientId, p.firstName, p.lastName, p.phone, p.email, createdBy, createdAt]
      );
    }
  }
  return ids;
}

async function insertOffer(db: Db, o: OfferRowSpec, clientId: number, rootId: number | null): Promise<number> {
  const res = await db.query(
    `INSERT INTO offers (user_id, offer_name, offer_data, client_id, flow_id, created_by, status,
                         root_offer_id, version_number, created_at, updated_at, reviewed_by, reviewed_at,
                         rejection_reason, sent_at, sent_by, client_decision, client_decision_at,
                         client_decision_by, client_decision_note, client_decision_reason, validation_snapshot)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
     RETURNING id`,
    [o.ownerId, o.offerName, JSON.stringify(o.offerData), clientId, o.flowId, o.createdById, o.status,
      rootId, o.versionNumber, o.createdAt, o.updatedAt, o.reviewedBy, o.reviewedAt, o.rejectionReason,
      o.sentAt, o.sentBy, o.decision, o.decisionAt, o.decisionBy, o.decisionNote, o.decisionReason,
      o.validationSnapshot === null ? null : JSON.stringify(o.validationSnapshot)]
  );
  const offerId = Number(res.rows[0].id);
  for (const s of o.steps) {
    await db.query(
      `INSERT INTO offer_approval_steps (offer_id, track, level_id, required_level_id, status, decided_by,
                                         decided_at, comment, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [offerId, s.track, s.levelId, s.requiredLevelId, s.status, s.decidedBy, s.decidedAt, s.comment, s.createdAt]
    );
  }
  return offerId;
}

async function insertPlan(db: Db, plan: DemoPlan, anchor: Date): Promise<void> {
  const clientIds = await insertClients(db, plan, anchor);
  console.log(`  inserted ${clientIds.length} clients, ${plan.clients.reduce((n, c) => n + c.contacts.length, 0)} contacts`);
  // In creation order, so offer ids grow with time like they do in the app (a version created
  // later gets a later id than offers written in between).
  const ordered = [...plan.offers].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.familyIdx - b.familyIdx || a.versionNumber - b.versionNumber
  );
  const rootByFamily = new Map<number, number>();
  for (const [i, o] of ordered.entries()) {
    const rootId = o.versionNumber === 0 ? null : rootByFamily.get(o.familyIdx);
    if (rootId === undefined) throw new Error(`Version ${o.versionNumber} of family ${o.familyIdx} before its root`);
    const id = await insertOffer(db, o, clientIds[o.clientIdx], rootId);
    if (o.versionNumber === 0) rootByFamily.set(o.familyIdx, id);
    if ((i + 1) % 50 === 0) console.log(`  inserted ${i + 1}/${ordered.length} offers`);
  }
  console.log(`  inserted ${ordered.length} offers (${rootByFamily.size} families)`);
}

async function main(): Promise<void> {
  const { reset, allowRemote } = parseArgs(process.argv.slice(2));
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set (environment, .env.local or .env)');
  const { host, config } = connectionConfig(url, allowRemote);

  const db = new Client(config);
  await db.connect();
  console.log(`Demo data -> ${host}/${new URL(url).pathname.slice(1)}`);
  try {
    await db.query('BEGIN');
    const present = await demoPresent(db);
    if ((present.offers > 0 || present.clients > 0) && !reset) {
      await db.query('ROLLBACK');
      console.log(`Demo data already present (${present.offers} offers, ${present.clients} clients). Nothing done.`);
      console.log('Run with --reset to delete it and generate it again.');
      return;
    }
    if (reset) {
      console.log('Resetting demo data...');
      await resetDemo(db);
    }

    const now = new Date();
    const anchor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    console.log(`Loading configuration (anchor day ${anchor.toDateString()}, seed ${SEED})...`);
    const inputs = await loadInputs(db);
    const plan = generateDemoPlan({ seed: SEED, anchor, ...inputs });
    assertConsistent(plan);
    console.log('Inserting...');
    await insertPlan(db, plan, anchor);
    await db.query('COMMIT');
    console.log('Done - committed.');
  } catch (error) {
    await db.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    await db.end();
  }
}

main().catch((error) => {
  console.error('Demo data failed, nothing was written:', error instanceof Error ? error.message : error);
  process.exit(1);
});
