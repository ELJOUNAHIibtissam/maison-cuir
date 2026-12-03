import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/format";

type Variant = "primary" | "light" | "outline" | "outline-light" | "whatsapp";
type Size = "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-sans text-[0.72rem] font-semibold uppercase tracking-[0.22em] transition-[color,background-color,border-color,transform] duration-500 ease-luxe active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-espresso text-cream hover:bg-cognac",
  light: "bg-cream text-espresso hover:bg-caramel hover:text-cream",
  outline: "border border-espresso/25 text-espresso hover:border-espresso hover:bg-espresso hover:text-cream",
  "outline-light": "border border-cream/40 text-cream hover:border-cream hover:bg-cream hover:text-espresso",
  whatsapp: "bg-whatsapp text-white hover:bg-[#17703c]",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-7",
  lg: "h-14 px-9",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children: ReactNode;
};

export function ButtonLink({ variant, size, arrow = false, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          className="size-4 transition-transform duration-500 ease-luxe group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          strokeWidth={1.5}
        />
      )}
    </Link>
  );
}
