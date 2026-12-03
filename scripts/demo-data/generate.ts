// Pure demo data plan: given the configuration read from the database, a seed and an anchor
// day, returns the clients and offer rows to insert. No I/O here - the same inputs always give
// the same plan, which is what makes the generated data reproducible.

import type { Incoterm, SteelType } from '@/lib/calculatorData';
import type { AppSettings } from '@/lib/currency';
import type { PriceBook } from '@/lib/priceBook';
import {
  asciiSlug, CITIES, COMPANIES, FIRST_NAMES, LAST_NAMES, OFFER_NAMES_FLOW1, OFFER_NAMES_FLOW2,
  STREETS, surnameFor, type FlowCode,
} from './catalog';
import { draftItem, formState, priceItem, transportEurPerTon, type DemoItem, type ItemDraft } from './items';
import { RENEGOTIABLE_REASONS, runLifecycle, type LifecycleResult } from './lifecycle';
import { Rng } from './random';
import { assessOffer, basePglFor, membershipOf, type WorkflowConfig } from './workflow';

/** Written into every generated offer_data; --reset finds the demo offers by it. */
export const DEMO_MARKER = 'steelquote-demo-v1';
/** Prefix of the SAP ID of every generated client; --reset finds the demo clients by it. */
export const DEMO_SAP_PREFIX = 'DEMO-';

const FAMILY_COUNT = 230;
const HISTORY_DAYS = 365;
const RECENT_DAYS = 14;
const RECENT_BOOST = 1.8;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const STEEL_TYPES: SteelType[] = ['HRS', 'CR', 'HDG', 'PICKLED', 'TEARDROP', 'ZM'];
const TYPE_WEIGHTS: Record<SteelType, number> = { HRS: 0.3, HDG: 0.2, CR: 0.15, PICKLED: 0.15, ZM: 0.1, TEARDROP: 0.1 };
// Jan..Dec: spring and autumn peaks, summer and Christmas troughs.
const MONTH_FACTOR = [0.8, 0.95, 1.15, 1.15, 1.1, 1.0, 0.85, 0.7, 1.1, 1.15, 1.05, 0.75];
const PAYMENT_TERMS = [15, 30, 30, 30, 45, 60, 60, 90];
const MIN_MARGIN = 5;
const MAX_MARGIN = 15;
// Default creation weight per seeded account; accounts not listed weigh 1, the CEO 0.
const OWNER_WEIGHTS: Record<string, number> = {
  'ifo.f1@steelquote.test': 3, 'efo.f1@steelquote.test': 2, 'john@doe.com': 2, 'mlodszy@email.com': 2,
  'asm.f1@steelquote.test': 1, 'starszy@email.com': 1, 'hoc.f1@steelquote.test': 0.5,
  'ifo.f2@steelquote.test': 2, 'kam.f2@steelquote.test': 3, 'hop@steelquote.test': 0.6, 'ceo@steelquote.test': 0,
  // The read-only demo guest (lib/demoGuard.ts) never authors anything.
  'guest@steelquote.demo': 0,
};

export interface ContactSpec { firstName: string; lastName: string; phone: string; email: string }

export interface ClientSpec {
  company: string;
  nip: string;
  sapId: string;
  address: string;
  cityName: string;
  postalCode: string;
  street: string;
  distanceKm: number;
  paymentTermDays: number;
  flowCode: FlowCode;
  favours: SteelType[];
  activity: number;
  primaryOwnerId: number;
  contacts: ContactSpec[];
}

export interface OfferRowSpec extends LifecycleResult {
  familyIdx: number;
  versionNumber: number;
  ownerId: number;
  createdById: number;
  flowId: number;
  clientIdx: number;
  offerName: string | null;
  offerData: Record<string, unknown>;
  createdAt: Date;
}

export interface DemoPlan { clients: ClientSpec[]; offers: OfferRowSpec[] }

export interface GenerateInput {
  seed: number;
  anchor: Date;
  cfg: WorkflowConfig;
  book: PriceBook;
  settings: AppSettings;
  flowIds: Record<FlowCode, number>;
  /** Active lost reason codes from lost_reasons. */
  lostReasonCodes: string[];
}

const LOST_REASON_WEIGHTS: Record<string, number> = {
  price: 35, competitor: 15, competitor_faster: 10, lead_time: 15, no_response: 10,
  payment_terms: 7, project_cancelled: 5, other: 3,
};

