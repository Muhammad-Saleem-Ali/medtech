export type Product = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  features: string[];
  specifications: [label: string, value: string][];
  supplierPath?: string;
};

export type CatalogProduct = Product & { categoryName: string; featured: boolean; unitCents: number | null };

export const products: Product[] = [
  {
    slug: "metzenbaum-dissecting-scissors",
    name: "Metzenbaum Dissecting Scissors",
    category: "surgical-instruments",
    summary: "Fine-bladed scissors for delicate soft-tissue dissection.",
    description: "Metzenbaum scissors pair slender shanks with short blades for controlled dissection of delicate tissue. The supplier offers multiple sizes and blade shapes.",
    features: ["Fine blades for delicate tissue", "Ring handles", "Multiple lengths and blade angles"],
    specifications: [["Instrument", "Dissecting scissors"], ["Material", "German stainless steel"], ["Configuration", "Multiple sizes, shapes and types"]],
  },
  {
    slug: "barrier-surgeon-gown",
    name: "Surgeon Gown (Barrier)",
    category: "surgical-gowns",
    summary: "A breathable, fluid-repellent gown designed for repeat use.",
    description: "A lightweight reusable surgical gown made from breathable barrier fabric. The supplier lists it as autoclavable and rated for up to 75 uses when maintained according to its instructions.",
    features: ["Breathable, fluid-repellent fabric", "Reusable and autoclavable", "Level 2 barrier rating, per supplier"],
    specifications: [["Sizes", "Large and extra large"], ["Fabric", "Polyester with carbon-fiber threading"], ["Service life", "Up to 75 uses, per supplier"]],
  },
  {
    slug: "dental-extraction-kit",
    name: "Dental Extraction Kit",
    category: "dental-instruments",
    summary: "A coordinated twelve-instrument set for veterinary dentistry.",
    description: "This veterinary dental kit brings together extraction, tissue-handling and suturing instruments in one set, including straight and curved luxating elevators.",
    features: ["Straight and curved luxating elevators", "Apical forceps and a double-ended periosteal elevator", "Tungsten carbide Olsen-Hegar needle holder"],
    specifications: [["Set size", "12 instruments"], ["Luxating elevator widths", "3 mm and 5 mm"], ["Needle holder", "5½ in, serrated tungsten carbide"]],
  },
  {
    slug: "spay-pack-color-coated",
    name: "Canine/Feline Spay Pack – Color Coated",
    category: "instrument-packs",
    summary: "An eighteen-instrument set with color coding for easy identification.",
    description: "This coordinated pack brings together German-forged instruments for veterinary spay and neuter procedures. Color coating helps veterinary teams identify and organize the set.",
    features: ["Color-coded for identification", "German-forged instruments", "Includes a tungsten carbide Olsen Hegar needle holder"],
    specifications: [["Set size", "18 instruments"], ["Material", "German stainless steel"], ["Finish", "Color-coated"]],
  },
  {
    slug: "kelly-hemostatic-forceps",
    name: "Kelly Hemostatic Forceps",
    category: "surgical-instruments",
    summary: "Locking hemostats with a hinged design and ring handles.",
    description: "Kelly hemostats are hinged, locking forceps for clamping and holding blood vessels. Ring handles and a ratchet lock help hold the selected position.",
    features: ["Ratchet locking mechanism", "Hinged construction", "Finger-ring handles"],
    specifications: [["Instrument", "Hemostatic forceps"], ["Material", "German stainless steel"], ["Options", "Straight and curved patterns"]],
  },
  {
    slug: "gelpi-retractor",
    name: "Gelpi Retractor",
    category: "surgical-instruments",
    summary: "A self-retaining retractor with outward-hooked tips.",
    description: "The Gelpi Retractor has outward-hooked prongs and finger-ring handles. It is intended for holding tissue back during veterinary procedures, including work around joints.",
    features: ["Self-retaining design", "Outward-hooked prongs", "Finger-ring handles"],
    specifications: [["Instrument", "Self-retaining retractor"], ["Material", "German stainless steel"], ["Tip design", "Outward-hooked prongs"]],
  },
  {
    slug: "olsen-hegar-needle-holder",
    name: "Olsen Hegar Needle Holder",
    category: "surgical-instruments",
    summary: "A needle holder and suture scissors in one instrument.",
    description: "The Olsen Hegar combines a needle-holding jaw with scissor blades near the pivot, so the clinician can drive the needle and trim suture with the same instrument.",
    features: ["Integrated suture scissors", "Needle-holding jaws", "Multiple size and type options"],
    specifications: [["Instrument", "Combination needle holder and scissors"], ["Material", "German stainless steel"], ["Configuration", "Multiple sizes and types"]],
  },
  {
    slug: "atraumatic-dental-forceps",
    name: "Atraumatic Dental Extraction Forceps",
    category: "dental-instruments",
    summary: "Straight and curved extraction forceps with serrated jaws.",
    description: "These veterinary extraction forceps are offered in straight and curved patterns for upper and lower extractions. Long handles and serrated jaws help the clinician maintain a controlled grip.",
    features: ["Serrated jaws", "Self-opening mechanism", "Upper and lower extraction patterns"],
    specifications: [["Instrument", "Dental extraction forceps"], ["Material", "German stainless steel"], ["Options", "Straight upper and curved lower"]],
  },
  {
    slug: "24x24-barrier-pack-wrap",
    name: "24x24 Barrier Pack Wrap",
    category: "pack-wraps",
    summary: "A reusable two-ply instrument wrap with contrasting edges.",
    description: "A 24-inch square, two-ply barrier wrap for instrument packs. The liquid-repellent fabric is reusable, and the two-tone edging helps teams identify the size.",
    features: ["Two-ply construction", "Liquid-repellent fabric", "Contrast stitching for size identification"],
    specifications: [["Dimensions", "24 × 24 in"], ["Construction", "Two-ply barrier fabric"], ["Service life", "Up to 75 uses, per supplier"]],
    supplierPath: "/collections/2ply-pack-wraps",
  },
  {
    slug: "patient-drape-lg",
    name: "Patient Drape LG",
    category: "drapes",
    summary: "A large reusable patient drape with a rectangular opening.",
    description: "A large, fluid-repellent patient drape with a rectangular fenestration. The supplier lists this textile as reusable and autoclavable.",
    features: ["Rectangular fenestration", "Fluid-repellent fabric", "Reusable and autoclavable"],
    specifications: [["Dimensions", "40 × 48 in"], ["Fenestration", "2½ × 9 in"], ["Size", "Large"]],
    supplierPath: "/products/copy-of-patient-drape-lg",
  },
  {
    slug: "sterilization-trays-for-instruments",
    name: "Sterilization Trays for Instruments",
    category: "sterilization-trays",
    summary: "A perforated instrument tray with a lid and silicone finger mat.",
    description: "Designed to organize instruments during reprocessing and storage, this tray features a perforated base that permits steam circulation, a silicone finger mat and a fitted lid.",
    features: ["Perforated, slotted base", "Silicone finger mat", "Available in multiple sizes"],
    specifications: [["Components", "Tray, finger mat and lid"], ["Options", "Multiple sizes"], ["Compatibility", "Steam, gas plasma, dry heat, ETO and cold solutions, per supplier"]],
  },
];

export function productImage(product: Pick<Product, "slug">, detail = false) {
  return `/images/products/${product.slug}${detail ? "-detail" : ""}.webp`;
}

export function supplierHref(product: Product) {
  return `https://www.elitevetproducts.com${product.supplierPath ?? `/products/${product.slug}`}`;
}

export function relatedProducts(product: CatalogProduct, products: CatalogProduct[]) {
  const otherProducts = products.filter((item) => item.slug !== product.slug);
  const matching = otherProducts.filter((item) => item.category === product.category);
  const otherCategories = otherProducts.filter((item) => item.category !== product.category);
  return [...matching, ...otherCategories].slice(0, 4);
}
