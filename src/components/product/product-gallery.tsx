"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/types/catalog";
import { cn } from "@/lib/format";
import { ImagePlaceholder } from "./image-placeholder";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const count = images.length;
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);
  const current = images[index];

  if (!current) {
    return (
      <div className="relative aspect-[4/5] bg-parchment">
        <ImagePlaceholder label={name} />
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {/* Thumbnails */}
      <div className="scrollbar-none flex gap-3 overflow-x-auto lg:w-24 lg:flex-col lg:overflow-visible" role="tablist" aria-label={`Photos de ${name}`}>
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Afficher la photo ${i + 1}`}
            onClick={() => setIndex(i)}
            className={cn(
              "relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-parchment transition-all duration-500 lg:w-full",
              i === index ? "opacity-100 ring-1 ring-espresso ring-offset-2 ring-offset-cream" : "opacity-55 hover:opacity-100",
            )}
          >
            <Image src={img.src} alt="" fill sizes="96px" quality={70} className="object-cover" />
          </button>
        ))}
      </div>

      {/* Main image with hover zoom */}
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden bg-parchment"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={current.src}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              priority={index === 0}
              quality={90}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 ease-out"
              style={
                zoom
                  ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                  : { transform: "scale(1)" }
              }
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
          <span className="rounded-full bg-cream/90 px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.2em] text-espresso backdrop-blur">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <div className="pointer-events-auto flex gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Photo précédente"
              className="flex size-11 items-center justify-center rounded-full bg-cream/90 text-espresso backdrop-blur transition-colors hover:bg-espresso hover:text-cream"
            >
              <ChevronLeft className="size-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Photo suivante"
              className="flex size-11 items-center justify-center rounded-full bg-cream/90 text-espresso backdrop-blur transition-colors hover:bg-espresso hover:text-cream"
            >
              <ChevronRight className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
