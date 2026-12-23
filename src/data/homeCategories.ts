import { categoryHref, type CatalogCategory } from "./categories";

// Homepage merchandising stays fixed even when the catalog contents change.
export const homeCategories = [
  {
    id: "wipes",
    name: "Wipes",
    description: "Everyday wipes for quick cleanup around the clinic.",
    headline: "Ready for every quick cleanup.",
    highlights: ["For everyday clinic cleanups", "A practical supply to keep close by"],
    image: "/images/categories/wipes.webp",
    imageAlt: "A neat stack of white and sage cleaning wipes",
  },
  {
    id: "gloves",
    name: "Gloves",
    description: "Practical protection for exams and daily care.",
    headline: "The essentials for hands-on care.",
    highlights: ["For examinations and routine care", "An everyday clinic essential"],
    image: "/images/categories/gloves.webp",
    imageAlt: "A pair of blue nitrile examination gloves",
  },
  {
    id: "surgical-gowns",
    name: "Gowns",
    description: "Explore gowns for treatment and clinical settings.",
    headline: "Coverage for the work ahead.",
    highlights: ["For treatment and clinical settings", "Comfortable coverage for busy teams"],
    image: "/images/products/barrier-surgeon-gown.webp",
    imageAlt: "A teal veterinary gown",
  },
  {
    id: "vet-mats",
    name: "Vet Mats",
    description: "Padded surfaces for exam and recovery spaces.",
    headline: "Comfort starts at the table.",
    highlights: ["Padded patient surfaces", "For exam and recovery spaces"],
    image: "/images/categories/vet-mats.webp",
    imageAlt: "Folded padded veterinary mats with a paw-print pattern",
  },
  {
    id: "towels",
    name: "Towels",
    description: "Soft, absorbent towels for everyday clinic use.",
    headline: "Everyday essentials, always close by.",
    highlights: ["Soft and absorbent", "For everyday clinic use"],
    image: "/images/categories/towels.webp",
    imageAlt: "A stack of white and gray cotton towels",
  },
] as const;

export function homeCategoryHref(id: string) {
  return categoryHref(id);
}

const hiddenInstrumentCategories = new Set(["surgical-instruments", "dental-instruments", "instrument-packs"]);

export function visibleCatalogCategories(categories: CatalogCategory[]): CatalogCategory[] {
  const featuredIds = new Set<string>(homeCategories.map(({ id }) => id));
  return [
    ...homeCategories.map(({ id, name, description }) => ({ id, name, description })),
    ...categories.filter(({ id }) => !featuredIds.has(id) && !hiddenInstrumentCategories.has(id)),
  ];
}
