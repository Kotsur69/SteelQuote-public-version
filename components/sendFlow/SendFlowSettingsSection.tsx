'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Language } from '@/lib/translations';
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_BODY_MAX,
  EMAIL_LANGUAGES,
  EMAIL_SUBJECT_MAX,
  normalizeEmailTemplate,
  templateIssues,
  type EmailPlaceholder,
  type EmailTemplates,
  type TemplateField,
  type TemplateIssue,
} from '@/lib/emailTemplate';
import { sendFlowTexts } from '@/lib/i18n/sendFlow';
import { EmailPreview, PlaceholderLegend } from './EmailTemplatePreview';

type Flash = { type: 'success' | 'error'; text: string } | null;
type ServerIssue = TemplateIssue & { language: Language };

const FLASH_MS = 4000;

/**
 * /admin/ustawienia: the "Send to client" mode switch and the e-mail template editor
 * (migration 038). The admin edits only the wording; placeholder values come from the offer.
 * The switch is saved through PATCH /api/settings, the wording through PUT /api/email-templates
 * (both superuser-only on the server).
 */
export default function SendFlowSettingsSection() {
  const { language } = useLanguage();
  const sf = sendFlowTexts(language);

  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [migrated, setMigrated] = useState(true);
  const [saved, setSaved] = useState<EmailTemplates>(DEFAULT_EMAIL_TEMPLATES);
  const [draft, setDraft] = useState<EmailTemplates>(DEFAULT_EMAIL_TEMPLATES);
  const [tab, setTab] = useState<Language>(language);
  const [modeSaving, setModeSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<Flash>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const lastField = useRef<TemplateField>('body');
  const tabRefs = useRef<Partial<Record<Language, HTMLButtonElement | null>>>({});

  const showFlash = (next: Flash) => {
    setFlash(next);
    if (next?.type === 'success') setTimeout(() => setFlash(null), FLASH_MS);
  };

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const [settingsRes, templatesRes] = await Promise.all([
          fetch('/api/settings', { signal: controller.signal }),
          fetch('/api/email-templates', { signal: controller.signal }),
        ]);
        if (!settingsRes.ok || !templatesRes.ok) {
          throw new Error(`HTTP ${settingsRes.status}/${templatesRes.status}`);
        }
        const { settings } = await settingsRes.json();
        const data = (await templatesRes.json()) as { templates: EmailTemplates; migrated: boolean };
        setEnabled(settings?.sendFlowEnabled === true);
        setMigrated(data.migrated);
        setSaved(data.templates);
        setDraft(data.templates);
      } catch (error) {
        if ((error as { name?: string })?.name === 'AbortError') return;
        console.error('Error loading send-to-client settings:', error);
        setFlash({ type: 'error', text: sf.loadFailed });
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
    // Loaded once; the language only changes the labels, not the data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const issuesOf = (lang: Language) => templateIssues(normalizeEmailTemplate(draft[lang]));
  const dirtyLanguages = EMAIL_LANGUAGES.filter(
    (lang) => draft[lang].subject !== saved[lang].subject || draft[lang].body !== saved[lang].body
  );
  const hasIssues = EMAIL_LANGUAGES.some((lang) => issuesOf(lang).length > 0);
  const tabIssues = issuesOf(tab);

  const updateField = (field: TemplateField, value: string) =>
    setDraft((prev) => ({ ...prev, [tab]: { ...prev[tab], [field]: value } }));

  const insertPlaceholder = (name: EmailPlaceholder) => {
    const field = lastField.current;
    const element = field === 'subject' ? subjectRef.current : bodyRef.current;
    const token = `{${name}}`;
    const current = draft[tab][field];
    const start = element?.selectionStart ?? current.length;
    const end = element?.selectionEnd ?? start;
    updateField(field, current.slice(0, start) + token + current.slice(end));
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const index = EMAIL_LANGUAGES.indexOf(tab);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = EMAIL_LANGUAGES[(index + step + EMAIL_LANGUAGES.length) % EMAIL_LANGUAGES.length];
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  const handleToggle = async () => {
    setModeSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sendFlowEnabled: !enabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showFlash({ type: 'error', text: data.error || sf.modeSaveFailed });
        return;
      }
      const now = data.settings?.sendFlowEnabled === true;
      setEnabled(now);
      showFlash({ type: 'success', text: sf.modeSaved(now) });
    } catch (error) {
      console.error('Error switching the send-to-client mode:', error);
      showFlash({ type: 'error', text: sf.modeSaveFailed });
    } finally {
      setModeSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const templates = Object.fromEntries(dirtyLanguages.map((lang) => [lang, draft[lang]]));
      const res = await fetch('/api/email-templates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templates }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const issues: ServerIssue[] = Array.isArray(data.issues) ? data.issues : [];
        const text =
          issues.length > 0
            ? issues.map((issue) => `${issue.language.toUpperCase()}: ${sf.issue(issue)}`).join(' ')
            : data.error || sf.saveFailed;
        showFlash({ type: 'error', text });
        return;
      }
      setSaved(data.templates);
      setDraft(data.templates);
      showFlash({ type: 'success', text: sf.saved });
    } catch (error) {
      console.error('Error saving e-mail templates:', error);
      showFlash({ type: 'error', text: sf.saveFailed });
    } finally {
      setSaving(false);
    }
  };

  const fieldIssues = (field: TemplateField) => tabIssues.filter((issue) => issue.field === field);
  const inputClass =
    'w-full rounded border bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cr)] transition-colors';
  const borderFor = (field: TemplateField) =>
    fieldIssues(field).length > 0 ? 'border-[var(--accent-sum)]' : 'border-[var(--border)]';

  return (
    <section
      aria-labelledby="send-flow-title"
      className="bg-[var(--bg-card)] border border-[var(--border)] rounded-md overflow-hidden"
    >
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
        <span className="w-2 h-2 rounded-full bg-[var(--accent-cr)]" />
        <h2 id="send-flow-title" className="text-xs font-semibold tracking-widest uppercase text-[var(--text-primary)]">
          {sf.sectionTitle}
        </h2>
        <span className="text-[10px] text-[var(--text-secondary)] font-mono ml-auto">{sf.sectionSubtitle}</span>
      </div>

      {loading ? (
        <div className="p-6 text-center text-xs text-[var(--text-secondary)]" aria-busy="true">
          ...
        </div>
      ) : (
        <>
          {!migrated && (
            <p
              role="alert"
              className="mx-4 mt-3 px-3 py-2 rounded border border-[var(--accent-hrs)] text-[11px] text-[var(--accent-hrs)]"
            >
              {sf.notMigrated}
            </p>
          )}

          {/* Mode switch */}
          <div className="flex items-start gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <span id="send-flow-mode-label" className="block text-xs font-medium text-[var(--text-primary)]">
                {sf.modeLabel}
              </span>
              <p className="text-[10px] text-[var(--text-muted)] mt-1 leading-relaxed">{sf.modeHint}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-labelledby="send-flow-mode-label"
              onClick={handleToggle}
              disabled={modeSaving || !migrated}
              className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded border text-[11px] font-mono font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cr)] disabled:opacity-50 disabled:cursor-not-allowed ${
                enabled
                  ? 'border-[var(--accent-hdg)] text-[var(--accent-hdg)] bg-[rgba(46,204,113,0.1)]'
                  : 'border-[var(--border)] text-[var(--text-secondary)] bg-[var(--bg-input)] hover:border-[var(--border-hi)]'
              }`}
            >
              <span
                aria-hidden
                className={`relative w-7 h-4 rounded-full transition-colors ${enabled ? 'bg-[var(--accent-hdg)]' : 'bg-[var(--border-hi)]'}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform motion-reduce:transition-none ${enabled ? 'translate-x-3' : ''}`}
                />
              </span>
              {enabled ? sf.modeOn : sf.modeOff}
            </button>
          </div>

          {/* Template editor */}
          <div className="border-t border-[var(--border)] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-secondary)]">
                {sf.templatesTitle}
              </h3>
              {dirtyLanguages.length > 0 && (
                <span className="text-[10px] font-mono text-[var(--accent-hrs)]">● {sf.unsaved}</span>
              )}
              <div role="tablist" aria-label={sf.templatesTitle} className="ml-auto flex gap-1">
                {EMAIL_LANGUAGES.map((lang) => {
                  const active = lang === tab;
                  const broken = issuesOf(lang).length > 0;
                  return (
                    <button
                      key={lang}
                      ref={(el) => {
                        tabRefs.current[lang] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`send-flow-tab-${lang}`}
                      aria-selected={active}
                      aria-controls="send-flow-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => setTab(lang)}
                      onKeyDown={handleTabKey}
                      className={`px-2.5 py-1 rounded border font-mono text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cr)] ${
                        active
                          ? 'bg-[rgba(59,142,245,0.12)] border-[#3b8ef5] text-[#3b8ef5]'
                          : 'bg-[var(--bg-input)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-hi)]'
                      }`}
                    >
                      {lang.toUpperCase()}
                      {broken && (
                        <>
                          <span aria-hidden className="ml-1 text-[var(--accent-sum)]">
                            !
                          </span>
                          <span className="sr-only"> - {sf.tabHasErrors}</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-[10px] text-[var(--text-muted)] mt-1">{sf.templatesHint}</p>

            <div
              role="tabpanel"
              id="send-flow-panel"
              aria-labelledby={`send-flow-tab-${tab}`}
              className="mt-3 space-y-3"
            >
              {(['subject', 'body'] as const).map((field) => {
                const max = field === 'subject' ? EMAIL_SUBJECT_MAX : EMAIL_BODY_MAX;
                const value = draft[tab][field];
                const errors = fieldIssues(field);
                const inputId = `send-flow-${field}`;
                const errorId = `${inputId}-error`;
                const shared = {
                  id: inputId,
                  value,
                  onFocus: () => {
                    lastField.current = field;
                  },
                  'aria-invalid': errors.length > 0,
                  'aria-describedby': errors.length > 0 ? errorId : undefined,
                };
                return (
                  <div key={field}>
                    <div className="flex items-baseline justify-between mb-1">
                      <label htmlFor={inputId} className="text-[11px] font-medium text-[var(--text-secondary)]">
                        {sf.field[field]}
                      </label>
                      <span
                        className={`text-[10px] font-mono ${value.length > max ? 'text-[var(--accent-sum)]' : 'text-[var(--text-muted)]'}`}
                      >
                        {value.length}/{max}
                      </span>
                    </div>
                    {field === 'subject' ? (
                      <input
                        ref={subjectRef}
                        type="text"
                        {...shared}
                        onChange={(e) => updateField('subject', e.target.value)}
                        className={`${inputClass} ${borderFor(field)}`}
                      />
                    ) : (
                      <textarea
                        ref={bodyRef}
                        rows={12}
                        {...shared}
                        onChange={(e) => updateField('body', e.target.value)}
                        className={`${inputClass} ${borderFor(field)} font-sans leading-relaxed resize-y`}
                      />
                    )}
                    {errors.length > 0 && (
                      <ul id={errorId} className="mt-1 space-y-0.5">
                        {errors.map((issue) => (
                          <li key={issue.kind} className="text-[10px] text-[var(--accent-sum)]">
                            {sf.issue(issue)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, [tab]: DEFAULT_EMAIL_TEMPLATES[tab] }))}
                className="text-[10px] font-mono text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
              >
                ↺ {sf.resetLanguage} ({tab.toUpperCase()})
              </button>
            </div>
          </div>

          <PlaceholderLegend sf={sf} disabled={false} onInsert={insertPlaceholder} />
          <EmailPreview sf={sf} language={tab} template={draft[tab]} />

          <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !migrated || hasIssues || dirtyLanguages.length === 0}
              className="px-4 py-1.5 rounded border border-[var(--accent-cr)] bg-[var(--accent-cr)] text-white text-[11px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? sf.saving : sf.save}
            </button>
            {/* Always mounted so screen readers announce the text when it appears. */}
            <span
              aria-live="polite"
              className={`text-[11px] ${flash?.type === 'error' ? 'text-[var(--accent-sum)]' : 'text-[var(--accent-hdg)]'}`}
            >
              {flash?.text ?? ''}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
