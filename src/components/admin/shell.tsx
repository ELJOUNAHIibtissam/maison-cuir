"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, Plus, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";
import { signOut } from "@/lib/admin/actions/auth";
import type { AdminUser } from "@/lib/auth/dal";
import { ToastProvider } from "./toast";

const NAV = [
  { href: "/admin", label: "Tableau de bord", Icon: LayoutDashboard },
  { href: "/admin/produits", label: "Produits", Icon: Package },
  { href: "/admin/categories", label: "Catégories", Icon: FolderTree },
];

const SEGMENT_LABELS: Record<string, string> = {
  produits: "Produits",
  categories: "Catégories",
  nouveau: "Nouveau produit",
};

function useBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean).slice(1); // drop "admin"
  const crumbs = [{ label: "Tableau de bord", href: "/admin" }];
  segments.forEach((seg, i) => {
    const href = `/admin/${segments.slice(0, i + 1).join("/")}`;
    const label = SEGMENT_LABELS[seg] ?? (segments[i - 1] === "produits" ? "Modifier" : seg);
    crumbs.push({ label, href });
  });
  return crumbs;
}

export function AdminShell({ user, children }: { user: AdminUser; children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    // Close the mobile menu after navigating.
    setLastPath(pathname);
    setMobileOpen(false);
  }

  const crumbs = useBreadcrumbs(pathname);

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-[#f4efe7] text-espresso lg:grid lg:grid-cols-[17rem_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-dvh lg:block">
          <Sidebar pathname={pathname} user={user} />
        </aside>

        {/* Mobile sidebar */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-[70] lg:hidden">
              <motion.div
                className="absolute inset-0 bg-ink/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                className="absolute inset-y-0 left-0 w-72"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Sidebar pathname={pathname} user={user} onClose={() => setMobileOpen(false)} />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-espresso/[0.08] bg-[#f4efe7]/85 px-4 backdrop-blur-xl sm:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="-ml-1 flex size-10 items-center justify-center rounded-lg text-espresso/70 hover:bg-espresso/5 lg:hidden"
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </button>

            <nav aria-label="Fil d'Ariane" className="min-w-0 flex-1">
              <ol className="flex items-center gap-1.5 overflow-hidden text-sm">
                {crumbs.map((c, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li key={c.href} className={cn("flex min-w-0 items-center gap-1.5", !last && "hidden sm:flex")}>
                      {last ? (
                        <span aria-current="page" className="truncate font-medium text-espresso">
                          {c.label}
                        </span>
                      ) : (
                        <Link href={c.href} className="truncate text-espresso/50 transition-colors hover:text-espresso">
                          {c.label}
                        </Link>
                      )}
                      {!last && <ChevronRight className="size-3.5 shrink-0 text-espresso/30" aria-hidden="true" />}
                    </li>
                  );
                })}
              </ol>
            </nav>

            {!pathname.startsWith("/admin/produits/nouveau") && (
              <Link
                href="/admin/produits/nouveau"
                className="hidden h-9 items-center gap-2 rounded-lg bg-espresso px-3.5 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-chocolate sm:inline-flex"
              >
                <Plus className="size-4" /> Nouveau produit
              </Link>
            )}
            <UserMenu user={user} />
          </header>

          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-8 sm:py-10">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

function Sidebar({ pathname, user, onClose }: { pathname: string; user: AdminUser; onClose?: () => void }) {
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const [first, ...rest] = siteConfig.name.split(" ");

  return (
    <div className="leather-dark grain flex h-full flex-col text-cream">
      <div className="relative z-10 flex h-16 items-center justify-between px-6">
        <Link href="/admin" className="leading-none">
          <span className="font-serif text-xl uppercase tracking-[0.22em]">
            {first}
            <span className="mx-1 text-[0.55em] text-caramel">◆</span>
            {rest.join(" ")}
          </span>
          <span className="mt-1 block text-[0.55rem] font-semibold uppercase tracking-[0.4em] text-cream/50">Administration</span>
        </Link>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Fermer le menu" className="flex size-9 items-center justify-center rounded-lg text-cream/70 hover:bg-cream/10">
            <X className="size-5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <nav className="relative z-10 mt-6 flex-1 px-3" aria-label="Administration">
        <p className="px-3 pb-2 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-cream/35">Catalogue</p>
        <ul className="space-y-1">
          {NAV.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-200",
                    active ? "bg-cream/[0.09] text-cream" : "text-cream/60 hover:bg-cream/[0.05] hover:text-cream",
                  )}
                >
                  {active && <span className="absolute inset-y-2.5 left-0 w-0.5 rounded-full bg-caramel" aria-hidden="true" />}
                  <Icon className={cn("size-[1.1rem]", active ? "text-caramel" : "text-cream/50 group-hover:text-cream/80")} strokeWidth={1.5} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 px-3 pb-2 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-cream/35">Boutique</p>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-cream/60 transition-colors hover:bg-cream/[0.05] hover:text-cream"
        >
          <ExternalLink className="size-[1.1rem] text-cream/50" strokeWidth={1.5} />
          Voir le site
        </a>
      </nav>

      <div className="relative z-10 m-3 flex items-center gap-3 rounded-xl bg-cream/[0.06] p-3">
        <Avatar user={user} className="bg-caramel text-cream" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.fullName || "Administrateur"}</p>
          <p className="truncate text-xs text-cream/50">{user.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" aria-label="Se déconnecter" title="Se déconnecter" className="flex size-8 items-center justify-center rounded-lg text-cream/60 hover:bg-cream/10 hover:text-cream">
            <LogOut className="size-4" strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </div>
  );
}

function Avatar({ user, className }: { user: AdminUser; className?: string }) {
  const source = user.fullName || user.email || "A";
  const initials = source
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold tracking-wide", className)} aria-hidden="true">
      {initials}
    </span>
  );
}

function UserMenu({ user }: { user: AdminUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Menu du compte"
        className="flex items-center rounded-full ring-offset-2 ring-offset-[#f4efe7] transition hover:ring-2 hover:ring-espresso/10"
      >
        <Avatar user={user} className="bg-espresso text-cream" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 w-64 origin-top-right overflow-hidden rounded-xl border border-espresso/10 bg-white shadow-xl"
          >
            <div className="border-b border-espresso/[0.07] px-4 py-3">
              <p className="truncate text-sm font-medium">{user.fullName || "Administrateur"}</p>
              <p className="truncate text-xs text-espresso/55">{user.email}</p>
            </div>
            <div className="p-1.5">
              <a href="/" target="_blank" rel="noopener noreferrer" role="menuitem" className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-espresso/80 hover:bg-parchment">
                <ExternalLink className="size-4 text-espresso/50" strokeWidth={1.5} /> Voir le site
              </a>
              <form action={signOut}>
                <button type="submit" role="menuitem" className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#9b2c22] hover:bg-[#fbeeec]">
                  <LogOut className="size-4" strokeWidth={1.5} /> Se déconnecter
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
