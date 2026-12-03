import { Hero } from "@/components/home/hero";
import { ValuesMarquee } from "@/components/home/values-marquee";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { ProductShowcase } from "@/components/home/product-showcase";
import { Craftsmanship } from "@/components/home/craftsmanship";
import { NewArrivals } from "@/components/home/new-arrivals";
import { QualityHighlights } from "@/components/home/quality-highlights";
import { InstagramGallery } from "@/components/home/instagram-gallery";
import { getBestsellers, getNewArrivals } from "@/lib/products";

export default async function HomePage() {
  const [bestsellers, newArrivals] = await Promise.all([getBestsellers(4), getNewArrivals(5)]);
  return (
    <>
      <Hero />
      <ValuesMarquee />
      <FeaturedCollections />
      <Craftsmanship />
      {bestsellers.length > 0 && (
      <ProductShowcase
        eyebrow="Les incontournables"
        title={
          <>
            Nos best-sellers,
            <br />
            <em className="text-cognac">plébiscités.</em>
          </>
        }
        description="Les pièces que nos clients choisissent, recommandent et transmettent."
        products={bestsellers}
        href="/boutique?tri=popularite"
        cta="Voir les best-sellers"
      />
      )}
      {newArrivals.length > 0 && <NewArrivals products={newArrivals} />}
      <QualityHighlights />
      <InstagramGallery />
    </>
  );
}
