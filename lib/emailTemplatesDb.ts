// Server-only access to the "Send to client" mode and its e-mail templates
// (migrations/038_send_flow.sql). Before that migration runs, the mode reads as OFF and the
// templates come from DEFAULT_EMAIL_TEMPLATES, so the app keeps working exactly as before.

import type { PoolClient } from 'pg';
import pool from '@/lib/db';
import { isLanguage, type Language } from '@/lib/translations';
import {
  DEFAULT_EMAIL_TEMPLATES,
  normalizeEmailTemplate,
  type EmailTemplate,
  type EmailTemplates,
} from '@/lib/emailTemplate';

type Queryable = Pick<PoolClient, 'query'>;

export const SEND_FLOW_MIGRATION_HINT = 'Uruchom migrations/038_send_flow.sql';

const pgCode = (error: unknown) => (error as { code?: string })?.code;
// 42703 = undefined_column, 42P01 = undefined_table: migration 038 (or 007) not run yet.
const isMissingSchema = (error: unknown) => pgCode(error) === '42703' || pgCode(error) === '42P01';

/** app_settings.send_flow_enabled; false when the column or the row does not exist. */
export async function readSendFlowEnabled(db: Queryable = pool): Promise<boolean> {
  try {
    const result = await db.query('SELECT send_flow_enabled FROM app_settings WHERE id = 1');
    return result.rows[0]?.send_flow_enabled === true;
  } catch (error) {
    if (!isMissingSchema(error)) throw error;
    console.warn(`Brak kolumny app_settings.send_flow_enabled - ${SEND_FLOW_MIGRATION_HINT}. Tryb wysyłki: OFF.`);
    return false;
  }
}

/**
 * Templates for every language. A language without a row keeps its default text; `migrated`
 * is false when the table is missing (the admin editor then cannot save yet).
 */
export async function loadEmailTemplates(
  db: Queryable = pool
): Promise<{ templates: EmailTemplates; migrated: boolean }> {
  try {
    const result = await db.query('SELECT language, subject, body FROM email_templates');
    const templates: EmailTemplates = { ...DEFAULT_EMAIL_TEMPLATES };
    for (const row of result.rows) {
      const language: unknown = row.language;
      if (!isLanguage(language)) continue;
      // Normalized on read too: a migration run from a CRLF checkout (core.autocrlf) stores
      // \r\n in the seeded bodies, which would otherwise count as an unsaved change in the editor.
      templates[language] = normalizeEmailTemplate({ subject: String(row.subject), body: String(row.body) });
    }
    return { templates, migrated: true };
  } catch (error) {
    if (pgCode(error) !== '42P01') throw error;
    console.warn(`Tabela email_templates nie istnieje - ${SEND_FLOW_MIGRATION_HINT}. Używam szablonów domyślnych.`);
    return { templates: { ...DEFAULT_EMAIL_TEMPLATES }, migrated: false };
  }
}

/** Upserts the given (already validated) templates in one transaction. */
export async function saveEmailTemplates(
  changes: Partial<Record<Language, EmailTemplate>>,
  userId: number
): Promise<void> {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    for (const [language, template] of Object.entries(changes)) {
      if (!template) continue;
      await db.query(
        `INSERT INTO email_templates (language, subject, body, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
         ON CONFLICT (language) DO UPDATE
         SET subject = EXCLUDED.subject, body = EXCLUDED.body,
             updated_by = EXCLUDED.updated_by, updated_at = EXCLUDED.updated_at`,
        [language, template.subject, template.body, userId]
      );
    }
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    db.release();
  }
}
