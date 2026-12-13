/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getProductCarousel } from "@/lib/home-data";
import CarouselControl from "./CarouselControl";
import Price from "./Price";

export default async function ProductCarousel({ kind }: { kind: "offers" | "bestsellers" }) {
  const carousel = await getProductCarousel(kind);
  return (
    <section className="home-products">
      <div className="container row">
        <div className="home-products__box">
          <div className="home-products__header">
            <h2>{carousel.title}</h2>
            <a href="#">{carousel.linkLabel}</a>
          </div>
          <section className="andes-carousel-snapped__container andes-carousel-snapped__container--content andes-carousel-snapped__container--with-controls andes-carousel-snapped__container--strict-boundaries andes-carousel-snapped__container--arrows-visible">
            <div className="andes-carousel-snapped__controls-wrapper">
              <CarouselControl direction="previous" disabled />
              <div className="andes-carousel-snapped andes-carousel-snapped--scroll-hidden">
                <div className="andes-carousel-snapped__wrapper">
                  {carousel.products.map((product, i) => (
                    <div key={product.id} role="group" className="andes-carousel-snapped__slide andes-carousel-snapped__slide--spacing-16" aria-label={`${i + 1} de ${carousel.products.length}`} style={{ width: "calc(16.6667% - 13.3333px)" }}>
                      <Link href={`/p/${product.id}`} className="home-product-card" data-track="product-link" data-product-id={product.id} data-source="home_carousel" data-carousel={carousel.id} data-position={i}>
                        <div className="home-product-card__image">
                          <img src={product.images[0]} alt={product.title} />
                        </div>
                        <div className="home-product-card__content">
                          <p className="home-product-card__title">{product.title}</p>
                          {product.originalPrice ? <Price value={product.originalPrice} size={12} previous /> : null}
                          <div className="home-product-card__price-row">
                            <Price value={product.price} size={24} />
                            {product.discountPct ? <span className="home-discount">{product.discountPct}% OFF</span> : null}
                          </div>
                          {product.installments ? <span className="home-product-card__installments">{product.installments}</span> : null}
                          {product.freeShipping ? <span className="home-free-shipping">Envío gratis</span> : null}
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
              <CarouselControl direction="next" />
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
