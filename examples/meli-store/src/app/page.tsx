import HeroCarousel from "@/components/home/HeroCarousel";
import DynamicAccessCards from "@/components/home/DynamicAccessCards";
import MeliPlusWidget from "@/components/home/MeliPlusWidget";
import ProductCarousel from "@/components/home/ProductCarousel";
import MercadoPlayBanner from "@/components/home/MercadoPlayBanner";
import DiscoveryBanners from "@/components/home/DiscoveryBanners";
import DoubleAdBanner from "@/components/home/DoubleAdBanner";
import CategoriesGrid from "@/components/home/CategoriesGrid";
import ShoppingInfo from "@/components/home/ShoppingInfo";
import RegretLinks from "@/components/home/RegretLinks";
import RegulationRow from "@/components/home/RegulationRow";
import TrackOnMount from "@/components/analytics/TrackOnMount";

export default function Home() {
  return (
    <main role="main" id="root-app">
      <div className="home">
        <h1 className="clipped">Mercado Libre</h1>
        <TrackOnMount event="home_viewed" />
        <HeroCarousel />
        <DynamicAccessCards />
        <MeliPlusWidget />
        <ProductCarousel kind="offers" />
        <MercadoPlayBanner />
        <DiscoveryBanners slot="top" />
        <DoubleAdBanner />
        <DiscoveryBanners slot="bottom" />
        <ProductCarousel kind="bestsellers" />
        <CategoriesGrid />
        <ShoppingInfo />
        <RegretLinks />
        <RegulationRow />
      </div>
    </main>
  );
}
