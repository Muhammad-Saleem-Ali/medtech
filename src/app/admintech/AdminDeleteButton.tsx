"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { deleteAdminItem } from "./actions";

type Kind = "product" | "category" | "article";

export function AdminDeleteButton({ kind, id, name, relatedCount = 0 }: {
  kind: Kind;
  id: string;
  name: string;
  relatedCount?: number;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const blocked = kind === "category" && relatedCount > 0;

  async function confirmDelete() {
    if (pending || blocked) return;
    setPending(true);
    setError("");
    try {
      const result = await deleteAdminItem(kind, id);
      if (result.error) {
        setError(result.error);
      } else {
        dialog.current?.close();
        router.refresh();
      }
    } catch {
      setError("Couldn’t delete this item. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <button className="admin-delete-trigger" type="button" aria-label={`Delete ${kind} ${name}`} title={`Delete ${name}`}
      onClick={() => { setError(""); dialog.current?.showModal(); }}>
      <Trash2 size={17} aria-hidden="true" />
    </button>
    <dialog ref={dialog} className="admin-delete-dialog" aria-labelledby={titleId}
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClick={(event) => { if (event.target === event.currentTarget && !pending) event.currentTarget.close(); }}>
      <h2 id={titleId}>Delete {kind}?</h2>
      <p><strong>{name}</strong> will be removed from the store. This cannot be undone.</p>
      {kind === "product" && <p>Its variants and current cart entries will also be removed. Past orders remain available.</p>}
      <p className="shop-note">Previously uploaded Cloudinary files remain in your media account.</p>
      {blocked && <p className="field-error">This category contains {relatedCount} {relatedCount === 1 ? "product" : "products"}. Move or delete them first.</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="admin-delete-actions">
        <button className="button button--outline" type="button" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="button admin-delete-confirm" type="button" disabled={pending || blocked} onClick={confirmDelete}>
          {pending ? <><Spinner /> Deleting…</> : `Delete ${kind}`}
        </button>
      </div>
    </dialog>
  </>;
}
