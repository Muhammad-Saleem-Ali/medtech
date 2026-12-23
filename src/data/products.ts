export type CatalogVariant = {
  slug: string;
  name: string;
  sku: string | null;
  unitCents: number | null;
  regularCents: number | null;
  images: string[];
};

export type CatalogProduct = CatalogVariant & {
  category: string;
  categoryName: string;
  summary: string;
  description: string;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  features: string[];
  specifications: [label: string, value: string][];
  featured: boolean;
  surgicalSet: boolean;
  promotional: boolean;
  hasVariants: boolean;
  variants: CatalogVariant[];
  videoLinks: string[];
  documentLinks: string[];
};

export function productImageUrl(id: string) {
  return `/api/product-images/${id}`;
}

export function relatedProducts(product: CatalogProduct, products: CatalogProduct[]) {
  const others = products.filter((item) => item.slug !== product.slug);
  return [
    ...others.filter((item) => item.category === product.category),
    ...others.filter((item) => item.category !== product.category),
  ].slice(0, 4);
}
