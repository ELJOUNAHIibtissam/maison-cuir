"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Info, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { productSchema, toFieldErrors, type FieldErrors, type ProductInput } from "@/lib/admin/schemas";
import { LEATHER_TYPES, MATERIALS, SPEC_LABELS } from "@/lib/admin/presets";
import { saveProduct } from "@/lib/admin/actions/products";
import type { CategoryOption, ProductForEdit } from "@/lib/admin/queries";
import { PRODUCT_BADGES, type ProductBadge } from "@/types/catalog";
import { Alert, Button, Card, CardHeader, Field, Input, LinkButton, Select, Textarea } from "../ui";
import { useToast } from "../toast";
import { ImageManager, type ImageItem } from "./image-manager";
import { VariantEditor, type VariantItem } from "./variant-editor";

type SpecItem = { key: string; label: string; value: string };

type Props = {
  product?: ProductForEdit;
  categories: (CategoryOption & { depth: number })[];
};

const key = () => crypto.randomUUID();

function parseMoney(value: string) {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  return normalized === "" ? NaN : Number(normalized);
}

function readSpecs(value: unknown): SpecItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((s): s is { label: string; value: string } => !!s && typeof s === "object" && typeof s.label === "string" && typeof s.value === "string")
    .map((s) => ({ key: key(), label: s.label, value: s.value }));
}

