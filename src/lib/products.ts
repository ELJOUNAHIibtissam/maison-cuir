import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Json } from "@/lib/supabase/database.types";
import {
  PRODUCT_BADGES,
  type Category,
  type Product,
  type ProductBadge,
  type ProductColor,
} from "@/types/catalog";

/** Cache tag invalidated by every admin mutation (see app/admin/actions). */
export const CATALOG_TAG = "catalog";

type Catalog = { categories: Category[]; products: Product[] };

const FALLBACK_HEX = "#8c5428";

const PRODUCT_COLUMNS = `
  id, name, slug, sku, short_description, description, category_id, price, sale_price,
  material, leather_type, dimensions, specifications, size_label, badges, created_at,
  product_images ( image_url, alt, is_primary, display_order ),
  product_variants ( color, color_hex, size, stock_quantity, display_order )
`;

/**
 * The whole published catalogue, read with the anonymous key (RLS only returns
 * active products in active categories). Cached on the server and in the static
 * shell; admin changes expire it instantly through `updateTag(CATALOG_TAG)`.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    console.warn("[catalogue] Supabase n'est pas configuré — catalogue vide.");
    return { categories: [], products: [] };
  }

  const supabase = createPublicClient();
  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description, image_url, parent_id, display_order")
      .eq("is_active", true)
      .order("display_order")
      .order("name"),
    supabase.from("products").select(PRODUCT_COLUMNS).eq("status", "active").order("created_at"),
  ]);

  if (categoriesRes.error) throw new Error(`Lecture des catégories impossible : ${categoriesRes.error.message}`);
  if (productsRes.error) throw new Error(`Lecture des produits impossible : ${productsRes.error.message}`);

  const categoryRows = categoriesRes.data;
  const byId = new Map(categoryRows.map((c) => [c.id, c]));
  const orderIndex = new Map(categoryRows.map((c, i) => [c.slug, i]));

  const categories: Category[] = categoryRows
    // A sub-category whose parent is hidden is hidden too.
    .filter((c) => !c.parent_id || byId.has(c.parent_id))
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description ?? "",
      image: c.image_url,
      parentId: c.parent_id,
    }));

  const visible = new Set(categories.map((c) => c.id));

  const pathOf = (id: string) => {
    const path: string[] = [];
    let current = byId.get(id);
    while (current) {
      path.unshift(current.slug);
      current = current.parent_id ? byId.get(current.parent_id) : undefined;
    }
    return path;
  };

  const products = productsRes.data
    .filter((p) => visible.has(p.category_id))
    .map((row): Product => {
      const category = byId.get(row.category_id)!;
      const images = [...row.product_images]
        .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
        .map((img, i) => ({ src: img.image_url, alt: img.alt || `${row.name} — vue ${i + 1}` }));
      if (images.length === 0 && category.image_url) images.push({ src: category.image_url, alt: row.name });

      const variants = [...row.product_variants].sort((a, b) => a.display_order - b.display_order);
      const colors: ProductColor[] = [];
      const sizes: string[] = [];
      for (const v of variants) {
        if (v.color && !colors.some((c) => c.name === v.color)) colors.push({ name: v.color, hex: v.color_hex ?? FALLBACK_HEX });
        if (v.size && !sizes.includes(v.size)) sizes.push(v.size);
      }

      const onSale = row.sale_price !== null && row.sale_price < row.price;

      return {
        id: row.id,
        slug: row.slug,
        reference: row.sku,
        name: row.name,
        category: category.slug,
        categoryName: category.name,
        categoryPath: pathOf(category.id),
        price: Number(onSale ? row.sale_price : row.price),
        compareAtPrice: onSale ? Number(row.price) : undefined,
        badges: row.badges.filter((b): b is ProductBadge => (PRODUCT_BADGES as readonly string[]).includes(b)),
        colors,
        option: sizes.length ? { label: row.size_label || "Taille", values: sizes } : undefined,
        variants: variants.map((v) => ({ color: v.color, size: v.size, stock: v.stock_quantity })),
        totalStock: variants.reduce((sum, v) => sum + v.stock_quantity, 0),
        tagline: row.short_description ?? "",
        description: (row.description ?? "")
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        specs: buildSpecs(row),
        images,
        createdAt: row.created_at,
      };
    })
    // "Notre sélection": top-level category order (sub-categories stay with their parent),
    // then the order in which pieces were added.
    .sort(
      (a, b) =>
        (orderIndex.get(a.categoryPath[0]) ?? 0) - (orderIndex.get(b.categoryPath[0]) ?? 0) ||
        a.createdAt.localeCompare(b.createdAt),
    );

  return { categories, products };
}

function buildSpecs(row: { material: string | null; leather_type: string | null; dimensions: string | null; specifications: Json }) {
  const specs: { label: string; value: string }[] = [];
  if (row.leather_type) specs.push({ label: "Cuir", value: row.leather_type });
  if (row.material) specs.push({ label: "Matière", value: row.material });
  if (row.dimensions) specs.push({ label: "Dimensions", value: row.dimensions });
  if (Array.isArray(row.specifications)) {
    for (const s of row.specifications) {
      if (s && typeof s === "object" && !Array.isArray(s) && typeof s.label === "string" && typeof s.value === "string" && s.label && s.value) {
        specs.push({ label: s.label, value: s.value });
      }
    }
  }
  return specs;
}

/* ——— Queries used by the public pages ——— */

/** Top-level categories (the shop tabs and home collections). */
export async function getTopCategories() {
  const { categories } = await getCatalog();
  return categories.filter((c) => !c.parentId);
}

export async function getProductBySlug(slug: string) {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug);
}

export async function getCategory(slug: string) {
  const { categories } = await getCatalog();
  return categories.find((c) => c.slug === slug);
}

const newest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);

/** Pieces flagged "Best-seller", completed with the newest pieces if needed. */
export async function getBestsellers(limit = 4) {
  const { products } = await getCatalog();
  const flagged = products.filter((p) => p.badges.includes("Best-seller"));
  const rest = products.filter((p) => !p.badges.includes("Best-seller")).sort(newest);
  return [...flagged, ...rest].slice(0, limit);
}

/** Pieces flagged "Nouveau" first, then the most recently added. */
export async function getNewArrivals(limit = 4) {
  const { products } = await getCatalog();
  const flagged = products.filter((p) => p.badges.includes("Nouveau")).sort(newest);
  const rest = products.filter((p) => !p.badges.includes("Nouveau")).sort(newest);
  return [...flagged, ...rest].slice(0, limit);
}

/** Same category first, then best-sellers and the newest pieces from elsewhere. */
export async function getRelatedProducts(product: Product, limit = 4) {
  const { products } = await getCatalog();
  const top = product.categoryPath[0];
  const sameCategory = products.filter((p) => p.categoryPath[0] === top && p.slug !== product.slug);
  const others = products
    .filter((p) => p.categoryPath[0] !== top)
    .sort((a, b) => Number(b.badges.includes("Best-seller")) - Number(a.badges.includes("Best-seller")) || newest(a, b));
  return [...sameCategory, ...others].slice(0, limit);
}

export async function countByCategory(slug: string) {
  const { products } = await getCatalog();
  return products.filter((p) => p.categoryPath.includes(slug)).length;
}
