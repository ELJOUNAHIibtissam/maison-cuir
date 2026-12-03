import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { Reveal } from "./reveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  action?: ReactNode;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  action,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
        centered && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <Reveal className={cn("max-w-2xl", centered && "mx-auto")}>
        <p className={cn("eyebrow mb-5 flex items-center gap-4", tone === "light" ? "text-caramel" : "text-cognac", centered && "justify-center")}>
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className={cn("display text-4xl sm:text-5xl lg:text-6xl", tone === "light" ? "text-cream" : "text-espresso")}>
          {title}
        </h2>
        {description && (
          <p className={cn("mt-6 max-w-xl text-[0.95rem] leading-relaxed", tone === "light" ? "text-cream/70" : "text-espresso/65", centered && "mx-auto")}>
            {description}
          </p>
        )}
      </Reveal>
      {action && <Reveal delay={0.15} className="shrink-0">{action}</Reveal>}
    </div>
  );
}