export function ProductForm({ product, categories }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [saving, startSaving] = useTransition();
  const isEdit = Boolean(product);

  // ——— State ———
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [sku, setSku] = useState(product?.sku ?? "");
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [status, setStatus] = useState<"draft" | "active">(product?.status ?? "draft");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [salePrice, setSalePrice] = useState(product?.sale_price != null ? String(product.sale_price) : "");
  const [material, setMaterial] = useState(product?.material ?? "");
  const [leatherType, setLeatherType] = useState(product?.leather_type ?? "");
  const [dimensions, setDimensions] = useState(product?.dimensions ?? "");
  const [sizeLabel, setSizeLabel] = useState(product?.size_label ?? "");
  const [badges, setBadges] = useState<ProductBadge[]>(
    (product?.badges ?? []).filter((b): b is ProductBadge => (PRODUCT_BADGES as readonly string[]).includes(b)),
  );
  const [specs, setSpecs] = useState<SpecItem[]>(() => readSpecs(product?.specifications));
  const [variants, setVariants] = useState<VariantItem[]>(() =>
    (product?.variants ?? []).map((v) => ({
      key: v.id,
      id: v.id,
      color: v.color ?? "",
      color_hex: v.color_hex ?? "#8c5428",
      size: v.size ?? "",
      sku: v.sku ?? "",
      stock_quantity: String(v.stock_quantity),
    })),
  );
  const [images, setImages] = useState<ImageItem[]>(() =>
    (product?.images ?? []).map((img) => ({
      key: img.id,
      id: img.id,
      storage_path: img.storage_path,
      image_url: img.image_url,
      alt: img.alt ?? "",
      is_primary: img.is_primary,
    })),
  );

  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  // Any edit inside the form marks it dirty (captured via onChange bubbling below).
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const uploading = images.some((i) => i.uploading);

  const buildInput = (): ProductInput => ({
    id: product?.id ?? null,
    name,
    slug,
    sku: sku.trim(),
    short_description: shortDescription,
    description,
    category_id: categoryId,
    status,
    price: parseMoney(price),
    sale_price: salePrice.trim() === "" ? null : parseMoney(salePrice),
    material,
    leather_type: leatherType,
    dimensions,
    size_label: sizeLabel,
    badges,
    specifications: specs.filter((s) => s.label.trim() || s.value.trim()).map(({ label, value }) => ({ label, value })),
    variants: variants.map((v) => ({
      id: v.id ?? null,
      color: v.color,
      color_hex: v.color.trim() ? v.color_hex : null,
      size: v.size,
      sku: v.sku,
      stock_quantity: Number.parseInt(v.stock_quantity, 10),
    })),
    images: images.map((img) => ({
      id: img.id ?? null,
      storage_path: img.storage_path,
      image_url: img.image_url,
      alt: img.alt,
      is_primary: img.is_primary,
    })),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) {
      toast("Patientez jusqu'à la fin de l'envoi des images.", "info");
      return;
    }
    const input = buildInput();

    // Same schema as the server, for instant feedback.
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      setFormError("Certains champs sont à corriger.");
      requestAnimationFrame(() => document.querySelector("[aria-invalid=true], [role=alert]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }

    startSaving(async () => {
      const res = await saveProduct(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.message);
        toast(res.message, "error");
        return;
      }
      setErrors({});
      setFormError(null);
      setDirty(false);
      if (isEdit) {
        toast("Modifications enregistrées.");
        // The page re-renders with fresh data (updateTag); the form remounts on the new updated_at.
      } else {
        toast("Produit créé.");
        router.push(`/admin/produits/${res.data.id}`);
      }
    });
  };

  const err = (field: string) => errors[field];

  return (
    <form onSubmit={submit} onChange={() => setDirty(true)} noValidate className="pb-28">
      {formError && (
        <Alert className="mb-6">
          {formError}
          {Object.keys(errors).length > 0 && <span className="ml-1 text-[#7f231b]/70">({Object.keys(errors).length} champ(s) concerné(s))</span>}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        {/* ——— Main column ——— */}
        <div className="min-w-0 space-y-6">
          <Section title="Informations générales" description="Ce que le client lit en premier.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nom du produit" htmlFor="name" required error={err("name")} className="sm:col-span-2">
                <Input id="name" value={name} onChange={(e) => onNameChange(e.target.value)} placeholder="Le Messager Fassi" maxLength={120} aria-invalid={!!err("name")} />
              </Field>
              <Field label="Référence / SKU" htmlFor="sku" required error={err("sku")} hint="Unique, ex. MO-SAC-012">
                <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} placeholder="MO-SAC-012" maxLength={40} aria-invalid={!!err("sku")} />
              </Field>
              <Field label="Slug (URL)" htmlFor="slug" required error={err("slug")} hint={`/boutique/${slug || "…"}`}>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
                  }}
                  onBlur={() => setSlug((s) => slugify(s))}
                  placeholder="messager-fassi"
                  maxLength={80}
                  aria-invalid={!!err("slug")}
                />
              </Field>
              <Field
                label="Description courte"
                htmlFor="short_description"
                error={err("short_description")}
                hint={`Accroche affichée sous le nom · ${shortDescription.length}/280`}
                className="sm:col-span-2"
              >
                <Textarea
                  id="short_description"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  rows={2}
                  maxLength={280}
                  className="min-h-0"
                  placeholder="La besace d'homme qui se patine avec vous."
                />
              </Field>
              <Field label="Description complète" htmlFor="description" error={err("description")} hint="Laissez une ligne vide entre deux paragraphes." className="sm:col-span-2">
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={7} maxLength={8000} placeholder="Histoire de la pièce, savoir-faire, usage…" />
              </Field>
            </div>
          </Section>

          <Section title="Images" description="La première image (principale) sert de vignette sur la boutique.">
            <ImageManager images={images} setImages={(v) => {
                setImages(v);
                setDirty(true);
              }} productName={name} error={err("images")} />
          </Section>

          <Section title="Variations & stock" description="Coloris, tailles et quantités disponibles pour chaque combinaison.">
            <VariantEditor
              variants={variants}
              setVariants={(v) => {
                setVariants(v);
                setDirty(true);
              }}
              sizeLabel={sizeLabel}
              setSizeLabel={setSizeLabel}
              baseSku={sku}
              errors={errors}
            />
          </Section>

          <Section title="Informations complémentaires" description="Matières, dimensions et caractéristiques propres à ce produit.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Type de cuir" htmlFor="leather_type" error={err("leather_type")}>
                <Input id="leather_type" list="leather-types" value={leatherType} onChange={(e) => setLeatherType(e.target.value)} placeholder="Vachette pleine fleur, tannage végétal" maxLength={160} />
              </Field>
              <Field label="Matière" htmlFor="material" error={err("material")}>
                <Input id="material" list="materials" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Cuir et laiton" maxLength={160} />
              </Field>
              <Field label="Dimensions" htmlFor="dimensions" error={err("dimensions")} hint="Ex. 38 × 28 × 10 cm" className="sm:col-span-2">
                <Input id="dimensions" value={dimensions} onChange={(e) => setDimensions(e.target.value)} placeholder="38 × 28 × 10 cm" maxLength={160} />
              </Field>
            </div>
            <datalist id="leather-types">
              {LEATHER_TYPES.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
            <datalist id="materials">
              {MATERIALS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>

            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[0.8rem] font-medium text-espresso/80">Caractéristiques</p>
                <Button variant="ghost" size="sm" onClick={() => setSpecs((s) => [...s, { key: key(), label: "", value: "" }])}>
                  <Plus className="size-3.5" /> Ajouter
                </Button>
              </div>
              {specs.length === 0 ? (
                <p className="rounded-xl border border-dashed border-espresso/15 px-4 py-6 text-center text-xs text-espresso/50">
                  Doublure, quincaillerie, semelle, entretien… ajoutez les détails utiles à ce type de produit.
                </p>
              ) : (
                <ul className="space-y-2">
                  {specs.map((s, i) => (
                    <li key={s.key} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[12rem_1fr_auto]">
                      <Input
                        list="spec-labels"
                        value={s.label}
                        onChange={(e) => setSpecs((all) => all.map((x) => (x.key === s.key ? { ...x, label: e.target.value } : x)))}
                        placeholder="Libellé"
                        aria-label={`Libellé de la caractéristique ${i + 1}`}
                        aria-invalid={!!err(`specifications.${i}.label`)}
                        maxLength={60}
                        className="col-span-2 sm:col-span-1"
                      />
                      <Input
                        value={s.value}
                        onChange={(e) => setSpecs((all) => all.map((x) => (x.key === s.key ? { ...x, value: e.target.value } : x)))}
                        placeholder="Valeur"
                        aria-label={`Valeur de la caractéristique ${i + 1}`}
                        aria-invalid={!!err(`specifications.${i}.value`)}
                        maxLength={500}
                      />
                      <div className="flex">
                        <IconBtn label="Monter" disabled={i === 0} onClick={() => setSpecs((all) => swap(all, i, i - 1))}>
                          <ArrowUp className="size-3.5" />
                        </IconBtn>
                        <IconBtn label="Descendre" disabled={i === specs.length - 1} onClick={() => setSpecs((all) => swap(all, i, i + 1))}>
                          <ArrowDown className="size-3.5" />
                        </IconBtn>
                        <IconBtn label="Supprimer" danger onClick={() => setSpecs((all) => all.filter((x) => x.key !== s.key))}>
                          <Trash2 className="size-3.5" />
                        </IconBtn>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <datalist id="spec-labels">
                {SPEC_LABELS.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>
          </Section>
        </div>

        {/* ——— Side column ——— */}
        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Section title="Publication">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-parchment/70 p-1" role="radiogroup" aria-label="Statut">
              {(["draft", "active"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={status === s}
                  onClick={() => {
                    setStatus(s);
                    setDirty(true);
                  }}
                  className={cn(
                    "h-9 rounded-lg text-sm font-medium transition-all duration-200",
                    status === s ? "bg-white text-espresso shadow-sm" : "text-espresso/55 hover:text-espresso",
                  )}
                >
                  {s === "active" ? "Actif" : "Brouillon"}
                </button>
              ))}
            </div>
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-espresso/55">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {status === "active" ? "Visible sur la boutique dès l'enregistrement." : "Invisible pour les clients tant qu'il n'est pas publié."}
            </p>
            {isEdit && product?.status === "active" && (
              <a href={`/boutique/${product.slug}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cognac hover:text-espresso">
                <ExternalLink className="size-3.5" /> Voir sur la boutique
              </a>
            )}
          </Section>

          <Section title="Catégorie">
            <Field label="Catégorie" htmlFor="category_id" required error={err("category_id")}>
              <Select id="category_id" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-invalid={!!err("category_id")}>
                <option value="">Choisir…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {"  ".repeat(c.depth)}
                    {c.depth ? "↳ " : ""}
                    {c.name}
                    {c.is_active ? "" : " (inactive)"}
                  </option>
                ))}
              </Select>
            </Field>
            {categories.length === 0 && (
              <p className="mt-2 text-xs text-espresso/55">
                Aucune catégorie.{" "}
                <Link href="/admin/categories" className="font-medium text-cognac underline-offset-4 hover:underline">
                  En créer une
                </Link>
              </p>
            )}
            <fieldset className="mt-5">
              <legend className="mb-2 text-[0.8rem] font-medium text-espresso/80">Badges</legend>
              <div className="flex flex-wrap gap-2">
                {PRODUCT_BADGES.map((b) => {
                  const on = badges.includes(b);
                  return (
                    <label
                      key={b}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        on ? "border-espresso bg-espresso text-cream" : "border-espresso/15 text-espresso/70 hover:border-espresso/40",
                      )}
                    >
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => setBadges((all) => (on ? all.filter((x) => x !== b) : [...all, b]))} />
                      {b}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </Section>

          <Section title="Prix" description="Montants en dirhams marocains (MAD).">
            <div className="space-y-4">
              <Field label="Prix normal" htmlFor="price" required error={err("price")}>
                <MoneyInput id="price" value={price} onChange={setPrice} invalid={!!err("price")} />
              </Field>
              <Field label="Prix promotionnel" htmlFor="sale_price" error={err("sale_price")} hint="Optionnel — le prix normal sera barré.">
                <MoneyInput id="sale_price" value={salePrice} onChange={setSalePrice} invalid={!!err("sale_price")} />
              </Field>
              {salePrice && price && parseMoney(salePrice) < parseMoney(price) && (
                <p className="rounded-lg bg-[#edf5ee] px-3 py-2 text-xs text-[#2f6b3d]">
                  Remise de {Math.round((1 - parseMoney(salePrice) / parseMoney(price)) * 100)} %
                </p>
              )}
            </div>
          </Section>
        </div>
      </div>

      {/* ——— Sticky action bar ——— */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-espresso/[0.08] bg-white/90 backdrop-blur-xl lg:left-[17rem]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p className="hidden text-xs text-espresso/50 sm:block">
            {uploading ? "Envoi des images en cours…" : dirty ? "Modifications non enregistrées" : isEdit ? "Aucune modification" : "Nouveau produit"}
          </p>
          <div className="flex flex-1 justify-end gap-2 sm:flex-none">
            <LinkButton href="/admin/produits" variant="secondary">
              Annuler
            </LinkButton>
            <Button type="submit" loading={saving} disabled={uploading}>
              {isEdit ? "Enregistrer" : status === "active" ? "Créer et publier" : "Créer le brouillon"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function swap<T>(list: T[], a: number, b: number) {
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <div className="p-5 sm:p-6">{children}</div>
    </Card>
  );
}

function MoneyInput({ id, value, onChange, invalid }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean }) {
  return (
    <div className="relative">
      <Input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,\s]/g, ""))}
        placeholder="0"
        aria-invalid={invalid}
        className="pr-14 tabular-nums"
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-espresso/45">MAD</span>
    </div>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-10 items-center justify-center rounded-lg text-espresso/45 transition-colors disabled:opacity-25",
        danger ? "hover:bg-[#fbeeec] hover:text-[#9b2c22]" : "hover:bg-espresso/5 hover:text-espresso",
      )}
    >
      {children}
    </button>
  );
}

