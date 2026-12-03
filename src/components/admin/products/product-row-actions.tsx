"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Eye, EyeOff, ExternalLink, ImageOff, MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
import type { ProductListItem } from "@/lib/admin/queries";
import { deleteProduct, setProductStatus } from "@/lib/admin/actions/products";
import { cn, formatDate } from "@/lib/format";
import { ConfirmDialog, Drawer } from "../overlay";
import { useToast } from "../toast";
import { Badge, Button, LinkButton, StatusBadge } from "../ui";
import { Price } from "../thumb";

export function ProductRowActions({ product }: { product: ProductListItem }) {
  const [view, setView] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [menu, setMenu] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [toggling, startToggle] = useTransition();
  const toast = useToast();

  const onDelete = () =>
    startDelete(async () => {
      const res = await deleteProduct(product.id);
      if (res.ok) {
        setConfirm(false);
        toast(`« ${product.name} » a été supprimé.`);
      } else toast(res.message, "error");
    });

  const toggleStatus = () =>
    startToggle(async () => {
      const next = product.status === "active" ? "draft" : "active";
      const res = await setProductStatus(product.id, next);
      if (res.ok) {
        toast(next === "active" ? `« ${product.name} » est en ligne.` : `« ${product.name} » est repassé en brouillon.`);
      } else toast(res.message, "error");
      setMenu(false);
    });

  return (
    <>
      <div className="flex items-center justify-end gap-0.5">
        <IconButton label="Aperçu" onClick={() => setView(true)}>
          <Eye className="size-4" />
        </IconButton>
        <Link href={`/admin/produits/${product.id}`} aria-label={`Modifier ${product.name}`} title="Modifier" className={iconButton}>
          <Pencil className="size-4" />
        </Link>
        <div className="relative">
          <IconButton label="Plus d'actions" onClick={() => setMenu((m) => !m)} expanded={menu}>
            <MoreHorizontal className="size-4" />
          </IconButton>
          {menu && (
            <>
              <button type="button" className="fixed inset-0 z-10 cursor-default" aria-hidden="true" tabIndex={-1} onClick={() => setMenu(false)} />
              <div role="menu" className="absolute right-0 top-10 z-20 w-52 overflow-hidden rounded-xl border border-espresso/10 bg-white p-1.5 shadow-xl">
                <MenuItem onClick={toggleStatus} disabled={toggling}>
                  {product.status === "active" ? <EyeOff className="size-4" /> : <Send className="size-4" />}
                  {product.status === "active" ? "Repasser en brouillon" : "Publier"}
                </MenuItem>
                {product.status === "active" && (
                  <a href={`/boutique/${product.slug}`} target="_blank" rel="noopener noreferrer" role="menuitem" className={menuItem}>
                    <ExternalLink className="size-4" /> Voir sur la boutique
                  </a>
                )}
                <MenuItem
                  danger
                  onClick={() => {
                    setMenu(false);
                    setConfirm(true);
                  }}
                >
                  <Trash2 className="size-4" /> Supprimer
                </MenuItem>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={onDelete}
        loading={deleting}
        title="Supprimer ce produit ?"
        confirmLabel="Supprimer définitivement"
      >
        <p>
          <strong className="font-semibold text-espresso">{product.name}</strong> ({product.sku}), ses variantes et ses images seront supprimés
          définitivement. Cette action est irréversible.
        </p>
      </ConfirmDialog>

      <Drawer
        open={view}
        onClose={() => setView(false)}
        title={product.name}
        description={`Réf. ${product.sku}`}
        footer={
          <>
            {product.status === "active" && (
              <a href={`/boutique/${product.slug}`} target="_blank" rel="noopener noreferrer" className="mr-auto inline-flex items-center gap-2 text-sm text-cognac hover:text-espresso">
                <ExternalLink className="size-4" /> Voir sur la boutique
              </a>
            )}
            <Button variant="secondary" onClick={() => setView(false)}>
              Fermer
            </Button>
            <LinkButton href={`/admin/produits/${product.id}`}>
              <Pencil className="size-4" /> Modifier
            </LinkButton>
          </>
        }
      >
        <QuickView product={product} />
      </Drawer>
    </>
  );
}

function QuickView({ product }: { product: ProductListItem }) {
  const images = [...product.images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order);
  return (
    <div className="space-y-7">
      {images.length ? (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, i) => (
            <div key={img.image_url} className={cn("relative aspect-[4/5] overflow-hidden rounded-xl bg-parchment", i === 0 && "col-span-2 row-span-2")}>
              <Image src={img.image_url} alt={img.alt ?? ""} fill sizes="(min-width: 640px) 360px, 66vw" className="object-cover" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-xl bg-parchment text-sm text-espresso/45">
          <ImageOff className="size-6" strokeWidth={1.25} /> Aucune image
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
        <Info label="Statut">
          <StatusBadge status={product.status} />
        </Info>
        <Info label="Catégorie">{product.category_name ?? "—"}</Info>
        <Info label="Prix">
          <Price price={product.price} salePrice={product.sale_price} />
        </Info>
        <Info label="Stock total">{product.variant_count ? `${product.total_stock} pièce${product.total_stock > 1 ? "s" : ""}` : "Aucune variante"}</Info>
        <Info label="Créé le">{formatDate(product.created_at, true)}</Info>
        <Info label="Modifié le">{formatDate(product.updated_at, true)}</Info>
      </dl>

      {product.variants.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-espresso/50">Variantes</p>
          <div className="overflow-hidden rounded-xl border border-espresso/[0.08] bg-white">
            <table className="w-full text-sm">
              <thead className="bg-cream/60 text-left text-xs text-espresso/50">
                <tr>
                  <th className="px-4 py-2 font-medium">Couleur</th>
                  <th className="px-4 py-2 font-medium">Taille</th>
                  <th className="px-4 py-2 text-right font-medium">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/[0.06]">
                {product.variants.map((v, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2">
                      <span className="flex items-center gap-2">
                        {v.color_hex && <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: v.color_hex }} />}
                        {v.color ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-2">{v.size ?? "—"}</td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {v.stock_quantity === 0 ? <Badge tone="danger">Rupture</Badge> : v.stock_quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-1 text-xs text-espresso/50">{label}</dt>
      <dd className="text-espresso">{children}</dd>
    </div>
  );
}

const iconButton =
  "flex size-8 items-center justify-center rounded-lg text-espresso/55 transition-colors hover:bg-espresso/5 hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel/60";

function IconButton({ label, onClick, expanded, children }: { label: string; onClick: () => void; expanded?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-expanded={expanded} className={iconButton}>
      {children}
    </button>
  );
}

const menuItem = "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-espresso/80 transition-colors hover:bg-parchment disabled:opacity-50";

function MenuItem({ onClick, disabled, danger, children }: { onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} disabled={disabled} className={cn(menuItem, danger && "text-[#9b2c22] hover:bg-[#fbeeec]")}>
      {children}
    </button>
  );
}
