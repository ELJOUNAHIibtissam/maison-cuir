import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ShopExplorer, ShopExplorerFallback } from "@/components/shop/shop-explorer";
import { getCatalog } from "@/lib/products";

export const metadata: Metadata = {
  title: "La Boutique",
  description:
    "Sacs, petite maroquinerie, chaussures et vestes en cuir pleine fleur, fabriqués à la main à Fès. Commandez en un message sur WhatsApp.",
  alternates: { canonical: "/boutique" },
};

export default function ShopPage() {
  return (
    <>
      <PageHeader
        eyebrow="Collection permanente"
        title={
          <>
            La <em className="text-cognac">Boutique</em>
          </>
        }
        description="Chaque pièce est façonnée à la main dans notre atelier. Choisissez votre modèle, puis finalisez votre commande en un message sur WhatsApp — paiement à la livraison."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Boutique" }]}
      />
      <Suspense fallback={<ShopExplorerFallback />}>
        <ShopCatalog />
      </Suspense>
    </>
  );
}

async function ShopCatalog() {
  const { products, categories } = await getCatalog();
  return <ShopExplorer products={products} categories={categories} />;
}
