# Vetora

A Next.js App Router store for veterinary care supplies, with an admin-managed catalog, product inquiries, customer accounts, and checkout by direct bank transfer.

## Run locally

Use Node.js 24 LTS or Node.js 22.13 or later in the 22.x series.

Create a development branch in Neon, then copy `.env.example` to `.env.local`. In Neon's Connect dialog, copy the pooled connection string into `DATABASE_URL` and the direct string into `DIRECT_URL`. Use the same database on both URLs. For local PostgreSQL, both variables can use the same connection string. Set `BETTER_AUTH_SECRET` to a private random value of at least 32 characters to enable accounts and demo checkout.

```bash
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000. Use `npm run lint`, `npm run typecheck`, and `npm run build` to check a release.

Prisma Migrate applies the checked-in schema and adds the existing five homepage categories with their current images. The seed inserts the remaining starter categories and preserves existing rows when rerun. The storefront starts with an empty product catalog until you publish products in the admin portal.

## Deployment settings

Copy `.env.example` to `.env.local` for local configuration or set the variables in your hosting environment.

- `SITE_URL` sets the public origin for sitemap entries and share images.
- `CONTACT_EMAIL` and `CONTACT_PHONE` populate the contact page and footer.
- `DATABASE_URL` should use Neon's pooled endpoint for app traffic. The app uses `sslmode=verify-full` for Neon hosts to verify the server certificate and hostname. `DIRECT_URL` is for migration and maintenance commands. Apply `npm run db:migrate` before starting the new release. To insert the starter categories, run `npm run db:seed`.
- Inquiries are saved in PostgreSQL. `INQUIRY_WEBHOOK_URL` optionally receives a copy by JSON POST, with `INQUIRY_WEBHOOK_TOKEN` as a bearer token when set. The payload contains `id`, `receivedAt`, `name`, `email`, `phone`, `subject`, and `message`. The form confirms receipt after the database write. The `Inquiry.delivery` field records webhook outcomes for follow-up.
- Catalog and journal reads are cached for five minutes to reduce database traffic. Admin saves and deletes expire the relevant cache immediately. Direct database edits can take up to five minutes to appear.

## Admin catalog

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local` for local development or in Vercel's production environment. Visit `/admintech` to sign in and manage products and categories. The admin sign-in is separate from customer accounts.

Open **Manage categories** to add or edit a category name, URL slug, short description, card image, display order, and published status. Slugs stay fixed after creation to preserve product links. Published categories appear in the navigation, product filters, and footer; those with images also appear on the homepage. New category images upload to Cloudinary, and PostgreSQL stores their URLs. Existing category records and product assignments are retained.

The category and product editors also have optional meta title, meta description, and meta keywords fields. These populate the page title, description, keywords, and social share text on category catalog URLs and product detail pages. When left blank, the storefront uses the category or product name and its existing short description. Separate up to 20 keywords with commas or new lines. Published category URLs are included in the sitemap.

Create a simple product or add variants with their own names, SKUs, prices, positions, and photos. Enter a selling price and optional original price. The discount field calculates the selling price from the original price, and the storefront shows the savings. Enter specifications one per line, with optional labels in `Label: Value` format. Upload up to eight JPEG, PNG, or WebP gallery photos, with up to 3 MB of new files per save. Uploaded photos go to Cloudinary; pasted HTTPS image URLs are saved as URLs. PostgreSQL stores no new photo bytes. Add HTTPS links for videos and documents. A blank price makes the product or variant inquiry-only.

