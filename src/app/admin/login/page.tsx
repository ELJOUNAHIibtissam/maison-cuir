import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";
import { editorial } from "@/lib/images";
import { getAdmin } from "@/lib/auth/dal";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/login-form";
import { Alert } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Connexion" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const [first, ...rest] = siteConfig.name.split(" ");

  return (
    <div className="grid min-h-dvh bg-cream lg:grid-cols-[1.1fr_1fr]">
      {/* Editorial side */}
      <div className="leather-dark grain relative hidden overflow-hidden text-cream lg:block">
        <Image src={editorial.workshop} alt="" fill sizes="55vw" quality={80} priority className="object-cover opacity-45 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/40" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          <p className="font-serif text-2xl uppercase tracking-[0.24em]">
            {first}
            <span className="mx-1.5 text-[0.55em] text-caramel">◆</span>
            {rest.join(" ")}
          </p>
          <div>
            <p className="eyebrow mb-5 text-caramel">Espace atelier</p>
            <p className="display max-w-md text-6xl">
              Chaque pièce,
              <br />
              <em className="text-sand">à sa juste place.</em>
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/60">
              Gérez la collection, les coloris, les tailles et les visuels de la boutique en toute sécurité.
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="inline-flex items-center gap-2 self-start text-sm text-espresso/55 transition-colors hover:text-espresso">
          <ArrowLeft className="size-4" strokeWidth={1.5} /> Retour à la boutique
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <p className="eyebrow text-cognac">Administration</p>
          <h1 className="display mt-4 text-5xl">Connexion</h1>
          <p className="mt-3 text-sm text-espresso/60">Accès réservé aux administrateurs de {siteConfig.name}.</p>

          {!isSupabaseConfigured && (
            <Alert tone="info" className="mt-6">
              Supabase n&apos;est pas encore configuré. Renseignez les variables de <code>.env.local</code> (voir le README).
            </Alert>
          )}

          <div className="mt-8">
            <Suspense fallback={<LoginForm next="/admin" />}>
              <LoginGate searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <p className="text-center text-xs text-espresso/40">Connexion sécurisée · Les comptes sont créés par un administrateur.</p>
      </div>
    </div>
  );
}

async function LoginGate({ searchParams }: { searchParams: SearchParams }) {
  // Already signed in as an administrator: go straight to the dashboard.
  if (await getAdmin()) redirect("/admin");
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : "/admin"} />;
}
