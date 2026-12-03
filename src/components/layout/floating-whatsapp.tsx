"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Floating contact button. Hidden on product pages, which have their own sticky order bar. */
export function FloatingWhatsApp() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hidden = pathname.startsWith("/boutique/");

  return (
    <AnimatePresence>
      {visible && !hidden && (
        <motion.a
          href={whatsappLink("Bonjour Maison Ocre, j'aimerais avoir des informations.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nous écrire sur WhatsApp"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="group fixed bottom-5 right-5 z-40 flex items-center sm:bottom-8 sm:right-8"
        >
          <span className="pointer-events-none mr-3 hidden translate-x-2 rounded-full bg-espresso px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-cream opacity-0 shadow-xl transition-all duration-500 ease-luxe group-hover:translate-x-0 group-hover:opacity-100 sm:block">
            Une question ? Écrivez-nous
          </span>
          <span className="relative flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-8px_rgba(31,138,76,0.6)]">
            <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp opacity-20" aria-hidden="true" />
            <WhatsAppIcon className="relative size-6" />
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
