import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCatalog } from "@/lib/products";
import { cn } from "@/lib/format";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

// Editorial, asymmetric layout: the first collection is a tall feature tile.
const layout = [
  "md:col-span-6 md:row-span-2 aspect-[4/5] md:aspect-auto",
  "md:col-span-6 aspect-[16/10]",
  "md:col-span-3 aspect-[4/5]",
  "md:col-span-3 aspect-[4/5]",
];

export async function FeaturedCollections() {
  const { categories, products } = await getCatalog();
  // Editorial grid built for four tiles: the first four top-level collections.
  const collections = categories.filter((c) => !c.parentId).slice(0, 4);
  if (collections.length === 0) return null;
  const count = (slug: string) => products.filter((p) => p.categoryPath.includes(slug)).length;

  return (
    <section id="collections" className="container-luxe scroll-mt-24 py-24 sm:py-32">
      <SectionHeading
        eyebrow="Les collections"
        title={
          <>
            {collections.length === 4 ? "Quatre univers," : "Nos univers,"}
            <br />
            <em className="text-cognac">une même exigence.</em>
          </>
        }
        action={
          <ButtonLink href="/boutique" variant="outline" arrow>
            Tout explorer
          </ButtonLink>
        }
      />

      <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-12 md:grid-rows-2 md:gap-5">
        {collections.map((c, i) => (
          <Reveal key={c.slug} delay={i * 0.08} className={cn("relative", layout[i])}>
            <Link
              href={`/boutique?categorie=${c.slug}`}
              className="group absolute inset-0 block overflow-hidden bg-chocolate text-cream"
            >
              {c.image && (
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  quality={80}
                  className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.07]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent transition-opacity duration-700 group-hover:opacity-90" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8">
                <div>
                  <p className="eyebrow mb-3 !text-[0.6rem] text-cream/70">
                    0{i + 1} — {count(c.slug)} pièces
                  </p>
                  <h3 className={cn("font-serif font-light leading-none", i === 0 ? "text-5xl sm:text-6xl" : "text-4xl")}>{c.name}</h3>
                  <p className="mt-3 max-h-0 max-w-xs overflow-hidden text-sm text-cream/75 opacity-0 transition-all duration-700 ease-luxe group-hover:max-h-20 group-hover:opacity-100">
                    {c.description}
                  </p>
                </div>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-cream/40 transition-all duration-500 ease-luxe group-hover:rotate-45 group-hover:border-cream group-hover:bg-cream group-hover:text-espresso">
                  <ArrowUpRight className="size-5" strokeWidth={1.25} />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