const roundHalf = (n: number) => Math.round(n * 2) / 2;
const clampMargin = (n: number) => Math.min(MAX_MARGIN, Math.max(MIN_MARGIN, n));
const dateString = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Accounts that author offers in a flow, with their weight. `frontOfficeOnly` keeps the N0
 * creators (IFO/EFO/KAM) - the account owners of clients; managers write offers now and then.
 */
function ownersOf(input: GenerateInput, flow: FlowCode, frontOfficeOnly = false): [number, number][] {
  const flowId = input.flowIds[flow];
  const owners = input.cfg.members
    .filter((m) => m.flowRole.flowId === flowId && m.flowRole.permissions.canCreateOffer && !m.isSuperuser)
    .filter((m) => !frontOfficeOnly || (m.flowRole.level.kind === 'chain' && m.flowRole.level.chainRank === 0))
    .map((m) => [m.userId, OWNER_WEIGHTS[m.email] ?? 1] as [number, number])
    .filter(([, w]) => w > 0);
  if (owners.length === 0) throw new Error(`No account may create offers in ${flow} - run the seed first`);
  return owners;
}

function buildClients(rng: Rng, input: GenerateInput): ClientSpec[] {
  const usedEmails = new Set<string>();
  return COMPANIES.map((seed, i) => {
    const city = CITIES[seed.cityKey];
    const street = `${rng.pick(STREETS)} ${rng.int(1, 140)}`;
    const contacts: ContactSpec[] = [];
    for (let c = rng.int(1, 3); c > 0; c--) {
      const firstName = rng.pick(FIRST_NAMES);
      const lastName = surnameFor(rng.pick(LAST_NAMES), firstName);
      if (contacts.some((x) => x.firstName === firstName && x.lastName === lastName)) continue;
      let email = `${asciiSlug(firstName)}.${asciiSlug(lastName)}@example.com`;
      for (let n = 2; usedEmails.has(email); n++) email = `${asciiSlug(firstName)}.${asciiSlug(lastName)}${n}@example.com`;
      usedEmails.add(email);
      contacts.push({ firstName, lastName, email, phone: `+48 000 ${rng.digits(3)} ${rng.digits(3)}` });
    }
    return {
      company: seed.company,
      nip: `${rng.int(1, 9)}${rng.digits(9)}`,
      sapId: `${DEMO_SAP_PREFIX}${1001 + i}`,
      address: `${city.name}, ${city.postalCode}, ${street}`,
      cityName: city.name,
      postalCode: city.postalCode,
      street,
      distanceKm: city.distanceKm,
      paymentTermDays: rng.pick(PAYMENT_TERMS),
      flowCode: seed.flow,
      favours: seed.favours,
      // Pareto-ish: a few key accounts carry most of the volume.
      activity: 1 / Math.pow(rng.int(1, COMPANIES.length), 0.8),
      primaryOwnerId: rng.weighted(ownersOf(input, seed.flow, true)),
      contacts,
    };
  });
}

/** Creation times over the last year: weekdays only, more recent = busier, seasonal. */
function pickCreatedAt(rng: Rng, anchor: Date): Date {
  const days: [number, number][] = [];
  for (let d = 1; d <= HISTORY_DAYS; d++) {
    const day = new Date(anchor.getTime() - d * DAY_MS);
    const weekday = day.getDay() !== 0 && day.getDay() !== 6;
    // Busier towards today; the last two weeks carry the work still in progress.
    const trend = (0.45 + 0.55 * (1 - d / HISTORY_DAYS)) * (d <= RECENT_DAYS ? RECENT_BOOST : 1);
    days.push([d, weekday ? trend * MONTH_FACTOR[day.getMonth()] : 0]);
  }
  const d = rng.weighted(days);
  const day = new Date(anchor.getTime() - d * DAY_MS);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), rng.int(7, 16), rng.int(0, 59), rng.int(0, 59));
}

/** Frozen EUR/PLN rate of the day: the settings rate with a gentle drift over the year. */
function rateFor(settings: AppSettings, at: Date): number {
  const t = at.getTime() / DAY_MS;
  return Math.round((settings.eurPlnRate + 0.05 * Math.sin(t / 45) + 0.02 * Math.sin(t / 11)) * 10000) / 10000;
}

interface OfferTerms {
  quoteValidityHours: number;
  quarterValidity: boolean;
  displayCurrency: 'EUR' | 'PLN';
  eurPlnRate: number;
}

