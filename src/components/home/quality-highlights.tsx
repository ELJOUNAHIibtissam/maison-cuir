import { Award, Hand, Leaf, Infinity as InfinityIcon } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const highlights = [
  {
    Icon: Award,
    title: "Cuir pleine fleur",
    text: "La couche la plus noble de la peau, jamais poncée ni corrigée. Elle garde son grain naturel et sa résistance.",
  },
  {
    Icon: Leaf,
    title: "Tannage végétal",
    text: "Sans chrome ni métaux lourds : des tanins naturels issus d'écorces, pour un cuir sain et une patine unique.",
  },
  {
    Icon: Hand,
    title: "Fait main à Fès",
    text: "Coupe, couture et finitions réalisées par nos artisans. Chaque pièce porte la signature de celui qui l'a faite.",
  },
  {
    Icon: InfinityIcon,
    title: "Garantie à vie",
    text: "Coutures garanties 5 ans, entretien et retouches offerts à vie dans notre atelier.",
  },
];

const stats = [
  { value: "37", label: "années de savoir-faire" },
  { value: "14", label: "artisans maroquiniers" },
  { value: "18 h", label: "de travail par sac" },
  { value: "12 000+", label: "clients fidèles" },
];

export function QualityHighlights() {
  return (
    <section className="container-luxe py-24 sm:py-32" aria-labelledby="quality-title">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow mb-5 text-cognac">Authenticité & qualité</p>
        <h2 id="quality-title" className="display text-4xl sm:text-5xl lg:text-6xl">
          Ce qui ne se voit pas
          <em className="text-cognac"> se ressent.</em>
        </h2>
      </Reveal>

      <ul className="mt-20 grid gap-px overflow-hidden border border-espresso/10 bg-espresso/10 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(({ Icon, title, text }, i) => (
          <li key={title} className="bg-cream">
            <Reveal delay={i * 0.08} className="group flex h-full flex-col p-8 transition-colors duration-700 hover:bg-parchment sm:p-10">
              <span className="flex size-14 items-center justify-center rounded-full border border-espresso/15 text-cognac transition-all duration-700 ease-luxe group-hover:border-cognac group-hover:bg-cognac group-hover:text-cream">
                <Icon className="size-6" strokeWidth={1.1} />
              </span>
              <h3 className="mt-8 font-serif text-2xl">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-espresso/60">{text}</p>
            </Reveal>
          </li>
        ))}
      </ul>

      <dl className="mt-20 grid grid-cols-2 gap-y-12 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="flex flex-col items-center text-center">
            <dt className="order-2 eyebrow mt-3 !text-[0.6rem] text-espresso/50">{s.label}</dt>
            <dd className="order-1 font-serif text-6xl font-light text-espresso sm:text-7xl">{s.value}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
