"use client";

import { createClient } from "@/lib/supabase/client";
import { CATALOG_BUCKET } from "@/lib/supabase/env";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, catalogPublicUrl, type CatalogFolder } from "./storage";

const EXTENSIONS: Record<(typeof ACCEPTED_IMAGE_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Returns an error message, or null when the file can be uploaded. */
export function validateImageFile(file: File) {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return `« ${file.name} » : format non pris en charge (JPG, PNG, WebP ou AVIF).`;
  if (file.size > MAX_IMAGE_BYTES) return `« ${file.name} » dépasse 5 Mo.`;
  return null;
}

/**
 * Uploads straight from the browser to Supabase Storage with the admin's own
 * session. Storage policies reject the upload unless the user is an admin.
 */
export async function uploadCatalogImage(file: File, folder: CatalogFolder) {
  const error = validateImageFile(file);
  if (error) throw new Error(error);

  const ext = EXTENSIONS[file.type as keyof typeof EXTENSIONS];
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await createClient()
    .storage.from(CATALOG_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });

  if (uploadError) throw new Error(`Échec de l'envoi de « ${file.name} » : ${uploadError.message}`);
  return { path, url: catalogPublicUrl(path) };
}

/** Removes a file uploaded during this editing session that was discarded before saving. */
export async function discardCatalogImage(path: string) {
  await createClient().storage.from(CATALOG_BUCKET).remove([path]);
}
