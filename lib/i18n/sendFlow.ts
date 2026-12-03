// UI strings of the admin-switchable "Send to client" mode (migration 038): the Send flow on
// /offers, the Calculator note and the admin e-mail template editor. Kept apart from
// lib/translations.ts (already 4k+ lines), like lib/i18n/bbp.ts. The tooltip of the Send button
// itself stays in translations.ts (workflow.sendToClientHintSendFlow), next to its mode-OFF twin.

import type { Language } from '@/lib/translations';
import type { EmailPlaceholder, TemplateField, TemplateIssue } from '@/lib/emailTemplate';

export interface SendFlowTexts {
  // Send flow (/offers)
  confirmSend: string;
  generatingPdf: string;
  pdfFailed: (reason: string) => string;
  sendFailed: (reason: string) => string;
  sentDraftOpened: string;
  noClientEmail: string;
  attachManually: string;
  openDraft: string;
  dismiss: string;
  draftTooLong: string;
  copyText: string;
  copied: string;
  copyFailed: string;
  /** Shown with the selected text when the browser blocks every copy method (e.g. in a frame). */
  copyManually: string;
  /** Screen-reader cue on a template tab whose text has errors. */
  tabHasErrors: string;
  // Calculator, mode ON
  calculatorPdfNote: string;
  // Admin section (/admin/ustawienia)
  sectionTitle: string;
  sectionSubtitle: string;
  modeLabel: string;
  modeOn: string;
  modeOff: string;
  modeHint: string;
  modeSaved: (on: boolean) => string;
  modeSaveFailed: string;
  notMigrated: string;
  templatesTitle: string;
  templatesHint: string;
  field: Record<TemplateField, string>;
  placeholdersTitle: string;
  placeholdersHint: string;
  placeholder: Record<EmailPlaceholder, string>;
  previewTitle: string;
  previewTo: string;
  mailtoLength: (length: number) => string;
  mailtoTooLong: string;
  issue: (issue: TemplateIssue) => string;
  unsaved: string;
  save: string;
  saving: string;
  saved: string;
  saveFailed: string;
  resetLanguage: string;
  loadFailed: string;
}

