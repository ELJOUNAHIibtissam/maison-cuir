import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, PackageSearch, Plus } from "lucide-react";
import {
  PAGE_SIZE,
  PRODUCT_SORTS,
  categoryDepths,
  getCategoryOptions,
  listProducts,
  type ProductSort,
} from "@/lib/admin/queries";
import { cn, formatDate } from "@/lib/format";
import { Card, EmptyState, LinkButton, PageTitle, Skeleton, StatusBadge } from "@/components/admin/ui";
import { Price, Thumb } from "@/components/admin/thumb";
import { ProductsToolbar } from "@/components/admin/products/products-toolbar";
import { ProductRowActions } from "@/components/admin/products/product-row-actions";

export const metadata: Metadata = { title: "Produits" };

type SearchParams = Record<string, string | string[] | undefined>;

export default function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <div className="space-y-6">
      <PageTitle
        title="Produits"
        description="Recherchez, filtrez et gérez toutes les pièces du catalogue."
        actions={
          <LinkButton href="/admin/produits/nouveau">
            <Plus className="size-4" /> Ajouter un produit
          </LinkButton>
        }
      />
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function ProductsView({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const sortParam = first(sp.tri);
  const sort: ProductSort = sortParam && sortParam in PRODUCT_SORTS ? (sortParam as ProductSort) : "recent";
  const statusParam = first(sp.statut);
  const status = statusParam === "active" || statusParam === "draft" ? statusParam : undefined;
  const categoryParam = first(sp.categorie);
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);

  const [categories, list] = await Promise.all([
    getCategoryOptions(),
    listProducts({
      q: first(sp.q),
      status,
      category: categoryParam && /^[0-9a-f-]{36}$/i.test(categoryParam) ? categoryParam : undefined,
      sort,
      page,
    }),
  ]);

  const depths = categoryDepths(categories);
  const filtered = Boolean(first(sp.q) || status || categoryParam);

  const href = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      const value = first(v);
      if (value) params.set(k, value);
    }
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const qs = params.toString();
    return qs ? `/admin/produits?${qs}` : "/admin/produits";
  };

  /** Column header that toggles between two sort orders. */
  const sortHeader = ({ label, asc, desc, className }: { label: string; asc: ProductSort; desc: ProductSort; className?: string }) => {
    const active = sort === asc || sort === desc;
    const next = sort === desc ? asc : desc;
    const Icon = !active ? ChevronsUpDown : sort === asc ? ArrowUp : ArrowDown;
    return (
      <th key={label} scope="col" className={cn("px-4 py-3 font-medium", className)} aria-sort={!active ? "none" : sort === asc ? "ascending" : "descending"}>
        <Link href={href({ tri: next === "recent" ? null : next, page: null })} scroll={false} className={cn("inline-flex items-center gap-1 hover:text-espresso", active && "text-espresso")}>
          {label}
          <Icon className="size-3.5" />
        </Link>
      </th>
    );
  };

  const from = (list.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(list.total, list.page * PAGE_SIZE);

  return (
    <Card>
      <div className="border-b border-espresso/[0.07] p-4 sm:p-5">
        <ProductsToolbar
          categories={categories.map((c) => ({ value: c.id, label: c.name, depth: depths.get(c.id) ?? 0 }))}
          sorts={Object.entries(PRODUCT_SORTS).map(([value, s]) => ({ value, label: s.label }))}
        />
      </div>

      {list.items.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="size-6" strokeWidth={1.25} />}
          title={filtered ? "Aucun produit ne correspond" : "Le catalogue est vide"}
          description={filtered ? "Modifiez la recherche ou les filtres pour élargir les résultats." : "Ajoutez votre première pièce pour commencer à remplir la boutique."}
          action={
            filtered ? (
              <LinkButton href="/admin/produits" variant="secondary">
                Effacer les filtres
              </LinkButton>
            ) : (
              <LinkButton href="/admin/produits/nouveau">
                <Plus className="size-4" /> Ajouter un produit
              </LinkButton>
            )
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="border-b border-espresso/[0.07] bg-cream/50 text-left text-xs text-espresso/50">
                <tr>
                  {sortHeader({ label: "Produit", asc: "name-asc", desc: "name-desc", className: "pl-5 sm:pl-6" })}
                  <th scope="col" className="px-4 py-3 font-medium">
                    Catégorie
                  </th>
                  {sortHeader({ label: "Prix", asc: "price-asc", desc: "price-desc" })}
                  {sortHeader({ label: "Stock", asc: "stock-asc", desc: "stock-desc" })}
                  <th scope="col" className="px-4 py-3 font-medium">
                    Statut
                  </th>
                  {sortHeader({ label: "Créé le", asc: "oldest", desc: "recent" })}
                  <th scope="col" className="py-3 pl-4 pr-5 text-right font-medium sm:pr-6">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/[0.06]">
                {list.items.map((p) => (
                  <tr key={p.id} className="group transition-colors hover:bg-cream/60">
                    <td className="py-3 pl-5 pr-4 sm:pl-6">
                      <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3">
                        <Thumb src={p.primary_image_url} alt="" size={44} />
                        <span className="min-w-0">
                          <span className="block max-w-[16rem] truncate font-medium text-espresso group-hover:text-cognac">{p.name}</span>
                          <span className="block text-xs text-espresso/45">{p.sku}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-espresso/70">{p.category_name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Price price={p.price} salePrice={p.sale_price} />
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {p.variant_count === 0 ? (
                        <span className="text-espresso/35">—</span>
                      ) : (
                        <span className={cn(p.total_stock === 0 ? "font-medium text-[#9b2c22]" : p.total_stock <= 2 ? "font-medium text-[#8a5a14]" : "text-espresso")}>
                          {p.total_stock}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-espresso/60">{formatDate(p.created_at)}</td>
                    <td className="py-3 pl-4 pr-4 sm:pr-5">
                      <ProductRowActions product={p} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-espresso/[0.07] px-5 py-4 text-sm text-espresso/60 sm:flex-row sm:px-6">
            <p>
              <span className="font-medium text-espresso">
                {from}–{to}
              </span>{" "}
              sur <span className="font-medium text-espresso">{list.total}</span> produit{list.total > 1 ? "s" : ""}
            </p>
            {list.pageCount > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-1">
                <PageLink href={href({ page: String(list.page - 1) })} disabled={list.page <= 1} label="Page précédente">
                  <ChevronLeft className="size-4" />
                </PageLink>
                {pageWindow(list.page, list.pageCount).map((n, i) =>
                  n === null ? (
                    <span key={`gap-${i}`} className="px-1 text-espresso/35">
                      …
                    </span>
                  ) : (
                    <PageLink key={n} href={href({ page: n === 1 ? null : String(n) })} current={n === list.page} label={`Page ${n}`}>
                      {n}
                    </PageLink>
                  ),
                )}
                <PageLink href={href({ page: String(list.page + 1) })} disabled={list.page >= list.pageCount} label="Page suivante">
                  <ChevronRight className="size-4" />
                </PageLink>
              </nav>
            )}
          </div>
        </>
      )}
    </Card>
  );
}

/** 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(current: number, count: number): (number | null)[] {
  const pages = new Set([1, count, current - 1, current, current + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(null);
    out.push(n);
  });
  return out;
}

function PageLink({ href, disabled, current, label, children }: { href: string; disabled?: boolean; current?: boolean; label: string; children: React.ReactNode }) {
  const cls = cn(
    "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm tabular-nums transition-colors",
    current ? "bg-espresso text-cream" : "text-espresso/70 hover:bg-espresso/5 hover:text-espresso",
    disabled && "pointer-events-none opacity-35",
  );
  if (disabled) return <span className={cls} aria-hidden="true">{children}</span>;
  return (
    <Link href={href} scroll={false} aria-label={label} aria-current={current ? "page" : undefined} className={cls}>
      {children}
    </Link>
  );
}

function ProductsSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Chargement des produits">
      <div className="flex gap-3 border-b border-espresso/[0.07] p-5">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="hidden h-10 w-48 sm:block" />
        <Skeleton className="hidden h-10 w-36 sm:block" />
      </div>
      <div className="divide-y divide-espresso/[0.06]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-3.5">
            <Skeleton className="size-11 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="hidden h-3.5 w-24 md:block" />
            <Skeleton className="hidden h-3.5 w-20 md:block" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </Card>
  );
}
