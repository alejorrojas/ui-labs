/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getDynamicAccessCards, type DynamicAccessCard } from "@/lib/home-data";
import CarouselControl from "./CarouselControl";
import Price from "./Price";

function CardBody({ card }: { card: DynamicAccessCard }) {
  switch (card.kind) {
    case "ecosistemic":
      return (
        <div className="andes-card dynamic-access-card dynamic-access-card-common dynamic-access-card__small dynamic-access-card-icon andes-card--flat andes-card--primary andes-card--padding-16">
          <div className="dynamic-access-card-ecosistemic">
            <div className="dynamic-access-card-ecosistemic-header">
              <h2 className="dynamic-access-card-ecosistemic__title">{card.title}</h2>
            </div>
            <div className="dynamic-access-card-ecosistemic-icon" aria-hidden="true">
              <img className={`ui-homes-icon ${card.iconClass}`} src={card.icon} alt={card.title} />
            </div>
            <div className="dynamic-access-card-ecosistemic-description">
              <span className="dynamic-access-card-ecosistemic__description">{card.description}</span>
            </div>
            <div className="dynamic-access-card-ecosistemic-footer">
              {card.actionAsButton ? (
                <button type="button" className="andes-button dynamic-access-card-ecosistemic__action andes-button--small andes-button--mute andes-button--full-width">
                  <span className="andes-button__content">{card.action}</span>
                </button>
              ) : (
                <a href="#" className="dynamic-access-card-ecosistemic__action">
                  {card.action}
                </a>
              )}
            </div>
          </div>
        </div>
      );
    case "product": {
      const { product } = card;
      return (
        <div className="andes-card dynamic-access-card dynamic-access-card-common dynamic-access-card__small andes-card--flat andes-card--primary andes-card--padding-16">
          <Link href={`/p/${product.id}`} className="home-da-product" data-track="product-link" data-product-id={product.id} data-source="other">
            <h2 className="dynamic-access-card-ecosistemic__title">{card.title}</h2>
            <div className="home-da-product__image">
              <img src={product.images[0]} alt={product.title} />
            </div>
            <p className="home-da-product__title">{product.title}</p>
            {product.originalPrice ? <Price value={product.originalPrice} size={12} previous /> : null}
            <div className="home-da-product__price-row">
              <Price value={product.price} size={20} />
              {product.discountPct ? <span className="home-discount">{product.discountPct}% OFF</span> : null}
            </div>
            {product.freeShipping ? <span className="home-free-shipping">Envío gratis</span> : null}
          </Link>
        </div>
      );
    }
    default: {
      const exhaustive: never = card;
      return exhaustive;
    }
  }
}

export default async function DynamicAccessCards() {
  const cards = await getDynamicAccessCards();
  return (
    <section className="dynamic-access">
      <div className="container row">
        <section
          aria-label="Tus accesos dinámicos"
          aria-roledescription="Carrusel"
          className="andes-carousel-snapped__container andes-carousel-snapped__container--content andes-carousel-snapped__container--with-controls andes-carousel-snapped__container--strict-boundaries andes-carousel-snapped__container--arrows-visible"
        >
          <div className="andes-carousel-snapped__header" />
          <div className="andes-carousel-snapped__controls-wrapper">
            <CarouselControl direction="previous" disabled />
            <div className="andes-carousel-snapped carousel-dynamic-access-desktop andes-carousel-snapped--scroll-hidden">
              <div className="andes-carousel-snapped__wrapper">
                {cards.map((card, i) => (
                  <div key={card.id} role="group" className="andes-carousel-snapped__slide andes-carousel-snapped__slide--spacing-16" aria-label={`${i + 1} de ${cards.length}`} style={{ width: "calc(20% - 12.8px)" }}>
                    <div>
                      <CardBody card={card} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <CarouselControl direction="next" />
          </div>
        </section>
      </div>
    </section>
  );
}
