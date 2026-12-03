import Image from "next/image";
import { siteConfig } from "@/config/site";
import { unsplash } from "@/lib/images";
import { cn } from "@/lib/format";
import { InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

const posts = [
  { id: "1638247025967-b4e38f787b76", alt: "Bottines en cuir portées dans la rue", className: "row-span-2" },
  { id: "1624222247344-550fb60583dc", alt: "Détail d'une ceinture en cuir de selle", className: "" },
  { id: "1559551409-dadc959f76b8", alt: "Vestes en cuir suspendues contre un mur de briques", className: "" },
  { id: "1617114919297-3c8ddb01f599", alt: "Blouson en daim caramel porté", className: "row-span-2" },
  { id: "1606503825008-909a67e63c3d", alt: "Portefeuille en cuir tenu à la main", className: "" },
  { id: "1531938716357-224c16b5ace3", alt: "Sac de voyage en cuir cognac", className: "" },
];

export function InstagramGallery() {
  const handle = `@${siteConfig.name.toLowerCase().replace(/\s+/g, "")}`;
  return (
    <section className="pb-24 sm:pb-32" aria-labelledby="ig-title">
      <div className="container-luxe">
        <Reveal className="mb-14 flex flex-col items-center text-center">
          <InstagramIcon className="mb-5 size-6 text-cognac" />
          <h2 id="ig-title" className="display text-4xl sm:text-5xl">
            Portés par vous, <em className="text-cognac">{handle}</em>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-espresso/60">
            Partagez vos pièces patinées avec le hashtag #PatineOcre — nous publions nos coups de cœur chaque semaine.
          </p>
        </Reveal>

        <div className="grid auto-rows-[38vw] grid-cols-2 gap-3 sm:auto-rows-[24vw] sm:grid-cols-4 sm:gap-4 lg:auto-rows-[17vw]">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06} className={cn("relative", p.className)}>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group absolute inset-0 block overflow-hidden bg-parchment"
                aria-label={`${p.alt} — voir sur Instagram`}
              >
                <Image
                  src={unsplash(p.id, { w: 900 })}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  quality={70}
                  className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-110"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-espresso/0 text-cream opacity-0 transition-all duration-500 group-hover:bg-espresso/45 group-hover:opacity-100">
                  <InstagramIcon className="size-7" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <ButtonLink href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" variant="outline" arrow>
            Suivre {handle}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
