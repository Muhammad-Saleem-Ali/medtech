import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="section shell not-found">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>Browse the catalog to find a product or category.</p>
      <ButtonLink href="/products" arrow>Explore Products</ButtonLink>
    </section>
  );
}
