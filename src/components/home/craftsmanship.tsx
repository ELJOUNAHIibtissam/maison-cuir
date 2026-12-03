import Image from "next/image";
import { editorial } from "@/lib/images";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

const steps = [
  {
    n: "01",
    title: "La sélection des peaux",
    text: "Seules les peaux pleine fleur, les 10 % supérieurs de la hiérarchie du cuir, entrent dans notre atelier.",
  },
  {
    n: "02",
    title: "Le tannage végétal",
    text: "Écorces de mimosa et de chêne, quarante jours de bain lent : un cuir vivant, qui respire et se patine.",
  },
  {
    n: "03",
    title: "La coupe & le point sellier",
    text: "Chaque pièce est coupée à la main puis cousue avec deux aiguilles et un fil de lin ciré — une couture qui ne se défait jamais.",
  },
  {
    n: "04",
    title: "Les finitions",
    text: "Tranches teintées, poncées et lustrées en sept passages. Le détail invisible qui fait la différence.",
  },
];

export function Craftsmanship() {
  return (
    <section className="leather-dark grain overflow-hidden py-24 text-cream sm:py-36">
      <div className="container-luxe relative z-10 grid gap-16 lg:grid-cols-12 lg:gap-12">
        {/* Images */}
        <div className="relative mb-10 self-start lg:col-span-6 lg:mb-0">
          <RevealImage className="relative aspect-[4/5] w-[85%] overflow-hidden">
            <Image
              src={editorial.workshop}
              alt="Derbies en cuir patiné à la main, coutures apparentes"
              fill
              sizes="(min-width: 1024px) 40vw, 85vw"
              quality={85}
              className="object-cover"
            />
          </RevealImage>
          <RevealImage delay={0.25} className="absolute -bottom-10 right-0 aspect-square w-[48%] overflow-hidden border-[6px] border-espresso sm:-bottom-14">
            <Image
              src={editorial.belt}
              alt="Ceinture en cuir de selle et sa boucle en laiton"
              fill
              sizes="(min-width: 1024px) 22vw, 48vw"
              quality={85}
              className="object-cover"
            />
          </RevealImage>
          <Reveal delay={0.4} className="absolute left-[62%] top-8 hidden rounded-full border border-cream/20 bg-espresso/70 p-6 text-center backdrop-blur sm:block">
            <p className="font-serif text-5xl font-light leading-none text-caramel">37</p>
            <p className="eyebrow mt-2 !text-[0.55rem] text-cream/70">ans de métier</p>
          </Reveal>
        </div>

        {/* Story */}
        <div className="flex flex-col justify-center pt-10 lg:col-span-5 lg:col-start-8 lg:pt-0">
          <Reveal>
            <p className="eyebrow mb-6 flex items-center gap-4 text-caramel">
              <span className="h-px w-8 bg-current" aria-hidden="true" />
              Savoir-faire
            </p>
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl">
              Le temps est notre
              <br />
              <em className="text-caramel">matière première.</em>
            </h2>
            <p className="mt-7 max-w-lg leading-relaxed text-cream/70">
              Depuis trois générations, nos maîtres maroquiniers perpétuent les gestes appris dans les tanneries de Fès. Un sac
              Maison Ocre demande entre 9 et 18 heures de travail — et une vie entière pour révéler toute sa beauté.
            </p>
          </Reveal>

          <ol className="mt-12 divide-y divide-cream/10 border-y border-cream/10">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <li className="group grid grid-cols-[3rem_1fr] gap-4 py-6">
                  <span className="font-serif text-lg italic text-caramel">{s.n}</span>
                  <div>
                    <h3 className="font-serif text-2xl transition-colors duration-500 group-hover:text-caramel">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-cream/60">{s.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.2} className="mt-10">
            <ButtonLink href="/a-propos" variant="outline-light" arrow>
              L&apos;histoire de la maison
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
