// Client address entered as separate fields (city, postal code, street, building / apartment
// number) but stored as ONE string, as before: offers, PDFs, transport geocoding and the
// version diff all read the single `address` column, so no schema change is needed.
//
// Canonical stored form, in the order the fields are entered:
//   "Kraków, 30-001, Długa 12/3"
// deliveryCity() (lib/offerTerms.ts) still finds the city in it (first comma part with no
// digits), and the geocoder tries the reversed order "Długa 12/3, 30-001, Kraków" anyway.

export interface AddressParts {
  city: string;
  postalCode: string;
  street: string;
  buildingNo: string;
  apartmentNo: string;
}

export const EMPTY_ADDRESS_PARTS: AddressParts = {
  city: '',
  postalCode: '',
  street: '',
  buildingNo: '',
  apartmentNo: '',
};

// Polish 00-000, Czech/Slovak 000 00, or a plain 4-5 digit code (DE, AT, ...).
const POSTAL_CODE = /^(?:\d{2}-\d{3}|\d{3}\s\d{2}|\d{4,5})$/u;
// Legacy Polish order: "ul. Długa 12/3, 30-001 Kraków".
const LEGACY_POLISH = /^(.+?),\s*(\d{2}-\d{3}|\d{3}\s\d{2}|\d{4,5})\s+([^,\d][^,]*)$/u;
// "Długa 12/3" -> street "Długa", building "12", apartment "3". A building number starts
// with a digit and may carry a letter suffix ("12A").
const STREET_AND_NUMBER = /^(.*?\S)\s+(\d+[\p{L}]?)(?:\s*\/\s*([\p{L}\d]+))?$/u;

const clean = (value: string): string => value.replace(/\s+/g, ' ').trim();
// Commas separate the parts, so a comma typed into city/postal/number becomes a space.
// Street keeps its commas: unrecognised old addresses land there whole and must compose
// back unchanged (a comma in a street just makes the next parse keep it all in street).
const cleanPart = (value: string): string => clean(value.replace(/,/g, ' '));

/** "Kraków, 30-001, Długa 12/3". Empty parts are left out; an empty form gives ''. */
export function composeAddress(parts: AddressParts): string {
  const building = cleanPart(parts.buildingNo).replace(/\//g, '');
  const apartment = cleanPart(parts.apartmentNo).replace(/\//g, '');
  const number = building && apartment ? `${building}/${apartment}` : building || apartment;
  const streetLine = clean(`${clean(parts.street)} ${number}`);
  return [cleanPart(parts.city), cleanPart(parts.postalCode), streetLine].filter(Boolean).join(', ');
}

function splitStreetLine(line: string): Pick<AddressParts, 'street' | 'buildingNo' | 'apartmentNo'> {
  const match = STREET_AND_NUMBER.exec(line);
  if (!match) return { street: line, buildingNo: '', apartmentNo: '' };
  return { street: match[1], buildingNo: match[2], apartmentNo: match[3] ?? '' };
}

/**
 * Splits a stored address back into form fields. Reads the canonical form written by
 * composeAddress and the older "street no, postal city" form. Anything else lands whole in
 * `street`, so composeAddress gives back the same text and nothing is lost on save.
 */
export function parseAddress(address: string): AddressParts {
  const text = clean(address);
  if (!text) return { ...EMPTY_ADDRESS_PARTS };

  const legacy = LEGACY_POLISH.exec(text);
  if (legacy && /\d/u.test(legacy[1])) {
    return { ...EMPTY_ADDRESS_PARTS, city: legacy[3].trim(), postalCode: legacy[2], ...splitStreetLine(legacy[1]) };
  }

  const parts = text.split(',').map((part) => part.trim());
  if (parts.some((part) => part === '') || parts.length > 3) {
    return { ...EMPTY_ADDRESS_PARTS, street: text };
  }

  const result: AddressParts = { ...EMPTY_ADDRESS_PARTS };
  let rest = parts;
  // City: a leading part without digits; a lone digit-free part is taken as the city too.
  if (rest.length > 1 && !/\d/u.test(rest[0])) {
    result.city = rest[0];
    rest = rest.slice(1);
  } else if (rest.length === 1 && !/\d/u.test(rest[0])) {
    return { ...result, city: rest[0] };
  }
  if (rest.length > 0 && POSTAL_CODE.test(rest[0])) {
    result.postalCode = rest[0];
    rest = rest.slice(1);
  }
  if (rest.length > 1) return { ...EMPTY_ADDRESS_PARTS, street: text };
  return rest.length === 1 ? { ...result, ...splitStreetLine(rest[0]) } : result;
}
