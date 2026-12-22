"use client";

import { allCountries, type Region } from "country-region-data";
import { Fragment, useState } from "react";
import { addressFields, countries, type Address, type AddressKind } from "@/lib/shop/model";
import { AddressPhoneField } from "./AddressPhoneField";
import { AddressSelect } from "./AddressSelect";

const regionsByCountry = new Map<string, Region[]>(allCountries.map(([, code, regions]) => [code, regions]));
const noRegion = { value: "", label: "No state or province" };

export function AddressFields({ type, name, address, supportedCountries, disabled, embedded = false }: {
  type: AddressKind;
  name?: string;
  address?: Address;
  supportedCountries?: string[];
  disabled?: boolean;
  embedded?: boolean;
}) {
  const label = type === "billing" ? "Billing address" : "Shipping address";
  const options = supportedCountries ? countries.filter(({ code }) => supportedCountries.includes(code)) : countries;
  const [country, setCountry] = useState(options.some(({ code }) => code === address?.country) ? address?.country ?? "" : "");
  const [region, setRegion] = useState(country ? address?.region ?? "" : "");
  const regions = regionsByCountry.get(country) ?? [];
  const regionOptions = regions.map(([label, code]) => ({ value: label, label, code }));
  const savedRegion = address?.country === country ? address.region : undefined;
  const matchingRegion = region && regionOptions.find(({ label, code }) => label.toLowerCase() === region.toLowerCase() || code?.toLowerCase() === region.toLowerCase());
  if (savedRegion && !regionOptions.some(({ label, code }) => label.toLowerCase() === savedRegion.toLowerCase() || code?.toLowerCase() === savedRegion.toLowerCase())) {
    regionOptions.push({ value: savedRegion, label: savedRegion, code: "" });
  }

  return (
    <fieldset className={embedded ? "address-fields" : "shop-panel address-fields"} hidden={disabled} disabled={disabled} aria-label={label}>
      {!embedded && <h2>{label}</h2>}
      <div className="address-grid">
        {addressFields.map((field) => {
          const id = `${type}-${field.key}`;
          if (field.key === "region") return (
            <Fragment key={field.key}>
              <AddressSelect id={`${type}-country`} label="Country" placeholder="Select country" searchLabel="Search countries"
                value={country} options={options.map(({ code, name: label }) => ({ value: code, label, code }))} onChange={(value) => {
                  if (value === country) return;
                  setCountry(value);
                  setRegion("");
                }} />
              {country && !regions.length ? (
                <div className="field">
                  <label htmlFor={id}>{field.label}<span> (optional)</span></label>
                  <input id={id} name={id} key={country} value={region} onChange={(event) => setRegion(event.target.value)}
                    maxLength={field.max} autoComplete={`${type} ${field.autoComplete}`} />
                </div>
              ) : (
                <AddressSelect key={country} id={id} label={field.label} placeholder={country ? "Select state or province" : "Select a country first"}
                  searchLabel="Search states or provinces" optional disabled={!country} options={[noRegion, ...regionOptions]}
                  value={matchingRegion ? matchingRegion.value : region} onChange={setRegion} />
              )}
            </Fragment>
          );
          if (field.key === "phone") return (
            <AddressPhoneField key={field.key} id={id} country={country} initial={address?.phone} autoComplete={`${type} ${field.autoComplete}`} />
          );
          const initial = address?.[field.key] ?? (field.key === "name" ? name : undefined);
          return (
            <div key={field.key} className={`field address-${field.key}`}>
              <label htmlFor={id}>{field.label}{!field.required && <span> (optional)</span>}</label>
              <input id={id} name={id} required={field.required} maxLength={field.max}
                type="text" autoComplete={`${type} ${field.autoComplete}`} defaultValue={initial} />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
