import "server-only";
import { requireAdmin } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import type { ProductStatus, Tables, Views } from "@/lib/supabase/database.types";

/**
 * Admin reads. Each one re-checks the admin role (DAL) and runs with the admin's
 * own session, so RLS also applies. No service_role key is involved.
 */
async function adminClient() {
  await requireAdmin();
  return createClient();
}

function fail(context: string, error: { message: string }): never {
  throw new Error(`${context} : ${error.message}`);
}

/* ——— Dashboard ——— */

export async function getDashboardData() {
  const supabase = await adminClient();
  const count = { count: "exact", head: true } as const;

  const [total, active, draft, categories, recent, updated, lowStock] = await Promise.all([
    supabase.from("products").select("id", count),
    supabase.from("products").select("id", count).eq("status", "active"),
    supabase.from("products").select("id", count).eq("status", "draft"),
    supabase.from("categories").select("id", count),
    supabase.from("product_summaries").select("*").order("created_at", { ascending: false }).limit(5),
    supabase.from("product_summaries").select("*").order("updated_at", { ascending: false }).limit(6),
    supabase
      .from("product_summaries")
      .select("*")
      .eq("status", "active")
      .gt("variant_count", 0)
      .lte("total_stock", 2)
      .order("total_stock")
      .limit(5),
  ]);

  for (const [label, res] of [
    ["Produits", total],
    ["Produits actifs", active],
    ["Brouillons", draft],
    ["Catégories", categories],
    ["Derniers ajouts", recent],
    ["Mises à jour", updated],
    ["Stock faible", lowStock],
  ] as const) {
    if (res.error) fail(label, res.error);
  }

  return {
    stats: {
      total: total.count ?? 0,
      active: active.count ?? 0,
      draft: draft.count ?? 0,
      categories: categories.count ?? 0,
    },
    recent: recent.data ?? [],
    updated: updated.data ?? [],
    lowStock: lowStock.data ?? [],
  };
}

/* ——— Products list ——— */

export const PRODUCT_SORTS = {
  recent: { label: "Plus récents", column: "created_at", ascending: false },
  oldest: { label: "Plus anciens", column: "created_at", ascending: true },
  updated: { label: "Dernière modification", column: "updated_at", ascending: false },
  "name-asc": { label: "Nom (A → Z)", column: "name", ascending: true },
  "name-desc": { label: "Nom (Z → A)", column: "name", ascending: false },
  "price-asc": { label: "Prix croissant", column: "price", ascending: true },
  "price-desc": { label: "Prix décroissant", column: "price", ascending: false },
  "stock-asc": { label: "Stock croissant", column: "total_stock", ascending: true },
  "stock-desc": { label: "Stock décroissant", column: "total_stock", ascending: false },
} as const satisfies Record<string, { label: string; column: keyof Views<"product_summaries">; ascending: boolean }>;

export type ProductSort = keyof typeof PRODUCT_SORTS;

export const PAGE_SIZE = 12;

export type ProductListParams = {
  q?: string;
  category?: string;
  status?: ProductStatus;
  sort?: ProductSort;
  page?: number;
};

export type ProductListItem = Views<"product_summaries"> & {
  images: Pick<Tables<"product_images">, "image_url" | "alt" | "is_primary" | "display_order">[];
  variants: Pick<Tables<"product_variants">, "color" | "color_hex" | "size" | "stock_quantity">[];
};

