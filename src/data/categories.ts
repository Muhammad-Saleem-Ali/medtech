import { Box, Layers, PackageCheck, Shirt } from "lucide-react";

export const categories = [
  { id: "surgical-gowns", name: "Gowns", icon: Shirt, description: "Protective wear for treatment and clinical spaces." },
  { id: "pack-wraps", name: "Pack Wraps", icon: Layers, description: "Reusable wraps for clinic supplies." },
  { id: "drapes", name: "Drapes", icon: PackageCheck, description: "Reusable fenestrated patient drapes." },
  { id: "sterilization-trays", name: "Sterilization Trays", icon: Box, description: "Perforated trays for supply organization." },
] as const;

export type CatalogCategory = {
  id: string;
  name: string;
  description: string;
  image?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string[];
};

export function categoryIcon(id: string) {
  return categories.find((category) => category.id === id)?.icon ?? Box;
}

export function categoryHref(id: string) {
  return `/products?category=${encodeURIComponent(id)}`;
}
