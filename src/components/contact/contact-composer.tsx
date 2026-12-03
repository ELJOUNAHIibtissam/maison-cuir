"use client";

import { useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

const SUBJECTS = ["Conseil produit", "Guide des tailles", "Sur-mesure", "Suivi de commande", "Visite de l'atelier"];

/** Composes a message and hands it to WhatsApp — no backend, no form storage. */
export function ContactComposer() {
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = [
      `Bonjour ${siteConfig.name},`,
      "",
      `Objet : ${subject}`,
      name.trim() ? `Nom : ${name.trim()}` : null,
      "",
      message.trim() || "J'aimerais avoir plus d'informations.",
    ]
      .filter((l): l is string => l !== null)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={onSubmit} className="border border-espresso/10 bg-parchment/60 p-7 sm:p-10">
      <p className="eyebrow text-cognac">Message express</p>
      <h2 className="display mt-3 text-3xl sm:text-4xl">Rédigez, nous répondons.</h2>

      <fieldset className="mt-8">
        <legend className="eyebrow mb-4 !text-[0.6rem] text-espresso/55">Objet</legend>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="radio" name="subject" value={s} checked={subject === s} onChange={() => setSubject(s)} className="peer sr-only" />
              <span
                className={cn(
                  "inline-flex h-10 items-center rounded-full border px-4 text-xs transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-caramel",
                  subject === s ? "border-espresso bg-espresso text-cream" : "border-espresso/15 hover:border-espresso",
                )}
              >
                {s}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-8 block">
        <span className="eyebrow !text-[0.6rem] text-espresso/55">Votre nom</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="Prénom Nom"
          className="mt-3 h-12 w-full border-b border-espresso/20 bg-transparent font-serif text-xl placeholder:text-espresso/30 focus:border-espresso focus:outline-none"
        />
      </label>

      <label className="mt-8 block">
        <span className="eyebrow !text-[0.6rem] text-espresso/55">Votre message</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          placeholder="Je souhaiterais personnaliser…"
          className="mt-3 w-full resize-none border-b border-espresso/20 bg-transparent font-serif text-xl leading-relaxed placeholder:text-espresso/30 focus:border-espresso focus:outline-none"
        />
      </label>

      <button
        type="submit"
        className="mt-8 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-whatsapp text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-500 hover:bg-[#17703c]"
      >
        <WhatsAppIcon className="size-5" />
        Envoyer sur WhatsApp
      </button>
      <p className="mt-4 text-center text-xs text-espresso/50">Votre message s&apos;ouvrira dans WhatsApp, prêt à être envoyé.</p>
    </form>
  );
}
