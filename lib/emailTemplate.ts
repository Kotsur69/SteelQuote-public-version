// "Send to client" e-mail template (migration 038): placeholders, validation, rendering and the
// mailto link. Pure and shared by the server (PUT /api/email-templates validation), the admin
// live preview (/admin/ustawienia) and the Send flow on /offers, so all three agree.
//
// The admin edits ONLY the wording. Every placeholder value comes from the offer and the system
// (emailPlaceholderValues) and cannot be overridden from the template. The offer NAME is
// deliberately not a placeholder: it is internal (the PDF never prints it either).

import type { Language } from './translations';
import { offerCurrency, offerGrandTotalCeil, offerRate, type OfferCurrencyMeta } from './currency';
import { PDF_DATE_LOCALE, PDF_LABELS } from './pdfLabels';
import { resolveQuoteValidityHours, sanitizeQuoteValidityHours } from './quoteValidity';
import { normalizeClientInfo } from './pdfGenerator';
import { groupThousands } from './numberFormat';

export const EMAIL_LANGUAGES: readonly Language[] = ['pl', 'en', 'cs', 'de'];

// Limits keep the encoded mailto URL around 2000 characters, which every mail client opens.
export const EMAIL_SUBJECT_MAX = 200;
export const EMAIL_BODY_MAX = 1500;
export const MAILTO_SOFT_LIMIT = 2000;

export const EMAIL_PLACEHOLDERS = [
  'greetingName',
  'firstName',
  'lastName',
  'company',
  'offerId',
  'offerDate',
  'validUntil',
  'paymentTermDays',
  'currency',
  'totalValue',
  'sellerName',
  'sellerEmail',
] as const;

export type EmailPlaceholder = (typeof EMAIL_PLACEHOLDERS)[number];
export type EmailPlaceholderValues = Record<EmailPlaceholder, string>;

export interface EmailTemplate {
  subject: string;
  body: string;
}
export type EmailTemplates = Record<Language, EmailTemplate>;

// Same text as the seed of migrations/038_send_flow.sql; used until that migration runs and as
// the fallback for a language without a row.
export const DEFAULT_EMAIL_TEMPLATES: EmailTemplates = {
  pl: {
    subject: 'Propozycja oferty {offerId}',
    body: [
      'Dzień dobry {greetingName},',
      '',
      'zgodnie z ustaleniami przesyłam propozycję oferty nr {offerId} z dnia {offerDate}.',
      '',
      'Wartość oferty: {totalValue} {currency}',
      'Ważność oferty: {validUntil}.',
      '',
      'Ofertę w formacie PDF przesyłam w załączniku. W razie pytań pozostaję do dyspozycji.',
      '',
      'Z poważaniem',
      '{sellerName}',
      '{sellerEmail}',
    ].join('\n'),
  },
  en: {
    subject: 'Offer proposal {offerId}',
    body: [
      'Dear {greetingName},',
      '',
      'as agreed, please find our offer proposal no. {offerId} dated {offerDate}.',
      '',
      'Offer value: {totalValue} {currency}',
      'Offer validity: {validUntil}.',
      '',
      'The offer is attached as a PDF. Please let me know if you have any questions.',
      '',
      'Kind regards',
      '{sellerName}',
      '{sellerEmail}',
    ].join('\n'),
  },
  cs: {
    subject: 'Návrh nabídky {offerId}',
    body: [
      'Dobrý den {greetingName},',
      '',
      'dle domluvy zasílám návrh nabídky č. {offerId} ze dne {offerDate}.',
      '',
      'Hodnota nabídky: {totalValue} {currency}',
      'Platnost nabídky: {validUntil}.',
      '',
      'Nabídku ve formátu PDF zasílám v příloze. V případě dotazů jsem vám k dispozici.',
      '',
      'S pozdravem',
      '{sellerName}',
      '{sellerEmail}',
    ].join('\n'),
  },
  de: {
    subject: 'Angebotsvorschlag {offerId}',
    body: [
      'Guten Tag {greetingName},',
      '',
      'wie besprochen sende ich Ihnen unseren Angebotsvorschlag Nr. {offerId} vom {offerDate}.',
      '',
      'Angebotswert: {totalValue} {currency}',
      'Gültigkeit: {validUntil}.',
      '',
      'Das Angebot finden Sie als PDF im Anhang. Für Rückfragen stehe ich Ihnen gerne zur Verfügung.',
      '',
      'Mit freundlichen Grüßen',
      '{sellerName}',
      '{sellerEmail}',
    ].join('\n'),
  },
};

