import { describe, expect, it } from 'vitest';
import {
  GUEST_ALLOWED_MUTATIONS,
  isDemoMode,
  isGuestPayload,
  isGuestRequestAllowed,
  isMutatingMethod,
} from '@/lib/demoGuard';

const guest = (method: string, pathname: string) => isGuestRequestAllowed({ method, pathname, isGuest: true });

describe('isGuestRequestAllowed - guest sessions', () => {
  it('allows safe methods on any path', () => {
    for (const method of ['GET', 'HEAD', 'OPTIONS', 'get']) {
      expect(guest(method, '/api/admin/users')).toBe(true);
      expect(guest(method, '/api/settings')).toBe(true);
      expect(guest(method, '/admin')).toBe(true);
    }
  });

  it('allows the compute / export / session allowlist', () => {
    expect(guest('POST', '/api/auth/logout')).toBe(true);
    expect(guest('POST', '/api/auth/login')).toBe(true);
    expect(guest('POST', '/api/auth/guest')).toBe(true);
    expect(guest('POST', '/api/generate-pdf')).toBe(true);
    expect(guest('POST', '/api/transport')).toBe(true);
    expect(guest('POST', '/api/auth/flow')).toBe(true);
    expect(guest('post', '/api/generate-pdf/')).toBe(true);
  });

  it('allowlists only the listed verb on an allowlisted path', () => {
    expect(guest('PUT', '/api/generate-pdf')).toBe(false);
    expect(guest('DELETE', '/api/auth/logout')).toBe(false);
    expect(guest('PATCH', '/api/transport')).toBe(false);
  });

  it('blocks every write elsewhere', () => {
    const blocked: Array<[string, string]> = [
      ['PATCH', '/api/settings'],
      ['PUT', '/api/settings/tariff'],
      ['PUT', '/api/settings/pgl-quarterly'],
      ['PUT', '/api/price-book'],
      ['POST', '/api/offers'],
      ['PUT', '/api/offers/12'],
      ['DELETE', '/api/offers/12'],
      ['POST', '/api/offers/12/approve'],
      ['POST', '/api/offers/12/send'],
      ['POST', '/api/offers/12/duplicate'],
      ['POST', '/api/admin/users'],
      ['PATCH', '/api/admin/users'],
      ['DELETE', '/api/admin/users'],
      ['POST', '/api/admin/access/flows'],
      ['PATCH', '/api/admin/lost-reasons/price'],
      ['PUT', '/api/email-templates'],
      ['POST', '/api/clients/contacts'],
      ['POST', '/api/teams'],
      ['POST', '/api/signup'],
      ['POST', '/admin'],
    ];
    for (const [method, path] of blocked) {
      expect(guest(method, path), `${method} ${path}`).toBe(false);
    }
  });

  it('does not match allowlisted paths by prefix', () => {
    expect(guest('POST', '/api/generate-pdf-extra')).toBe(false);
    expect(guest('POST', '/api/transport/anything')).toBe(false);
    expect(guest('POST', '/api/auth/logout/../../offers')).toBe(false);
  });

  it('keeps the allowlist minimal', () => {
    expect([...GUEST_ALLOWED_MUTATIONS.keys()].sort()).toEqual([
      '/api/auth/flow',
      '/api/auth/guest',
      '/api/auth/login',
      '/api/auth/logout',
      '/api/generate-pdf',
      '/api/transport',
    ]);
  });
});

describe('isGuestRequestAllowed - non-guest sessions', () => {
  it('never restricts a normal session', () => {
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(isGuestRequestAllowed({ method, pathname: '/api/settings', isGuest: false })).toBe(true);
      expect(isGuestRequestAllowed({ method, pathname: '/api/admin/users', isGuest: false })).toBe(true);
    }
  });
});

describe('helpers', () => {
  it('isGuestPayload accepts only a literal true claim', () => {
    expect(isGuestPayload({ guest: true })).toBe(true);
    expect(isGuestPayload({ guest: 'true' })).toBe(false);
    expect(isGuestPayload({ guest: 1 })).toBe(false);
    expect(isGuestPayload({})).toBe(false);
    expect(isGuestPayload(null)).toBe(false);
    expect(isGuestPayload(undefined)).toBe(false);
  });

  it('isDemoMode is on only for the exact string "true"', () => {
    expect(isDemoMode('true')).toBe(true);
    expect(isDemoMode(undefined)).toBe(false);
    expect(isDemoMode('')).toBe(false);
    expect(isDemoMode('1')).toBe(false);
    expect(isDemoMode('TRUE')).toBe(false);
  });

  it('isMutatingMethod', () => {
    expect(isMutatingMethod('GET')).toBe(false);
    expect(isMutatingMethod('head')).toBe(false);
    expect(isMutatingMethod('POST')).toBe(true);
    expect(isMutatingMethod('DELETE')).toBe(true);
  });
});
