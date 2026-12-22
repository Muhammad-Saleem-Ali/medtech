import { Box, Layers, PackageCheck, ScanLine, Scissors, Shirt, BriefcaseMedical } from "lucide-react";

export const categories = [
  { id: "surgical-instruments", name: "Surgical Instruments", icon: Scissors, description: "Scissors, forceps, retractors and needle holders." },
  { id: "dental-instruments", name: "Dental Instruments", icon: ScanLine, description: "Extraction forceps and veterinary dental kits." },
  { id: "surgical-gowns", name: "Surgical Gowns", icon: Shirt, description: "Reusable barrier wear for the operating room." },
  { id: "pack-wraps", name: "Pack Wraps", icon: Layers, description: "Two-ply wraps for instrument packs." },
  { id: "drapes", name: "Drapes", icon: PackageCheck, description: "Reusable fenestrated patient drapes." },
  { id: "instrument-packs", name: "Instrument Packs", icon: BriefcaseMedical, description: "Coordinated sets for veterinary procedures." },
  { id: "sterilization-trays", name: "Sterilization Trays", icon: Box, description: "Perforated trays for instrument organization." },
] as const;

export type CatalogCategory = { id: string; name: string; description: string };

export function categoryIcon(id: string) {
  return categories.find((category) => category.id === id)?.icon ?? Box;
}

export function categoryHref(id: string) {
  return `/products?category=${encodeURIComponent(id)}`;
}
