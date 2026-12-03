"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { loginSchema, toFieldErrors, type FieldErrors } from "../schemas";

export type LoginState = {
  error?: string;
  fieldErrors?: FieldErrors;
  email?: string;
};

/** Only same-site admin paths are accepted as a post-login destination (no open redirect). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  if (!next.startsWith("/admin") || next.startsWith("//") || next.startsWith("/admin/login")) return "/admin";
  return next;
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), email };

  if (!isSupabaseConfigured) {
    return { error: "Supabase n'est pas configuré sur ce serveur (variables d'environnement manquantes).", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    if (error?.status === 429) return { error: "Trop de tentatives. Patientez quelques minutes avant de réessayer.", email };
    if (error?.code === "email_not_confirmed") return { error: "Cette adresse e-mail n'a pas encore été confirmée.", email };
    // Deliberately generic: do not reveal whether the account exists.
    return { error: "E-mail ou mot de passe incorrect.", email };
  }

  // Authentication is not authorization: only administrators may keep a session here.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Ce compte n'a pas accès à l'administration.", email };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
