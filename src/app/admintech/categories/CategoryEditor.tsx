"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const image = data.get("image");
    if (image instanceof File && image.size > 3_000_000) {
      setError("Keep the category image under 3 MB.");
      return;
    }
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
        <p className="shop-note">The image appears on the homepage category card. JPEG, PNG or WebP, up to 3 MB.</p>
        {category && <div className="admin-category-preview">
          <span className="admin-category-preview-image"><CatalogImage src={category.image} alt={category.name} width={180} height={130} /></span>
          <span>{category.image ? category.imageFileName ?? "Current image" : "No image uploaded"}</span>
        </div>}
        <div className="field"><label htmlFor="category-image">{category ? "Replace image" : "Upload image"}</label>
          <input id="category-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!category} /></div>
        {category?.image && <label className="admin-inline"><input type="checkbox" name="removeImage" /> Remove current image</label>}
      </section>
      <div className="shop-panel admin-save">
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="button button--primary" type="submit" disabled={saving}>
          {saving ? <><Spinner /> Saving…</> : <><Save size={17} aria-hidden="true" /> Save category</>}
        </button>
      </div>
    </form>
  </>;
}
