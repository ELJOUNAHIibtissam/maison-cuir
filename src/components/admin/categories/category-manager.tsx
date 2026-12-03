"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { CornerDownRight, FolderPlus, FolderTree, ImageOff, ImagePlus, Loader2, Pencil, Trash2, X } from "lucide-react";
import { cn, formatDate } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { categorySchema, toFieldErrors, type FieldErrors } from "@/lib/admin/schemas";
import { deleteCategory, saveCategory } from "@/lib/admin/actions/categories";
import { discardCatalogImage, uploadCatalogImage } from "@/lib/admin/upload";
import type { CategoryRow } from "@/lib/admin/queries";
import { ConfirmDialog, Drawer } from "../overlay";
import { useToast } from "../toast";
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Select, Switch, Textarea } from "../ui";

type Props = { categories: CategoryRow[]; depths: Record<string, number> };

export function CategoryManager({ categories, depths }: Props) {
  const [editing, setEditing] = useState<CategoryRow | "new" | null>(null);
  const [toDelete, setToDelete] = useState<CategoryRow | null>(null);
  const [deleting, startDelete] = useTransition();
  const toast = useToast();

  const childrenCount = (id: string) => categories.filter((c) => c.parent_id === id).length;

  const confirmDelete = () =>
    startDelete(async () => {
      if (!toDelete) return;
      const res = await deleteCategory(toDelete.id);
      if (res.ok) {
        toast(`Catégorie « ${toDelete.name} » supprimée.`);
        setToDelete(null);
      } else toast(res.message, "error");
    });

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <FolderPlus className="size-4" /> Nouvelle catégorie
        </Button>
      </div>

      <Card className="mt-6">
        {categories.length === 0 ? (
          <EmptyState
            icon={<FolderTree className="size-6" strokeWidth={1.25} />}
            title="Aucune catégorie"
            description="Les catégories organisent la boutique (Sacs, Chaussures…). Créez-en une avant d'ajouter des produits."
            action={<Button onClick={() => setEditing("new")}>Créer une catégorie</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-espresso/[0.07] bg-cream/50 text-left text-xs text-espresso/50">
                <tr>
                  <th className="py-3 pl-5 pr-4 font-medium sm:pl-6">Catégorie</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 text-right font-medium">Produits</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 text-right font-medium">Ordre</th>
                  <th className="px-4 py-3 font-medium">Modifiée le</th>
                  <th className="py-3 pl-4 pr-5 sm:pr-6">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/[0.06]">
                {categories.map((c) => {
                  const depth = depths[c.id] ?? 0;
                  return (
                    <tr key={c.id} className="group transition-colors hover:bg-cream/60">
                      <td className="py-3 pl-5 pr-4 sm:pl-6">
                        <button type="button" onClick={() => setEditing(c)} className="flex items-center gap-3 text-left" style={{ paddingLeft: depth * 28 }}>
                          {depth > 0 && <CornerDownRight className="size-4 shrink-0 text-espresso/25" />}
                          <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-parchment ring-1 ring-espresso/[0.06]">
                            {c.image_url ? (
                              <Image src={c.image_url} alt="" fill sizes="88px" className="object-cover" />
                            ) : (
                              <span className="flex size-full items-center justify-center text-espresso/25">
                                <ImageOff className="size-4" strokeWidth={1.5} />
                              </span>
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium text-espresso group-hover:text-cognac">{c.name}</span>
                            {c.description && <span className="block max-w-xs truncate text-xs text-espresso/45">{c.description}</span>}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-espresso/60">{c.slug}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{c.product_count}</td>
                      <td className="px-4 py-3">{c.is_active ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Inactive</Badge>}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-espresso/60">{c.display_order}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-espresso/60">{formatDate(c.updated_at)}</td>
                      <td className="py-3 pl-4 pr-4 sm:pr-5">
                        <div className="flex justify-end gap-0.5">
                          <button type="button" onClick={() => setEditing(c)} aria-label={`Modifier ${c.name}`} title="Modifier" className={iconBtn}>
                            <Pencil className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setToDelete(c)}
                            aria-label={`Supprimer ${c.name}`}
                            title="Supprimer"
                            className={cn(iconBtn, "hover:bg-[#fbeeec] hover:text-[#9b2c22]")}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <CategoryDrawer
          key={editing === "new" ? "new" : editing.id}
          category={editing === "new" ? null : editing}
          categories={categories}
          depths={depths}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Supprimer cette catégorie ?"
        confirmLabel="Supprimer"
      >
        {toDelete && (
          <div className="space-y-3">
            <p>
              La catégorie <strong className="font-semibold text-espresso">{toDelete.name}</strong> sera supprimée définitivement.
            </p>
            {toDelete.product_count > 0 && (
              <Alert>
                Elle contient {toDelete.product_count} produit{toDelete.product_count > 1 ? "s" : ""} : déplacez-les d&apos;abord vers une autre catégorie.
              </Alert>
            )}
            {childrenCount(toDelete.id) > 0 && (
              <p className="text-xs text-espresso/55">
                Ses {childrenCount(toDelete.id)} sous-catégorie(s) deviendront des catégories principales.
              </p>
            )}
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}

const iconBtn =
  "flex size-8 items-center justify-center rounded-lg text-espresso/55 transition-colors hover:bg-espresso/5 hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel/60";

/* ——— Add / edit drawer ——— */

function CategoryDrawer({
  category,
  categories,
  depths,
  onClose,
}: {
  category: CategoryRow | null;
  categories: CategoryRow[];
  depths: Record<string, number>;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [description, setDescription] = useState(category?.description ?? "");
  const [parentId, setParentId] = useState(category?.parent_id ?? "");
  const [isActive, setIsActive] = useState(category?.is_active ?? true);
  const [displayOrder, setDisplayOrder] = useState(String(category?.display_order ?? categories.length));
  const [image, setImage] = useState<{ path: string | null; url: string | null }>({ path: category?.image_path ?? null, url: category?.image_url ?? null });
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const sessionUploads = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  // A category cannot be moved under itself or one of its descendants.
  const forbidden = new Set<string>();
  if (category) {
    forbidden.add(category.id);
    let grew = true;
    while (grew) {
      grew = false;
      for (const c of categories) {
        if (c.parent_id && forbidden.has(c.parent_id) && !forbidden.has(c.id)) {
          forbidden.add(c.id);
          grew = true;
        }
      }
    }
  }

  const close = (saved = false) => {
    // Discard files uploaded in this session that did not end up saved.
    const keep = saved ? image.path : category?.image_path;
    for (const path of sessionUploads.current) if (path !== keep) void discardCatalogImage(path).catch(() => {});
    setOpen(false);
    setTimeout(onClose, 300);
  };

  const onFile = async (file: File) => {
    setUploading(true);
    try {
      const { path, url } = await uploadCatalogImage(file, "categories");
      sessionUploads.current.push(path);
      setImage({ path, url });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Échec de l'envoi.", "error");
    } finally {
      setUploading(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      id: category?.id ?? null,
      name,
      slug,
      description,
      parent_id: parentId || null,
      is_active: isActive,
      display_order: Number.parseInt(displayOrder, 10),
      image_path: image.path,
      image_url: image.url,
    };
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      setFormError("Certains champs sont à corriger.");
      return;
    }
    startSaving(async () => {
      const res = await saveCategory(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.message);
        return;
      }
      toast(category ? "Catégorie mise à jour." : "Catégorie créée.");
      close(true);
    });
  };

  return (
    <Drawer
      open={open}
      onClose={() => !saving && close()}
      title={category ? "Modifier la catégorie" : "Nouvelle catégorie"}
      description={category ? category.name : "Organisez la boutique en collections et sous-catégories."}
      footer={
        <>
          <Button variant="secondary" onClick={() => close()} disabled={saving}>
            Annuler
          </Button>
          <Button type="submit" form="category-form" loading={saving} disabled={uploading}>
            {category ? "Enregistrer" : "Créer la catégorie"}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <Alert>{formError}</Alert>}

        <Field label="Nom" htmlFor="cat-name" required error={errors.name}>
          <Input
            id="cat-name"
            data-autofocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            placeholder="Sacs"
            maxLength={80}
            aria-invalid={!!errors.name}
          />
        </Field>

        <Field label="Slug (URL)" htmlFor="cat-slug" required error={errors.slug} hint={`/boutique?categorie=${slug || "…"}`}>
          <Input
            id="cat-slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
            }}
            onBlur={() => setSlug((s) => slugify(s))}
            maxLength={80}
            aria-invalid={!!errors.slug}
          />
        </Field>

        <Field label="Description" htmlFor="cat-description" error={errors.description} hint={`${description.length}/600`}>
          <Textarea id="cat-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={600} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
          <Field label="Catégorie parente" htmlFor="cat-parent" error={errors.parent_id} hint="Laissez vide pour une catégorie principale.">
            <Select id="cat-parent" value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">— Aucune (catégorie principale)</option>
              {categories
                .filter((c) => !forbidden.has(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {"  ".repeat(depths[c.id] ?? 0)}
                    {(depths[c.id] ?? 0) > 0 ? "↳ " : ""}
                    {c.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Ordre" htmlFor="cat-order" error={errors.display_order} hint="0 = en premier">
            <Input id="cat-order" type="number" min={0} step={1} value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} className="tabular-nums" />
          </Field>
        </div>

        <div className="rounded-xl border border-espresso/[0.08] bg-white p-4">
          <Switch
            id="cat-active"
            checked={isActive}
            onChange={setIsActive}
            label="Catégorie active"
            description="Une catégorie inactive et ses produits sont masqués sur la boutique."
          />
        </div>

        <div>
          <p className="mb-1.5 text-[0.8rem] font-medium text-espresso/80">Image</p>
          <div className="flex items-start gap-4">
            <div className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-xl bg-parchment ring-1 ring-espresso/10">
              {image.url ? (
                <Image src={image.url} alt="" fill sizes="128px" className="object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center text-espresso/25">
                  <ImageOff className="size-5" strokeWidth={1.5} />
                </span>
              )}
              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-espresso/45 text-cream">
                  <Loader2 className="size-5 animate-spin" />
                </span>
              )}
            </div>
            <div className="space-y-2">
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                <ImagePlus className="size-4" /> {image.url ? "Remplacer" : "Ajouter une image"}
              </Button>
              {image.url && (
                <Button variant="ghost" size="sm" onClick={() => setImage({ path: null, url: null })} disabled={uploading}>
                  <X className="size-4" /> Retirer
                </Button>
              )}
              <p className="text-xs text-espresso/50">Portrait 4:5 conseillé · 5 Mo max.</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onFile(file);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
        </div>
      </form>
    </Drawer>
  );
}
