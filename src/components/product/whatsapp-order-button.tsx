"use client";

import type { MouseEvent, ReactNode } from "react";
import type { Product } from "@/types/catalog";
import { orderLink, type OrderSelection } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/format";

type Props = {
  product: Product;
  selection: OrderSelection;
  className?: string;
  children?: ReactNode;
  /** Show only the icon (for compact placements). */
  iconOnly?: boolean;
  /** Return false to cancel the redirect (e.g. a required size is missing). */
  validate?: () => boolean;
};

/**
 * Real anchor to wa.me (works without JS, opens the WhatsApp app on mobile).
 * On click we rebuild the link with the live origin so the product URL in the
 * message always points to the domain the customer is browsing.
 */
export function WhatsAppOrderButton({ product, selection, className, children, iconOnly, validate }: Props) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    if (validate && !validate()) {
      e.preventDefault();
      return;
    }
    e.currentTarget.href = orderLink(product, selection, window.location.origin);
  };

  return (
    <a
      href={orderLink(product, selection)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={iconOnly ? `Commander ${product.name} sur WhatsApp` : undefined}
      className={cn(
        "group/wa inline-flex items-center justify-center gap-3 rounded-full bg-whatsapp font-sans text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-white transition-[background-color,transform] duration-500 ease-luxe hover:bg-[#17703c] active:scale-[0.98]",
        iconOnly ? "size-11" : "h-12 px-6",
        className,
      )}
    >
      <WhatsAppIcon className={cn(iconOnly ? "size-5" : "size-[1.15rem]", "transition-transform duration-500 ease-luxe group-hover/wa:-rotate-12")} />
      {!iconOnly && <span>{children ?? "Commander sur WhatsApp"}</span>}
    </a>
  );
}
