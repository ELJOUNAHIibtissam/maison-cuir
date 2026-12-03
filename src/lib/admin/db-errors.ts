import type { PostgrestError } from "@supabase/supabase-js";
import type { FieldErrors } from "./schemas";

type Failure = { ok: false; message: string; fieldErrors?: FieldErrors };

const UNIQUE_FIELDS: Record<string, [field: string, message: string]> = {
  products_slug_key: ["slug", "Ce slug est déjà utilisé par un autre produit"],
  products_sku_key: ["sku", "Cette référence est déjà utilisée par un autre produit"],
  product_variants_sku_key: ["variants", "Une référence de variante est déjà utilisée ailleurs"],
  product_variants_unique_combo_idx: ["variants", "Deux variantes ont la même couleur et la même taille"],
  categories_slug_key: ["slug", "Ce slug est déjà utilisé par une autre catégorie"],
};

/** Turns a Postgres / PostgREST error into a message the admin can act on. */
export function dbFailure(error: Pick<PostgrestError, "code" | "message" | "details">): Failure {
  const text = `${error.message} ${error.details ?? ""}`;

  if (error.code === "23505") {
    const match = Object.entries(UNIQUE_FIELDS).find(([constraint]) => text.includes(constraint));
    if (match) {
      const [, [field, message]] = match;
      return { ok: false, message, fieldErrors: { [field]: message } };
    }
    return { ok: false, message: "Une valeur unique est déjà utilisée." };
  }
  if (error.code === "23503") {
    return { ok: false, message: "Cet élément est encore utilisé (par exemple une catégorie qui contient des produits)." };
  }
  if (error.code === "23514") {
    return { ok: false, message: "Une valeur a été refusée par la base de données. Vérifiez les champs du formulaire." };
  }
  if (error.code === "42501") {
    return { ok: false, message: "Action refusée : droits administrateur requis." };
  }
  if (error.code === "P0002") {
    return { ok: false, message: "Élément introuvable : il a peut-être été supprimé." };
  }
  console.error("[admin] Erreur base de données", error);
  return { ok: false, message: "Une erreur inattendue est survenue. Réessayez dans un instant." };
}

export const unauthorizedFailure: Failure = {
  ok: false,
  message: "Votre session a expiré ou vous n'avez pas les droits administrateur. Reconnectez-vous.",
};
