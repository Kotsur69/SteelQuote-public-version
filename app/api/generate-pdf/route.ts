import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAccess } from '@/lib/access/context';
import { describeOffer, loadVisibleOffer, type OfferRow } from '@/lib/access/offerAccess';
import { offerNumberLabel } from '@/lib/offerVersions';
import type { AccessContext } from '@/lib/access/types';
import { isCurrency, sanitizeRate, DEFAULT_CURRENCY, type Currency } from '@/lib/currency';
import { isLanguage, type Language } from '@/lib/translations';
import { PDF_DATE_LOCALE } from '@/lib/pdfLabels';
import { resolveQuoteValidityHours, sanitizeQuoteValidityHours } from '@/lib/quoteValidity';
import { sanitizeOfferTermKeys } from '@/lib/offerTerms';
import { buildOfferHtml, type ClientInfo } from '@/lib/pdf/offerHtml';
import { renderPdf } from '@/lib/pdf/renderPdf';
import { PdfRenderError } from '@/lib/pdf/errors';
import { readSendFlowEnabled } from '@/lib/emailTemplatesDb';
import { offerPdfFileName } from '@/lib/pdfFileName';

export const dynamic = 'force-dynamic';
// A cold start unpacks Chromium before rendering; give serverless hosts room for it.
export const maxDuration = 60;
// Real offers stay far below this; it stops oversized payloads from tying up Chromium.
const MAX_PDF_ITEMS = 100;

interface SavedOfferMeta {
  creatorEmail: string | null;
  // "offer_30.2" - the number the client quotes when ordering (terms, point 2).
  numberLabel: string | null;
}

/** The saved offer the request names, if the caller may see it; null otherwise. */
async function requestedOffer(ctx: AccessContext, offerId: unknown): Promise<OfferRow | null> {
  const id = typeof offerId === 'number' ? offerId : Number.NaN;
  if (!Number.isInteger(id) || id <= 0) return null;
  return loadVisibleOffer(ctx, id);
}

/**
 * "Send to client" mode ON (migration 038): a PDF exists only for a saved offer the caller can
 * see that is already sent (re-download) or that the caller may send right now (the Send flow
 * generates it just before marking the offer sent). Returns the refusal message, or null.
 */
async function sendFlowPdfRefusal(ctx: AccessContext, offer: OfferRow | null): Promise<string | null> {
  if (!offer) {
    return 'Tryb wysyłki do klienta jest włączony: PDF powstaje tylko przy wysyłce zapisanej oferty ("Wyślij do klienta").';
  }
  if (offer.status === 'sent') return null;
  const { actions } = await describeOffer(ctx, offer);
  if (actions.canSend) return null;
  return 'Tryb wysyłki do klienta jest włączony: PDF tej oferty będzie dostępny po jej wysłaniu do klienta.';
}

/** Creator email and offer number of a saved offer the caller may see; nulls otherwise. */
async function savedOfferMeta(offer: OfferRow | null): Promise<SavedOfferMeta> {
  const none: SavedOfferMeta = { creatorEmail: null, numberLabel: null };
  if (!offer) return none;
  const numberLabel = offerNumberLabel(offer);
  if (offer.user_id === null) return { creatorEmail: null, numberLabel };
  const owner = await pool.query(`SELECT email FROM users WHERE id = $1`, [offer.user_id]);
  const creatorEmail = typeof owner.rows[0]?.email === 'string' ? owner.rows[0].email : null;
  return { creatorEmail, numberLabel };
}

