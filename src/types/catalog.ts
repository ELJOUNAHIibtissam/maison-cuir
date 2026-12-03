/** Public-facing catalogue types, mapped from the Supabase rows (see lib/products.ts). */

export const PRODUCT_BADGES = ["Nouveau", "Best-seller", "Édition limitée"] as const;
export type ProductBadge = (typeof PRODUCT_BADGES)[number];

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string | null;
  parentId: string | null;
};

export type ProductColor = { name: string; hex: string };

export type ProductOption = {
  /** e.g. "Pointure", "Taille" */
  label: string;
  values: string[];
};

export type ProductImage = { src: string; alt: string };

export type ProductVariant = {
  color: string | null;
  size: string | null;
  stock: number;
};

export type Product = {
  id: string;
  slug: string;
  reference: string;
  name: string;
  /** Slug of the product's own category. */
  category: string;
  categoryName: string;
  /** Slugs from the top-level category down to the product's category. */
  categoryPath: string[];
  /** Price actually charged (the promotional price when there is one). */
  price: number;
  /** Regular price, shown struck through when a promotion applies. */
  compareAtPrice?: number;
  badges: ProductBadge[];
  colors: ProductColor[];
  option?: ProductOption;
  variants: ProductVariant[];
  totalStock: number;
  tagline: string;
  description: string[];
  specs: { label: string; value: string }[];
  images: ProductImage[];
  createdAt: string;
};
