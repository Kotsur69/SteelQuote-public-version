import { describe, expect, test } from 'vitest';
import { fileNameFromDisposition, offerPdfFileName } from '@/lib/pdfFileName';
import { offerNumberLabel } from '@/lib/offerVersions';

describe('offerPdfFileName', () => {
  test('version 1 of offer 107 (its own row id is 108) downloads as offer_107_1.pdf', () => {
    // The bug: the file was named after display_name ("offer_108", the row id) instead of the
    // number the PDF prints and the client quotes ("offer_107.1").
    const label = offerNumberLabel({ id: 108, root_offer_id: 107, version_number: 1 });
    expect(label).toBe('offer_107.1');
    expect(offerPdfFileName(label)).toBe('offer_107_1.pdf');
  });

  test('an offer without versions keeps its plain number', () => {
    expect(offerPdfFileName(offerNumberLabel({ id: 30, root_offer_id: null, version_number: 0 }))).toBe('offer_30.pdf');
  });

  test('anything outside letters, digits, _ and - becomes _', () => {
    expect(offerPdfFileName('offer_7.12')).toBe('offer_7_12.pdf');
    expect(offerPdfFileName('a/b\\c d')).toBe('a_b_c_d.pdf');
  });
});

describe('fileNameFromDisposition', () => {
  test('reads the quoted filename the server sends', () => {
    expect(fileNameFromDisposition('attachment; filename="offer_107_1.pdf"')).toBe('offer_107_1.pdf');
  });

  test('missing or unusable header -> null (the caller keeps its own name)', () => {
    expect(fileNameFromDisposition(null)).toBeNull();
    expect(fileNameFromDisposition('attachment')).toBeNull();
    expect(fileNameFromDisposition('attachment; filename="../x.pdf"')).toBeNull();
  });
});
