"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { editorial } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button";

const ease = [0.22, 1, 0.36, 1] as const;

const lines = [
  { text: "L'art du cuir,", italic: false },
  { text: "façonné à la main.", italic: true },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, reduce ? 1.08 : 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "35%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink text-cream">
      <motion.div style={{ y: imageY, scale: imageScale }} className="absolute inset-0">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.15 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.4, ease }}
          className="absolute inset-0"
        >
          <Image
            src={editorial.hero}
            alt="Chaussures en cuir patiné à la main sur un plan de bois sombre"
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-[50%_60%]"
          />
        </motion.div>
      </motion.div>

      {/* Tonal overlays for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/10 to-ink/85" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" aria-hidden="true" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="container-luxe relative z-10 flex h-full flex-col justify-end pb-28 pt-40 sm:pb-32"
      >
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease }}
          className="eyebrow mb-7 flex items-center gap-4 text-caramel"
        >
          <span className="h-px w-10 bg-current" aria-hidden="true" />
          Collection Automne — Hiver 2026
        </motion.p>

        <h1 className="display max-w-5xl text-[3.4rem] sm:text-7xl lg:text-[7.5rem]">
          {lines.map((line, i) => (
            <span key={line.text} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                initial={reduce ? false : { y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.4, delay: 0.7 + i * 0.15, ease }}
                className={line.italic ? "block italic text-sand" : "block"}
              >
                {line.text}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.2, ease }}
            className="max-w-md text-[0.95rem] leading-relaxed text-cream/75"
          >
            Des pièces en cuir pleine fleur, tannées végétalement et cousues au point sellier dans notre atelier de Fès.
            Pensées pour durer, faites pour se patiner avec vous.
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.35, ease }}
            className="flex flex-wrap gap-3"
          >
            <ButtonLink href="/boutique" variant="light" size="lg" arrow>
              Découvrir la boutique
            </ButtonLink>
            <ButtonLink href="/a-propos" variant="outline-light" size="lg">
              Notre savoir-faire
            </ButtonLink>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <motion.a
        href="#collections"
        aria-label="Faire défiler vers les collections"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-cream/60 transition-colors hover:text-cream sm:flex"
      >
        <span className="eyebrow !text-[0.58rem]">Défiler</span>
        <span className="relative h-10 w-px overflow-hidden bg-cream/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-cream"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        <ArrowDown className="sr-only" />
      </motion.a>
    </section>
  );
}
