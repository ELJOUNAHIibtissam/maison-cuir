"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { signIn, type LoginState } from "@/lib/admin/actions/auth";
import { Alert, Button, Field, inputStyles } from "./ui";
import { cn } from "@/lib/format";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(signIn, {});
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state.fieldErrors, ...clientErrors };

  const clearError = (field: string) => {
    if (!clientErrors[field]) return;
    setClientErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== field)));
  };

  // Instant client-side checks; the server validates again.
  const validate = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const next: Record<string, string> = {};
    const email = String(data.get("email") ?? "").trim();
    if (!email) next.email = "L'adresse e-mail est requise";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Adresse e-mail invalide";
    if (!String(data.get("password") ?? "")) next.password = "Le mot de passe est requis";
    setClientErrors(next);
    return Object.keys(next).length === 0;
  };

  return (
    <form
      action={formAction}
      noValidate
      onSubmit={(e) => {
        if (!validate(e.currentTarget)) e.preventDefault();
      }}
      className="space-y-5"
    >
      <input type="hidden" name="next" value={next} />

      {state.error && <Alert>{state.error}</Alert>}

      <Field label="Adresse e-mail" htmlFor="email" error={errors.email}>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-espresso/35" strokeWidth={1.5} />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={state.email}
            key={state.email}
            aria-invalid={Boolean(errors.email)}
            onChange={() => clearError("email")}
            className={cn(inputStyles, "h-12 pl-10")}
            placeholder="vous@exemple.com"
          />
        </div>
      </Field>

      <Field label="Mot de passe" htmlFor="password" error={errors.password}>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-espresso/35" strokeWidth={1.5} />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            onChange={() => clearError("password")}
            className={cn(inputStyles, "h-12 pl-10 pr-12")}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            aria-pressed={showPassword}
            className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-espresso/45 transition-colors hover:bg-espresso/5 hover:text-espresso"
          >
            {showPassword ? <EyeOff className="size-4" strokeWidth={1.5} /> : <Eye className="size-4" strokeWidth={1.5} />}
          </button>
        </div>
      </Field>

      <Button type="submit" loading={pending} className="h-12 w-full text-sm">
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
