/**
 * Public Supabase settings. Both values are safe to expose to the browser:
 * data is protected by Row Level Security, not by hiding the key.
 * The service_role / secret key is never used by this application.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && key);

export function supabaseEnv() {
  if (!url || !key) {
    throw new Error(
      "Supabase n'est pas configuré : définissez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (voir .env.example).",
    );
  }
  return { url, key };
}

/** Name of the Storage bucket that holds catalogue images. */
export const CATALOG_BUCKET = "catalog";
