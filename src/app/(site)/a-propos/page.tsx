import type { Metadata } from "next";
import Image from "next/image";
import { editorial, unsplash } from "@/lib/images";
import { siteConfig } from "@/config/site";
import { Breadcrumbs } from "@/components/layout/page-header";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/format";

export const metadata: Metadata = {
  title: "La Maison",
  description:
    "L'histoire de Maison Ocre : trois générations de maroquiniers à Fès, un cuir pleine fleur tanné végétalement et un savoir-faire transmis de main en main.",
  alternates: { canonical: "/a-propos" },
};

const chapters = [
  {
    year: "1987",
    title: "Un établi dans la médina",
    text: "Tout commence dans un atelier de quelques mètres carrés, à deux pas des tanneries Chouara. Si Ahmed, notre fondateur, y coud ses premières besaces pour les marchands de la ville.",
    image: unsplash("1473188588951-666fce8e7c68", { w: 1400, h: 1700, x: 0.45 }),
    alt: "Besace en cuir patiné posée sur un muret de pierre",
  },
  {
    year: "2003",
    title: "La transmission",
    text: "Ses deux filles reprennent l'atelier et forment une nouvelle génération d'artisans. La maison adopte exclusivement le tannage végétal et le point sellier.",
    image: editorial.workshop,
    alt: "Derbies en cuir patiné à la main",
  },
  {
    year: "2026",
    title: "Une maison contemporaine",
    text: "Quatorze artisans, quatre collections et toujours la même règle : ne jamais presser le temps. Nos pièces voyagent désormais dans le monde entier, commandées d'un simple message.",
    image: editorial.jacketsWall,
    alt: "Vestes en cuir alignées contre un mur de briques",
  },
];

