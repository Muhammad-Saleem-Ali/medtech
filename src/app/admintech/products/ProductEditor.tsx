"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { getAdminProduct } from "@/lib/admin/products";
import { starterProductImageUrl } from "@/data/products";
import { Spinner } from "@/components/ui/LoadingStatus";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { saveProduct } from "../actions";

type Product = Awaited<ReturnType<typeof getAdminProduct>>;
type UploadedImage = { url: string; publicId: string; width?: number; height?: number };
type Variant = {
  key: string;
  slug?: string;
  name?: string;
  sku?: string | null;
  unitCents?: number | null;
  regularCents?: number | null;
  summary?: string;
  description?: string;
  position: number;
  imageName?: string;
  imageId?: string;
  imageUrl?: string;
  removePhoto?: boolean;
  removedImageUrl?: string;
};

function dollars(cents?: number | null) {
  return cents == null ? "" : (cents / 100).toFixed(2);
}

function makeSlug(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/, "");
}

function imageUrls(value: string) {
  return new Set(value.split(/\r?\n/).map((url) => url.trim()).filter(Boolean));
}

function PriceFields({ priceName, actualName, priceCents, regularCents }: {
  priceName: string;
  actualName: string;
  priceCents?: number | null;
  regularCents?: number | null;
}) {
  const [selling, setSelling] = useState(dollars(priceCents));
  const [actual, setActual] = useState(dollars(regularCents));
  const [discount, setDiscount] = useState(regularCents && priceCents && regularCents > priceCents
    ? String(Math.round((1 - priceCents / regularCents) * 10000) / 100) : "");

  return <>
    <div className="field"><label htmlFor={priceName}>Price (USD)</label>
      <input id={priceName} name={priceName} type="number" min="0.01" max="100000" step="0.01" value={selling} required
        onChange={(event) => {
          const value = event.target.value;
          setSelling(value);
          setDiscount(actual && value && Number(actual) >= Number(value)
            ? String(Math.round((1 - Number(value) / Number(actual)) * 10000) / 100) : "");
        }} />
      <p className="shop-note">A selling price is required.</p>
    </div>
    <div className="field"><label htmlFor={actualName}>Actual price (USD)</label>
      <input id={actualName} name={actualName} type="number" min="0.01" max="100000" step="0.01" value={actual}
        onChange={(event) => {
          const value = event.target.value;
          setActual(value);
          setDiscount(value && selling && Number(value) >= Number(selling)
            ? String(Math.round((1 - Number(selling) / Number(value)) * 10000) / 100) : "");
        }} />
      <p className="shop-note">Original price before discount.</p>
    </div>
    <div className="field"><label htmlFor={`${priceName}-discount`}>Discount (%)</label>
      <input id={`${priceName}-discount`} type="number" min="0" max="99.99" step="0.01" value={discount}
        onChange={(event) => {
          const value = event.target.value;
          setDiscount(value);
          if (actual && value && Number(value) >= 0 && Number(value) < 100) {
            setSelling((Math.round(Number(actual) * (1 - Number(value) / 100) * 100) / 100).toFixed(2));
          }
        }} />
      <p className="shop-note">Entering a discount calculates the selling price.</p>
    </div>
  </>;
}