function validityRange(createdAt: Date, quarterLong: boolean): { validFrom: string; validTo: string } {
  const y = createdAt.getFullYear();
  const m = createdAt.getMonth();
  const lastMonth = quarterLong && m % 3 !== 2 ? m - (m % 3) + 2 : m;
  return { validFrom: dateString(new Date(y, m, 1)), validTo: dateString(new Date(y, lastMonth + 1, 0)) };
}

interface Content { drafts: ItemDraft[]; terms: OfferTerms }

function newContent(rng: Rng, input: GenerateInput, client: ClientSpec, ownerId: number, flowId: number, createdAt: Date): Content {
  const projectFlow = client.flowCode === 'FLOW2';
  const count = rng.weighted<number>([[1, 0.28], [2, 0.25], [3, 0.2], [4, 0.13], [5, 0.08], [6, 0.06]]);
  const offerMargin = clampMargin(roundHalf(9 + (rng.float() + rng.float() + rng.float() - 1.5) * 4));
  const lowMarginItem = rng.chance(0.12) ? rng.int(0, count - 1) : -1;
  const canCutPgl = membershipOf(input.cfg, ownerId, flowId)?.flowRole.permissions.canChangePglBase === true;
  const pglCut = canCutPgl && rng.chance(0.08) ? rng.pick([5, 10, 15, 20]) : 0;
  const incotermMode = rng.weighted<'cpt' | 'fca' | 'mixed'>([['cpt', 0.85], ['fca', 0.1], ['mixed', 0.05]]);
  const { validFrom } = validityRange(createdAt, false);

  const drafts: ItemDraft[] = [];
  for (let i = 0; i < count; i++) {
    const type = rng.weighted(STEEL_TYPES.map((t) => [t, TYPE_WEIGHTS[t] * (client.favours.includes(t) ? 3 : 1)] as [SteelType, number]));
    const marginPct = i === lowMarginItem
      ? (rng.chance(0.15) ? rng.pick([1.5, 2]) : rng.pick([3, 3.5, 4]))
      : clampMargin(offerMargin + rng.pick([-1, -0.5, 0, 0, 0.5, 1]));
    const incoterm: Incoterm = incotermMode === 'cpt' ? 'CPT' : incotermMode === 'fca' ? 'FCA_KRAKOW' : rng.pick(['CPT', 'FCA_KRAKOW'] as const);
    const pgl = basePglFor(input.cfg, validFrom, type) - pglCut;
    drafts.push(draftItem(rng, input.book, type, { marginPct, pgl, incoterm, projectFlow }));
  }
  const quoteValidityHours = rng.chance(0.1) ? rng.pick([120, 168]) : rng.chance(0.4) ? 48 : 24;
  return {
    drafts,
    terms: {
      quoteValidityHours,
      quarterValidity: rng.chance(0.06),
      displayCurrency: rng.chance(0.25) ? 'PLN' : 'EUR',
      eurPlnRate: rateFor(input.settings, createdAt),
    },
  };
}

/** offer_data exactly as the calculator saves it (collectOfferData), plus the demo marker. */
function offerData(input: GenerateInput, client: ClientSpec, contactIdx: number, content: Content, createdAt: Date): {
  data: Record<string, unknown>; items: DemoItem[];
} {
  const { drafts, terms } = content;
  const { validFrom, validTo } = validityRange(createdAt, terms.quarterValidity);
  const transport = transportEurPerTon(drafts, client.distanceKm, input.settings, terms.eurPlnRate);
  const firstId = createdAt.getTime();
  const items = drafts.map((d, i) => priceItem(d, firstId + i * 7919, transport, input.settings, input.book));
  const contact = client.contacts[contactIdx];
  const data = {
    ...formState(drafts[drafts.length - 1], items[items.length - 1], input.book),
    validFrom,
    validTo,
    paymentTermDays: client.paymentTermDays,
    quoteValidityHours: terms.quoteValidityHours,
    zestawienie: items,
    clientInfo: {
      company: client.company, nip: client.nip, address: client.address, sapId: client.sapId,
      firstName: contact.firstName, lastName: contact.lastName, phone: contact.phone, email: contact.email,
    },
    transportRoute: {
      destAddress: client.address,
      distanceKm: client.distanceKm,
      destLabel: `${client.street}, ${client.postalCode} ${client.cityName}, Polska`,
      hasLongElements: false,
      oversizeManual: false,
      manualMode: false,
    },
    displayCurrency: terms.displayCurrency,
    eurPlnRate: terms.eurPlnRate,
    demoData: DEMO_MARKER,
  };
  return { data, items };
}