const pl: SendFlowTexts = {
  confirmSend:
    'To wygeneruje PDF oferty, oznaczy ją jako wysłaną i otworzy Outlooka ze szkicem e-maila. Kontynuować?',
  generatingPdf: 'Generuję PDF...',
  pdfFailed: (reason) => `Nie udało się wygenerować PDF - oferta NIE została wysłana. ${reason}`,
  sendFailed: (reason) => `PDF pobrany, ale oznaczenie wysyłki się nie udało - oferta NIE jest wysłana. ${reason}`,
  sentDraftOpened: 'Oferta oznaczona jako wysłana. Szkic e-maila otwarty w Outlooku.',
  noClientEmail: 'Brak e-maila klienta - uzupełnij adresata w Outlooku.',
  attachManually: 'Dołącz pobrany PDF do wiadomości ręcznie (link mailto nie może dodać załącznika).',
  openDraft: 'Otwórz szkic e-maila',
  dismiss: 'Zamknij',
  draftTooLong: 'Wiadomość jest długa - Outlook może ją uciąć. Sprawdź szkic albo skopiuj tekst i wklej go ręcznie.',
  copyText: 'Kopiuj tekst e-maila',
  copied: 'Skopiowano',
  copyFailed: 'Nie udało się skopiować tekstu.',
  copyManually: 'Przeglądarka zablokowała kopiowanie - tekst jest zaznaczony poniżej, skopiuj go Ctrl+C.',
  tabHasErrors: 'zawiera błędy',
  calculatorPdfNote: 'PDF powstaje przy wysyłce oferty do klienta',
  sectionTitle: 'Wysyłka do klienta / e-mail',
  sectionSubtitle: 'PDF + szkic w Outlooku',
  modeLabel: 'Tryb wysyłki z PDF i e-mailem',
  modeOn: 'Włączony',
  modeOff: 'Wyłączony',
  modeHint:
    'Włączony: PDF powstaje tylko przy „Wyślij do klienta" - przycisk pobiera PDF, oznacza ofertę jako wysłaną i otwiera szkic e-maila w Outlooku. Wysłane oferty mają PDF do ponownego pobrania. Wyłączony: aplikacja działa jak dotąd (PDF w każdej chwili, wysyłka tylko potwierdza).',
  modeSaved: (on) => (on ? 'Tryb wysyłki włączony.' : 'Tryb wysyłki wyłączony.'),
  modeSaveFailed: 'Nie udało się zmienić trybu wysyłki.',
  notMigrated: 'Brak migracji 038 - uruchom migrations/038_send_flow.sql, aby zapisywać szablony i włączyć tryb.',
  templatesTitle: 'Szablon e-maila',
  templatesHint: 'Szablon wybierany jest wg języka PDF (języka interfejsu handlowca). Brak szablonu = polski.',
  field: { subject: 'Temat', body: 'Treść' },
  placeholdersTitle: 'Pola wstawiane automatycznie',
  placeholdersHint:
    'Wartości pól pochodzą z oferty i systemu - edytujesz tylko tekst wokół nich. Kliknij pole, aby wstawić je w miejscu kursora.',
  placeholder: {
    greetingName: 'Imię i nazwisko kontaktu, a bez kontaktu nazwa firmy',
    firstName: 'Imię kontaktu',
    lastName: 'Nazwisko kontaktu',
    company: 'Nazwa firmy klienta',
    offerId: 'Numer oferty (jak w PDF)',
    offerDate: 'Data oferty (jak w PDF)',
    validUntil: 'Ważność oferty (jak w PDF)',
    paymentTermDays: 'Termin płatności w dniach',
    currency: 'Waluta oferty (EUR / PLN)',
    totalValue: 'Wartość oferty (jak w PDF, po kursie z oferty)',
    sellerName: 'Imię i nazwisko handlowca (autora oferty)',
    sellerEmail: 'E-mail handlowca (autora oferty)',
  },
  previewTitle: 'Podgląd (przykładowa oferta)',
  previewTo: 'Do',
  mailtoLength: (length) => `Długość linku mailto: ${length} znaków`,
  mailtoTooLong: 'Link przekracza ok. 2000 znaków - część programów pocztowych może go uciąć. Skróć treść.',
  issue: (issue) => {
    const where = issue.field === 'subject' ? 'Temat' : 'Treść';
    switch (issue.kind) {
      case 'empty':
        return `${where}: nie może być pusty.`;
      case 'tooLong':
        return `${where}: za długi (${issue.length} znaków, maksymalnie ${issue.max}).`;
      case 'unknownTokens':
        return `${where}: nieznane pola ${issue.tokens.join(', ')}.`;
    }
  },
  unsaved: 'Niezapisane zmiany',
  save: 'Zapisz szablony',
  saving: 'Zapisywanie...',
  saved: 'Szablony zapisane.',
  saveFailed: 'Nie udało się zapisać szablonów.',
  resetLanguage: 'Przywróć domyślny tekst',
  loadFailed: 'Nie udało się wczytać szablonów e-maila.',
};