export function ProductEditor({ categories, product }: {
  categories: { id: string; name: string }[];
  product: Product;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [customSlug, setCustomSlug] = useState<string>();
  const [hasVariants, setHasVariants] = useState(product?.hasVariants ?? false);
  const [photoUrls, setPhotoUrls] = useState("");
  const [photoUrlError, setPhotoUrlError] = useState("");
  const [cloudinaryUploading, setCloudinaryUploading] = useState(false);
  const [cloudinaryError, setCloudinaryError] = useState<string | null>(null);
  const [cloudinaryResults, setCloudinaryResults] = useState<UploadedImage[]>([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  async function handleCloudinaryUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCloudinaryUploading(true);
    setCloudinaryError(null);
    setCopiedUrl(null);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "medtech/products");

      const response = await fetch("/admintech/products/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setCloudinaryError(data.error ?? "Cloudinary upload failed.");
        return;
      }
      setCloudinaryResults((current) => [data, ...current.filter(({ url }) => url !== data.url)]);
      if (photoUrlError === "Wait for the image upload to finish before saving.") setPhotoUrlError("");
    } catch {
      setCloudinaryError("Cloudinary upload failed.");
    } finally {
      setCloudinaryUploading(false);
    }
  }
  const [variants, setVariants] = useState<Variant[]>(() => product?.variants.map((variant) => ({
    ...variant, key: variant.slug, imageName: variant.images[0]?.fileName, imageId: variant.images[0]?.id,
    imageUrl: variant.images[0]?.url ?? "",
  })) ?? []);
  const [uploadingVariant, setUploadingVariant] = useState<string | null>(null);
  const [variantUploadError, setVariantUploadError] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function showError(message: string) {
    setError(message);
    const field = message.toLowerCase().includes("specification") ? document.getElementById("product-specs") : null;
    (field ?? document.querySelector(".admin-save .field-error"))?.scrollIntoView({ behavior: "smooth", block: "center" });
    field?.focus();
  }

  function showPhotoUrlError(message: string) {
    setError("");
    setPhotoUrlError(message);
    const field = document.getElementById("product-photos");
    field?.focus();
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function uploadVariantPhoto(key: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setVariantUploadError((current) => ({ ...current, [key]: "" }));
    if (file.size > 3_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setVariantUploadError((current) => ({ ...current, [key]: "Choose a JPEG, PNG, or WebP image under 3 MB." }));
      return;
    }
    setUploadingVariant(key);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "medtech/products/variants");
      const response = await fetch("/admintech/products/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || typeof result.url !== "string") throw new Error(result.error ?? "Cloudinary upload failed.");
      setVariants((current) => current.map((variant) => variant.key === key ? { ...variant, imageUrl: result.url, imageName: file.name, removePhoto: false } : variant));
    } catch (cause) {
      setVariantUploadError((current) => ({ ...current, [key]: cause instanceof Error ? cause.message : "Cloudinary upload failed." }));
    } finally {
      setUploadingVariant(null);
      event.target.value = "";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (cloudinaryUploading) {
      showPhotoUrlError("Wait for the image upload to finish before saving.");
      return;
    }
    if (uploadingVariant) {
      showError("Wait for the variant photo upload to finish before saving.");
      return;
    }
    if (Object.values(variantUploadError).some(Boolean)) {
      showError("Resolve the variant photo upload error before saving.");
      return;
    }
    const enteredUrls = imageUrls(photoUrls);
    if (cloudinaryResults.some(({ url }) => !enteredUrls.has(url))) {
      showPhotoUrlError("Add every uploaded image URL to Product image URLs before saving.");
      return;
    }
    setPhotoUrlError("");
    const data = new FormData(event.currentTarget);
    const photoBytes = [...data.values()].reduce((sum, value) => sum + (value instanceof File ? value.size : 0), 0);
    if (photoBytes > 3_000_000) {
      showError("Keep new uploads under 3 MB per save.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const result = await saveProduct(product?.slug ?? null, data);
      if ("error" in result) {
        showError(result.error ?? "Couldn’t save the product.");
        setSaving(false);
      } else {
        router.push("/admintech");
        router.refresh();
      }
    } catch {
      showError("Couldn’t save the product. Try again.");
      setSaving(false);
    }
  }

  return (
    <>
      <header className="admin-heading">
        <div>
          <Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> All products</Link>
          <h1>{product ? "Edit product" : "Create product"}</h1>
        </div>
        {product?.active && <Link className="button button--outline" href={`/products/${product.slug}`}>View in store</Link>}
      </header>
      <form className="admin-editor" onSubmit={submit}>
        <input type="hidden" name="revision" value={product?.revision ?? ""} />
        <section className="shop-panel">
          <h2>Basic information</h2>
          <div className="admin-grid">
            <div className="field"><label htmlFor="product-name">Product name</label>
              <input id="product-name" name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={160} required /></div>
            <div className="field"><label htmlFor="product-category">Category</label>
              <select id="product-category" name="category" defaultValue={product?.categoryId ?? ""} required>
                <option value="" disabled>Select a category</option>
                {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select></div>
            <div className="field"><label htmlFor="product-slug">URL slug</label>
              <input id="product-slug" name="slug" value={product?.slug ?? customSlug ?? makeSlug(name)}
                onChange={(event) => setCustomSlug(event.target.value)} maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" readOnly={!!product} required /></div>
            <div className="field"><label htmlFor="product-sku">SKU</label>
              <input id="product-sku" name="sku" defaultValue={product?.sku ?? ""} maxLength={80} required /></div>
            <div className="field"><label htmlFor="product-type">Product type</label>
              <select id="product-type" name="type" value={hasVariants ? "variants" : "simple"} onChange={(event) => setHasVariants(event.target.value === "variants")}>
                <option value="simple">Simple product</option><option value="variants">Product with variants</option>
              </select></div>
            <div className="field"><label htmlFor="product-position">Position</label>
              <input id="product-position" name="position" type="number" min={0} max={9999} defaultValue={product?.position ?? 0} required /></div>
            {!hasVariants && <PriceFields priceName="price" actualName="actualPrice"
              priceCents={product?.unitCents} regularCents={product?.regularCents} />}
          </div>
          <div className="admin-flags">
            <label><input type="checkbox" name="surgicalSet" defaultChecked={product?.surgicalSet} /> Product set</label>
            <label><input type="checkbox" name="promotional" defaultChecked={product?.promotional} /> Promotion</label>
            <label><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Feature on homepage</label>
            <label><input type="checkbox" name="hotSelling" defaultChecked={product?.hotSelling} /> Hot selling on homepage (maximum three)</label>
          </div>
        </section>

        <section className="shop-panel">
          <h2>Product details</h2>
          <div className="admin-grid">
            <div className="field admin-full"><label htmlFor="product-summary">Short description</label>
              <textarea id="product-summary" name="summary" rows={2} maxLength={400} defaultValue={product?.summary} required /></div>
            <div className="field admin-full"><label htmlFor="product-description">Full description</label>
              <textarea id="product-description" name="description" rows={5} maxLength={12000} defaultValue={product?.description} required /></div>
            <div className="field"><label htmlFor="product-features">Key features</label>
              <textarea id="product-features" name="features" placeholder="One feature per line" maxLength={3500} defaultValue={product?.features.join("\n")} /></div>
            <div className="field"><label htmlFor="product-specs">Specifications</label>
              <textarea id="product-specs" name="specifications" placeholder="Material: Stainless steel" maxLength={4500}
                aria-describedby="product-specs-help" defaultValue={product?.specifications.map(([label, value]) => `${label}: ${value}`).join("\n")} />
              <p className="shop-note" id="product-specs-help">Optional. Add one detail per line. Use Material: Stainless steel for a labeled detail.</p>
              {error.toLowerCase().includes("specification") && <p className="field-error" role="alert">{error}</p>}
            </div>
          </div>
        </section>

        <section className="shop-panel">
          <h2>Search appearance</h2>
          <p className="shop-note">Optional. Blank fields use the product name and short description.</p>
          <div className="admin-grid">
            <div className="field admin-full"><label htmlFor="product-meta-title">Meta title</label>
              <input id="product-meta-title" name="metaTitle" maxLength={120} defaultValue={product?.metaTitle ?? ""} /></div>
            <div className="field admin-full"><label htmlFor="product-meta-description">Meta description</label>
              <textarea id="product-meta-description" name="metaDescription" rows={3} maxLength={320} defaultValue={product?.metaDescription ?? ""} /></div>
            <div className="field admin-full"><label htmlFor="product-meta-keywords">Meta keywords</label>
              <textarea id="product-meta-keywords" name="metaKeywords" rows={2} maxLength={1200}
                placeholder="veterinary gloves, exam gloves, clinic supplies" defaultValue={product?.metaKeywords.join(", ") ?? ""} />
              <p className="shop-note">Separate keywords with commas or new lines. Up to 20 keywords.</p></div>
          </div>
        </section>

        <section className="shop-panel">
          <h2>Photos and files</h2>
          {!!product?.images.length && <div className="admin-photo-list">
            {product.images.map(({ id, fileName }, index) => (
              <div key={id}>
                <div className="admin-photo-thumb"><CatalogImage src={`/admintech/images/${id}`} alt="" width={64} height={56} compact /></div>
                <span>{fileName}</span>
                <label><input type="radio" name="cover" value={id} defaultChecked={index === 0} /> Cover photo</label>
                <label><input type="checkbox" name="removePhoto" value={id} /> Remove</label>
              </div>
            ))}
            <label><input type="radio" name="cover" value="new" /> Use the first new photo as cover</label>
          </div>}
          {product && !product.images.length && <div className="admin-category-preview">
            <span className="admin-category-preview-image"><CatalogImage src={starterProductImageUrl(product.slug)} alt={product.name} width={180} height={130} /></span>
            <span>{starterProductImageUrl(product.slug) ? "Built-in product image. Upload a photo to replace it on the storefront." : "Upload a photo to replace the placeholder on the storefront."}</span>
          </div>}
          <div className="admin-grid">
            <div className="field admin-full">
              <label htmlFor="cloudinary-photo">Upload image to Cloudinary</label>
              <input
                id="cloudinary-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={cloudinaryUploading}
                onChange={handleCloudinaryUpload}
              />
              {cloudinaryUploading && <p className="shop-note">Uploading to Cloudinary...</p>}
              {cloudinaryError && <p className="form-error" role="alert">{cloudinaryError}</p>}
              {cloudinaryResults.map((uploaded) => (
                <div key={uploaded.url} className="admin-photo-list" style={{ marginTop: "0.5rem", flexDirection: "column", alignItems: "stretch", gap: "0.5rem" }}>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input
                      type="text"
                      readOnly
                      value={uploaded.url}
                      aria-label="Cloudinary image URL"
                      onClick={(e) => e.currentTarget.select()}
                    />
                    <button
                      type="button"
                      className="button button--outline"
                      onClick={() => {
                        navigator.clipboard.writeText(uploaded.url);
                        setCopiedUrl(uploaded.url);
                      }}
                    >
                      {copiedUrl === uploaded.url ? "Copied" : "Copy URL"}
                    </button>
                    <button
                      type="button"
                      className="button button--outline"
                      onClick={() => {
                        const next = imageUrls(photoUrls).has(uploaded.url) ? photoUrls : photoUrls.trim() ? `${photoUrls.trim()}\n${uploaded.url}` : uploaded.url;
                        setPhotoUrls(next);
                        const enteredUrls = imageUrls(next);
                        if (cloudinaryResults.every(({ url }) => enteredUrls.has(url))) setPhotoUrlError("");
                      }}
                    >
                      {imageUrls(photoUrls).has(uploaded.url) ? "Added to URLs" : "Add to URLs"}
                    </button>
                  </div>
                  <p className="shop-note">Public ID: {uploaded.publicId}</p>
                </div>
              ))}
            </div>
            <div className="field admin-full"><label htmlFor="product-photos">Product image URLs</label>
              <textarea
                id="product-photos"
                name="photoUrls"
                placeholder="One HTTPS image URL per line (e.g. from Cloudinary)"
                maxLength={4500}
                value={photoUrls}
                aria-invalid={!!photoUrlError}
                aria-describedby={photoUrlError ? "product-photos-help product-photos-error" : "product-photos-help"}
                onChange={(event) => {
                  const next = event.target.value;
                  setPhotoUrls(next);
                  const enteredUrls = imageUrls(next);
                  if (cloudinaryResults.every(({ url }) => enteredUrls.has(url))) setPhotoUrlError("");
                }}
              />
              <p className="shop-note" id="product-photos-help">Up to 8 gallery photo URLs (JPEG, PNG, or WebP). Paste Cloudinary URLs here, one per line.</p>
              {photoUrlError && <p className="field-error" id="product-photos-error" role="alert">{photoUrlError}</p>}</div>
            <div className="field"><label htmlFor="product-videos">Video links</label>
              <textarea id="product-videos" name="videoLinks" placeholder="One HTTPS link per line" maxLength={4500} defaultValue={product?.videoLinks.join("\n")} /></div>
            <div className="field"><label htmlFor="product-documents">PDF and document links</label>
              <textarea id="product-documents" name="documentLinks" placeholder="One HTTPS link per line" maxLength={4500} defaultValue={product?.documentLinks.join("\n")} /></div>
          </div>
        </section>

        {hasVariants && <section className="shop-panel">
          <div className="admin-section-heading">
            <h2>Variants</h2>
            <button className="button button--outline" type="button" disabled={variants.length >= 12}
              onClick={() => setVariants([...variants, { key: crypto.randomUUID(), position: variants.length }])}>
              <Plus size={17} aria-hidden="true" /> Add variant
            </button>
          </div>
          {!variants.length && <p className="shop-note">Add at least one variant with its own SKU.</p>}
          {variants.map((variant, index) => (
            <fieldset className="admin-variant" key={variant.key}>
              <legend>Variant {index + 1}</legend>
              <input type="hidden" name="variantRow" value={variant.key} />
              <input type="hidden" name={`id-${variant.key}`} value={variant.slug ?? ""} />
              <div className="admin-grid">
                <div className="field"><label htmlFor={`name-${variant.key}`}>Name</label>
                  <input id={`name-${variant.key}`} name={`name-${variant.key}`} defaultValue={variant.name} maxLength={160} required /></div>
                <div className="field"><label htmlFor={`sku-${variant.key}`}>SKU</label>
                  <input id={`sku-${variant.key}`} name={`sku-${variant.key}`} defaultValue={variant.sku ?? ""} maxLength={80} required /></div>
                <div className="field admin-full"><label htmlFor={`summary-${variant.key}`}>Short description</label>
                  <textarea id={`summary-${variant.key}`} name={`summary-${variant.key}`} rows={2} maxLength={400} defaultValue={variant.summary ?? ""} />
                  <p className="shop-note">Leave blank to use the main product short description.</p></div>
                <div className="field admin-full"><label htmlFor={`description-${variant.key}`}>Full description</label>
                  <textarea id={`description-${variant.key}`} name={`description-${variant.key}`} rows={4} maxLength={12000} defaultValue={variant.description ?? ""} />
                  <p className="shop-note">Leave blank to use the main product description.</p></div>
                <PriceFields priceName={`price-${variant.key}`} actualName={`actual-price-${variant.key}`}
                  priceCents={variant.unitCents} regularCents={variant.regularCents} />
                <div className="field"><label htmlFor={`position-${variant.key}`}>Position</label>
                  <input id={`position-${variant.key}`} name={`position-${variant.key}`} type="number" min={0} max={9999} defaultValue={variant.position} required /></div>
                <div className="field admin-full"><label htmlFor={`photo-${variant.key}`}>Upload variant photo to Cloudinary</label>
                  <input id={`photo-${variant.key}`} type="file" accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingVariant !== null} onChange={(event) => uploadVariantPhoto(variant.key, event)} />
                  <input type="hidden" name={`photo-url-${variant.key}`} value={variant.imageUrl ?? ""} />
                  {uploadingVariant === variant.key && <p className="shop-note">Uploading to Cloudinary…</p>}
                  {variantUploadError[variant.key] && <p className="field-error" role="alert">{variantUploadError[variant.key]}</p>}
                  {variant.imageUrl && <p className="shop-note">Cloudinary URL saved with this variant: {variant.imageUrl}</p>}
                  <div className="admin-photo-list">
                    <div className="admin-photo-thumb"><CatalogImage src={variant.removePhoto ? null : variant.imageUrl || (variant.imageId ? `/admintech/images/${variant.imageId}` : null)} alt="" width={64} height={56} compact /></div>
                    {(variant.imageId || variant.imageUrl || variant.removePhoto) && <label className="admin-inline"><input type="checkbox" name={`remove-photo-${variant.key}`} checked={!!variant.removePhoto}
                      onChange={(event) => setVariants((current) => current.map((item) => item.key === variant.key ? {
                        ...item, removePhoto: event.target.checked,
                        removedImageUrl: event.target.checked ? item.imageUrl : "",
                        imageUrl: event.target.checked ? "" : item.removedImageUrl ?? "",
                      } : item))} /> Remove {variant.imageName || "photo"}</label>}
                  </div></div>
              </div>
              <button className="text-link" type="button" onClick={() => setVariants(variants.filter(({ key }) => key !== variant.key))}>
                <Trash2 size={16} aria-hidden="true" /> Remove variant
              </button>
            </fieldset>
          ))}
        </section>}

        <div className="shop-panel admin-save">
          {error && !error.toLowerCase().includes("specification") && <p className="field-error" role="alert">{error}</p>}
          <div className="admin-section-heading">
            <label><input type="checkbox" name="published" defaultChecked={product?.active ?? true} /> Publish to storefront</label>
            <button className="button button--primary" type="submit" disabled={saving}>
              {saving ? <><Spinner /> Saving…</> : <><Save size={17} aria-hidden="true" /> Save product</>}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
