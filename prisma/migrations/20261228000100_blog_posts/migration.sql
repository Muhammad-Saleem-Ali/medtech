CREATE TABLE "BlogPost" (
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "author" TEXT NOT NULL DEFAULT 'Vetora Team',
    "coverImagePath" TEXT,
    "coverImageFileName" TEXT,
    "coverImageMimeType" TEXT,
    "coverImageContent" BYTEA,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("slug")
);

CREATE INDEX "BlogPost_published_publishedAt_idx" ON "BlogPost"("published", "publishedAt" DESC);

INSERT INTO "BlogPost" (
    "slug", "title", "excerpt", "body", "topic", "author", "coverImagePath",
    "published", "publishedAt", "createdAt", "updatedAt"
) VALUES
(
    'a-simpler-way-to-stock-everyday-veterinary-essentials',
    'A simpler way to stock everyday veterinary essentials',
    'A practical approach to grouping, reviewing, and replenishing the supplies your team reaches for every day.',
    $$A well-organized supply area makes daily work easier. When frequently used items have a clear place and a simple restocking routine, your team can find what it needs without interrupting care.

## Start with the work your team does every day

Think about your practice in a few broad groups: hygiene, examination, protective wear, and patient comfort. This gives you a useful way to review products such as wipes, gloves, gowns, wraps, and mats without relying on one long, hard-to-scan list.

For each group, note the items you use often, the sizes or variants you keep, and where they belong. Keep the product names and supplier details close to your stock list so reordering is straightforward.

## Make product information easy to find

A short inventory note can include the product name, size, material, and any other details your team checks before choosing it. Link that note to the full product page when specifications or options need a closer look.

## Review and adjust regularly

Choose a simple review rhythm that works for your practice. Look for items that run low, products that are rarely used, and places where several similar options are creating confusion. A small adjustment to your list can make the next busy day easier.

Explore the Vetora catalog by category to compare everyday essentials and find the options that fit your team.$$,
    'Clinic planning', 'Vetora Team', '/images/banners/wipes.png', true,
    TIMESTAMP '2026-12-26 09:00:00', TIMESTAMP '2026-12-26 09:00:00', TIMESTAMP '2026-12-26 09:00:00'
),
(
    'how-to-compare-examination-glove-options',
    'How to compare examination glove options for your team',
    'A few useful questions can help your practice compare glove sizes, materials, and everyday supply needs.',
    $$Examination gloves are a regular part of many veterinary workflows, but teams may need different sizes and product options. A clear comparison makes it easier to choose what belongs on your supply list.

## Begin with fit and everyday use

List the sizes your team uses and check how the available options are described by the supplier. Fit matters for comfortable, practical use, so it helps to let staff compare options before settling on a routine order.

Consider where gloves are used in your practice and whether one product suits every task. Keep the product specifications available so your team can check material, packaging, and other details for each option.

## Compare the details that affect restocking

Box quantity, available sizes, and storage space can make a difference to how you order. Record the exact product and size on your stock list, then review how quickly each option is used. This avoids treating every glove box as interchangeable.

## Keep the choice easy to revisit

As your team or workflow changes, revisit the list. A good supply plan is easy to update and easy for a colleague to understand. If a product description leaves a question unanswered, ask the supplier for clarification before ordering.

Browse Vetora's glove category to review available options and product information in one place.$$,
    'Product guides', 'Vetora Team', '/images/banners/gloves.png', true,
    TIMESTAMP '2026-12-22 09:00:00', TIMESTAMP '2026-12-22 09:00:00', TIMESTAMP '2026-12-22 09:00:00'
),
(
    'keeping-reusable-textiles-organized-in-your-practice',
    'Keeping reusable textiles organized in your practice',
    'Simple ways to keep wraps, mats, and other reusable supplies easy to identify and ready for the right workflow.',
    $$Reusable textiles often serve different jobs around a veterinary practice. A little structure can help your team find the right item, follow its product instructions, and keep the supply area tidy.

## Give each item a clear place

Group items by their intended use rather than by appearance alone. Pack wraps, patient mats, and drapes may look similar on a shelf, but their product details and roles are different. Labels or shelf dividers can help keep them easy to identify.

Keep size information visible where it matters. If your practice uses several sizes, a clear label can save time when the team is preparing a space or gathering supplies.

## Keep care instructions with product details

The supplier's instructions should guide how each reusable item is handled. Store a link or a printed note with the product name, material, and care information so staff can check it when needed. Avoid relying on memory for products that look alike.

## Review the collection as it changes

As items are added or replaced, update your list and remove outdated labels. A quick shelf review can reveal gaps, duplicates, or supplies that no longer match the current workflow.

Explore Vetora's reusable options and review each product page for the details relevant to your practice.$$,
    'Clinic organization', 'Vetora Team', '/images/categories/vet-mats.webp', true,
    TIMESTAMP '2026-12-18 09:00:00', TIMESTAMP '2026-12-18 09:00:00', TIMESTAMP '2026-12-18 09:00:00'
);
