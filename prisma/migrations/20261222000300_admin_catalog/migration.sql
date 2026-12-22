CREATE TABLE "AdminSession" (
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("tokenHash")
);

ALTER TABLE "Product"
    ADD COLUMN "managed" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "sku" TEXT,
    ADD COLUMN "surgicalSet" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "promotional" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "hasVariants" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "parentSlug" TEXT,
    ADD COLUMN "videoLinks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "documentLinks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "updatedAt" TIMESTAMP(3);

CREATE TABLE "ProductImage" (
    "id" UUID NOT NULL,
    "productSlug" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE INDEX "Product_parentSlug_idx" ON "Product"("parentSlug");
CREATE INDEX "ProductImage_productSlug_position_idx" ON "ProductImage"("productSlug", "position");
ALTER TABLE "Product" ADD CONSTRAINT "Product_parentSlug_fkey" FOREIGN KEY ("parentSlug") REFERENCES "Product"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productSlug_fkey" FOREIGN KEY ("productSlug") REFERENCES "Product"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
