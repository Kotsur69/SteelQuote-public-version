-- Migration: admin-switchable "Send to client" mode + e-mail templates (v2.3)
-- Run this manually with: psql $DATABASE_URL -f migrations/038_send_flow.sql
--
-- 1) app_settings.send_flow_enabled - when ON, the offer PDF is produced only when the offer is
--    sent ("Wyślij do klienta" downloads the PDF, marks the offer sent and opens an Outlook draft
--    via mailto). DEFAULT false: the app behaves exactly as before until a superuser switches it
--    on in /admin/ustawienia. The code reads a missing column as false (app/api/settings,
--    lib/emailTemplatesDb.ts), so deploying the code first is safe.
--
-- 2) email_templates - one subject + body per PDF language. The admin edits only the wording;
--    {placeholders} are filled from the offer by lib/emailTemplate.ts and the server rejects
--    unknown ones. The seed below is the same text as DEFAULT_EMAIL_TEMPLATES in
--    lib/emailTemplate.ts (used before this migration runs).
--
-- Idempotent (IF NOT EXISTS, ON CONFLICT DO NOTHING): safe to run repeatedly, never overwrites
-- wording an admin already changed.

SET client_encoding = 'UTF8';

BEGIN;

ALTER TABLE app_settings
    ADD COLUMN IF NOT EXISTS send_flow_enabled BOOLEAN NOT NULL DEFAULT false;

-- Same limits as lib/emailTemplate.ts (EMAIL_SUBJECT_MAX / EMAIL_BODY_MAX); the API rejects
-- longer or blank text first, these CHECKs are the second line of defence.
CREATE TABLE IF NOT EXISTS email_templates (
    language   VARCHAR(2) PRIMARY KEY CHECK (language IN ('pl', 'en', 'cs', 'de')),
    subject    TEXT NOT NULL CHECK (length(btrim(subject)) BETWEEN 1 AND 200),
    body       TEXT NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 1500),
    updated_by INT REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ
);

INSERT INTO email_templates (language, subject, body) VALUES
('pl', 'Propozycja oferty {offerId}',
'Dzień dobry {greetingName},

zgodnie z ustaleniami przesyłam propozycję oferty nr {offerId} z dnia {offerDate}.

Wartość oferty: {totalValue} {currency}
Ważność oferty: {validUntil}.

Ofertę w formacie PDF przesyłam w załączniku. W razie pytań pozostaję do dyspozycji.

Z poważaniem
{sellerName}
{sellerEmail}'),
('en', 'Offer proposal {offerId}',
'Dear {greetingName},

as agreed, please find our offer proposal no. {offerId} dated {offerDate}.

Offer value: {totalValue} {currency}
Offer validity: {validUntil}.

The offer is attached as a PDF. Please let me know if you have any questions.

Kind regards
{sellerName}
{sellerEmail}'),
('cs', 'Návrh nabídky {offerId}',
'Dobrý den {greetingName},

dle domluvy zasílám návrh nabídky č. {offerId} ze dne {offerDate}.

Hodnota nabídky: {totalValue} {currency}
Platnost nabídky: {validUntil}.

Nabídku ve formátu PDF zasílám v příloze. V případě dotazů jsem vám k dispozici.

S pozdravem
{sellerName}
{sellerEmail}'),
('de', 'Angebotsvorschlag {offerId}',
'Guten Tag {greetingName},

wie besprochen sende ich Ihnen unseren Angebotsvorschlag Nr. {offerId} vom {offerDate}.

Angebotswert: {totalValue} {currency}
Gültigkeit: {validUntil}.

Das Angebot finden Sie als PDF im Anhang. Für Rückfragen stehe ich Ihnen gerne zur Verfügung.

Mit freundlichen Grüßen
{sellerName}
{sellerEmail}')
ON CONFLICT (language) DO NOTHING;

COMMIT;
