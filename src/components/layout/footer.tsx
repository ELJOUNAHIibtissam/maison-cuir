import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getTopCategories } from "@/lib/products";
import { whatsappLink } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, PinterestIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";

const socials = [
  { label: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  { label: "Pinterest", href: siteConfig.social.pinterest, Icon: PinterestIcon },
  { label: "TikTok", href: siteConfig.social.tiktok, Icon: TikTokIcon },
];

export async function Footer() {
  const categories = await getTopCategories();
  return (
    <footer className="leather-dark grain overflow-hidden text-cream">
      <div className="container-luxe relative z-10 pt-24">
        {/* CTA row */}
        <div className="grid gap-12 border-b border-cream/10 pb-20 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 className="display text-5xl sm:text-6xl lg:text-7xl">
            Une question, une pièce
            <br />
            <em className="text-caramel">sur-mesure ?</em>
          </h2>
          <div className="flex flex-col gap-6 lg:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-cream/60 lg:text-right">
              Nos artisans répondent personnellement sur WhatsApp, 7 jours sur 7 — conseils de taille, personnalisation, délais.
            </p>
            <a
              href={whatsappLink("Bonjour Maison Ocre, je souhaite échanger avec un artisan.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center gap-3 rounded-full bg-whatsapp px-8 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#17703c]"
            >
              <WhatsAppIcon className="size-5" />
              Parler à un artisan
            </a>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-10 py-16 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <p className="eyebrow mb-5 text-caramel">La Maison</p>
            <p className="max-w-xs text-sm leading-relaxed text-cream/60">{siteConfig.description}</p>
          </div>
          <div>
            <p className="eyebrow mb-5 text-caramel">Collections</p>
            <ul className="space-y-3 text-sm text-cream/70">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/boutique?categorie=${c.slug}`} className="link-underline hover:text-cream">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-caramel">Navigation</p>
            <ul className="space-y-3 text-sm text-cream/70">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline hover:text-cream">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-caramel">Atelier</p>
            <address className="space-y-1 text-sm not-italic leading-relaxed text-cream/70">
              <p>{siteConfig.contact.address}</p>
              <p>{siteConfig.contact.city}</p>
              <p className="pt-2">{siteConfig.contact.hours}</p>
              <p className="pt-2">
                <a href={`mailto:${siteConfig.contact.email}`} className="link-underline hover:text-cream">
                  {siteConfig.contact.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* Giant wordmark */}
        <p
          aria-hidden="true"
          className="select-none whitespace-nowrap text-center font-serif text-[11.5vw] font-light uppercase leading-[0.85] tracking-[0.04em] text-cream/[0.07] xl:text-[10.5vw] 2xl:text-[150px]"
        >
          {siteConfig.name}
        </p>

        <div className="flex flex-col items-center justify-between gap-6 border-t border-cream/10 py-8 text-xs text-cream/45 md:flex-row">
          <p>© {siteConfig.name} — Maroquinerie artisanale. Tous droits réservés.</p>
          <ul className="flex gap-2">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-full border border-cream/15 text-cream/70 transition-colors duration-500 hover:border-caramel hover:bg-caramel hover:text-cream"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
          <p>Paiement à la livraison · Commande via WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
