import { describe, expect, test } from 'vitest';
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_BODY_MAX,
  EMAIL_LANGUAGES,
  EMAIL_SUBJECT_MAX,
  buildMailtoUrl,
  emailPlaceholderValues,
  findUnknownPlaceholders,
  normalizeEmailTemplate,
  pickEmailTemplate,
  renderEmailTemplate,
  renderOfferEmail,
  templateIssues,
  usableRecipient,
  type EmailOfferInput,
} from '@/lib/emailTemplate';
import { offerGrandTotalCeil } from '@/lib/currency';
import { buildOfferHtml } from '@/lib/pdf/offerHtml';
import { PDF_LABELS } from '@/lib/pdfLabels';

const NBSP = ' ';

// Worked example from the spec: 10 t x 700 EUR, offer saved in PLN at a frozen 4.30.
function sampleOffer(overrides: Partial<NonNullable<EmailOfferInput['offerData']>> = {}): EmailOfferInput {
  return {
    offerNumber: 'offer_30.2',
    createdAt: '2026-12-02T09:00:00Z',
    offerData: {
      clientInfo: { firstName: 'Jan', lastName: 'Kowalski', company: 'ACME Sp. z o.o.', email: 'jan@acme.pl' },
      zestawienie: [{ finalPrice: 700, tons: 10 }],
      displayCurrency: 'PLN',
      eurPlnRate: 4.3,
      quoteValidityHours: 48,
      paymentTermDays: 30,
      ...overrides,
    },
    seller: { name: 'Anna Nowak', email: 'anna.nowak@example.com' },
  };
}

describe('totalValue matches the PDF', () => {
  test('worked example: 10 t x 700 EUR at a frozen 4.30 = 30 100,00 PLN', () => {
    const values = emailPlaceholderValues(sampleOffer(), 'pl');
    expect(values.totalValue).toBe(`30${NBSP}100,00`);
    expect(values.currency).toBe('PLN');
  });

  test('uses the frozen rate of the offer, not a default one', () => {
    const values = emailPlaceholderValues(sampleOffer({ eurPlnRate: 4.25 }), 'pl');
    expect(values.totalValue).toBe(`29${NBSP}750,00`);
  });

  test('rounds UP to a whole unit like the PDF (EUR offer)', () => {
    const offer = sampleOffer({ displayCurrency: 'EUR', zestawienie: [{ finalPrice: 701.2, tons: 1.5 }] });
    // 701.2 x 1.5 = 1051.8 -> 1052
    expect(emailPlaceholderValues(offer, 'en').totalValue).toBe(`1${NBSP}052.00`);
  });

  test('the PDF HTML prints the same total', () => {
    const lines = [
      { pricePerTon: 733.37, quantity: 7.065 },
      { pricePerTon: 690.01, quantity: 12.5 },
    ];
    const total = offerGrandTotalCeil(lines, 4.2871, 'PLN');
    const html = buildOfferHtml(
      lines.map((l, i) => ({
        id: String(i + 1),
        steelType: 'HRS',
        grade: 'S235JR',
        thickness: 3,
        width: 1500,
        length: 3000,
        isCoil: false,
        coating: '',
        quantity: l.quantity,
        pricePerTon: l.pricePerTon,
        totalValue: l.pricePerTon * l.quantity,
        results: { sumaHuta: 0, sumaSSC: 0, cenaKoncowa: l.pricePerTon },
      })),
      { firstName: '', lastName: '', company: 'X', address: '', nip: '1', sapId: '', phone: '', email: '' },
      '02.12.2026',
      'seller@example.com',
      'offer_1',
      'PLN',
      4.2871,
      'pl',
      { offerTerms: {} }
    );
    const group = (sep: string) => String(total).replace(/\B(?=(\d{3})+$)/g, sep);
    expect(html).toContain(`<span class="bt n">${group('&nbsp;')} zł</span>`);

    const offer = sampleOffer({
      eurPlnRate: 4.2871,
      zestawienie: lines.map((l) => ({ finalPrice: l.pricePerTon, tons: l.quantity })),
    });
    expect(emailPlaceholderValues(offer, 'pl').totalValue).toBe(`${group(NBSP)},00`);
  });
});

