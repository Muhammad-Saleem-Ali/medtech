"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { saveBlogPost } from "../actions";

type Blog = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  topic: string;
  author: string;
  metaTitle: string | null;
  metaDescription: string | null;
  published: boolean;
  coverImage: string | null;
  coverImageFileName: string | null;
  revision: string;
};

function makeSlug(title: string) {
  return title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/, "");
}

export function BlogEditor({ post }: { post: Blog | null }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState<string>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadedCover, setUploadedCover] = useState<{ url: string; fileName: string } | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  async function uploadCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploadedCover(null);
    setRemoveCover(false);
    if (file.size > 3_000_000) {
      setUploadError("Keep the cover image under 3 MB.");
      return;
    }
    setUploading(true);
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/admintech/blogs/upload", { method: "POST", body: data });
      const result: { url?: string; error?: string } = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error ?? "Cloudinary upload failed. Try again.");
      setUploadedCover({ url: result.url, fileName: file.name.slice(0, 200) });
      setRemoveCover(false);
      setError("");
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : "Cloudinary upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  function clearUpload() {
    setUploadedCover(null);
    setUploadError("");
    if (coverInputRef.current) coverInputRef.current.value = "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (uploading) {
      setError("Wait for the cover image upload to finish before saving.");
      return;
    }
    if (uploadError) {
      setError("Upload the cover image successfully or clear the selection before saving.");
      return;
    }
    const data = new FormData(event.currentTarget);
    setError("");
    setSaving(true);
    try {
      const result = await saveBlogPost(post?.slug ?? null, data);
      if ("error" in result) {
        setError(result.error ?? "Couldn’t save the article.");
        setSaving(false);
      } else {
        router.push("/admintech/blogs");
        router.refresh();
      }
    } catch {
      setError("Couldn’t save the article. Try again.");
      setSaving(false);
    }
  }

  const coverPreview = uploadedCover?.url ?? (removeCover ? null : post?.coverImage);
  const coverFileName = uploadedCover?.fileName ?? post?.coverImageFileName;

  return <>
    <header className="admin-heading"><div><Link href="/admintech/blogs" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> All articles</Link>
      <h1>{post ? "Edit article" : "Create article"}</h1></div>
      {post?.published && <Link className="button button--outline" href={`/blog/${post.slug}`}>View article</Link>}
    </header>
    <form className="admin-editor" onSubmit={submit}>
      <input type="hidden" name="revision" value={post?.revision ?? ""} />
      <input type="hidden" name="coverImageUrl" value={uploadedCover?.url ?? ""} />
      <input type="hidden" name="coverImageFileName" value={uploadedCover?.fileName ?? ""} />
      <section className="shop-panel"><h2>Article information</h2><div className="admin-grid">
        <div className="field admin-full"><label htmlFor="blog-title">Title</label>
          <input id="blog-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={180} required /></div>
        <div className="field admin-full"><label htmlFor="blog-slug">URL slug</label>
          <input id="blog-slug" name="slug" value={post?.slug ?? slug ?? makeSlug(title)} onChange={(event) => setSlug(event.target.value)}
            maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" readOnly={!!post} required />
          {post && <p className="shop-note">The article URL stays fixed when you edit it.</p>}</div>
        <div className="field"><label htmlFor="blog-topic">Topic</label>
          <input id="blog-topic" name="topic" maxLength={60} defaultValue={post?.topic ?? ""} placeholder="Product guides" required /></div>
        <div className="field"><label htmlFor="blog-author">Author</label>
          <input id="blog-author" name="author" maxLength={100} defaultValue={post?.author ?? "Vetora Team"} required /></div>
        <div className="field admin-full"><label htmlFor="blog-excerpt">Short summary</label>
          <textarea id="blog-excerpt" name="excerpt" rows={3} maxLength={320} defaultValue={post?.excerpt ?? ""} required />
          <p className="shop-note">Shown on article cards and under the article title.</p></div>
        <div className="field admin-full"><label htmlFor="blog-body">Article content</label>
          <textarea id="blog-body" name="body" rows={16} maxLength={20_000} className="admin-blog-body" defaultValue={post?.body ?? ""} required />
          <p className="shop-note">Separate paragraphs with a blank line. Start a heading with ## followed by a space.</p></div>
      </div><div className="admin-flags"><label><input type="checkbox" name="published" defaultChecked={post?.published ?? true} /> Publish article</label></div></section>
      <section className="shop-panel"><h2>Cover image</h2><p className="shop-note">Upload a JPEG, PNG, or WebP image to Cloudinary first (up to 3 MB). Its URL will be saved with the article.</p>
        {coverPreview && <div className="admin-category-preview"><Image src={coverPreview} alt="" width={180} height={130} unoptimized className="admin-blog-cover" />
          <span>{coverFileName ?? "Current cover image"}</span></div>}
        <div className="field"><label htmlFor="blog-cover">{post ? "Replace cover image" : "Upload cover image"}</label>
          <input id="blog-cover" ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading || saving} onChange={uploadCover} />
          {uploading && <p className="shop-note" role="status">Uploading to Cloudinary…</p>}
          {uploadError && <p className="field-error" role="alert">{uploadError}</p>}
          {uploadedCover && <p className="shop-note">Uploaded to Cloudinary. The URL below will be saved with the article.</p>}
          {(uploadedCover || uploadError) && <button type="button" className="text-link" onClick={clearUpload}>Clear upload</button>}
        </div>
        {uploadedCover && <div className="field"><label htmlFor="blog-cover-url">Cloudinary image URL</label>
          <input id="blog-cover-url" type="url" value={uploadedCover.url} readOnly onFocus={(event) => event.currentTarget.select()} /></div>}
        {post?.coverImage && <label className="admin-inline"><input type="checkbox" name="removeCover" checked={removeCover} onChange={(event) => {
          setRemoveCover(event.target.checked);
          if (event.target.checked) clearUpload();
        }} /> Remove current cover</label>}
      </section>
      <section className="shop-panel"><h2>Search appearance</h2><p className="shop-note">Optional. Blank fields use the article title and summary.</p>
        <div className="admin-grid"><div className="field admin-full"><label htmlFor="blog-meta-title">Meta title</label>
          <input id="blog-meta-title" name="metaTitle" maxLength={120} defaultValue={post?.metaTitle ?? ""} /></div>
        <div className="field admin-full"><label htmlFor="blog-meta-description">Meta description</label>
          <textarea id="blog-meta-description" name="metaDescription" rows={3} maxLength={320} defaultValue={post?.metaDescription ?? ""} /></div></div></section>
      <div className="shop-panel admin-save">{error && <p className="field-error" role="alert">{error}</p>}
        <button className="button button--primary" type="submit" disabled={saving || uploading}>
          {uploading ? <><Spinner /> Uploading image…</> : saving ? <><Spinner /> Saving…</> : <><Save size={17} aria-hidden="true" /> Save article</>}</button></div>
    </form>
  </>;
}
