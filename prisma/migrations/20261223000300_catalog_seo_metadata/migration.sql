ALTER TABLE "Category"
    ADD COLUMN "metaTitle" TEXT,
    ADD COLUMN "metaDescription" TEXT,
    ADD COLUMN "metaKeywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "Product"
    ADD COLUMN "metaTitle" TEXT,
    ADD COLUMN "metaDescription" TEXT,
    ADD COLUMN "metaKeywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
