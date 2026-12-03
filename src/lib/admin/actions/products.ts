"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/dal";
import { CATALOG_TAG } from "@/lib/products";
import { CATALOG_BUCKET } from "@/lib/supabase/env";
import type { ProductStatus } from "@/lib/supabase/database.types";
import { productSchema, toFieldErrors, type ActionResult, type ProductInput } from "../schemas";
import { catalogPublicUrl, isCatalogPath } from "../storage";
import { dbFailure, unauthorizedFailure } from "../db-errors";

const idSchema = z.string().uuid();

async function adminOrNull() {
  try {
    return await assertAdmin();
  } catch {
    return null;
  }
}

/** Best effort: a leftover file is harmless, a failed save is not. */
async function removeFiles(supabase: Awaited<ReturnType<typeof assertAdmin>>["supabase"], paths: string[]) {
  const safe = paths.filter((p) => isCatalogPath(p));
  if (!safe.length) return;
  const { error } = await supabase.storage.from(CATALOG_BUCKET).remove(safe);
  if (error) console.error("[admin] Suppression de fichiers impossible", error.message, safe);
}

export async function saveProduct(input: ProductInput): Promise<ActionResult<{ id: string }>> {
  const ctx = await adminOrNull();
  if (!ctx) return unauthorizedFailure;

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Certains champs sont invalides.", fieldErrors: toFieldErrors(parsed.error) };
  }
  const { variants, images, specifications, ...product } = parsed.data;

  // Never trust image URLs from the browser: uploaded files must live in our
  // bucket's products/ folder and their URL is recomputed here.
  const safeImages = [];
  for (const img of images) {
    if (img.storage_path) {
      if (!isCatalogPath(img.storage_path, "products")) return { ok: false, message: "Chemin d'image invalide.", fieldErrors: { images: "Image invalide" } };
      safeImages.push({ ...img, image_url: catalogPublicUrl(img.storage_path) });
    } else if (img.id && img.image_url.startsWith("https://")) {
      safeImages.push(img); // existing external image (e.g. imported catalogue)
    } else {
      return { ok: false, message: "Image invalide.", fieldErrors: { images: "Image invalide" } };
    }
  }
  const primaryIndex = Math.max(0, safeImages.findIndex((i) => i.is_primary));
  const orderedImages = safeImages.map((img, i) => ({ ...img, is_primary: i === primaryIndex }));

  const { data, error } = await ctx.supabase.rpc("admin_save_product", {
    p_product: { ...product, specifications },
    p_variants: variants,
    p_images: orderedImages,
  });
  if (error) return dbFailure(error);

  const result = data?.[0];
  if (!result) return { ok: false, message: "Enregistrement non confirmé par la base de données." };

  await removeFiles(ctx.supabase, result.removed_paths ?? []);
  updateTag(CATALOG_TAG);
  return { ok: true, data: { id: result.product_id } };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const ctx = await adminOrNull();
  if (!ctx) return unauthorizedFailure;
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Identifiant invalide." };

  const { data: images, error: imagesError } = await ctx.supabase.from("product_images").select("storage_path").eq("product_id", id);
  if (imagesError) return dbFailure(imagesError);

  const { error, count } = await ctx.supabase.from("products").delete({ count: "exact" }).eq("id", id);
  if (error) return dbFailure(error);
  if (!count) return { ok: false, message: "Produit introuvable : il a peut-être déjà été supprimé." };

  await removeFiles(
    ctx.supabase,
    (images ?? []).map((i) => i.storage_path).filter((p): p is string => Boolean(p)),
  );
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function setProductStatus(id: string, status: ProductStatus): Promise<ActionResult> {
  const ctx = await adminOrNull();
  if (!ctx) return unauthorizedFailure;
  if (!idSchema.safeParse(id).success || !["draft", "active"].includes(status)) return { ok: false, message: "Requête invalide." };

  if (status === "active") {
    const { count } = await ctx.supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", id);
    if (!count) return { ok: false, message: "Ajoutez au moins une image avant de publier ce produit." };
  }

  const { error, count } = await ctx.supabase.from("products").update({ status }, { count: "exact" }).eq("id", id);
  if (error) return dbFailure(error);
  if (!count) return { ok: false, message: "Produit introuvable." };

  updateTag(CATALOG_TAG);
  return { ok: true };
}
