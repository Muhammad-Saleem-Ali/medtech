"use client";

import { useState } from "react";
import PhoneInput, { isSupportedCountry, parsePhoneNumber, type Country, type Value } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import "react-phone-number-input/style.css";

function savedPhone(value: string | undefined, country: Country | undefined): Value | undefined {
  const digits = value?.replace(/\D/g, "");
  if (!digits) return;

  const international = parsePhoneNumber(`+${digits}`);
  if (international?.isPossible()) return international.number;

  // Older addresses may have stored the national number without its calling code.
  return parsePhoneNumber(digits, country)?.number ?? `+${digits}` as Value;
}

export function AddressPhoneField({ id, country, initial, autoComplete }: {
  id: string;
  country: string;
  initial?: string;
  autoComplete: string;
}) {
  const defaultCountry = isSupportedCountry(country) ? country as Country : undefined;
  const [phone, setPhone] = useState<Value | undefined>(() => savedPhone(initial, defaultCountry));

  return (
    <div className="field">
      <label htmlFor={id}>Phone</label>
      <PhoneInput id={id} className="address-phone" flags={flags} defaultCountry={defaultCountry}
        international countryCallingCodeEditable={false} countrySelectProps={{ "aria-label": "Phone country code" }}
        value={phone} onChange={setPhone} autoComplete={autoComplete} inputMode="tel" required />
      <input type="hidden" name={id} value={phone?.replace(/\D/g, "") ?? ""} />
    </div>
  );
}