To move images saved in older PostgreSQL rows, configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`, then run `npm run db:move-images` against the target database. The command uploads each image, saves its Cloudinary URL, and clears its binary column only after a successful upload. It can be rerun if interrupted. Legacy image routes remain available for databases that have not been migrated yet.

Set `DB_QUERY_STATS=1` only in local development to log per-minute query counts and timings by SQL fingerprint. Query parameters and credentials are never logged. This helps identify repeated queries without enabling production SQL logs.

The public store, carts, and checkout use products published by the admin portal. Previously seeded products remain in PostgreSQL for existing records.

## Catalog sources and imagery

[Euro Surg](https://eurosurgintl.com/) informed the sequence from featured categories through product listings and details, with company and quality pages and a direct inquiry route. [Elite Vet Products](https://www.elitevetproducts.com/) provided the selected product names and specifications. The supplier page for each entry is linked from its product detail page. The featured selection reflects catalog emphasis and product variety. Supplier sales rankings were unavailable.

The initial category records reuse the existing imagery under `public/images/categories/` and `public/images/products/`. Administrators can replace those images in the category editor. Product gallery images remain with their corresponding catalog entries.

## Checkout and accounts

Local development at `http://localhost:3000` opens a demo checkout once PostgreSQL and the auth secret are configured. Publish priced products through the admin portal, add them to the cart, and sign in or create an account to check out. Billing and shipping can use the same address or separate addresses. Demo orders display a reference and summary without asking for a payment. Set `STORE_DEMO_MAIL_PATH=.store/mail.jsonl` to test password recovery using links written to that local file.

The same demo checkout flow is available on deployed sites when a bank account override is incomplete. Orders are saved as demo orders and customers are told not to send payment. Accounts still require a configured database, a strong auth secret, and an HTTPS `BETTER_AUTH_URL` in production. At least one published product must have a price.

To preview a production build with demo data, set `STORE_DEMO_MODE=1` and `BETTER_AUTH_URL=http://localhost:3000` when starting the server. Use the configured origin in the browser. Demo mode is limited to loopback origins. Keep its accounts and orders on a development database or branch.

Guest and signed-in shoppers use a PostgreSQL cart linked to their browser by an HTTP-only cookie. A cart expires after 30 days. Checkout validates the stored cart and current prices, then records the order and empties the cart in one database transaction. Existing browser carts are imported on the first successful visit after the upgrade.

Passwords require at least eight characters. Customers can save a shipping address in My Account and choose to reuse it for billing. The address form offers searchable countries and subdivisions and formats phone numbers according to the selected flag. Customers can review their address or enter a separate billing address during checkout. Each order keeps its own address details.

For a live store, supply these server environment variables in addition to the website settings above.

- Set `STORE_DEMO_MODE=0`, `BETTER_AUTH_URL` to your HTTPS site origin, and `BETTER_AUTH_SECRET` to a private random secret of at least 32 characters.
- `RESEND_API_KEY` and `AUTH_FROM_EMAIL` are optional. Setting both requires email verification and enables password recovery. With either value missing, customers sign in with their email address and password, and password recovery is hidden.
- Set `Product.unitCents` to the live price in integer USD cents. For example, `6400` is USD 64.00. Leave it null for inquiry-only products. If set, the legacy `STORE_PRICES_JSON` variable supplies the whole live price list instead.
- Checkout accepts United States shipping addresses, adds a fixed $15 standard shipping charge, and adds no tax to new orders. Billing addresses can be in other countries.
- The MCB account details supplied for this site are used when all `STORE_BANK_*` values are empty. To override them, set `STORE_BANK_NAME`, `STORE_BANK_ACCOUNT_NAME`, and either `STORE_BANK_ACCOUNT_NUMBER` or `STORE_BANK_IBAN` together. Optional fields include routing, SWIFT/BIC, branch, and branch code. Verify the recipient and account details before enabling real payments.

Live checkout uses configured prices and transfer instructions. New and existing orders start with an **On hold** status. Customers can track status from My Account, and administrators can search orders and update statuses at `/admintech/orders`. Transfer receipts are reconciled outside the application using the order reference; an administrator marks payment received. The application does not initiate a bank transfer.

## Import existing records

After migrating the target database, run the import with the path to the old SQLite database, the local inquiry log, or both. Use the old `STORE_DB_PATH` and `INQUIRY_LOG_PATH` values if those paths were customized.

```bash
npm run db:import -- --sqlite .store/commerce.sqlite --inquiries .inquiries/received.jsonl
```

Run the import during cutover after writes to SQLite and the inquiry log have stopped. It preserves user IDs, credential hashes, order references, historical prices, and inquiry IDs. Customers sign in again and request fresh links for any outstanding password resets. Repeat runs with the same source records preserve existing rows.
