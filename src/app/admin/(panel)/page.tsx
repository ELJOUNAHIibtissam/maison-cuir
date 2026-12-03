import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Clock3, FolderTree, Package, PencilLine, Plus } from "lucide-react";
import { getDashboardData } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";
import { Card, CardHeader, EmptyState, LinkButton, PageTitle, Skeleton, StatusBadge } from "@/components/admin/ui";
import { Price, Thumb } from "@/components/admin/thumb";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageTitle
        title="Tableau de bord"
        description="Vue d'ensemble du catalogue, en temps réel."
        actions={
          <LinkButton href="/admin/produits/nouveau">
            <Plus className="size-4" /> Ajouter un produit
          </LinkButton>
        }
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </div>
  );
}

async function Dashboard() {
  const { stats, recent, updated, lowStock } = await getDashboardData();
  const activeShare = stats.total ? Math.round((stats.active / stats.total) * 100) : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard href="/admin/produits" label="Produits" value={stats.total} Icon={Package} note="Dans le catalogue" />
        <StatCard
          href="/admin/produits?statut=active"
          label="Actifs"
          value={stats.active}
          Icon={CheckCircle2}
          note={`${activeShare} % publiés sur la boutique`}
          accent="text-[#2f6b3d] bg-[#e7f1e8]"
        />
        <StatCard
          href="/admin/produits?statut=draft"
          label="Brouillons"
          value={stats.draft}
          Icon={PencilLine}
          note="Non visibles par les clients"
          accent="text-[#8a5a14] bg-[#fbefdc]"
        />
        <StatCard href="/admin/categories" label="Catégories" value={stats.categories} Icon={FolderTree} note="Collections et sous-catégories" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader
            title="Derniers produits ajoutés"
            description="Les cinq créations les plus récentes"
            action={
              <Link href="/admin/produits" className="inline-flex items-center gap-1 text-xs font-medium text-cognac hover:text-espresso">
                Tout voir <ArrowUpRight className="size-3.5" />
              </Link>
            }
          />
          {recent.length === 0 ? (
            <EmptyState
              icon={<Package className="size-6" strokeWidth={1.25} />}
              title="Aucun produit pour l'instant"
              description="Ajoutez votre première pièce pour la voir apparaître ici."
              action={<LinkButton href="/admin/produits/nouveau">Ajouter un produit</LinkButton>}
            />
          ) : (
            <ul className="divide-y divide-espresso/[0.06]">
              {recent.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-cream/70 sm:px-6">
                    <Thumb src={p.primary_image_url} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-espresso">{p.name}</p>
                      <p className="mt-0.5 truncate text-xs text-espresso/50">
                        {p.sku} · {p.category_name ?? "Sans catégorie"}
                      </p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <Price price={p.price} salePrice={p.sale_price} className="text-sm" />
                      <p className="mt-0.5 text-xs text-espresso/45">{formatDate(p.created_at)}</p>
                    </div>
                    <StatusBadge status={p.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Dernières mises à jour" description="Modifications récentes du catalogue" />
            {updated.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-espresso/50">Aucune modification pour le moment.</p>
            ) : (
              <ol className="relative px-5 py-4 sm:px-6">
                {updated.map((p, i) => (
                  <li key={p.id} className="relative flex gap-4 pb-4 last:pb-0">
                    {i < updated.length - 1 && <span className="absolute left-[0.6rem] top-6 h-full w-px bg-espresso/10" aria-hidden="true" />}
                    <span className="relative mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-parchment ring-4 ring-white">
                      <Clock3 className="size-3 text-cognac" strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/produits/${p.id}`} className="block truncate text-sm font-medium text-espresso hover:text-cognac">
                        {p.name}
                      </Link>
                      <p className="text-xs text-espresso/50">{formatDate(p.updated_at, true)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card>
            <CardHeader title="Stock faible" description="Produits actifs avec 2 pièces ou moins" />
            {lowStock.length === 0 ? (
              <p className="flex items-center justify-center gap-2 px-6 py-8 text-sm text-espresso/50">
                <CheckCircle2 className="size-4 text-[#2f6b3d]" /> Aucun produit en rupture imminente.
              </p>
            ) : (
              <ul className="divide-y divide-espresso/[0.06]">
                {lowStock.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-cream/70 sm:px-6">
                      <AlertTriangle className="size-4 shrink-0 text-[#8a5a14]" strokeWidth={1.75} />
                      <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                      <span className="text-xs font-semibold tabular-nums text-[#8a5a14]">{p.total_stock} en stock</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function StatCard({
  href,
  label,
  value,
  note,
  Icon,
  accent = "text-cognac bg-parchment",
}: {
  href: string;
  label: string;
  value: number;
  note: ReactNode;
  Icon: typeof Package;
  accent?: string;
}) {
  return (
    <Link href={href} className="group block">
      <Card className="relative overflow-hidden p-5 transition-[box-shadow,transform] duration-300 ease-luxe group-hover:-translate-y-0.5 group-hover:shadow-lg sm:p-6">
        <div className="flex items-start justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso/50">{label}</p>
          <span className={`flex size-9 items-center justify-center rounded-xl ${accent}`}>
            <Icon className="size-[1.1rem]" strokeWidth={1.5} />
          </span>
        </div>
        <p className="mt-4 font-serif text-5xl font-light leading-none tabular-nums text-espresso">{value}</p>
        <p className="mt-3 text-xs text-espresso/50">{note}</p>
      </Card>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Chargement">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[9.5rem] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
