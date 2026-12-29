"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { saveCategory } from "../actions";

type Category = {
  id: string;
  name: string;
  description: string;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  position: number;
  active: boolean;
  image: string | null;
  imageFileName: string | null;
  revision: string;
};

function makeSlug(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100).replace(/-$/, "");
}

export function CategoryEditor({ category }: { category: Category | null }) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState<string>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadedImage, setUploadedImage] = useState<{ url: string; fileName: string } | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  async function uploadCategoryImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploadedImage(null);
    setRemoveImage(false);
    if (file.size > 3_000_000) {
      setUploadError("Keep the category image under 3 MB.");
      return;
    }
    setUploading(true);
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/admintech/categories/upload", { method: "POST", body: data });
      const result: { url?: string; error?: string } = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error ?? "Cloudinary upload failed. Try again.");
      setUploadedImage({ url: result.url, fileName: file.name.slice(0, 200) });
      setError("");
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : "Cloudinary upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  function clearUpload() {
    setUploadedImage(null);
    setUploadError("");
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (uploading) {
      setError("Wait for the category image upload to finish before saving.");
      return;
    }
    if (uploadError) {
      setError("Upload the category image successfully or clear the selection before saving.");
      return;
    }
    if (!category && !uploadedImage) {
      setError("Upload a category image to Cloudinary before saving.");
      return;
    }
    const data = new FormData(event.currentTarget);
    setError("");
    setSaving(true);
    try {
      const result = await saveCategory(category?.id ?? null, data);
      if ("error" in result) {
        setError(result.error ?? "Couldn’t save the category.");
        setSaving(false);
      } else {
        router.push("/admintech/categories");
        router.refresh();
      }
    } catch {
      setError("Couldn’t save the category. Try again.");
      setSaving(false);
    }
  }

  return <>
    <header className="admin-heading">
      <div>
        <Link href="/admintech/categories" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> All categories</Link>
        <h1>{category ? "Edit category" : "Create category"}</h1>
      </div>
      {category?.active && <Link className="button button--outline" href={`/products?category=${encodeURIComponent(category.id)}`}>View in store</Link>}
    </header>
    <form className="admin-editor" onSubmit={submit}>
      <input type="hidden" name="revision" value={category?.revision ?? ""} />
      <input type="hidden" name="imageUrl" value={uploadedImage?.url ?? ""} />
      <input type="hidden" name="imageFileName" value={uploadedImage?.fileName ?? ""} />
      <section className="shop-panel">
        <h2>Category information</h2>
        <div className="admin-grid">
          <div className="field"><label htmlFor="category-name">Name</label>
            <input id="category-name" name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required /></div>
          <div className="field"><label htmlFor="category-slug">URL slug</label>
            <input id="category-slug" name="slug" value={category?.id ?? slug ?? makeSlug(name)}
              onChange={(event) => setSlug(event.target.value)} maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" readOnly={!!category} required />
            {category && <p className="shop-note">The URL slug stays fixed so existing product links continue to work.</p>}</div>
          <div className="field admin-full"><label htmlFor="category-description">Short description</label>
            <textarea id="category-description" name="description" rows={3} maxLength={300} defaultValue={category?.description} required /></div>
          <div className="field"><label htmlFor="category-position">Display order</label>
            <input id="category-position" name="position" type="number" min="0" max="9999" defaultValue={category?.position ?? 0} required /></div>
        </div>
        <div className="admin-flags"><label><input type="checkbox" name="published" defaultChecked={category?.active ?? true} /> Publish to storefront</label></div>
      </section>
      <section className="shop-panel">
        <h2>Search appearance</h2>
        <p className="shop-note">Optional. Blank fields use the category name and short description.</p>
        <div className="admin-grid">
          <div className="field admin-full"><label htmlFor="category-meta-title">Meta title</label>
            <input id="category-meta-title" name="metaTitle" maxLength={120} defaultValue={category?.metaTitle ?? ""} /></div>
          <div className="field admin-full"><label htmlFor="category-meta-description">Meta description</label>
            <textarea id="category-meta-description" name="metaDescription" rows={3} maxLength={320} defaultValue={category?.metaDescription ?? ""} /></div>
          <div className="field admin-full"><label htmlFor="category-meta-keywords">Meta keywords</label>
            <textarea id="category-meta-keywords" name="metaKeywords" rows={2} maxLength={1200}
              placeholder="veterinary wipes, clinic cleaning, pet care" defaultValue={category?.metaKeywords.join(", ") ?? ""} />
            <p className="shop-note">Separate keywords with commas or new lines. Up to 20 keywords.</p></div>
        </div>
      </section>
      <section className="shop-panel">
        <h2>Category image</h2>
        <p className="shop-note">Upload a JPEG, PNG, or WebP image to Cloudinary first (up to 3 MB). Its URL will be saved with the category.</p>
        {(uploadedImage || category) && <div className="admin-category-preview">
          <span className="admin-category-preview-image"><CatalogImage src={uploadedImage?.url ?? (removeImage ? null : category?.image)} alt={category?.name ?? name} width={180} height={130} /></span>
          <span>{uploadedImage?.fileName ?? (removeImage ? "Image will be removed" : category?.image ? category.imageFileName ?? "Current image" : "No image uploaded")}</span>
        </div>}
        <div className="field"><label htmlFor="category-image">{category ? "Replace image" : "Upload image"}</label>
          <input id="category-image" ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading || saving} onChange={uploadCategoryImage} />
          {uploading && <p className="shop-note" role="status">Uploading to Cloudinary…</p>}
          {uploadError && <p className="field-error" role="alert">{uploadError}</p>}
          {uploadedImage && <p className="shop-note">Uploaded to Cloudinary. The URL below will be saved with the category.</p>}
          {(uploadedImage || uploadError) && <button type="button" className="text-link" onClick={clearUpload}>Clear upload</button>}
        </div>
        {uploadedImage && <div className="field"><label htmlFor="category-image-url">Cloudinary image URL</label>
          <input id="category-image-url" type="url" value={uploadedImage.url} readOnly onFocus={(event) => event.currentTarget.select()} /></div>}
        {category?.image && <label className="admin-inline"><input type="checkbox" name="removeImage" checked={removeImage} onChange={(event) => {
          setRemoveImage(event.target.checked);
          if (event.target.checked) clearUpload();
        }} /> Remove current image</label>}
      </section>
      <div className="shop-panel admin-save">
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="button button--primary" type="submit" disabled={saving || uploading}>
          {uploading ? <><Spinner /> Uploading image…</> : saving ? <><Spinner /> Saving…</> : <><Save size={17} aria-hidden="true" /> Save category</>}
        </button>
      </div>
    </form>
  </>;
}
