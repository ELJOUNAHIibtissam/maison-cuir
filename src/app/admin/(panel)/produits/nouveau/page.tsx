import type { Metadata } from "next";
import { Suspense } from "react";
import { categoryDepths, getCategoryOptions } from "@/lib/admin/queries";
import { PageTitle } from "@/components/admin/ui";
import { FormSkeleton } from "@/components/admin/products/form-skeleton";
import { ProductForm } from "@/components/admin/products/product-form";

export const metadata: Metadata = { title: "Nouveau produit" };

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="Nouveau produit" description="Renseignez la fiche, ajoutez les photos et les variantes, puis publiez." />
      <Suspense fallback={<FormSkeleton />}>
        <NewProductForm />
      </Suspense>
    </div>
  );
}

async function NewProductForm() {
  const categories = await getCategoryOptions();
  const depths = categoryDepths(categories);
  return <ProductForm categories={categories.map((c) => ({ ...c, depth: depths.get(c.id) ?? 0 }))} />;
}
