import { categoryHref, type CatalogCategory } from "./categories";

export function homeCategoryHref(id: string) {
  return categoryHref(id);
}

const hiddenInstrumentCategories = new Set(["surgical-instruments", "dental-instruments", "instrument-packs"]);

export function visibleCatalogCategories(categories: CatalogCategory[]): CatalogCategory[] {
  return categories.filter(({ id }) => !hiddenInstrumentCategories.has(id));
}