const leathers = [
  {
    name: "Pleine fleur",
    origin: "Vachette & veau",
    text: "La couche supérieure de la peau, intacte. Le cuir le plus résistant et le seul à développer une vraie patine.",
    swatch: "#8C5428",
  },
  {
    name: "Agneau plongé",
    origin: "Agneau",
    text: "Teint dans la masse, d'une souplesse et d'une légèreté rares. Réservé à nos vestes et doublures.",
    swatch: "#231610",
  },
  {
    name: "Daim velours",
    origin: "Chèvre",
    text: "Le côté chair poncé finement, pour un toucher poudré et une couleur profonde. Traité anti-taches.",
    swatch: "#B9824A",
  },
  {
    name: "Cuir de selle",
    origin: "Collet de vachette",
    text: "Épais de 4 mm, ferme et nerveux. Il sert à nos ceintures et aux renforts de nos sacs.",
    swatch: "#5A3A22",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-ink text-cream">
        <Image
          src={unsplash("1559551409-dadc959f76b8", { w: 2400 })}
          alt="Vestes en cuir suspendues dans l'atelier"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="container-luxe relative z-10 pb-20 pt-48">
          <div className="[&_a]:text-cream/60 [&_span]:text-cream [&_ol]:text-cream/60">
            <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "La Maison" }]} />
          </div>
          <Reveal className="mt-10 max-w-5xl">
            <p className="eyebrow mb-6 text-caramel">Notre histoire</p>
            <h1 className="display text-6xl sm:text-7xl lg:text-[8rem]">
              Trois générations,
              <br />
              <em className="text-sand">un seul geste.</em>
            </h1>
          </Reveal>
        </div>
      </section>

      {/* Manifesto */}
      <section className="container-luxe py-24 sm:py-36">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="eyebrow mb-8 text-cognac">Manifeste</p>
          <p className="font-serif text-3xl font-light leading-snug sm:text-4xl lg:text-5xl">
            « Nous ne fabriquons pas des objets pour une saison. Nous façonnons des compagnons de route, qui gardent la mémoire de chaque
            voyage, <em className="text-cognac">et se transmettent.</em> »
          </p>
          <p className="eyebrow mt-10 text-espresso/50">— Les fondatrices de {siteConfig.name}</p>
        </Reveal>
      </section>

      {/* Chapters */}
      <section className="pb-12">
        {chapters.map((c, i) => (
          <div key={c.year} className="container-luxe grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
            <RevealImage className={cn("relative aspect-[4/5] overflow-hidden lg:col-span-6", i % 2 === 1 && "lg:order-2 lg:col-start-7")}>
              <Image src={c.image} alt={c.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" quality={85} className="object-cover" />
            </RevealImage>
            <Reveal className={cn("lg:col-span-5", i % 2 === 1 ? "lg:order-1 lg:col-start-1 lg:row-start-1" : "lg:col-start-8")}>
              <p className="font-serif text-[6rem] font-light leading-none text-caramel/60 sm:text-[8rem]">{c.year}</p>
              <h2 className="display mt-4 text-4xl sm:text-5xl">{c.title}</h2>
              <div className="stitch my-8 w-24 text-cognac/50" aria-hidden="true" />
              <p className="max-w-md leading-relaxed text-espresso/70">{c.text}</p>
            </Reveal>
          </div>
        ))}
      </section>

      {/* Leathers */}
      <section className="leather-dark grain py-24 text-cream sm:py-32">
        <div className="container-luxe relative z-10">
          <SectionHeading
            tone="light"
            eyebrow="La matière"
            title={
              <>
                Quatre cuirs,
                <br />
                <em className="text-caramel">choisis un à un.</em>
              </>
            }
            description="Nous sélectionnons nos peaux auprès de tanneries partenaires au Maroc, en Italie et en France. Chaque cuir est choisi pour un usage précis — jamais l'inverse."
          />
          <ul className="mt-16 grid gap-px overflow-hidden border border-cream/10 bg-cream/10 sm:grid-cols-2 lg:grid-cols-4">
            {leathers.map((l, i) => (
              <li key={l.name} className="bg-espresso">
                <Reveal delay={i * 0.08} className="group flex h-full flex-col p-8 sm:p-10">
                  <span
                    className="grain block aspect-[3/2] w-full overflow-hidden rounded-[2px] shadow-inner transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
                    style={{ background: `radial-gradient(120% 90% at 30% 20%, ${l.swatch}, #120b07)` }}
                    aria-hidden="true"
                  />
                  <p className="eyebrow mt-8 !text-[0.6rem] text-caramel">{l.origin}</p>
                  <h3 className="mt-2 font-serif text-3xl">{l.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-cream/60">{l.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Craft detail */}
      <section className="container-luxe grid gap-12 py-24 sm:py-32 lg:grid-cols-2 lg:items-center lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-6 text-cognac">Le point sellier</p>
          <h2 className="display text-4xl sm:text-5xl lg:text-6xl">
            Deux aiguilles,
            <br />
            <em className="text-cognac">une couture éternelle.</em>
          </h2>
          <p className="mt-7 max-w-lg leading-relaxed text-espresso/70">
            Contrairement au point machine, le point sellier entrecroise deux fils à chaque passage. Si l&apos;un venait à rompre, l&apos;autre
            maintient la couture. C&apos;est plus long — environ six heures pour un sac — mais c&apos;est la promesse d&apos;une pièce qui ne se
            découd jamais.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/boutique" arrow>
              Découvrir les pièces
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Visiter l&apos;atelier
            </ButtonLink>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          <RevealImage className="relative aspect-[3/4] overflow-hidden">
            <Image src={editorial.wallet} alt="Portefeuille en cuir cousu main" fill sizes="25vw" quality={80} className="object-cover" />
          </RevealImage>
          <RevealImage delay={0.2} className="relative mt-16 aspect-[3/4] overflow-hidden">
            <Image src={editorial.bootsLacing} alt="Bottines en cuir lacées" fill sizes="25vw" quality={80} className="object-cover" />
          </RevealImage>
        </div>
      </section>
    </>
  );
}
