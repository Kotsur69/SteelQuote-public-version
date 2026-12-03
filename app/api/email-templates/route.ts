import { NextRequest, NextResponse } from 'next/server';
import { requireAccess, requireSuperuser } from '@/lib/access/context';
import { isLanguage, type Language } from '@/lib/translations';
import {
  normalizeEmailTemplate,
  templateIssues,
  type EmailTemplate,
  type TemplateIssue,
} from '@/lib/emailTemplate';
import { loadEmailTemplates, saveEmailTemplates, SEND_FLOW_MIGRATION_HINT } from '@/lib/emailTemplatesDb';

// GET - the "Send to client" e-mail templates (migration 038) for every signed-in user: the
// seller's browser builds the mailto draft from them. { templates, migrated }.
export async function GET() {
  const auth = await requireAccess();
  if ('error' in auth) return auth.error;
  try {
    return NextResponse.json(await loadEmailTemplates());
  } catch (error) {
    console.error('Error fetching e-mail templates:', error);
    return NextResponse.json({ error: 'Failed to fetch e-mail templates' }, { status: 500 });
  }
}

type LanguageTemplateIssue = TemplateIssue & { language: Language };

const FIELD_LABEL = { subject: 'temat', body: 'treść' } as const;

/** One Polish line per issue, naming the language, the field and the problem. */
function describeIssue(issue: LanguageTemplateIssue): string {
  const where = `${issue.language.toUpperCase()} - ${FIELD_LABEL[issue.field]}`;
  switch (issue.kind) {
    case 'empty':
      return `${where}: nie może być pusty`;
    case 'tooLong':
      return `${where}: za długi (${issue.length} znaków, maksymalnie ${issue.max})`;
    case 'unknownTokens':
      return `${where}: nieznane pola ${issue.tokens.join(', ')}`;
  }
}

/** Validated, normalized templates from the PUT body, or every problem found. */
function parseTemplates(
  raw: unknown
): { templates: Partial<Record<Language, EmailTemplate>> } | { error: string; issues?: LanguageTemplateIssue[] } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { error: 'Brak szablonów do zapisania' };
  }
  const templates: Partial<Record<Language, EmailTemplate>> = {};
  const issues: LanguageTemplateIssue[] = [];
  for (const [language, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isLanguage(language)) return { error: `Nieznany język szablonu: ${language}` };
    const candidate = value as Partial<EmailTemplate> | null;
    if (!candidate || typeof candidate.subject !== 'string' || typeof candidate.body !== 'string') {
      return { error: `${language.toUpperCase()}: podaj temat i treść jako tekst` };
    }
    const template = normalizeEmailTemplate({ subject: candidate.subject, body: candidate.body });
    issues.push(...templateIssues(template).map((issue) => ({ ...issue, language })));
    templates[language] = template;
  }
  if (issues.length > 0) return { error: issues.map(describeIssue).join('; '), issues };
  if (Object.keys(templates).length === 0) return { error: 'Brak szablonów do zapisania' };
  return { templates };
}

// PUT - save the wording of one or more languages. Superuser only, like the settings PATCH.
// Body: { templates: { pl?: { subject, body }, en?: ..., cs?: ..., de?: ... } }.
// Unknown {tokens}, an empty field, subject > 200 or body > 1500 characters -> 400 naming them.
export async function PUT(request: NextRequest) {
  const auth = await requireSuperuser();
  if ('error' in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Nieprawidłowe dane (JSON)' }, { status: 400 });
  }

  const parsed = parseTemplates((body as { templates?: unknown } | null)?.templates);
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error, issues: parsed.issues ?? [] }, { status: 400 });
  }

  try {
    await saveEmailTemplates(parsed.templates, auth.ctx.userId);
    return NextResponse.json(await loadEmailTemplates());
  } catch (error) {
    if ((error as { code?: string })?.code === '42P01') {
      return NextResponse.json({ error: `Brak tabeli email_templates - ${SEND_FLOW_MIGRATION_HINT}` }, { status: 500 });
    }
    console.error('Error saving e-mail templates:', error);
    return NextResponse.json({ error: 'Failed to save e-mail templates' }, { status: 500 });
  }
}
