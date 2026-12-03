import { describe, expect, it } from 'vitest';
import { composeAddress, EMPTY_ADDRESS_PARTS, parseAddress } from '@/lib/clientAddress';
import { deliveryCity } from '@/lib/offerTerms';

const full = { city: 'Kraków', postalCode: '30-001', street: 'Długa', buildingNo: '12', apartmentNo: '3' };

describe('composeAddress', () => {
  it('orders city, postal code, street, number/apartment', () => {
    expect(composeAddress(full)).toBe('Kraków, 30-001, Długa 12/3');
  });

  it('leaves out the apartment when empty', () => {
    expect(composeAddress({ ...full, apartmentNo: '' })).toBe('Kraków, 30-001, Długa 12');
  });

  it('skips empty parts and gives an empty string for an empty form', () => {
    expect(composeAddress({ ...EMPTY_ADDRESS_PARTS, city: 'Gdańsk' })).toBe('Gdańsk');
    expect(composeAddress(EMPTY_ADDRESS_PARTS)).toBe('');
  });

  it('turns commas typed inside a field into spaces, so the parts still split back', () => {
    const address = composeAddress({ ...full, city: 'Kraków,Podgórze' });
    expect(address).toBe('Kraków Podgórze, 30-001, Długa 12/3');
    expect(parseAddress(address).city).toBe('Kraków Podgórze');
  });

  it('prints an apartment without a building number on its own, with no stray slash', () => {
    expect(composeAddress({ ...full, buildingNo: '' })).toBe('Kraków, 30-001, Długa 3');
  });

  it('trims and collapses whitespace', () => {
    expect(composeAddress({ ...full, city: '  Kraków ', street: 'Jana  Pawła II ' })).toBe(
      'Kraków, 30-001, Jana Pawła II 12/3'
    );
  });
});

describe('parseAddress', () => {
  it('round-trips the canonical form', () => {
    expect(parseAddress('Kraków, 30-001, Długa 12/3')).toEqual(full);
    expect(parseAddress(composeAddress({ ...full, buildingNo: '12A', apartmentNo: '' }))).toEqual({
      ...full,
      buildingNo: '12A',
      apartmentNo: '',
    });
  });

  it('reads the legacy "street no, postal city" form', () => {
    expect(parseAddress('ul. Długa 12/3, 30-001 Kraków')).toEqual({ ...full, street: 'ul. Długa' });
  });

  it('treats a lone word as the city', () => {
    expect(parseAddress('Opole')).toEqual({ ...EMPTY_ADDRESS_PARTS, city: 'Opole' });
  });

  it('keeps unrecognised text whole in street, so saving does not change it', () => {
    const odd = 'Hala 3, Strefa B, brama 2, Mielec';
    const parts = parseAddress(odd);
    expect(parts.street).toBe(odd);
    expect(composeAddress(parts)).toBe(odd);
  });

  it('returns empty parts for an empty string', () => {
    expect(parseAddress('  ')).toEqual(EMPTY_ADDRESS_PARTS);
  });
});

describe('canonical form stays readable for the PDF delivery city', () => {
  it('deliveryCity finds the city', () => {
    expect(deliveryCity('Kraków, 30-001, Długa 12/3')).toBe('Kraków');
  });
});
