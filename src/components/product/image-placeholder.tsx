import { ImageOff } from "lucide-react";
import { cn } from "@/lib/format";

/** Shown when a product has no photo yet. */
export function ImagePlaceholder({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-3 bg-parchment text-espresso/30", className)}>
      <ImageOff className="size-7" strokeWidth={1} aria-hidden="true" />
      {label && <span className="px-4 text-center font-serif text-lg italic">{label}</span>}
    </div>
  );
}