// Anything in braces is a token; the content must be a known placeholder name.
const TOKEN_PATTERN = /\{([^{}]*)\}/g;

function isPlaceholder(name: string): name is EmailPlaceholder {
  return (EMAIL_PLACEHOLDERS as readonly string[]).includes(name);
}

/** Unknown {tokens} in the text, each once, in order of appearance ("{foo}", "{}"). */
export function findUnknownPlaceholders(text: string): string[] {
  const unknown: string[] = [];
  for (const match of Array.from(text.matchAll(TOKEN_PATTERN))) {
    const token = match[0];
    if (!isPlaceholder(match[1]) && !unknown.includes(token)) unknown.push(token);
  }
  return unknown;
}

export type TemplateField = 'subject' | 'body';

export type TemplateIssue =
  | { field: TemplateField; kind: 'empty' }
  | { field: TemplateField; kind: 'tooLong'; max: number; length: number }
  | { field: TemplateField; kind: 'unknownTokens'; tokens: string[] };

/** Subject on one line, body with \n line ends; both trimmed. */
export function normalizeEmailTemplate(template: EmailTemplate): EmailTemplate {
  return {
    subject: template.subject.replace(/\s*[\r\n]+\s*/g, ' ').trim(),
    body: template.body.replace(/\r\n?/g, '\n').trim(),
  };
}

/** Every problem of a (normalized) template; empty = valid. */
export function templateIssues(template: EmailTemplate): TemplateIssue[] {
  const issues: TemplateIssue[] = [];
  const check = (field: TemplateField, value: string, max: number) => {
    if (value.trim().length === 0) issues.push({ field, kind: 'empty' });
    if (value.length > max) issues.push({ field, kind: 'tooLong', max, length: value.length });
    const tokens = findUnknownPlaceholders(value);
    if (tokens.length > 0) issues.push({ field, kind: 'unknownTokens', tokens });
  };
  check('subject', template.subject, EMAIL_SUBJECT_MAX);
  check('body', template.body, EMAIL_BODY_MAX);
  return issues;
}

/**
 * Replaces known {placeholders} with their values. Unknown tokens stay as typed (validation
 * rejects them before saving, so this only matters for the preview of an unsaved draft).
 */
export function renderEmailTemplate(template: string, values: EmailPlaceholderValues): string {
  return template.replace(TOKEN_PATTERN, (token, name: string) => (isPlaceholder(name) ? values[name] : token));
}

/** Template for the PDF language; a missing or blank one falls back to PL, then to the default. */
export function pickEmailTemplate(
  templates: Partial<EmailTemplates> | null | undefined,
  language: Language
): EmailTemplate {
  const usable = (t: EmailTemplate | undefined) => (t && t.subject.trim() && t.body.trim() ? t : undefined);
  return usable(templates?.[language]) ?? usable(templates?.pl) ?? DEFAULT_EMAIL_TEMPLATES.pl;
}

// --- Placeholder values ----------------------------------------------------------------------

/** The saved offer, as the offer lists hold it. */
export interface EmailOfferInput {
  /** The number the PDF prints and the client quotes ("offer_30.2", lib/offerVersions.ts). */
  offerNumber: string;
  /** offers.created_at - the PDF date. */
  createdAt: string | null;
  offerData:
    | (OfferCurrencyMeta & {
        clientInfo?: unknown;
        zestawienie?: readonly { finalPrice?: unknown; tons?: unknown }[];
        quoteValidityHours?: unknown;
        paymentTermDays?: unknown;
      })
    | null
    | undefined;
  /** Offer owner (users.full_name / users.email), not whoever clicks Send. */
  seller: { name: string | null | undefined; email: string | null | undefined };
}

