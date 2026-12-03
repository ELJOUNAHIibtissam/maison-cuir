import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import { editorial } from "@/lib/images";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";

/** Editorial feature image beside a grid of the latest pieces. */
export function NewArrivals({ products }: { products: Product[] }) {
  const [first, ...rest] = products;
  return (
    <section className="bg-parchment py-24 sm:py-32">
      <div className="container-luxe">
        <SectionHeading
          eyebrow="Nouveautés"
          title={
            <>
              Fraîchement sorties
              <br />
              <em className="text-cognac">de l&apos;atelier.</em>
            </>
          }
          description="Les dernières créations de nos artisans, en séries courtes. Chaque saison, quelques pièces seulement rejoignent la collection permanente."
          action={
            <ButtonLink href="/boutique?tri=nouveautes" variant="outline" arrow>
              Toutes les nouveautés
            </ButtonLink>
          }
        />

        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-6">
          <RevealImage className="relative min-h-[480px] overflow-hidden lg:col-span-6 lg:row-span-2">
            <Link href={first ? `/boutique/${first.slug}` : "/boutique"} className="group absolute inset-0 block text-cream">
              <Image
                src={editorial.woven}
                alt="Cabas en cuir tressé à la main avec chaîne dorée"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                quality={85}
                className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 sm:p-10">
                <p className="eyebrow mb-3 text-sand">Pièce de la saison</p>
                <p className="display text-4xl sm:text-5xl">Le tressage, réinventé.</p>
                <p className="mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-cream/80 underline decoration-caramel underline-offset-8">
                  Découvrir {first?.name}
                </p>
              </div>
            </Link>
          </RevealImage>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:col-span-6">
            {rest.slice(0, 4).map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
