"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Logo } from "./logo";

const ANNOUNCEMENTS = [
  "Livraison offerte partout au Maroc",
  "Commande simplifiée en un message WhatsApp",
  "Paiement à la livraison",
  "Retouches et entretien offerts à vie",
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the mobile menu is open; close on Escape.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Pages that open with a full-bleed dark hero get a transparent header.
  const overHero = (pathname === "/" || pathname === "/a-propos") && !scrolled && !open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow] duration-700 ease-luxe",
          scrolled && "-translate-y-9",
          overHero ? "text-cream" : "bg-cream/90 text-espresso shadow-[0_1px_0_rgba(35,22,16,0.08)] backdrop-blur-xl",
        )}
      >
        {/* Announcement strip */}
        <div className="h-9 overflow-hidden bg-espresso text-cream/80">
          <div className="flex h-full w-max animate-marquee items-center">
            {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((text, i) => (
              <span key={i} className="eyebrow flex items-center gap-10 px-5 !text-[0.6rem] !tracking-[0.28em]">
                {text}
                <span className="text-caramel" aria-hidden="true">◆</span>
              </span>
            ))}
          </div>
        </div>

        <div className="container-luxe grid h-20 grid-cols-[1fr_auto_1fr] items-center">
          {/* Left: desktop nav / mobile burger */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-9 lg:flex">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="link-underline pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.24em]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="-ml-2 flex size-11 items-center justify-center lg:hidden"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-6" strokeWidth={1.25} /> : <Menu className="size-6" strokeWidth={1.25} />}
          </button>

          <Logo onClick={() => setOpen(false)} />

          {/* Right actions */}
          <div className="flex items-center justify-end gap-1 sm:gap-3">
            <Link
              href="/boutique#recherche"
              aria-label="Rechercher un produit"
              className="flex size-11 items-center justify-center rounded-full transition-colors hover:text-caramel"
            >
              <Search className="size-[1.15rem]" strokeWidth={1.5} />
            </Link>
            <a
              href={whatsappLink("Bonjour Maison Ocre, j'ai une question.")}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "hidden h-11 items-center gap-2.5 rounded-full border px-5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-500 sm:inline-flex",
                overHero
                  ? "border-cream/35 hover:bg-cream hover:text-espresso"
                  : "border-espresso/20 hover:border-whatsapp hover:bg-whatsapp hover:text-white",
              )}
            >
              <WhatsAppIcon className="size-4" />
              Conseil
            </a>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="leather-dark grain fixed inset-0 z-40 flex flex-col px-6 pb-10 pt-36 text-cream lg:hidden"
          >
            <nav aria-label="Navigation mobile" className="relative z-10 flex flex-col gap-2">
              {siteConfig.nav.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-baseline gap-4 border-b border-cream/10 py-4 font-serif text-5xl font-light",
                      isActive(item.href) && "text-caramel",
                    )}
                  >
                    <span className="font-sans text-xs tracking-widest text-cream/40">0{i + 1}</span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="relative z-10 mt-auto flex flex-col gap-6"
            >
              <a
                href={whatsappLink("Bonjour Maison Ocre, j'ai une question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-3 rounded-full bg-whatsapp text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white"
              >
                <WhatsAppIcon className="size-5" /> Écrire sur WhatsApp
              </a>
              <div className="flex items-center justify-between text-cream/60">
                <span className="eyebrow">{siteConfig.contact.city}</span>
                <div className="flex gap-4">
                  <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <InstagramIcon className="size-5" />
                  </a>
                  <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <FacebookIcon className="size-5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