type Edit = 'renegotiate' | 'fix_rejected' | 'draft_edit';

/** Content of the next version: what the salesperson changed before saving again. */
function editContent(rng: Rng, content: Content, edit: Edit): Content {
  const drafts = content.drafts.map((d) => {
    if (edit === 'renegotiate') return { ...d, marginPct: Math.max(3, d.marginPct - rng.pick([1, 1.5, 2])) };
    // A PGL cut is reverted by the caller, which knows the base price of the new date.
    if (edit === 'fix_rejected') return { ...d, marginPct: Math.max(MIN_MARGIN, d.marginPct) };
    return rng.chance(0.4) ? { ...d, tons: Math.max(1, roundHalf(d.tons * rng.range(0.6, 1.5))) } : d;
  });
  const terms = edit === 'fix_rejected'
    ? { ...content.terms, quoteValidityHours: Math.min(48, content.terms.quoteValidityHours), quarterValidity: false }
    : content.terms;
  return { drafts, terms };
}

const average = (items: DemoItem[]) =>
  items.reduce((s, i) => s + i.inputs.marginPct * i.tons, 0) / Math.max(1e-9, items.reduce((s, i) => s + i.tons, 0));

export function generateDemoPlan(input: GenerateInput): DemoPlan {
  const rng = new Rng(input.seed);
  const clients = buildClients(rng, input);
  const lostReasons = input.lostReasonCodes.map((code) => [code, LOST_REASON_WEIGHTS[code] ?? 4] as const);
  if (lostReasons.length === 0) throw new Error('lost_reasons has no active reason - run migration 032');
  const offers: OfferRowSpec[] = [];

  for (let familyIdx = 0; familyIdx < FAMILY_COUNT; familyIdx++) {
    const clientIdx = rng.weighted(clients.map((c, i) => [i, c.activity] as [number, number]));
    const client = clients[clientIdx];
    const flowId = input.flowIds[client.flowCode];
    const ownerId = rng.chance(0.75) ? client.primaryOwnerId : rng.weighted(ownersOf(input, client.flowCode));
    const contactIdx = rng.int(0, client.contacts.length - 1);
    const names = client.flowCode === 'FLOW2' ? OFFER_NAMES_FLOW2 : OFFER_NAMES_FLOW1;
    const offerName = rng.chance(client.flowCode === 'FLOW2' ? 0.7 : 0.3) ? rng.pick(names) : null;

    let createdAt = pickCreatedAt(rng, input.anchor);
    let content = newContent(rng, input, client, ownerId, flowId, createdAt);
    let pendingEdit: Edit | null = rng.chance(0.07) ? 'draft_edit' : null;

    for (let version = 0; version < 4; version++) {
      const { data, items } = offerData(input, client, contactIdx, content, createdAt);
      const validFrom = String(data.validFrom);
      const assessment = assessOffer(input.cfg, { flowId, ownerId, offerData: { ...data, validFrom } });
      const result = runLifecycle({
        cfg: input.cfg, rng, flowId, ownerId, createdAt, anchor: input.anchor, assessment,
        avgMarginPct: average(items), lostReasons,
        forceStatus: pendingEdit === 'draft_edit' ? 'draft' : undefined,
      });
      offers.push({ ...result, familyIdx, versionNumber: version, ownerId, createdById: ownerId, flowId, clientIdx, offerName, offerData: data, createdAt });

      const edit: Edit | null = pendingEdit === 'draft_edit'
        ? 'draft_edit'
        : result.decision === 'lost' && RENEGOTIABLE_REASONS.has(result.decisionReason ?? '') && rng.chance(0.3)
          ? 'renegotiate'
          : result.status === 'rejected' && rng.chance(0.5)
            ? 'fix_rejected'
            : null;
      pendingEdit = null;
      if (!edit) break;
      const from = result.decisionAt ?? result.reviewedAt ?? result.updatedAt;
      const next = new Date(from.getTime() + rng.range(2, edit === 'renegotiate' ? 96 : 48) * HOUR_MS);
      if (next.getTime() >= input.anchor.getTime() - HOUR_MS) break;
      createdAt = next;
      content = editContent(rng, content, edit);
      if (edit === 'fix_rejected') {
        const { validFrom: vf } = validityRange(createdAt, false);
        content = { ...content, drafts: content.drafts.map((d) => ({ ...d, pgl: basePglFor(input.cfg, vf, d.type) })) };
      }
    }
  }
  return { clients, offers };
}
