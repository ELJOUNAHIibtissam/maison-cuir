import type { Metadata } from "next";
import { Suspense } from "react";
import { categoryDepths, listCategories } from "@/lib/admin/queries";
import { PageTitle, Skeleton } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/categories/category-manager";

export const metadata: Metadata = { title: "Catégories" };

export default function CategoriesPage() {
  return (
    <div className="space-y-2">
      <PageTitle title="Catégories" description="Collections, sous-catégories et visibilité sur la boutique." />
      <Suspense fallback={<CategoriesSkeleton />}>
        <Categories />
      </Suspense>
    </div>
  );
}

async function Categories() {
  const categories = await listCategories();
  return <CategoryManager categories={categories} depths={Object.fromEntries(categoryDepths(categories))} />;
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-6 pt-4" aria-busy="true">
      <Skeleton className="ml-auto h-10 w-48" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
