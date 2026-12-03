import type { ProductBadge } from "@/types/catalog";
import { cn } from "@/lib/format";

const styles: Record<ProductBadge, string> = {
  Nouveau: "bg-cream text-espresso",
  "Best-seller": "bg-espresso text-cream",
  "Édition limitée": "bg-caramel text-cream",
};

export function ProductBadges({ badges, className }: { badges: ProductBadge[]; className?: string }) {
  if (!badges.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {badges.map((b) => (
        <li key={b} className={cn("rounded-full px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.2em]", styles[b])}>
          {b}
        </li>
      ))}
    </ul>
  );
}
