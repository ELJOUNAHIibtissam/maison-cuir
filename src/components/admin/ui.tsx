import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

/* ——— Buttons ——— */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type ButtonSize = "sm" | "md" | "icon";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-luxe active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel/60 focus-visible:ring-offset-1 focus-visible:ring-offset-cream";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-espresso text-cream shadow-sm hover:bg-chocolate",
  secondary: "border border-espresso/15 bg-white text-espresso shadow-sm hover:border-espresso/30 hover:bg-cream",
  ghost: "text-espresso/70 hover:bg-espresso/5 hover:text-espresso",
  subtle: "bg-parchment text-espresso hover:bg-sand/70",
  danger: "bg-[#9b2c22] text-white shadow-sm hover:bg-[#7f231b]",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  icon: "size-9",
};

export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean };

export function Button({ variant, size, loading, className, children, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonStyles(variant, size, className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize };

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonStyles(variant, size, className)} {...props} />;
}

/* ——— Form fields ——— */

export const inputStyles =
  "w-full rounded-lg border border-espresso/15 bg-white px-3 text-sm text-espresso shadow-[inset_0_1px_1px_rgba(35,22,16,0.04)] transition-[border-color,box-shadow] duration-200 placeholder:text-espresso/35 hover:border-espresso/30 focus:border-caramel focus:outline-none focus:ring-3 focus:ring-caramel/15 disabled:bg-parchment/60 aria-[invalid=true]:border-[#b3392e] aria-[invalid=true]:ring-[#b3392e]/10";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputStyles, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputStyles, "min-h-24 resize-y py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        inputStyles,
        "h-10 cursor-pointer appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23231610' stroke-opacity='.5' stroke-width='1.5' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

type FieldProps = {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function Field({ label, htmlFor, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[0.8rem] font-medium text-espresso/80">
        {label}
        {required && <span className="ml-0.5 text-cognac">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-[#b3392e]" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-espresso/50">{hint}</p>
      )}
    </div>
  );
}

/** Accessible on/off switch backed by a checkbox. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium text-espresso">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-espresso/55">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-espresso/15 transition-colors duration-300 peer-checked:bg-[#3f7a4f] peer-focus-visible:ring-2 peer-focus-visible:ring-caramel/60" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-luxe peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/* ——— Surfaces ——— */

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-espresso/[0.08] bg-white shadow-[0_1px_2px_rgba(35,22,16,0.04)]", className)} {...props} />;
}

export function CardHeader({ title, description, action, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-espresso/[0.07] px-5 py-4 sm:px-6", className)}>
      <div>
        <h2 className="font-serif text-xl leading-tight text-espresso">{title}</h2>
        {description && <p className="mt-1 text-xs text-espresso/55">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageTitle({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-4xl font-light leading-none tracking-tight text-espresso sm:text-[2.6rem]">{title}</h1>
        {description && <p className="mt-2 text-sm text-espresso/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ——— Status & feedback ——— */

export function StatusBadge({ status }: { status: "active" | "draft" }) {
  return status === "active" ? (
    <Badge tone="success">Actif</Badge>
  ) : (
    <Badge tone="neutral">Brouillon</Badge>
  );
}

const badgeTones = {
  success: "bg-[#e7f1e8] text-[#2f6b3d] ring-[#2f6b3d]/15",
  neutral: "bg-parchment text-espresso/70 ring-espresso/10",
  warning: "bg-[#fbefdc] text-[#8a5a14] ring-[#8a5a14]/15",
  danger: "bg-[#f8e4e1] text-[#9b2c22] ring-[#9b2c22]/15",
};

export function Badge({ tone = "neutral", children, className }: { tone?: keyof typeof badgeTones; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold ring-1 ring-inset", badgeTones[tone], className)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-espresso/[0.06]", className)} aria-hidden="true" />;
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      {icon && <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-parchment text-cognac">{icon}</div>}
      <p className="font-serif text-2xl text-espresso">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-espresso/55">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Alert({ tone = "danger", children, className }: { tone?: "danger" | "info" | "success"; children: ReactNode; className?: string }) {
  const tones = {
    danger: "border-[#9b2c22]/20 bg-[#fbeeec] text-[#7f231b]",
    info: "border-caramel/25 bg-[#fbf4ea] text-chocolate",
    success: "border-[#2f6b3d]/20 bg-[#edf5ee] text-[#2f6b3d]",
  };
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("rounded-xl border px-4 py-3 text-sm", tones[tone], className)}>
      {children}
    </div>
  );
}
