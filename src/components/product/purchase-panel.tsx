"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, ShieldCheck, Truck, Wallet } from "lucide-react";
import type { Product } from "@/types/catalog";
import { cn, formatPrice } from "@/lib/format";
import { ProductBadges } from "./product-badges";
import { WhatsAppOrderButton } from "./whatsapp-order-button";

const MAX_QTY = 10;

export function PurchasePanel({ product, categoryName }: { product: Product; categoryName?: string }) {
  const [color, setColor] = useState(product.colors[0]?.name);
  const [option, setOption] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [optionError, setOptionError] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const optionRef = useRef<HTMLFieldSetElement>(null);

  // Show the mobile sticky bar once the main CTA leaves the viewport.
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const selection = { color, option, quantity };

  const validate = () => {
    if (product.option && !option) {
      setOptionError(true);
      optionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow text-cognac">{categoryName}</p>
        <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-espresso/45">Réf. {product.reference}</p>
      </div>

      <h1 className="display mt-5 text-5xl sm:text-6xl">{product.name}</h1>
      <p className="mt-4 font-serif text-xl italic text-espresso/70">{product.tagline}</p>

      <div className="mt-7 flex items-center gap-4">
        <p className="text-2xl font-medium tracking-wide">{formatPrice(product.price)}</p>
        {product.compareAtPrice && <p className="text-base text-espresso/40 line-through">{formatPrice(product.compareAtPrice)}</p>}
        <ProductBadges badges={product.badges} />
      </div>

      <div className="stitch my-9 text-espresso/25" aria-hidden="true" />

      {/* Colour */}
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="mb-4 flex w-full items-baseline justify-between text-sm">
            <span className="eyebrow text-espresso/60">Coloris</span>
            <span className="font-serif text-lg">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((c) => {
              const active = c.name === color;
              return (
                <label key={c.name} className="cursor-pointer" title={c.name}>
                  <input
                    type="radio"
                    name="color"
                    value={c.name}
                    checked={active}
                    onChange={() => setColor(c.name)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-full ring-offset-2 ring-offset-cream transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-caramel",
                      active ? "ring-1 ring-espresso" : "ring-1 ring-transparent hover:ring-espresso/30",
                    )}
                  >
                    <span className="size-8 rounded-full shadow-inner ring-1 ring-black/10" style={{ backgroundColor: c.hex }} />
                  </span>
                  <span className="sr-only">{c.name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Size / variation */}
      {product.option && (
        <fieldset ref={optionRef} className={cn(product.colors.length > 0 && "mt-8")}>
          <legend className="mb-4 flex w-full items-baseline justify-between text-sm">
            <span className="eyebrow text-espresso/60">{product.option.label}</span>
            <AnimatePresence>
              {optionError && !option && (
                <motion.span
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  role="alert"
                  className="text-xs font-medium text-[#a2362b]"
                >
                  Veuillez choisir une {product.option.label.toLowerCase()}
                </motion.span>
              )}
            </AnimatePresence>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.option.values.map((v) => {
              const active = v === option;
              return (
                <label key={v} className="cursor-pointer">
                  <input
                    type="radio"
                    name="option"
                    value={v}
                    checked={active}
                    onChange={() => {
                      setOption(v);
                      setOptionError(false);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "flex h-11 min-w-14 items-center justify-center rounded-full border px-4 text-sm transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-caramel",
                      active
                        ? "border-espresso bg-espresso text-cream"
                        : optionError
                          ? "border-[#a2362b]/50 hover:border-espresso"
                          : "border-espresso/15 hover:border-espresso",
                    )}
                  >
                    {v}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Quantity */}
      <div className="mt-8 flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-4 text-espresso/60" id="qty-label">Quantité</p>
          <div className="flex h-12 items-center rounded-full border border-espresso/15" role="group" aria-labelledby="qty-label">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Diminuer la quantité"
              className="flex size-12 items-center justify-center rounded-full transition-colors hover:text-caramel disabled:opacity-30"
            >
              <Minus className="size-4" strokeWidth={1.5} />
            </button>
            <output aria-live="polite" className="w-8 text-center text-sm font-semibold tabular-nums">
              {quantity}
            </output>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(MAX_QTY, q + 1))}
              disabled={quantity >= MAX_QTY}
              aria-label="Augmenter la quantité"
              className="flex size-12 items-center justify-center rounded-full transition-colors hover:text-caramel disabled:opacity-30"
            >
              <Plus className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div className="text-right">
          <p className="eyebrow mb-2 text-espresso/50">Total</p>
          <p className="font-serif text-3xl tabular-nums">{formatPrice(product.price * quantity)}</p>
        </div>
      </div>

      {/* Main CTA */}
      <div ref={ctaRef} className="mt-9">
        <WhatsAppOrderButton product={product} selection={selection} validate={validate} className="h-16 w-full text-[0.78rem]" />
        <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-espresso/55">
          <Check className="size-3.5 text-whatsapp" strokeWidth={2} />
          Votre commande est pré-remplie — il ne reste qu&apos;à l&apos;envoyer.
        </p>
      </div>

      <ul className="mt-9 grid grid-cols-3 gap-3 border-y border-espresso/10 py-6 text-center">
        {[
          { Icon: Truck, label: "Livraison offerte", sub: "48 – 72 h" },
          { Icon: Wallet, label: "Paiement", sub: "à la livraison" },
          { Icon: ShieldCheck, label: "Garantie", sub: "atelier 5 ans" },
        ].map(({ Icon, label, sub }) => (
          <li key={label} className="flex flex-col items-center gap-2">
            <Icon className="size-5 text-cognac" strokeWidth={1.25} />
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]">{label}</span>
            <span className="text-xs text-espresso/50">{sub}</span>
          </li>
        ))}
      </ul>

      {/* Mobile sticky order bar */}
      <AnimatePresence>
        {showSticky && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-espresso/10 bg-cream/95 px-5 py-3 backdrop-blur-xl lg:hidden"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg leading-tight">{product.name}</p>
              <p className="text-xs text-espresso/60">
                {formatPrice(product.price * quantity)} · {color}
                {option ? ` · ${option}` : ""}
              </p>
            </div>
            <WhatsAppOrderButton product={product} selection={selection} validate={validate} className="h-12 px-5 text-[0.65rem]">
              Commander
            </WhatsAppOrderButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
