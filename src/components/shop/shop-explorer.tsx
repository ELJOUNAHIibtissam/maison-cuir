"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/types/catalog";
import { cn } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { ProductCard } from "@/components/product/product-card";
import { WhatsAppIcon } from "@/components/ui/icons";

const SORTS = [
  { value: "selection", label: "Notre sélection" },
  { value: "popularite", label: "Popularité" },
  { value: "nouveautes", label: "Nouveautés" },
  { value: "prix-croissant", label: "Prix croissant" },
  { value: "prix-decroissant", label: "Prix décroissant" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function matches(p: Product, query: string) {
  if (!query) return true;
  const haystack = normalize([p.name, p.tagline, p.reference, p.categoryName, ...p.colors.map((c) => c.name)].join(" "));
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function sortProducts(list: Product[], sort: SortValue) {
  const copy = [...list];
  switch (sort) {
    case "popularite":
      return copy.sort((a, b) => Number(b.badges.includes("Best-seller")) - Number(a.badges.includes("Best-seller")));
    case "nouveautes":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "prix-croissant":
      return copy.sort((a, b) => a.price - b.price);
    case "prix-decroissant":
      return copy.sort((a, b) => b.price - a.price);
    default:
      return copy;
  }
}

export function ShopExplorer({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  // The URL is the source of truth for category & sort (shareable, back-button friendly).
  const rawCategory = searchParams.get("categorie");
  const category = categories.some((c) => c.slug === rawCategory) ? rawCategory : null;
  const rawSort = searchParams.get("tri");
  const sort: SortValue = SORTS.some((s) => s.value === rawSort) ? (rawSort as SortValue) : "selection";

  // Search text is kept locally for instant feedback, then mirrored to the URL.
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    setQuery(urlQuery);
  }

  const updateParams = (patch: Record<string, string | null>) => {
    // Read the live URL (not the render-time snapshot) so delayed updates never resurrect stale params.
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Debounce writing the search query into the URL.
  useEffect(() => {
    if (query === urlQuery) return;
    const t = setTimeout(() => updateParams({ q: query.trim() || null }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, categories, query]);

  // Header search icon links to /boutique#recherche — focus the field.
  useEffect(() => {
    const focusIfHash = () => {
      if (window.location.hash === "#recherche") inputRef.current?.focus({ preventScroll: false });
    };
    focusIfHash();
    window.addEventListener("hashchange", focusIfHash);
    return () => window.removeEventListener("hashchange", focusIfHash);
  }, []);

  const results = useMemo(() => {
    const filtered = products.filter((p) => (!category || p.categoryPath.includes(category)) && matches(p, query));
    return sortProducts(filtered, sort);
  }, [products, category, query, sort]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    const searched = products.filter((p) => matches(p, query));
    map.set("all", searched.length);
    for (const c of categories) map.set(c.slug, searched.filter((p) => p.categoryPath.includes(c.slug)).length);
    return map;
  }, [products, categories, query]);

  const hasFilters = Boolean(category || query || sort !== "selection");
  const reset = () => {
    setQuery("");
    router.replace(pathname, { scroll: false });
  };

  const activeCategory = categories.find((c) => c.slug === category);
  const activeTop = activeCategory?.parentId ? categories.find((c) => c.id === activeCategory.parentId) : activeCategory;
  const tabs: { slug: string | null; name: string }[] = [{ slug: null, name: "Tout" }, ...categories.filter((c) => !c.parentId)];
  const subTabs = activeTop ? categories.filter((c) => c.parentId === activeTop.id) : [];

  return (
    <section className="container-luxe pb-24 sm:pb-32">
      {/* Toolbar */}
      <div className="relative z-30 -mx-5 lg:sticky lg:top-[5rem] border-b border-espresso/10 bg-cream/92 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category tabs */}
          <div className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Catégories">
            {tabs.map((t) => {
              const active = (activeTop?.slug ?? null) === t.slug;
              const count = counts.get(t.slug ?? "all") ?? 0;
              return (
                <button
                  key={t.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParams({ categorie: t.slug })}
                  className={cn(
                    "relative flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[0.68rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-500",
                    active ? "text-cream" : "text-espresso/70 hover:text-espresso",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="category-pill"
                      className="absolute inset-0 rounded-full bg-espresso"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="relative">{t.name}</span>
                  <span className={cn("relative text-[0.6rem] tabular-nums", active ? "text-cream/60" : "text-espresso/35")}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:flex sm:items-center">
            {/* Search */}
            <label className="relative flex h-11 items-center sm:flex-1 lg:w-72 lg:flex-none">
              <span className="sr-only">Rechercher un produit</span>
              <Search className="pointer-events-none absolute left-4 size-4 text-espresso/45" strokeWidth={1.5} />
              <input
                ref={inputRef}
                id="recherche"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sac, portefeuille, cognac…"
                autoComplete="off"
                className="h-full w-full scroll-mt-48 rounded-full border border-espresso/15 bg-transparent pl-11 pr-10 text-sm placeholder:text-espresso/40 focus:border-espresso focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-2 flex size-8 items-center justify-center rounded-full text-espresso/50 hover:bg-espresso/5 hover:text-espresso"
                >
                  <X className="size-4" strokeWidth={1.5} />
                </button>
              )}
            </label>

            {/* Sort */}
            <label className="relative flex h-11 shrink-0 items-center">
              <span className="sr-only">Trier par</span>
              <SlidersHorizontal className="pointer-events-none absolute left-4 size-4 text-espresso/60" strokeWidth={1.5} />
              <select
                value={sort}
                onChange={(e) => updateParams({ tri: e.target.value === "selection" ? null : e.target.value })}
                className="h-full w-full cursor-pointer appearance-none rounded-full border border-espresso/15 bg-transparent pl-11 pr-10 text-[0.68rem] font-semibold uppercase tracking-[0.16em] hover:border-espresso focus:border-espresso focus:outline-none"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 size-4 text-espresso/60" strokeWidth={1.5} />
            </label>
          </div>
        </div>
      </div>

      {subTabs.length > 0 && activeTop && (
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pt-6" aria-label={`Sous-catégories ${activeTop.name}`}>
          {[{ slug: activeTop.slug, name: `Tout ${activeTop.name.toLowerCase()}` }, ...subTabs].map((t) => {
            const active = category === t.slug;
            return (
              <button
                key={t.slug}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ categorie: t.slug })}
                className={cn(
                  "h-9 shrink-0 rounded-full border px-4 text-[0.65rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-300",
                  active ? "border-espresso bg-espresso text-cream" : "border-espresso/15 text-espresso/70 hover:border-espresso hover:text-espresso",
                )}
              >
                {t.name}
                <span className={cn("ml-2 tabular-nums", active ? "text-cream/60" : "text-espresso/35")}>{counts.get(t.slug) ?? 0}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Result summary */}
      <div className="flex items-center justify-between py-8">
        <p className="text-sm text-espresso/60" aria-live="polite">
          <span className="font-serif text-2xl text-espresso">{results.length}</span>{" "}
          {results.length > 1 ? "pièces" : "pièce"}
          {query && (
            <>
              {" "}pour « <span className="text-espresso">{query}</span> »
            </>
          )}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="link-underline text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-espresso/70 hover:text-espresso"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {/* Grid */}
      {results.length > 0 ? (
        <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {results.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <div className="flex flex-col items-center border border-dashed border-espresso/20 px-6 py-24 text-center">
          <p className="display text-4xl">Aucune pièce trouvée.</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-espresso/60">
            Essayez un autre mot-clé, ou demandez directement à nos artisans : beaucoup de nos créations peuvent être réalisées sur commande.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center rounded-full border border-espresso/25 px-7 text-[0.72rem] font-semibold uppercase tracking-[0.22em] transition-colors hover:bg-espresso hover:text-cream"
            >
              Voir toute la boutique
            </button>
            <a
              href={whatsappLink(`Bonjour Maison Ocre, je cherche : ${query}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-3 rounded-full bg-whatsapp px-7 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#17703c]"
            >
              <WhatsAppIcon className="size-4" /> Demander sur WhatsApp
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

export function ShopExplorerFallback() {
  return (
    <section className="container-luxe pb-24" aria-busy="true">
      <div className="h-[4.75rem] border-b border-espresso/10" />
      <div className="mt-24 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse bg-parchment" />
            <div className="mt-5 h-4 w-2/3 animate-pulse bg-parchment" />
            <div className="mt-3 h-3 w-1/3 animate-pulse bg-parchment" />
          </div>
        ))}
      </div>
    </section>
  );
}
