import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminUser = {
  id: string;
  email: string;
  fullName: string | null;
};

/**
 * Data Access Layer — the single place that decides who is an administrator.
 *
 * `getClaims()` verifies the session JWT (signature + expiry); the role is then
 * read from `profiles`, which users cannot modify themselves (column grants + RLS).
 * Memoised per request with React `cache`.
 */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  // Authorization is always decided per request, never baked into a prerender.
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();

  const { data: claimsData, error } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (error || !claims?.sub) return null;

  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", claims.sub).maybeSingle();
  if (profile?.role !== "admin") return null;

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    fullName: profile.full_name,
  };
});

/** For admin pages: redirects to the login page unless the visitor is an administrator. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Accès réservé aux administrateurs.");
    this.name = "UnauthorizedError";
  }
}

/**
 * For Server Actions: every action re-checks authorization on its own and never
 * trusts the UI. Returns the authenticated Supabase client for the mutation.
 */
export async function assertAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  const supabase = await createClient();
  return { admin, supabase };
}