describe('emailPlaceholderValues', () => {
  test('fills every placeholder from the offer', () => {
    const values = emailPlaceholderValues(sampleOffer(), 'pl');
    expect(values).toMatchObject({
      greetingName: 'Jan Kowalski',
      firstName: 'Jan',
      lastName: 'Kowalski',
      company: 'ACME Sp. z o.o.',
      offerId: 'offer_30.2',
      validUntil: '2 dni od daty wystawienia',
      paymentTermDays: '30',
      sellerName: 'Anna Nowak',
      sellerEmail: 'anna.nowak@example.com',
    });
    expect(values.offerDate).toBe(new Date('2026-12-02T09:00:00Z').toLocaleDateString('pl-PL'));
  });

  test('validUntil is the tail of the PDF validity line in every language', () => {
    for (const language of EMAIL_LANGUAGES) {
      const value = emailPlaceholderValues(sampleOffer(), language).validUntil;
      expect(value).not.toBe('');
      expect(PDF_LABELS[language].quoteValidityNote(48).endsWith(value)).toBe(true);
    }
  });

  test('greetingName falls back to the company when there is no contact', () => {
    const values = emailPlaceholderValues(
      sampleOffer({ clientInfo: { company: 'ACME', firstName: ' ', lastName: '' } }),
      'pl'
    );
    expect(values.greetingName).toBe('ACME');
    expect(values.firstName).toBe('');
  });

  test('missing values become empty strings', () => {
    const values = emailPlaceholderValues(
      { offerNumber: '', createdAt: null, offerData: null, seller: { name: null, email: undefined } },
      'en'
    );
    expect(values.totalValue).toBe('');
    expect(values.validUntil).toBe('');
    expect(values.paymentTermDays).toBe('');
    expect(values.offerDate).toBe('');
    expect(values.sellerName).toBe('');
    expect(values.currency).toBe('EUR');
  });
});

describe('template validation', () => {
  test('the default templates are valid and within limits', () => {
    for (const language of EMAIL_LANGUAGES) {
      expect(templateIssues(DEFAULT_EMAIL_TEMPLATES[language])).toEqual([]);
    }
  });

  test('the internal offer name is not a placeholder', () => {
    expect(findUnknownPlaceholders('{offerName}')).toEqual(['{offerName}']);
  });

  test('names every unknown token once', () => {
    expect(findUnknownPlaceholders('Hi {firstName} {foo} {} {foo} {Company}')).toEqual(['{foo}', '{}', '{Company}']);
  });

  test('reports a too long subject and body, and empty fields', () => {
    const issues = templateIssues({ subject: 'x'.repeat(EMAIL_SUBJECT_MAX + 1), body: ' ' });
    expect(issues).toEqual([
      { field: 'subject', kind: 'tooLong', max: EMAIL_SUBJECT_MAX, length: EMAIL_SUBJECT_MAX + 1 },
      { field: 'body', kind: 'empty' },
    ]);
    const body = templateIssues({ subject: 'ok', body: 'y'.repeat(EMAIL_BODY_MAX + 1) });
    expect(body).toEqual([{ field: 'body', kind: 'tooLong', max: EMAIL_BODY_MAX, length: EMAIL_BODY_MAX + 1 }]);
  });

  test('normalize puts the subject on one line and the body on \\n line ends', () => {
    expect(normalizeEmailTemplate({ subject: ' A\r\n B ', body: 'a\r\nb\rc\n' })).toEqual({
      subject: 'A B',
      body: 'a\nb\nc',
    });
  });
});

describe('rendering', () => {
  test('a template cannot override a placeholder value', () => {
    const values = emailPlaceholderValues(sampleOffer(), 'pl');
    expect(renderEmailTemplate('{totalValue} {totalValue=1} {unknown}', values)).toBe(
      `30${NBSP}100,00 {totalValue=1} {unknown}`
    );
  });

  test('picks the template of the PDF language and falls back to PL', () => {
    const templates = { pl: { subject: 'PL', body: 'pl' }, en: { subject: '', body: '' } };
    expect(pickEmailTemplate(templates, 'en').subject).toBe('PL');
    expect(pickEmailTemplate({}, 'de').subject).toBe(DEFAULT_EMAIL_TEMPLATES.pl.subject);
  });

  test('renders the default DE e-mail', () => {
    const mail = renderOfferEmail(DEFAULT_EMAIL_TEMPLATES, 'de', sampleOffer());
    expect(mail.subject).toBe('Angebotsvorschlag offer_30.2');
    expect(mail.body).not.toContain('{');
    expect(mail.body).toContain(`Angebotswert: 30${NBSP}100,00 PLN`);
    expect(mail.body).toContain('Gültigkeit: 2 Tage ab Angebotsdatum.');
  });
});

describe('mailto', () => {
  test('encodes subject and body per RFC 6068 with CRLF line breaks', () => {
    const url = buildMailtoUrl('jan@acme.pl', 'Oferta & co?', 'Dzień dobry,\nlinia 2');
    expect(url).toBe('mailto:jan@acme.pl?subject=Oferta%20%26%20co%3F&body=Dzie%C5%84%20dobry%2C%0D%0Alinia%202');
  });

  test('an empty recipient opens a draft with an empty To', () => {
    expect(buildMailtoUrl('', 'S', 'B')).toBe('mailto:?subject=S&body=B');
  });

  test('usableRecipient accepts one plain address only', () => {
    expect(usableRecipient(' jan@acme.pl ')).toBe('jan@acme.pl');
    expect(usableRecipient('')).toBe('');
    expect(usableRecipient('jan@acme.pl?cc=x@y.z')).toBe('');
    expect(usableRecipient('a@b.pl, c@d.pl')).toBe('');
    expect(usableRecipient('no-at-sign')).toBe('');
    expect(usableRecipient(null)).toBe('');
  });
});
