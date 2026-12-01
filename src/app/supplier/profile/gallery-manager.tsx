"use client";

import { useActionState } from "react";
import { addGalleryImagesAction, deleteGalleryImageAction } from "@/app/actions/supplier";
import { ConfirmButton, FormMessage, SubmitButton } from "@/components/form";

export function GalleryManager({ images }: { images: { id: string; url: string; caption: string | null }[] }) {
  const [state, action] = useActionState(addGalleryImagesAction, undefined);
  return (
    <div className="space-y-4">
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img) => (
            <li key={img.id} className="card overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.caption ?? ""} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="truncate text-xs text-ink-600">{img.caption ?? "—"}</span>
                <form action={deleteGalleryImageAction}>
                  <input type="hidden" name="imageId" value={img.id} />
                  <ConfirmButton message="Delete this image?" className="btn-ghost btn-sm text-red-700">Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form action={action} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" key={state?.ok ? String(images.length) : "g"}>
        <div className="flex-1">
          <label htmlFor="g-images" className="label">Add photos</label>
          <input id="g-images" name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
          {state?.errors?.images && <p className="error">{state.errors.images}</p>}
        </div>
        <div className="flex-1">
          <label htmlFor="g-caption" className="label">Caption (optional)</label>
          <input id="g-caption" name="caption" className="input" maxLength={120} />
        </div>
        <SubmitButton className="btn-dark" pendingText="Uploading…">Upload</SubmitButton>
      </form>
      <FormMessage state={state} />
    </div>
  );
}