const en: SendFlowTexts = {
  confirmSend: 'This generates the PDF, marks the offer as sent and opens Outlook with an e-mail draft. Continue?',
  generatingPdf: 'Generating PDF...',
  pdfFailed: (reason) => `The PDF could not be generated - the offer was NOT sent. ${reason}`,
  sendFailed: (reason) => `PDF downloaded, but marking the offer as sent failed - the offer is NOT sent. ${reason}`,
  sentDraftOpened: 'Offer marked as sent. E-mail draft opened in Outlook.',
  noClientEmail: 'No client e-mail, fill it in Outlook.',
  attachManually: 'Attach the downloaded PDF by hand (a mailto link cannot add attachments).',
  openDraft: 'Open e-mail draft',
  dismiss: 'Close',
  draftTooLong: 'The message is long - Outlook may cut it. Check the draft, or copy the text and paste it by hand.',
  copyText: 'Copy e-mail text',
  copied: 'Copied',
  copyFailed: 'The text could not be copied.',
  copyManually: 'The browser blocked copying - the text is selected below, copy it with Ctrl+C.',
  tabHasErrors: 'has errors',
  calculatorPdfNote: 'The PDF is created when the offer is sent to the client',
  sectionTitle: 'Send to client / e-mail',
  sectionSubtitle: 'PDF + Outlook draft',
  modeLabel: 'PDF and e-mail send mode',
  modeOn: 'On',
  modeOff: 'Off',
  modeHint:
    'On: the PDF is created only by "Send to client" - the button downloads the PDF, marks the offer as sent and opens an e-mail draft in Outlook. Sent offers keep a PDF button for re-downloads. Off: the app works as before (PDF at any time, Send only confirms).',
  modeSaved: (on) => (on ? 'Send mode switched on.' : 'Send mode switched off.'),
  modeSaveFailed: 'The send mode could not be changed.',
  notMigrated: 'Migration 038 is missing - run migrations/038_send_flow.sql to save templates and switch the mode on.',
  templatesTitle: 'E-mail template',
  templatesHint: "The template follows the PDF language (the seller's interface language). No template = Polish.",
  field: { subject: 'Subject', body: 'Body' },
  placeholdersTitle: 'Filled in automatically',
  placeholdersHint:
    'Placeholder values come from the offer and the system - you edit only the text around them. Click one to insert it at the cursor.',
  placeholder: {
    greetingName: "Contact's full name, or the company name without a contact",
    firstName: "Contact's first name",
    lastName: "Contact's last name",
    company: "Client's company name",
    offerId: 'Offer number (as on the PDF)',
    offerDate: 'Offer date (as on the PDF)',
    validUntil: 'Offer validity (as on the PDF)',
    paymentTermDays: 'Payment term in days',
    currency: 'Offer currency (EUR / PLN)',
    totalValue: "Offer value (as on the PDF, at the offer's rate)",
    sellerName: "Seller's name (offer author)",
    sellerEmail: "Seller's e-mail (offer author)",
  },
  previewTitle: 'Preview (sample offer)',
  previewTo: 'To',
  mailtoLength: (length) => `mailto link length: ${length} characters`,
  mailtoTooLong: 'The link is over about 2000 characters - some mail programs may cut it. Shorten the text.',
  issue: (issue) => {
    const where = issue.field === 'subject' ? 'Subject' : 'Body';
    switch (issue.kind) {
      case 'empty':
        return `${where}: cannot be empty.`;
      case 'tooLong':
        return `${where}: too long (${issue.length} characters, at most ${issue.max}).`;
      case 'unknownTokens':
        return `${where}: unknown placeholders ${issue.tokens.join(', ')}.`;
    }
  },
  unsaved: 'Unsaved changes',
  save: 'Save templates',
  saving: 'Saving...',
  saved: 'Templates saved.',
  saveFailed: 'The templates could not be saved.',
  resetLanguage: 'Restore default text',
  loadFailed: 'The e-mail templates could not be loaded.',
};

