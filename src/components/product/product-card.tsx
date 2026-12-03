import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import { cn, formatPrice } from "@/lib/format";
import { ProductBadges } from "./product-badges";
import { WhatsAppOrderButton } from "./whatsapp-order-button";
import { ImagePlaceholder } from "./image-placeholder";

type ProductCardProps = {
  product: Product;
  /** Pass true for above-the-fold cards. */
  priority?: boolean;
  sizes?: string;
  className?: string;
};

export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw",
  className,
}: ProductCardProps) {
  const href = `/boutique/${product.slug}`;
  const [main, hover] = [product.images[0], product.images[1] ?? product.images[0]];

  return (
    <article className={cn("group/card relative flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-parchment">
        <Link href={href} className="absolute inset-0" aria-label={`Voir ${product.name}`}>
          {main ? (
            <>
              <Image
                src={main.src}
                alt={main.alt}
                fill
                sizes={sizes}
                priority={priority}
                quality={80}
                className="object-cover transition-[transform,opacity] duration-[1.4s] ease-luxe group-hover/card:scale-[1.06] group-hover/card:opacity-0"
              />
              <Image
                src={hover.src}
                alt=""
                fill
                sizes={sizes}
                quality={80}
                className="scale-[1.06] object-cover opacity-0 transition-[transform,opacity] duration-[1.4s] ease-luxe group-hover/card:scale-100 group-hover/card:opacity-100"
              />
            </>
          ) : (
            <ImagePlaceholder />
          )}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover/card:opacity-100" />
        </Link>

        <ProductBadges badges={product.badges} className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4" />

        {/* Quick actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 sm:inset-x-4 sm:bottom-4 lg:translate-y-4 lg:opacity-0 lg:transition-all lg:duration-700 lg:ease-luxe lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:translate-y-0 lg:group-focus-within/card:opacity-100">
          <Link
            href={href}
            tabIndex={-1}
            className="hidden h-11 flex-1 items-center justify-center rounded-full bg-cream/95 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-espresso backdrop-blur transition-colors duration-500 hover:bg-espresso hover:text-cream lg:flex"
          >
            Découvrir
          </Link>
          <WhatsAppOrderButton
            product={product}
            selection={{ color: product.colors[0]?.name, quantity: 1 }}
            iconOnly
            className="ml-auto shadow-lg lg:ml-0"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="eyebrow mb-2 !text-[0.6rem] text-espresso/45">{product.categoryName}</p>
          <h3 className="font-serif text-xl leading-tight text-espresso sm:text-[1.4rem]">
            <Link href={href} className="link-underline">
              {product.name}
            </Link>
          </h3>
          <ul className="mt-3 flex items-center gap-1.5" aria-label="Coloris disponibles">
            {product.colors.map((c) => (
              <li
                key={c.name}
                title={c.name}
                className="size-3 rounded-full ring-1 ring-espresso/15 ring-offset-1 ring-offset-cream"
                style={{ backgroundColor: c.hex }}
              >
                <span className="sr-only">{c.name}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 items-baseline gap-2 sm:block sm:text-right">
          <p className="text-sm font-semibold tracking-wide text-espresso">{formatPrice(product.price)}</p>
          {product.compareAtPrice && (
            <p className="text-xs text-espresso/40 line-through sm:mt-1">{formatPrice(product.compareAtPrice)}</p>
          )}
        </div>
      </div>
    </article>
  );
}
