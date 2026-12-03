import { ButtonLink } from "@/components/ui/button";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="contenu">
        <section className="leather-dark grain flex min-h-[80svh] items-center text-cream">
          <div className="container-luxe relative z-10 pt-32 text-center">
            <p className="eyebrow text-caramel">Erreur 404</p>
            <h1 className="display mt-6 text-6xl sm:text-8xl">
              Cette pièce
              <br />
              <em className="text-sand">s&apos;est égarée.</em>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-cream/65">La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/boutique" variant="light" arrow>
                Retour à la boutique
              </ButtonLink>
              <ButtonLink href="/" variant="outline-light">
                Accueil
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
