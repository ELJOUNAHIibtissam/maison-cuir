"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Loader2, RotateCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/format";
import { Button, Select, inputStyles } from "../ui";

type Option = { value: string; label: string };

export function ProductsToolbar({ categories, sorts }: { categories: (Option & { depth: number })[]; sorts: Option[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    setQuery(urlQuery);
  }

  const update = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    params.delete("page"); // any filter change goes back to page 1
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  useEffect(() => {
    if (query.trim() === urlQuery) return;
    const t = setTimeout(() => update({ q: query.trim() || null }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters = Boolean(urlQuery || searchParams.get("categorie") || searchParams.get("statut") || searchParams.get("tri"));

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative flex-1">
        <span className="sr-only">Rechercher par nom ou référence</span>
        {pending ? (
          <Loader2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-cognac" />
        ) : (
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-espresso/40" strokeWidth={1.5} />
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par nom ou référence…"
          className={cn(inputStyles, "h-10 pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden")}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Effacer la recherche"
            className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-espresso/40 hover:bg-espresso/5 hover:text-espresso"
          >
            <X className="size-4" />
          </button>
        )}
      </label>

      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Select
          aria-label="Filtrer par catégorie"
          value={searchParams.get("categorie") ?? ""}
          onChange={(e) => update({ categorie: e.target.value || null })}
          className="sm:w-48"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {"  ".repeat(c.depth)}
              {c.depth ? "↳ " : ""}
              {c.label}
            </option>
          ))}
        </Select>
        <Select aria-label="Filtrer par statut" value={searchParams.get("statut") ?? ""} onChange={(e) => update({ statut: e.target.value || null })} className="sm:w-36">
          <option value="">Tous statuts</option>
          <option value="active">Actifs</option>
          <option value="draft">Brouillons</option>
        </Select>
        <Select aria-label="Trier" value={searchParams.get("tri") ?? "recent"} onChange={(e) => update({ tri: e.target.value === "recent" ? null : e.target.value })} className="col-span-2 sm:w-48">
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              startTransition(() => router.replace(pathname, { scroll: false }));
            }}
            className="col-span-2 sm:col-span-1"
          >
            <RotateCcw className="size-4" /> Réinitialiser
          </Button>
        )}
      </div>
    </div>
  );
}
