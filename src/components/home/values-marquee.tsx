const VALUES = [
  "Cuir pleine fleur",
  "Tannage végétal",
  "Cousu main au point sellier",
  "Atelier de Fès",
  "Garantie 5 ans",
  "Pièces numérotées",
];

export function ValuesMarquee() {
  const items = [...VALUES, ...VALUES];
  return (
    <div className="overflow-hidden border-y border-espresso/10 bg-parchment py-6" aria-label="Nos engagements">
      <ul className="flex w-max animate-marquee items-center">
        {items.map((v, i) => (
          <li key={i} aria-hidden={i >= VALUES.length} className="flex items-center gap-10 px-5 font-serif text-2xl italic text-espresso/80 sm:text-3xl">
            {v}
            <span className="text-sm not-italic text-caramel" aria-hidden="true">◆</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
