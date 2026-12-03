import { siteConfig } from "@/config/site";
import type { Product } from "@/types/catalog";
import { formatPrice } from "@/lib/format";

export type OrderSelection = {
  color?: string;
  /** Value of the product's extra option (size, width…), if any. */
  option?: string;
  quantity: number;
};

/** Absolute URL of a product page. */
export function productUrl(slug: string, origin: string = siteConfig.url) {
  return `${origin.replace(/\/$/, "")}/boutique/${slug}`;
}

/** Builds the pre-filled order message sent to the seller. */
export function buildOrderMessage(product: Product, selection: OrderSelection, origin?: string) {
  const quantity = Math.max(1, Math.floor(selection.quantity) || 1);
  const lines = [
    siteConfig.whatsapp.greeting,
    "",
    `*${product.name}*`,
    `• Référence : ${product.reference}`,
    `• Couleur : ${selection.color ?? product.colors[0]?.name ?? "—"}`,
    product.option ? `• ${product.option.label} : ${selection.option ?? "à préciser"}` : null,
    `• Quantité : ${quantity}`,
    `• Prix unitaire : ${formatPrice(product.price)}`,
    quantity > 1 ? `• Total : ${formatPrice(product.price * quantity)}` : null,
    `• Lien : ${productUrl(product.slug, origin)}`,
    "",
    "Merci de me confirmer la disponibilité et les modalités de livraison.",
  ];
  return lines.filter((l): l is string => l !== null).join("\n");
}

/** Official wa.me deep link with an optional pre-filled message. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${siteConfig.whatsapp.phoneNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function orderLink(product: Product, selection: OrderSelection, origin?: string) {
  return whatsappLink(buildOrderMessage(product, selection, origin));
}
