/**
 * Central site configuration.
 * ------------------------------------------------------------
 * Change the WhatsApp number, brand details and social links here —
 * every page, button and generated message reads from this file.
 */
export const siteConfig = {
  name: "Maison Ocre",
  tagline: "Maroquinerie d'exception",
  description:
    "Maison Ocre façonne des sacs, petite maroquinerie, chaussures et vestes en cuir pleine fleur, tannés végétalement et cousus main dans notre atelier.",
  /** Public URL of the site (used for SEO and as a fallback in WhatsApp messages). */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://maison-ocre.example.com",
  locale: "fr_FR",

  whatsapp: {
    /**
     * International format, digits only — no "+", spaces or leading zeros.
     * Example for Morocco: 212612345678
     */
    phoneNumber: "212600000000",
    /** Human-readable version shown on the contact page. */
    displayNumber: "+212 6 00 00 00 00",
    /** Greeting placed at the top of every order message. */
    greeting: "Bonjour Maison Ocre, je souhaite commander :",
  },

  currency: {
    code: "MAD",
    locale: "fr-MA",
  },

  contact: {
    email: "atelier@maison-ocre.example.com",
    address: "14 Derb Sidi Ahmed, Médina",
    city: "Fès, Maroc",
    hours: "Lundi – Samedi · 10h00 – 19h30",
  },

  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    pinterest: "https://pinterest.com/",
    tiktok: "https://tiktok.com/",
  },

  nav: [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/boutique" },
    { label: "La Maison", href: "/a-propos" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
