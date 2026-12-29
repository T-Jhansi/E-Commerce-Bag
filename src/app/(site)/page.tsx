import { HeroBanner } from "@/components/HeroBanner";
import { CategoryShowcase, CategoryStrip } from "@/components/CategoryShowcase";
import { ProductGridSection } from "@/components/ProductGridSection";
import { PromotionalBanner } from "@/components/PromotionalBanner";
import { ValueProps } from "@/components/ValueProps";
import { BrandStory } from "@/components/BrandStory";

export default function Home() {
  return (
    <main className="bg-white text-black">
      <HeroBanner />
      <CategoryShowcase />
      <ProductGridSection title="Bestsellers" subtitle="Crowd favourites." />
      <PromotionalBanner />
      <ProductGridSection title="New Arrivals" subtitle="Meet the latest." showTabs={false} sort="newest" />
      <BrandStory />
      <div className="pt-14 sm:pt-20">
        <CategoryStrip />
      </div>
      <ValueProps />
    </main>
  );
}
