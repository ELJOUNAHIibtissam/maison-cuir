import type { ReactNode } from "react";
import type { Product } from "@/types/catalog";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";

type Props = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  products: Product[];
  href: string;
  cta: string;
};

/** Product rail: swipeable on mobile, 4-column grid on desktop. */
export function ProductShowcase({ eyebrow, title, description, products, href, cta }: Props) {
  return (
    <section className="py-24 sm:py-32">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <ButtonLink href={href} variant="outline" arrow>
              {cta}
            </ButtonLink>
          }
        />
      </div>
      <div className="container-luxe mt-14">
        <div className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-auto">
              <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 72vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