const finiteOrZero = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);
const trimmed = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Thousands grouped with a no-break space, 2 decimals, the language's decimal separator. */
export function formatEmailAmount(value: number, language: Language): string {
  const fixed = groupThousands(value.toFixed(2), ' ');
  return language === 'en' ? fixed : fixed.replace('.', ',');
}

/** created_at as the PDF prints it (lib/serverPdf.ts downloadServerPdf). */
function formatOfferDate(createdAt: string | null, language: Language): string {
  if (!createdAt) return '';
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(PDF_DATE_LOCALE[language]);
}

/**
 * Every placeholder value for one offer in one language. Missing data -> ''. The total is the
 * PDF total (offerGrandTotalCeil at the offer's frozen rate), never today's rate.
 */
export function emailPlaceholderValues(input: EmailOfferInput, language: Language): EmailPlaceholderValues {
  const data = input.offerData ?? {};
  const client = normalizeClientInfo(data.clientInfo);
  const firstName = client.firstName.trim();
  const lastName = client.lastName.trim();
  const company = client.company.trim();
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  const currency = offerCurrency(data);
  const lines = (data.zestawienie ?? []).map((item) => ({
    pricePerTon: finiteOrZero(item.finalPrice),
    quantity: finiteOrZero(item.tons),
  }));
  const total = offerGrandTotalCeil(lines, offerRate(data), currency);

  const hours = sanitizeQuoteValidityHours(
    resolveQuoteValidityHours({ quoteValidityHours: data.quoteValidityHours, paymentTermDays: data.paymentTermDays })
  );
  const paymentDays = data.paymentTermDays;

  return {
    greetingName: fullName || company,
    firstName,
    lastName,
    company,
    offerId: trimmed(input.offerNumber),
    offerDate: formatOfferDate(input.createdAt, language),
    validUntil: hours === undefined ? '' : PDF_LABELS[language].quoteValidityPeriod(hours),
    paymentTermDays: typeof paymentDays === 'number' && Number.isFinite(paymentDays) ? String(paymentDays) : '',
    currency,
    totalValue: lines.length > 0 ? formatEmailAmount(total, language) : '',
    sellerName: trimmed(input.seller.name),
    sellerEmail: trimmed(input.seller.email),
  };
}

/** Subject + body for one offer: the template for `language` with every placeholder filled. */
export function renderOfferEmail(
  templates: Partial<EmailTemplates> | null | undefined,
  language: Language,
  input: EmailOfferInput
): EmailTemplate {
  const template = pickEmailTemplate(templates, language);
  const values = emailPlaceholderValues(input, language);
  return {
    subject: renderEmailTemplate(template.subject, values).replace(/\s*[\r\n]+\s*/g, ' ').trim(),
    body: renderEmailTemplate(template.body, values),
  };
}

// --- mailto -----------------------------------------------------------------------------------

// One address, no characters that would start another mailto field or a second recipient.
const SIMPLE_ADDRESS = /^[^\s@?&,;:<>"'()]+@[^\s@?&,;:<>"'()]+\.[^\s@?&,;:<>"'()]+$/;

/** The client's address if it is a single plain address, else '' (the draft opens without To). */
export function usableRecipient(email: unknown): string {
  const value = trimmed(email);
  return SIMPLE_ADDRESS.test(value) ? value : '';
}

/**
 * RFC 6068 mailto URL: the address percent-encoded except "@", subject and body fully encoded,
 * every line break sent as CRLF (%0D%0A).
 */
export function buildMailtoUrl(to: string, subject: string, body: string): string {
  const crlf = (value: string) => value.replace(/\r\n?|\n/g, '\r\n');
  const address = encodeURIComponent(to).replace(/%40/g, '@');
  return `mailto:${address}?subject=${encodeURIComponent(crlf(subject))}&body=${encodeURIComponent(crlf(body))}`;
}
