UPDATE "Product" SET "hotSelling" = false WHERE "hotSelling" = true;

INSERT INTO "Product" (
  "slug", "name", "categoryId", "summary", "description", "features", "specifications",
  "position", "managed", "active", "sku", "hotSelling"
) VALUES
(
  'barrier-surgeon-gown', 'Surgeon Gown (Barrier)', 'surgical-gowns',
  'A breathable, fluid-repellent gown designed for repeat use.',
  'A lightweight reusable surgical gown made from breathable barrier fabric. The supplier lists it as autoclavable and rated for up to 75 uses when maintained according to its instructions.',
  ARRAY['Breathable, fluid-repellent fabric', 'Reusable and autoclavable', 'Level 2 barrier rating, per supplier'],
  '[["Sizes","Large and extra large"],["Fabric","Polyester with carbon-fiber threading"],["Service life","Up to 75 uses, per supplier"]]'::jsonb,
  1, true, true, 'VET-GOWN-BARRIER', true
),
(
  '24x24-barrier-pack-wrap', '24x24 Barrier Pack Wrap', 'pack-wraps',
  'A reusable two-ply instrument wrap with contrasting edges.',
  'A 24-inch square, two-ply barrier wrap for instrument packs. The liquid-repellent fabric is reusable, and the two-tone edging helps teams identify the size.',
  ARRAY['Two-ply construction', 'Liquid-repellent fabric', 'Contrast stitching for size identification'],
  '[["Dimensions","24 × 24 in"],["Construction","Two-ply barrier fabric"],["Service life","Up to 75 uses, per supplier"]]'::jsonb,
  8, true, true, 'VET-WRAP-24X24', true
),
(
  'patient-drape-lg', 'Patient Drape LG', 'drapes',
  'A large reusable patient drape with a rectangular opening.',
  'A large, fluid-repellent patient drape with a rectangular fenestration. The supplier lists this textile as reusable and autoclavable.',
  ARRAY['Rectangular fenestration', 'Fluid-repellent fabric', 'Reusable and autoclavable'],
  '[["Dimensions","40 × 48 in"],["Fenestration","2½ × 9 in"],["Size","Large"]]'::jsonb,
  9, true, true, 'VET-DRAPE-LG', true
)
ON CONFLICT ("slug") DO UPDATE SET
  "managed" = true,
  "active" = true,
  "hotSelling" = true,
  "sku" = COALESCE("Product"."sku", EXCLUDED."sku");
