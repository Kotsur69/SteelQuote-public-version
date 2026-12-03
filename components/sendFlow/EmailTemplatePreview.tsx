'use client';

import type { Language } from '@/lib/translations';
import {
  EMAIL_PLACEHOLDERS,
  MAILTO_SOFT_LIMIT,
  buildMailtoUrl,
  emailPlaceholderValues,
  renderEmailTemplate,
  type EmailOfferInput,
  type EmailPlaceholder,
  type EmailTemplate,
} from '@/lib/emailTemplate';
import type { SendFlowTexts } from '@/lib/i18n/sendFlow';

// Sample offer of the admin preview - the spec's worked example: 10 t x 700 EUR in an offer
// saved in PLN at a frozen 4.30 -> 30 100,00 PLN. Fictional data, never a real client.
const SAMPLE_OFFER: EmailOfferInput = {
  offerNumber: 'offer_123.1',
  createdAt: '2026-12-02T09:00:00Z',
  offerData: {
    clientInfo: {
      firstName: 'Jan',
      lastName: 'Kowalski',
      company: 'Przykładowa Firma Sp. z o.o.',
      email: 'jan.kowalski@example.com',
    },
    zestawienie: [{ finalPrice: 700, tons: 10 }],
    displayCurrency: 'PLN',
    eurPlnRate: 4.3,
    quoteValidityHours: 48,
    paymentTermDays: 30,
  },
  seller: { name: 'Anna Nowak', email: 'anna.nowak@example.com' },
};
const SAMPLE_RECIPIENT = 'jan.kowalski@example.com';

type LegendProps = {
  sf: SendFlowTexts;
  disabled: boolean;
  onInsert: (placeholder: EmailPlaceholder) => void;
};

/** Placeholder list; a click inserts the token at the cursor of the last focused field. */
export function PlaceholderLegend({ sf, disabled, onInsert }: LegendProps) {
  return (
    <div className="px-4 py-3 border-t border-[var(--border)]">
      <h3 className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-secondary)]">
        {sf.placeholdersTitle}
      </h3>
      <p className="text-[10px] text-[var(--text-muted)] mt-1 mb-2">{sf.placeholdersHint}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
        {EMAIL_PLACEHOLDERS.map((name) => (
          <li key={name} className="flex items-baseline gap-2 min-w-0">
            <button
              type="button"
              disabled={disabled}
              // Keep the caret in the field being edited: insert without stealing focus first.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsert(name)}
              className="shrink-0 px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-input)] font-mono text-[10px] text-[var(--accent-cr)] hover:border-[var(--accent-cr)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cr)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {`{${name}}`}
            </button>
            <span className="text-[10px] text-[var(--text-secondary)] truncate" title={sf.placeholder[name]}>
              {sf.placeholder[name]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type PreviewProps = {
  sf: SendFlowTexts;
  language: Language;
  template: EmailTemplate;
};

/** The draft rendered against the sample offer, exactly as the Send flow would build it. */
export function EmailPreview({ sf, language, template }: PreviewProps) {
  const values = emailPlaceholderValues(SAMPLE_OFFER, language);
  const subject = renderEmailTemplate(template.subject, values).replace(/\s*[\r\n]+\s*/g, ' ').trim();
  const body = renderEmailTemplate(template.body, values);
  const mailtoLength = buildMailtoUrl(SAMPLE_RECIPIENT, subject, body).length;
  const tooLong = mailtoLength > MAILTO_SOFT_LIMIT;

  return (
    <div className="px-4 py-3 border-t border-[var(--border)]">
      <h3 className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-secondary)] mb-2">
        {sf.previewTitle}
      </h3>
      <div className="rounded border border-[var(--border)] bg-[var(--bg-input)] text-xs">
        <dl className="px-3 py-2 border-b border-[var(--border)] space-y-0.5">
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-[var(--text-muted)]">{sf.previewTo}</dt>
            <dd className="font-mono text-[var(--text-secondary)] truncate">{SAMPLE_RECIPIENT}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-[var(--text-muted)]">{sf.field.subject}</dt>
            <dd className="font-semibold text-[var(--text-primary)] break-words min-w-0">{subject}</dd>
          </div>
        </dl>
        <pre className="px-3 py-2 whitespace-pre-wrap break-words font-sans text-[var(--text-primary)] leading-relaxed">
          {body}
        </pre>
      </div>
      <p
        className={`text-[10px] font-mono mt-1.5 ${tooLong ? 'text-[var(--accent-sum)]' : 'text-[var(--text-muted)]'}`}
        role={tooLong ? 'alert' : undefined}
      >
        {sf.mailtoLength(mailtoLength)}
        {tooLong && ` - ${sf.mailtoTooLong}`}
      </p>
    </div>
  );
}
