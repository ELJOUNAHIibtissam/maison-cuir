import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  const [first, ...rest] = siteConfig.name.split(" ");
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={`${siteConfig.name} — accueil`}
      className={cn("group inline-flex flex-col items-center leading-none", className)}
    >
      <span className="whitespace-nowrap font-serif text-[1.2rem] font-normal uppercase tracking-[0.2em] sm:text-[1.85rem] sm:tracking-[0.28em]">
        {first}
        <span className="mx-1.5 inline-block translate-y-[-0.1em] text-[0.55em] text-caramel transition-transform duration-700 ease-luxe group-hover:rotate-180">
          ◆
        </span>
        {rest.join(" ")}
      </span>
      <span className="mt-1.5 text-[0.52rem] font-medium uppercase tracking-[0.55em] opacity-70">Fès · Depuis 1987</span>
    </Link>
  );
}
