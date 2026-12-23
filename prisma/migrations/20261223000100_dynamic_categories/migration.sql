ALTER TABLE "Category"
    ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "imagePath" TEXT,
    ADD COLUMN "imageFileName" TEXT,
    ADD COLUMN "imageMimeType" TEXT,
    ADD COLUMN "imageContent" BYTEA,
    ADD COLUMN "updatedAt" TIMESTAMP(3);

INSERT INTO "Category" ("id", "name", "description", "position", "imagePath") VALUES
    ('wipes', 'Wipes', 'Everyday wipes for quick cleanup around the clinic.', 0, '/images/categories/wipes.webp'),
    ('gloves', 'Gloves', 'Practical protection for exams and daily care.', 1, '/images/categories/gloves.webp'),
    ('surgical-gowns', 'Gowns', 'Explore gowns for treatment and clinical settings.', 2, '/images/products/barrier-surgeon-gown.webp'),
    ('vet-mats', 'Vet Mats', 'Padded surfaces for exam and recovery spaces.', 3, '/images/categories/vet-mats.webp'),
    ('towels', 'Towels', 'Soft, absorbent towels for everyday clinic use.', 4, '/images/categories/towels.webp')
ON CONFLICT ("id") DO UPDATE SET
    "imagePath" = COALESCE("Category"."imagePath", EXCLUDED."imagePath"),
    "position" = EXCLUDED."position";
