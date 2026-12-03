import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { categoryDepths, getCategoryOptions, getProductForEdit } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/products/product-form";
import { FormSkeleton } from "@/components/admin/products/form-skeleton";

export const metadata: Metadata = { title: "Modifier le produit" };

type Params = Promise<{ id: string }>;

export default function EditProductPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: { params: Params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [product, categories] = await Promise.all([getProductForEdit(id), getCategoryOptions()]);
  if (!product) notFound();
  const depths = categoryDepths(categories);

  return (
    <div className="space-y-8">
      <PageTitle
        title={product.name}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge status={product.status} />
            <span>Réf. {product.sku}</span>
            <span className="text-espresso/40">·</span>
            <span>Modifié le {formatDate(product.updated_at, true)}</span>
          </span>
        }
      />
      {/* Remounts with fresh server data after each save. */}
      <ProductForm key={product.updated_at} product={product} categories={categories.map((c) => ({ ...c, depth: depths.get(c.id) ?? 0 }))} />
    </div>
  );
}
