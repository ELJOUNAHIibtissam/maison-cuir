import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle, MousePointerClick, PackageCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getCatalog, getProductBySlug, getRelatedProducts } from "@/lib/products";
import { Breadcrumbs } from "@/components/layout/page-header";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // Cache Components needs at least one param at build time; unknown slugs render on demand.
  if (products.length === 0) return [{ slug: "__aucun-produit__" }];
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/boutique/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable" };
  const cover = product.images[0];
  return {
    title: product.name,
    description: `${product.tagline} ${product.description[0] ?? ""}`.trim().slice(0, 160),
    alternates: { canonical: `/boutique/${product.slug}` },
    openGraph: {
      title: `${product.name} · ${siteConfig.name}`,
      description: product.tagline,
      images: cover ? [{ url: cover.src, alt: cover.alt }] : undefined,
    },
  };
}

const orderSteps = [
  { Icon: MousePointerClick, title: "Choisissez", text: "Coloris, taille et quantité." },
  { Icon: MessageCircle, title: "Envoyez", text: "Le message WhatsApp est pré-rempli." },
  { Icon: PackageCheck, title: "Recevez", text: "Livraison offerte, paiement à réception." },
];

export default async function ProductPage({ params }: PageProps<"/boutique/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const { categories } = await getCatalog();
  const crumbs = product.categoryPath
    .map((s) => categories.find((c) => c.slug === s))
    .filter((c) => c !== undefined)
    .map((c) => ({ label: c.name, href: `/boutique?categorie=${c.slug}` }));
  const related = await getRelatedProducts(product, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    description: product.description.join(" "),
    image: product.images.map((i) => i.src),
    brand: { "@type": "Brand", name: siteConfig.name },
    color: product.colors.map((c) => c.name).join(", ") || undefined,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: siteConfig.currency.code,
      // Pieces without stock are still made to order.
      availability: product.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/BackOrder",
      url: `${siteConfig.url}/boutique/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="container-luxe pb-24 pt-36 sm:pt-40">
        <Breadcrumbs
          items={[
            { label: "Accueil", href: "/" },
            { label: "Boutique", href: "/boutique" },
            ...crumbs,
            { label: product.name },
          ]}
        />

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-28">
              <ProductGallery images={product.images} name={product.name} />
            </div>
          </div>

          <div className="lg:col-span-5">
            <PurchasePanel product={product} categoryName={product.categoryName} />

            {/* Description & specs */}
            <div className="mt-12 space-y-12">
              {product.description.length > 0 && (
              <div>
                <h2 className="eyebrow mb-5 text-cognac">La pièce</h2>
                <div className="space-y-4 leading-relaxed text-espresso/75">
                  {product.description.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              </div>
              )}

              {product.specs.length > 0 && (
              <div>
                <h2 className="eyebrow mb-5 text-cognac">Caractéristiques</h2>
                <dl className="divide-y divide-espresso/10 border-y border-espresso/10">
                  {product.specs.map((s, i) => (
                    <div key={`${s.label}-${i}`} className="grid grid-cols-[9rem_1fr] gap-4 py-4 text-sm">
                      <dt className="text-espresso/50">{s.label}</dt>
                      <dd className="text-espresso">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              )}

              <details className="group border-b border-espresso/10 pb-5">
                <summary className="flex cursor-pointer list-none items-center justify-between">
                  <h2 className="eyebrow text-cognac">Livraison & retours</h2>
                  <span className="text-xl font-light transition-transform duration-500 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-espresso/70">
                  <p>Livraison offerte partout au Maroc sous 48 à 72 h ouvrées. Expédition internationale sur demande.</p>
                  <p>Paiement à la livraison, en espèces ou par carte selon la ville.</p>
                  <p>Échange ou retour accepté sous 14 jours si la pièce n&apos;a pas été portée.</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* How ordering works */}
      <section className="grain border-y border-espresso/10 bg-parchment">
        <div className="container-luxe relative z-10 grid gap-10 py-16 md:grid-cols-[1fr_2fr] md:items-center">
          <Reveal>
            <p className="eyebrow mb-3 text-cognac">Commande simplifiée</p>
            <p className="display text-4xl">Trois gestes, aucun formulaire.</p>
          </Reveal>
          <ol className="grid gap-8 sm:grid-cols-3">
            {orderSteps.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <li className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-espresso text-cream">
                    <Icon className="size-5" strokeWidth={1.25} />
                  </span>
                  <div>
                    <p className="font-serif text-xl">
                      <span className="mr-2 text-sm italic text-caramel">0{i + 1}</span>
                      {title}
                    </p>
                    <p className="mt-1 text-sm text-espresso/60">{text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
      <section className="container-luxe py-24 sm:py-32">
        <SectionHeading
          eyebrow="Vous aimerez aussi"
          title={
            <>
              Pièces <em className="text-cognac">complémentaires</em>
            </>
          }
        />
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {related.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>
      )}
    </>
  );
}
