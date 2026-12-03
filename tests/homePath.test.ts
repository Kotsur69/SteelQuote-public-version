import { describe, expect, it } from 'vitest';
import { homePathFor, parseHomePath } from '@/lib/homePath';

describe('homePathFor', () => {
  it('sends the superuser to the admin panel', () => {
    expect(homePathFor({ isSuperuser: true, isApprover: true })).toBe('/admin');
    expect(homePathFor({ isSuperuser: true, isApprover: false })).toBe('/admin');
  });

  it('sends approvers (N+1, N+2, ...) to the Pulpit review queue', () => {
    expect(homePathFor({ isSuperuser: false, isApprover: true })).toBe('/senior');
  });

  it('sends everyone else to the calculator', () => {
    expect(homePathFor({ isSuperuser: false, isApprover: false })).toBe('/calculator');
  });
});

describe('parseHomePath', () => {
  it('accepts known paths', () => {
    expect(parseHomePath('/senior')).toBe('/senior');
    expect(parseHomePath('/admin')).toBe('/admin');
  });

  it('falls back to the calculator for anything else', () => {
    expect(parseHomePath('https://evil.example')).toBe('/calculator');
    expect(parseHomePath(undefined)).toBe('/calculator');
    expect(parseHomePath('/senior/../admin')).toBe('/calculator');
  });
});
