import { HeroShowcase } from "@/components/HeroShowcase";
import { WhatWeOffer } from "@/components/WhatWeOffer";
import { CategoryShowcase, CategoryStrip } from "@/components/CategoryShowcase";
import { ProductGridSection } from "@/components/ProductGridSection";
import { PromotionalBanner } from "@/components/PromotionalBanner";
import { ValueProps } from "@/components/ValueProps";
import { BrandStory } from "@/components/BrandStory";
import { BrandVideo } from "@/components/BrandVideo";
import { CustomManufacturing } from "@/components/CustomManufacturing";

export default function Home() {
  return (
    <main className="bg-white text-black">
      <HeroShowcase />
      <WhatWeOffer />
      <CategoryShowcase />
      <BrandStory />
      <BrandVideo />
      <CustomManufacturing />
      <PromotionalBanner />
      <ProductGridSection title="Bestsellers" subtitle="Crowd favourites." />
      <ProductGridSection title="New Arrivals" subtitle="Meet the latest." showTabs={false} sort="newest" />
      <div className="pt-14 sm:pt-20">
        <CategoryStrip />
      </div>
      <ValueProps />
    </main>
  );
}
