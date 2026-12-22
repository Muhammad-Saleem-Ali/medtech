import { countryName, type Address } from "@/lib/shop/model";

export function OrderAddress({ title, address, email }: { title: string; address: Address; email?: string }) {
  return (
    <section className="shop-panel order-address">
      <h2>{title}</h2>
      <AddressDetails address={address} email={email} />
    </section>
  );
}

export function AddressDetails({ address, email }: { address: Address; email?: string }) {
  return (
    <address className="address-details">
      <strong>{address.name}</strong>
      {address.company && <span>{address.company}</span>}
      <span>{address.line1}</span>
      {address.line2 && <span>{address.line2}</span>}
      <span>{[address.city, [address.region, address.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
      <span>{countryName(address.country)}</span>
      <span className="order-address-contact">{address.phone}</span>
      {email && <span>{email}</span>}
    </address>
  );
}
