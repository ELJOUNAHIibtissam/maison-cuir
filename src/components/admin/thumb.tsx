import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/format";

/** Square product thumbnail for tables and lists. */
export function Thumb({ src, alt = "", className, size = 48 }: { src?: string | null; alt?: string; className?: string; size?: number }) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-lg bg-parchment ring-1 ring-espresso/[0.06]", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes={`${size * 2}px`} quality={70} className="object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center text-espresso/25">
          <ImageOff className="size-4" strokeWidth={1.5} />
        </span>
      )}
    </span>
  );
}

export function Price({ price, salePrice, className }: { price: number; salePrice: number | null; className?: string }) {
  const onSale = salePrice !== null && salePrice < price;
  const fmt = new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 });
  return (
    <span className={cn("whitespace-nowrap tabular-nums", className)}>
      <span className="font-medium text-espresso">{fmt.format(onSale ? salePrice : price)} MAD</span>
      {onSale && <span className="ml-2 text-xs text-espresso/40 line-through">{fmt.format(price)}</span>}
    </span>
  );
}