/** Strips characters that carry meaning in PostgREST filter syntax. */
function sanitizeSearch(q: string) {
  return q.replace(/[%_*,()"'\\:.]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export async function listProducts(params: ProductListParams) {
  const supabase = await adminClient();
  const sort = PRODUCT_SORTS[params.sort ?? "recent"] ?? PRODUCT_SORTS.recent;
  const page = Math.max(1, params.page ?? 1);

  let query = supabase.from("product_summaries").select("*", { count: "exact" });

  const q = sanitizeSearch(params.q ?? "");
  if (q) query = query.or(`name.ilike."*${q}*",sku.ilike."*${q}*"`);
  if (params.status) query = query.eq("status", params.status);
  if (params.category) {
    // Include products of the chosen category's sub-categories (any depth).
    const { data: all } = await supabase.from("categories").select("id, parent_id");
    const ids = new Set([params.category]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const c of all ?? []) {
        if (c.parent_id && ids.has(c.parent_id) && !ids.has(c.id)) {
          ids.add(c.id);
          grew = true;
        }
      }
    }
    query = query.in("category_id", [...ids]);
  }

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order(sort.column, { ascending: sort.ascending })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  // Requesting a page past the end returns a range error: treat as empty.
  if (error && error.code !== "PGRST103") fail("Liste des produits", error);

  const rows = data ?? [];
  const ids = rows.map((r) => r.id);

  // Images and variants for the quick-view drawer (one query each for the page).
  const [images, variants] = ids.length
    ? await Promise.all([
        supabase.from("product_images").select("product_id, image_url, alt, is_primary, display_order").in("product_id", ids).order("display_order"),
        supabase
          .from("product_variants")
          .select("product_id, color, color_hex, size, stock_quantity")
          .in("product_id", ids)
          .order("display_order"),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];
  if (images.error) fail("Images", images.error);
  if (variants.error) fail("Variantes", variants.error);

  const items: ProductListItem[] = rows.map((r) => ({
    ...r,
    images: (images.data ?? []).filter((i) => i.product_id === r.id),
    variants: (variants.data ?? []).filter((v) => v.product_id === r.id),
  }));

  const total = count ?? 0;
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/* ——— Product editor ——— */

export async function getProductForEdit(id: string) {
  const supabase = await adminClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `*,
      product_images ( id, image_url, storage_path, alt, is_primary, display_order ),
      product_variants ( id, color, color_hex, size, sku, stock_quantity, display_order )`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) fail("Produit", error);
  if (!data) return null;

  const { product_images, product_variants, ...product } = data;
  return {
    ...product,
    images: [...product_images].sort((a, b) => a.display_order - b.display_order),
    variants: [...product_variants].sort((a, b) => a.display_order - b.display_order),
  };
}

export type ProductForEdit = NonNullable<Awaited<ReturnType<typeof getProductForEdit>>>;

/* ——— Categories ——— */

export type CategoryOption = Pick<Tables<"categories">, "id" | "name" | "parent_id" | "is_active">;

/** Categories ordered as a tree (parents followed by their children) for selects. */
export async function getCategoryOptions(): Promise<CategoryOption[]> {
  const supabase = await adminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, parent_id, is_active")
    .order("display_order")
    .order("name");
  if (error) fail("Catégories", error);
  return toTree(data ?? []);
}

export type CategoryRow = Tables<"categories"> & { product_count: number };

export async function listCategories(): Promise<CategoryRow[]> {
  const supabase = await adminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*, products(count)")
    .order("display_order")
    .order("name");
  if (error) fail("Catégories", error);

  const rows = (data ?? []).map(({ products, ...c }) => ({ ...c, product_count: products?.[0]?.count ?? 0 }));
  return toTree(rows);
}

function toTree<T extends { id: string; parent_id: string | null }>(rows: T[]): T[] {
  const ids = new Set(rows.map((r) => r.id));
  const out: T[] = [];
  const seen = new Set<string>();
  const visit = (row: T) => {
    if (seen.has(row.id)) return;
    seen.add(row.id);
    out.push(row);
    for (const child of rows) if (child.parent_id === row.id) visit(child);
  };
  for (const root of rows) if (!root.parent_id || !ids.has(root.parent_id)) visit(root);
  for (const row of rows) visit(row); // anything left (e.g. a cycle) still shows up
  return out;
}

/** Depth of each category in the tree (0 = top level), for indentation. */
export function categoryDepths(rows: { id: string; parent_id: string | null }[]) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const depth = new Map<string, number>();
  for (const r of rows) {
    let d = 0;
    let p = r.parent_id ? byId.get(r.parent_id) : undefined;
    while (p && d < 10) {
      d++;
      p = p.parent_id ? byId.get(p.parent_id) : undefined;
    }
    depth.set(r.id, d);
  }
  return depth;
}
