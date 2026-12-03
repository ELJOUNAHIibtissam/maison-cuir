"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/dal";
import { CATALOG_TAG } from "@/lib/products";
import { CATALOG_BUCKET } from "@/lib/supabase/env";
import { categorySchema, toFieldErrors, type ActionResult, type CategoryInput } from "../schemas";
import { catalogPublicUrl, isCatalogPath } from "../storage";
import { dbFailure, unauthorizedFailure } from "../db-errors";

async function adminOrNull() {
  try {
    return await assertAdmin();
  } catch {
    return null;
  }
}

export async function saveCategory(input: CategoryInput): Promise<ActionResult<{ id: string }>> {
  const ctx = await adminOrNull();
  if (!ctx) return unauthorizedFailure;
  const { supabase } = ctx;

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Certains champs sont invalides.", fieldErrors: toFieldErrors(parsed.error) };
  const { id, ...values } = parsed.data;

  // Image: uploaded files must be ours; the public URL is recomputed server-side.
  if (values.image_path) {
    if (!isCatalogPath(values.image_path, "categories")) return { ok: false, message: "Image invalide." };
    values.image_url = catalogPublicUrl(values.image_path);
  } else if (values.image_url && !values.image_url.startsWith("https://")) {
    return { ok: false, message: "Image invalide." };
  }

  let previousImagePath: string | null = null;

  if (id) {
    // A category cannot be its own ancestor.
    if (values.parent_id) {
      const { data: all, error } = await supabase.from("categories").select("id, parent_id");
      if (error) return dbFailure(error);
      const parentOf = new Map((all ?? []).map((c) => [c.id, c.parent_id]));
      for (let cursor: string | null | undefined = values.parent_id, guard = 0; cursor && guard < 50; guard++) {
        if (cursor === id) {
          const message = "Une catégorie ne peut pas être placée sous elle-même ou sous l'une de ses sous-catégories.";
          return { ok: false, message, fieldErrors: { parent_id: message } };
        }
        cursor = parentOf.get(cursor);
      }
    }

    const { data: existing, error: readError } = await supabase.from("categories").select("image_path").eq("id", id).maybeSingle();
    if (readError) return dbFailure(readError);
    if (!existing) return { ok: false, message: "Catégorie introuvable." };
    previousImagePath = existing.image_path;

    const { error } = await supabase.from("categories").update(values).eq("id", id);
    if (error) return dbFailure(error);
  }

  const savedId = id ?? (await insertCategory(supabase, values));
  if (typeof savedId !== "string") return savedId;

  if (previousImagePath && previousImagePath !== values.image_path && isCatalogPath(previousImagePath)) {
    const { error } = await supabase.storage.from(CATALOG_BUCKET).remove([previousImagePath]);
    if (error) console.error("[admin] Ancienne image non supprimée", error.message);
  }

  updateTag(CATALOG_TAG);
  return { ok: true, data: { id: savedId } };
}

async function insertCategory(
  supabase: Awaited<ReturnType<typeof assertAdmin>>["supabase"],
  values: Omit<z.output<typeof categorySchema>, "id">,
) {
  const { data, error } = await supabase.from("categories").insert(values).select("id").single();
  if (error) return dbFailure(error);
  return data.id;
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const ctx = await adminOrNull();
  if (!ctx) return unauthorizedFailure;
  const { supabase } = ctx;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Identifiant invalide." };

  const { count: productCount, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);
  if (countError) return dbFailure(countError);
  if (productCount) {
    return {
      ok: false,
      message: `Cette catégorie contient ${productCount} produit${productCount > 1 ? "s" : ""}. Déplacez-les ou supprimez-les d'abord.`,
    };
  }

  const { data: existing } = await supabase.from("categories").select("image_path").eq("id", id).maybeSingle();
  const { error, count } = await supabase.from("categories").delete({ count: "exact" }).eq("id", id);
  if (error) return dbFailure(error);
  if (!count) return { ok: false, message: "Catégorie introuvable." };

  if (existing?.image_path && isCatalogPath(existing.image_path)) {
    await supabase.storage.from(CATALOG_BUCKET).remove([existing.image_path]);
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}
