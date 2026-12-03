'use client';

import { useId, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { composeAddress, parseAddress, type AddressParts } from '@/lib/clientAddress';

type Props = {
  /** The stored single-string address. */
  value: string;
  onChange: (address: string) => void;
  inputClassName: string;
  /** Visible labels above the inputs (calculator); without it the labels are placeholders (admin). */
  labelClassName?: string;
};

type FieldSpec = { key: keyof AddressParts; autoComplete: string; span: string };

// Entry order requested: city, postal code, street, number / apartment.
const FIELDS: readonly FieldSpec[] = [
  { key: 'city', autoComplete: 'address-level2', span: 'col-span-2 sm:col-span-3' },
  { key: 'postalCode', autoComplete: 'postal-code', span: 'col-span-2 sm:col-span-2' },
  { key: 'street', autoComplete: 'address-line1', span: 'col-span-2 sm:col-span-3' },
  { key: 'buildingNo', autoComplete: 'off', span: 'col-span-1 sm:col-span-2' },
  { key: 'apartmentNo', autoComplete: 'off', span: 'col-span-1 sm:col-span-2' },
];

/**
 * Address as separate fields, emitted as one string (see lib/clientAddress.ts). The fields keep
 * their own state so half-typed input survives; a new `value` from outside (client picked from
 * suggestions, form reset, record loaded for editing) is parsed back into the fields.
 */
export default function AddressFields({ value, onChange, inputClassName, labelClassName }: Props) {
  const { t } = useLanguage();
  const idPrefix = useId();
  const [parts, setParts] = useState<AddressParts>(() => parseAddress(value));
  const [lastValue, setLastValue] = useState(value);

  // Adjusting state during render on an outside change: React's documented alternative to an effect.
  if (value !== lastValue) {
    setLastValue(value);
    setParts(parseAddress(value));
  }

  const handleChange = (key: keyof AddressParts, text: string) => {
    const next = { ...parts, [key]: text };
    const address = composeAddress(next);
    setParts(next);
    setLastValue(address);
    onChange(address);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-12 gap-3">
      {FIELDS.map(({ key, autoComplete, span }) => {
        const label = t.client[key];
        const id = `${idPrefix}-${key}`;
        return (
          <div key={key} className={`flex flex-col gap-1.5 ${span}`}>
            {labelClassName && (
              <label htmlFor={id} className={labelClassName}>{label}</label>
            )}
            <input
              id={id}
              type="text"
              autoComplete={autoComplete}
              value={parts[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={labelClassName ? undefined : label}
              aria-label={labelClassName ? undefined : label}
              className={inputClassName}
            />
          </div>
        );
      })}
    </div>
  );
}