const cs: SendFlowTexts = {
  confirmSend:
    'Tím se vygeneruje PDF nabídky, nabídka se označí jako odeslaná a otevře se Outlook s konceptem e-mailu. Pokračovat?',
  generatingPdf: 'Generuji PDF...',
  pdfFailed: (reason) => `PDF se nepodařilo vygenerovat - nabídka NEBYLA odeslána. ${reason}`,
  sendFailed: (reason) => `PDF staženo, ale označení odeslání se nezdařilo - nabídka NENÍ odeslána. ${reason}`,
  sentDraftOpened: 'Nabídka označena jako odeslaná. Koncept e-mailu otevřen v Outlooku.',
  noClientEmail: 'Chybí e-mail klienta, doplňte adresáta v Outlooku.',
  attachManually: 'Stažené PDF přiložte ručně (odkaz mailto nemůže přidat přílohu).',
  openDraft: 'Otevřít koncept e-mailu',
  dismiss: 'Zavřít',
  draftTooLong: 'Zpráva je dlouhá - Outlook ji může zkrátit. Zkontrolujte koncept nebo text zkopírujte a vložte ručně.',
  copyText: 'Kopírovat text e-mailu',
  copied: 'Zkopírováno',
  copyFailed: 'Text se nepodařilo zkopírovat.',
  copyManually: 'Prohlížeč zablokoval kopírování - text je označen níže, zkopírujte ho Ctrl+C.',
  tabHasErrors: 'obsahuje chyby',
  calculatorPdfNote: 'PDF vznikne při odeslání nabídky klientovi',
  sectionTitle: 'Odeslání klientovi / e-mail',
  sectionSubtitle: 'PDF + koncept v Outlooku',
  modeLabel: 'Režim odeslání s PDF a e-mailem',
  modeOn: 'Zapnuto',
  modeOff: 'Vypnuto',
  modeHint:
    'Zapnuto: PDF vznikne jen přes „Odeslat klientovi" - tlačítko stáhne PDF, označí nabídku jako odeslanou a otevře koncept e-mailu v Outlooku. Odeslané nabídky mají PDF ke stažení. Vypnuto: aplikace funguje jako dosud (PDF kdykoli, odeslání jen potvrzuje).',
  modeSaved: (on) => (on ? 'Režim odeslání zapnut.' : 'Režim odeslání vypnut.'),
  modeSaveFailed: 'Režim odeslání se nepodařilo změnit.',
  notMigrated: 'Chybí migrace 038 - spusťte migrations/038_send_flow.sql, abyste mohli ukládat šablony a zapnout režim.',
  templatesTitle: 'Šablona e-mailu',
  templatesHint: 'Šablona se volí podle jazyka PDF (jazyk rozhraní obchodníka). Bez šablony = polština.',
  field: { subject: 'Předmět', body: 'Text' },
  placeholdersTitle: 'Doplňuje se automaticky',
  placeholdersHint:
    'Hodnoty polí pocházejí z nabídky a systému - upravujete jen text kolem nich. Kliknutím pole vložíte na místo kurzoru.',
  placeholder: {
    greetingName: 'Jméno a příjmení kontaktu, bez kontaktu název firmy',
    firstName: 'Jméno kontaktu',
    lastName: 'Příjmení kontaktu',
    company: 'Název firmy klienta',
    offerId: 'Číslo nabídky (jako v PDF)',
    offerDate: 'Datum nabídky (jako v PDF)',
    validUntil: 'Platnost nabídky (jako v PDF)',
    paymentTermDays: 'Splatnost ve dnech',
    currency: 'Měna nabídky (EUR / PLN)',
    totalValue: 'Hodnota nabídky (jako v PDF, kurzem z nabídky)',
    sellerName: 'Jméno obchodníka (autora nabídky)',
    sellerEmail: 'E-mail obchodníka (autora nabídky)',
  },
  previewTitle: 'Náhled (vzorová nabídka)',
  previewTo: 'Komu',
  mailtoLength: (length) => `Délka odkazu mailto: ${length} znaků`,
  mailtoTooLong: 'Odkaz přesahuje cca 2000 znaků - některé poštovní programy ho mohou zkrátit. Zkraťte text.',
  issue: (issue) => {
    const where = issue.field === 'subject' ? 'Předmět' : 'Text';
    switch (issue.kind) {
      case 'empty':
        return `${where}: nesmí být prázdný.`;
      case 'tooLong':
        return `${where}: příliš dlouhý (${issue.length} znaků, nejvýše ${issue.max}).`;
      case 'unknownTokens':
        return `${where}: neznámá pole ${issue.tokens.join(', ')}.`;
    }
  },
  unsaved: 'Neuložené změny',
  save: 'Uložit šablony',
  saving: 'Ukládám...',
  saved: 'Šablony uloženy.',
  saveFailed: 'Šablony se nepodařilo uložit.',
  resetLanguage: 'Obnovit výchozí text',
  loadFailed: 'Šablony e-mailu se nepodařilo načíst.',
};

