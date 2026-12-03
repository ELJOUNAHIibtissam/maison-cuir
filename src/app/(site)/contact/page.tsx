import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { editorial } from "@/lib/images";
import { whatsappLink } from "@/lib/whatsapp";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { FacebookIcon, InstagramIcon, PinterestIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { ContactComposer } from "@/components/contact/contact-composer";

export const metadata: Metadata = {
  title: "Contact",
  description: "Écrivez à nos artisans sur WhatsApp, rendez-nous visite à l'atelier de Fès ou suivez-nous sur les réseaux sociaux.",
  alternates: { canonical: "/contact" },
};

const details = [
  { Icon: Phone, label: "Téléphone & WhatsApp", value: siteConfig.whatsapp.displayNumber, href: whatsappLink() },
  { Icon: Mail, label: "E-mail", value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
  { Icon: MapPin, label: "Atelier & boutique", value: `${siteConfig.contact.address}, ${siteConfig.contact.city}` },
  { Icon: Clock, label: "Horaires", value: siteConfig.contact.hours },
];

const socials = [
  { label: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  { label: "Pinterest", href: siteConfig.social.pinterest, Icon: PinterestIcon },
  { label: "TikTok", href: siteConfig.social.tiktok, Icon: TikTokIcon },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Parlons <em className="text-cognac">cuir.</em>
          </>
        }
        description="Un conseil de taille, une personnalisation, une commande sur-mesure ? Nos artisans vous répondent personnellement, en général en moins d'une heure."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Contact" }]}
      />

      <section className="container-luxe grid gap-14 py-20 sm:py-28 lg:grid-cols-12 lg:gap-16">
        {/* Left: WhatsApp + details */}
        <div className="lg:col-span-5">
          <Reveal>
            <a
              href={whatsappLink("Bonjour Maison Ocre, j'aimerais échanger avec un artisan.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col overflow-hidden rounded-[2px] bg-whatsapp p-8 text-white sm:p-10"
            >
              <WhatsAppIcon className="absolute -right-8 -top-8 size-44 opacity-10 transition-transform duration-1000 ease-luxe group-hover:-rotate-12 group-hover:scale-110" />
              <span className="eyebrow text-white/70">Réponse rapide</span>
              <span className="display mt-4 text-4xl sm:text-5xl">Écrivez-nous sur WhatsApp</span>
              <span className="mt-4 text-sm text-white/80">{siteConfig.whatsapp.displayNumber}</span>
              <span className="mt-8 inline-flex h-12 w-fit items-center gap-3 rounded-full bg-white px-6 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-whatsapp transition-transform duration-500 group-hover:translate-x-1">
                <WhatsAppIcon className="size-4" /> Ouvrir la conversation
              </span>
            </a>
          </Reveal>

          <dl className="mt-12 divide-y divide-espresso/10 border-y border-espresso/10">
            {details.map(({ Icon, label, value, href }, i) => (
              <Reveal key={label} delay={i * 0.06}>
                <div className="flex items-start gap-5 py-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-cognac">
                    <Icon className="size-[1.1rem]" strokeWidth={1.25} />
                  </span>
                  <div>
                    <dt className="eyebrow !text-[0.6rem] text-espresso/50">{label}</dt>
                    <dd className="mt-1.5 font-serif text-xl">
                      {href ? (
                        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="link-underline">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              </Reveal>
            ))}
          </dl>

          <Reveal className="mt-10">
            <p className="eyebrow mb-5 text-espresso/50">Suivez la maison</p>
            <ul className="flex flex-wrap gap-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 items-center gap-3 rounded-full border border-espresso/15 px-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-500 hover:border-espresso hover:bg-espresso hover:text-cream"
                  >
                    <Icon className="size-4" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Right: composer + image */}
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <ContactComposer />
          </Reveal>
          <RevealImage className="relative mt-10 aspect-[16/10] overflow-hidden">
            <Image
              src={editorial.duffel}
              alt="Sac de voyage en cuir cognac dans un intérieur lumineux"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              quality={80}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
            <p className="absolute bottom-6 left-6 max-w-xs font-serif text-2xl italic text-cream">
              Visites de l&apos;atelier sur rendez-vous, du lundi au samedi.
            </p>
          </RevealImage>
        </div>
      </section>
    </>
  );
}
