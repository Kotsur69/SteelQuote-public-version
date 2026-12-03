import { describe, expect, test } from 'vitest';
import { fullGradeName, isCoatingInGradeName } from '@/lib/gradeName';

describe('fullGradeName', () => {
  test.each([
    ['DX51D+Z', 'Z275', 'DX51D+Z275'],
    ['DX51D+Z', 'Z100', 'DX51D+Z100'],
    ['S250GD+Z', 'Z350', 'S250GD+Z350'],
    ['HX340LAD+Z', 'Z140', 'HX340LAD+Z140'],
    ['HSLA 260+Z', 'Z275', 'HSLA 260+Z275'],
    // Suffixes after the coating mark stay where they are.
    ['DX52D+Z-MA', 'Z200', 'DX52D+Z200-MA'],
    ['DX51D+Z_YS220', 'Z275', 'DX51D+Z275_YS220'],
    // A one-time grade typed with a coating already follows the coating that was priced.
    ['DX51D+Z275', 'Z275', 'DX51D+Z275'],
    ['DX51D+Z100', 'Z275', 'DX51D+Z275'],
  ])('HDG %s with %s -> %s', (grade, coating, expected) => {
    expect(fullGradeName('HDG', grade, coating)).toBe(expected);
  });

  test.each([
    ['CR3-GI'],
    ['3CG'],
    ['FEE 340 F'],
    ['CR270BH'],
  ])('leaves HDG grade %s without a +Z mark unchanged', grade => {
    expect(fullGradeName('HDG', grade, 'Z275')).toBe(grade);
  });

  test('does not touch other coating systems inside an HDG grade name', () => {
    expect(fullGradeName('HDG', 'DX51D+ZM', 'Z275')).toBe('DX51D+ZM');
    expect(fullGradeName('HDG', 'DX51D+ZA', 'Z275')).toBe('DX51D+ZA');
    expect(fullGradeName('HDG', 'DX51D+Z275M', 'Z100')).toBe('DX51D+Z275M');
  });

  test('changes only HDG: ZM and uncoated types keep the grade as chosen', () => {
    expect(fullGradeName('ZM', 'DX51D+ZM', 'ZM120')).toBe('DX51D+ZM');
    expect(fullGradeName('HRS', 'S235JR+N', 'Z275')).toBe('S235JR+N');
    expect(fullGradeName('CR', 'DC01', undefined)).toBe('DC01');
  });

  test.each([undefined, null, '', 'ZM120', 'abc'])(
    'keeps the HDG grade when the coating is %j (missing or not a Z class)',
    coating => {
      expect(fullGradeName('HDG', 'DX51D+Z', coating)).toBe('DX51D+Z');
    },
  );
});

describe('isCoatingInGradeName', () => {
  test('true only when the HDG coating was merged into the name', () => {
    expect(isCoatingInGradeName('HDG', 'DX51D+Z', 'Z275')).toBe(true);
    expect(isCoatingInGradeName('HDG', 'DX51D+Z275', 'Z275')).toBe(true);
    expect(isCoatingInGradeName('HDG', 'CR3-GI', 'Z275')).toBe(false);
    expect(isCoatingInGradeName('HDG', 'DX51D+Z', '')).toBe(false);
    expect(isCoatingInGradeName('ZM', 'DX51D+ZM', 'ZM120')).toBe(false);
  });
});