const de: SendFlowTexts = {
  confirmSend:
    'Dadurch wird das Angebots-PDF erstellt, das Angebot als gesendet markiert und Outlook mit einem E-Mail-Entwurf geöffnet. Fortfahren?',
  generatingPdf: 'PDF wird erstellt...',
  pdfFailed: (reason) => `Das PDF konnte nicht erstellt werden - das Angebot wurde NICHT gesendet. ${reason}`,
  sendFailed: (reason) =>
    `PDF heruntergeladen, aber das Markieren als gesendet ist fehlgeschlagen - das Angebot ist NICHT gesendet. ${reason}`,
  sentDraftOpened: 'Angebot als gesendet markiert. E-Mail-Entwurf in Outlook geöffnet.',
  noClientEmail: 'Keine Kunden-E-Mail, Empfänger in Outlook eintragen.',
  attachManually: 'Hänge das heruntergeladene PDF selbst an (ein mailto-Link kann keine Anhänge hinzufügen).',
  openDraft: 'E-Mail-Entwurf öffnen',
  dismiss: 'Schließen',
  draftTooLong: 'Die Nachricht ist lang - Outlook kann sie kürzen. Prüfe den Entwurf oder kopiere den Text und füge ihn selbst ein.',
  copyText: 'E-Mail-Text kopieren',
  copied: 'Kopiert',
  copyFailed: 'Der Text konnte nicht kopiert werden.',
  copyManually: 'Der Browser hat das Kopieren blockiert - der Text ist unten markiert, kopiere ihn mit Strg+C.',
  tabHasErrors: 'enthält Fehler',
  calculatorPdfNote: 'Das PDF entsteht beim Senden des Angebots an den Kunden',
  sectionTitle: 'An Kunden senden / E-Mail',
  sectionSubtitle: 'PDF + Outlook-Entwurf',
  modeLabel: 'Sendemodus mit PDF und E-Mail',
  modeOn: 'Ein',
  modeOff: 'Aus',
  modeHint:
    'Ein: Das PDF entsteht nur über „An Kunden senden" - der Button lädt das PDF herunter, markiert das Angebot als gesendet und öffnet einen E-Mail-Entwurf in Outlook. Gesendete Angebote behalten den PDF-Button. Aus: Die App funktioniert wie bisher (PDF jederzeit, Senden bestätigt nur).',
  modeSaved: (on) => (on ? 'Sendemodus eingeschaltet.' : 'Sendemodus ausgeschaltet.'),
  modeSaveFailed: 'Der Sendemodus konnte nicht geändert werden.',
  notMigrated:
    'Migration 038 fehlt - führe migrations/038_send_flow.sql aus, um Vorlagen zu speichern und den Modus einzuschalten.',
  templatesTitle: 'E-Mail-Vorlage',
  templatesHint:
    'Die Vorlage richtet sich nach der PDF-Sprache (Oberflächensprache des Verkäufers). Keine Vorlage = Polnisch.',
  field: { subject: 'Betreff', body: 'Text' },
  placeholdersTitle: 'Automatisch ausgefüllt',
  placeholdersHint:
    'Die Werte stammen aus dem Angebot und dem System - du bearbeitest nur den Text drumherum. Klicke ein Feld an, um es an der Cursorposition einzufügen.',
  placeholder: {
    greetingName: 'Vor- und Nachname des Kontakts, ohne Kontakt der Firmenname',
    firstName: 'Vorname des Kontakts',
    lastName: 'Nachname des Kontakts',
    company: 'Firmenname des Kunden',
    offerId: 'Angebotsnummer (wie im PDF)',
    offerDate: 'Angebotsdatum (wie im PDF)',
    validUntil: 'Angebotsgültigkeit (wie im PDF)',
    paymentTermDays: 'Zahlungsziel in Tagen',
    currency: 'Angebotswährung (EUR / PLN)',
    totalValue: 'Angebotswert (wie im PDF, zum Kurs des Angebots)',
    sellerName: 'Name des Verkäufers (Angebotsautor)',
    sellerEmail: 'E-Mail des Verkäufers (Angebotsautor)',
  },
  previewTitle: 'Vorschau (Beispielangebot)',
  previewTo: 'An',
  mailtoLength: (length) => `Länge des mailto-Links: ${length} Zeichen`,
  mailtoTooLong: 'Der Link ist länger als ca. 2000 Zeichen - manche Mailprogramme kürzen ihn. Kürze den Text.',
  issue: (issue) => {
    const where = issue.field === 'subject' ? 'Betreff' : 'Text';
    switch (issue.kind) {
      case 'empty':
        return `${where}: darf nicht leer sein.`;
      case 'tooLong':
        return `${where}: zu lang (${issue.length} Zeichen, höchstens ${issue.max}).`;
      case 'unknownTokens':
        return `${where}: unbekannte Felder ${issue.tokens.join(', ')}.`;
    }
  },
  unsaved: 'Ungespeicherte Änderungen',
  save: 'Vorlagen speichern',
  saving: 'Speichern...',
  saved: 'Vorlagen gespeichert.',
  saveFailed: 'Die Vorlagen konnten nicht gespeichert werden.',
  resetLanguage: 'Standardtext wiederherstellen',
  loadFailed: 'Die E-Mail-Vorlagen konnten nicht geladen werden.',
};

const SEND_FLOW_TEXTS: Record<Language, SendFlowTexts> = { pl, en, cs, de };

export function sendFlowTexts(language: Language): SendFlowTexts {
  return SEND_FLOW_TEXTS[language];
}
