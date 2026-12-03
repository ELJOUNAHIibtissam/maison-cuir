import { siteConfig } from "@/config/site";

const formatter = new Intl.NumberFormat(siteConfig.currency.locale, {
  style: "currency",
  currency: siteConfig.currency.code,
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  // Normalise narrow/non-breaking spaces so the output is identical on server and client.
  return formatter.format(value).replace(/[  ]/g, " ");
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Casablanca" });
const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Casablanca",
});

/** Fixed time zone so server and browser render the same string. */
export function formatDate(iso: string, withTime = false) {
  return (withTime ? dateTimeFormatter : dateFormatter).format(new Date(iso));
}
