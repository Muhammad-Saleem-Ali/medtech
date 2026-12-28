ALTER TABLE "Product" ADD COLUMN "hotSelling" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Product" SET "hotSelling" = true
WHERE "slug" IN (
  'test-product',
  'astm-level-3-disposable-face-masks-bay-blue-made-in-usa-200-masks-4-boxes',
  'vetmedcore-supplies-astm-level-3-disposable-face-masks-black-blue-packs'
);
