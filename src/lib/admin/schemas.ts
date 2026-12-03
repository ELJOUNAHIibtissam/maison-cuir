import { z } from "zod";
import { PRODUCT_BADGES } from "@/types/catalog";
import { SLUG_PATTERN } from "@/lib/slug";

/**
 * Validation shared by the admin forms (instant feedback) and the Server Actions
 * (authoritative — the server never trusts what the browser sends).
 */

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères maximum`)
    .transform((v) => v || null)
    .nullable()
    .optional()
    .transform((v) => v ?? null);

const slug = z
  .string()
  .trim()
  .min(1, "Le slug est requis")
  .max(80, "80 caractères maximum")
  .regex(SLUG_PATTERN, "Minuscules, chiffres et tirets uniquement (ex. sac-cognac)");

const money = z
  .number({ error: "Montant invalide" })
  .min(0, "Le montant doit être positif")
  .max(9_999_999, "Montant trop élevé")
  .transform((v) => Math.round(v * 100) / 100);

const optionalUuid = z
  .string()
  .uuid()
  .or(z.literal(""))
  .nullable()
  .optional()
  .transform((v) => v || null);

export const variantSchema = z
  .object({
    id: optionalUuid,
    color: optionalText(60),
    color_hex: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale invalide")
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    size: optionalText(40),
    sku: optionalText(60),
    stock_quantity: z.number({ error: "Stock invalide" }).int("Nombre entier attendu").min(0, "Le stock ne peut pas être négatif").max(1_000_000),
  })
  .refine((v) => v.color || v.size, { message: "Indiquez une couleur ou une taille", path: ["color"] });

export const imageSchema = z.object({
  id: optionalUuid,
  storage_path: z.string().nullable().optional().transform((v) => v || null),
  image_url: z.string().url("URL d'image invalide"),
  alt: optionalText(200),
  is_primary: z.boolean(),
});

export const specSchema = z.object({
  label: z.string().trim().min(1, "Libellé requis").max(60, "60 caractères maximum"),
  value: z.string().trim().min(1, "Valeur requise").max(500, "500 caractères maximum"),
});

export const productSchema = z
  .object({
    id: optionalUuid,
    name: z.string().trim().min(2, "Le nom est requis").max(120, "120 caractères maximum"),
    slug,
    sku: z
      .string()
      .trim()
      .min(1, "La référence est requise")
      .max(40, "40 caractères maximum")
      .regex(/^[A-Za-z0-9._-]+$/, "Lettres, chiffres, points et tirets uniquement"),
    short_description: optionalText(280),
    description: optionalText(8000),
    category_id: z.string().uuid("Choisissez une catégorie"),
    status: z.enum(["draft", "active"]),
    price: money,
    sale_price: money.nullable(),
    material: optionalText(160),
    leather_type: optionalText(160),
    dimensions: optionalText(160),
    size_label: optionalText(40),
    badges: z.array(z.enum(PRODUCT_BADGES)).max(3),
    specifications: z.array(specSchema).max(30, "30 caractéristiques maximum"),
    variants: z.array(variantSchema).max(200, "200 variantes maximum"),
    images: z.array(imageSchema).max(20, "20 images maximum"),
  })
  .superRefine((p, ctx) => {
    if (p.sale_price !== null && p.sale_price >= p.price) {
      ctx.addIssue({ code: "custom", path: ["sale_price"], message: "Le prix promotionnel doit être inférieur au prix normal" });
    }
    const combos = new Set<string>();
    p.variants.forEach((v, i) => {
      const key = `${v.color ?? ""}|${v.size ?? ""}`.toLowerCase();
      if (combos.has(key)) ctx.addIssue({ code: "custom", path: ["variants", i, "color"], message: "Cette combinaison existe déjà" });
      combos.add(key);
    });
    if (p.status === "active" && p.images.length === 0) {
      ctx.addIssue({ code: "custom", path: ["images"], message: "Ajoutez au moins une image avant de publier" });
    }
  });

export type ProductInput = z.input<typeof productSchema>;
export type ProductData = z.output<typeof productSchema>;

export const categorySchema = z.object({
  id: optionalUuid,
  name: z.string().trim().min(2, "Le nom est requis").max(80, "80 caractères maximum"),
  slug,
  description: optionalText(600),
  parent_id: optionalUuid,
  is_active: z.boolean(),
  display_order: z.number().int("Nombre entier attendu").min(0).max(10_000),
  image_path: z.string().nullable().optional().transform((v) => v || null),
  image_url: z.string().url().nullable().optional().transform((v) => v || null),
});

export type CategoryInput = z.input<typeof categorySchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide"),
  password: z.string().min(6, "Mot de passe trop court").max(200),
});

export type FieldErrors = Record<string, string>;

/** Flattens zod issues to { "variants.2.color": "message" } (first message per field). */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    errors[key] ??= issue.message;
  }
  return errors;
}

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? { data?: undefined } : { data: T }))
  | { ok: false; message: string; fieldErrors?: FieldErrors };
