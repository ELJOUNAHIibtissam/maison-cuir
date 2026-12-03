import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Fil d'Ariane">
      <ol className="flex flex-wrap items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-espresso/50">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {c.href ? (
              <Link href={c.href} className="link-underline hover:text-espresso">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-espresso">
                {c.label}
              </span>
            )}
            {i < items.length - 1 && <ChevronRight className="size-3" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type PageHeaderProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  aside?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, crumbs, aside }: PageHeaderProps) {
  return (
    <header className="grain bg-parchment pb-16 pt-40 sm:pb-20 sm:pt-48">
      <div className="container-luxe relative z-10">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-8">
            <p className="eyebrow mb-5 flex items-center gap-4 text-cognac">
              <span className="h-px w-8 bg-current" aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="display text-6xl sm:text-7xl lg:text-8xl">{title}</h1>
          </Reveal>
          {(description || aside) && (
            <Reveal delay={0.15} className="lg:col-span-4">
              {description && <p className="max-w-md leading-relaxed text-espresso/65">{description}</p>}
              {aside}
            </Reveal>
          )}
        </div>
      </div>
    </header>
  );
}
