/* eslint-disable @next/next/no-img-element */
import { getHeroBanners } from "@/lib/home-data";
import CarouselControl, { CarouselPagination } from "./CarouselControl";

export default async function HeroCarousel() {
  const banners = await getHeroBanners();
  return (
    <div className="andes-carousel-snapped__exhibitor-wrapper andes-carousel-snapped__hero--desktop">
      <section
        aria-label="novedades principales"
        aria-roledescription="Carrusel"
        className="andes-carousel-snapped__container andes-carousel-snapped__container--full andes-carousel-snapped__container--with-controls andes-carousel-snapped__container--strict-boundaries"
        data-andes-carousel-snapped-main="true"
      >
        <div className="andes-carousel-snapped__header" />
        <div className="andes-carousel-snapped__controls-wrapper" data-andes-carousel-snapped-component="true">
          <CarouselControl direction="previous" size={24} />
          <div className="andes-carousel-snapped andes-carousel-snapped--scroll-hidden">
            <div className="andes-carousel-snapped__wrapper">
              {banners.map((banner, i) => (
                <div key={banner.id} role="group" className="andes-carousel-snapped__slide" aria-label={`${i + 1} de ${banners.length}`} style={{ width: "calc(100% - 0px)" }}>
                  <a href="#" className={`exhibitor-carousel-item-${i}`} data-track="hero-banner" data-banner-id={banner.id} data-position={i}>
                    <img alt={banner.alt} src={banner.image} />
                  </a>
                </div>
              ))}
            </div>
          </div>
          <CarouselControl direction="next" size={24} />
        </div>
        <CarouselPagination count={banners.length} variant="dark" position="inner" />
      </section>
      <div className="gradient" />
    </div>
  );
}
