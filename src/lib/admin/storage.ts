import { CATALOG_BUCKET, supabaseEnv } from "@/lib/supabase/env";

export type CatalogFolder = "products" | "categories";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const PATH_PATTERN = /^(products|categories)\/[a-z0-9-]{8,64}\.(jpg|jpeg|png|webp|avif)$/;

/** True for object paths this app creates (folder/uuid.ext) — anything else is rejected server-side. */
export function isCatalogPath(path: string, folder?: CatalogFolder) {
  return PATH_PATTERN.test(path) && (!folder || path.startsWith(`${folder}/`));
}

/** Public URL of an object in the catalogue bucket (computed, never trusted from the client). */
export function catalogPublicUrl(path: string) {
  const { url } = supabaseEnv();
  return `${url.replace(/\/$/, "")}/storage/v1/object/public/${CATALOG_BUCKET}/${path}`;
}