export async function POST(request: Request) {
  try {
    const auth = await requireAccess();
    if ('error' in auth) {
      return auth.error;
    }
    const session = auth.ctx;

    const { items, clientInfo, offerDate, currency, eurPlnRate, language, validFrom, validTo, paymentTermDays, quoteValidityHours, offerTerms, offerId } = await request.json();
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No items provided' }, { status: 400 });
    }
    if (items.length > MAX_PDF_ITEMS) {
      return NextResponse.json({ error: `Too many items (max ${MAX_PDF_ITEMS})` }, { status: 400 });
    }

    const offer = await requestedOffer(session, offerId);
    if (await readSendFlowEnabled()) {
      const refusal = await sendFlowPdfRefusal(session, offer);
      if (refusal) return NextResponse.json({ success: false, error: refusal }, { status: 403 });
    }

    const client: ClientInfo = clientInfo || { firstName: '', lastName: '', company: '', address: '', nip: '', sapId: '', phone: '', email: '' };
    // A saved offer is always signed by its creator - an approver or admin downloading it must
    // not appear as the author (the offer and its client contact belong to the salesperson).
    const savedMeta = await savedOfferMeta(offer);
    const userName = savedMeta.creatorEmail ?? session.email ?? '';
    // Brak/nieznany język (stare wywołanie) => polski, tak jak dotąd zachowywał się PDF.
    const pdfLanguage: Language = isLanguage(language) ? language : 'pl';
    const date = offerDate || new Date().toLocaleDateString(PDF_DATE_LOCALE[pdfLanguage]);

    // Waluta i kurs przychodzą z klienta (kurs zamrożony w ofercie). Sanityzujemy je,
    // bo zepsuty kurs w payloadzie zawyżyłby wszystkie kwoty w PDF wysłanym do klienta.
    // Brak pól = stare wywołanie => EUR, czyli zachowanie sprzed tej zmiany.
    const pdfCurrency: Currency = isCurrency(currency) ? currency : DEFAULT_CURRENCY;
    const pdfRate = sanitizeRate(eurPlnRate);

    // Zakres "okresu ważności oferty" — opcjonalny, już sformatowany string od klienta
    // (ten sam wzorzec co `offerDate` powyżej). Puste/brak = linijka po prostu się nie pojawia.
    const validFromStr: string | undefined = typeof validFrom === 'string' && validFrom ? validFrom : undefined;
    const validToStr: string | undefined = typeof validTo === 'string' && validTo ? validTo : undefined;
    // Termin płatności jako liczba dni (przyciski 0/15/30/45/60/90 + "Inny" w kalkulatorze) —
    // spoza sensownego zakresu (literówka, zepsuty payload) traktujemy jak brak wyboru,
    // tak samo jak sanitizeRate wyżej dla kursu.
    const paymentTermDaysNum: number | undefined =
      typeof paymentTermDays === 'number' && Number.isFinite(paymentTermDays) && paymentTermDays >= 0 && paymentTermDays <= 365
        ? paymentTermDays
        : undefined;
    // Quote validity hours; a payload without the field (older caller) keeps the legacy
    // days x 24 line, same as resolveQuoteValidityHours does for saved offers.
    const quoteValidityHoursNum: number | undefined =
      sanitizeQuoteValidityHours(resolveQuoteValidityHours({ quoteValidityHours, paymentTermDays: paymentTermDaysNum }));

    const html = buildOfferHtml(items, client, date, userName, savedMeta.numberLabel, pdfCurrency, pdfRate, pdfLanguage, {
      validFrom: validFromStr,
      validTo: validToStr,
      paymentTermDays: paymentTermDaysNum,
      quoteValidityHours: quoteValidityHoursNum,
      offerTerms: sanitizeOfferTermKeys(offerTerms),
    });

    const pdfBuffer = await renderPdf(html);
    // A saved offer is named after the number its PDF prints ("offer_107.1" -> offer_107_1.pdf);
    // lib/serverPdf.ts uses this name for the download.
    const fileName = savedMeta.numberLabel ? offerPdfFileName(savedMeta.numberLabel) : `oferta_${Date.now()}.pdf`;
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    if (error instanceof PdfRenderError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    console.error('Error generating PDF:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate PDF' }, { status: 500 });
  }
}
