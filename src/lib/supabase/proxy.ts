import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { isSupabaseConfigured, supabaseEnv } from "./env";

export const LOGIN_PATH = "/admin/login";

/**
 * Runs before every /admin request:
 *  1. refreshes the Supabase session cookies (tokens are short-lived);
 *  2. optimistic redirect to the login page when there is no valid session.
 *
 * This is only a first gate. The real authorization (admin role) is enforced
 * server-side in every page, Server Action (lib/auth/dal.ts) and by RLS.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured) {
    // No auth backend: nobody can be signed in.
    if (request.nextUrl.pathname === LOGIN_PATH) return response;
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  const { url, key } = supabaseEnv();
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [h, v] of Object.entries(headers ?? {})) response.headers.set(h, v);
      },
    },
  });

  // Do not run code between createServerClient and getClaims(): it validates
  // the JWT (signature + expiry) and refreshes it when needed.
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  if (!isAuthenticated && pathname !== LOGIN_PATH) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname + search);
    const redirect = NextResponse.redirect(loginUrl);
    // Keep any cookie changes (e.g. a cleared, expired session).
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  }

  // Admin pages are private and per-user: never let a shared cache store them.
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
