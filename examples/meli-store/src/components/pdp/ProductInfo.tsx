import { getProduct } from "@/lib/products";
import { formatARS } from "@/lib/format";
import Money, { OriginalPrice } from "./Money";
import Stars from "./Stars";

const IVA = 1.21;

export default async function ProductInfo({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  return (
    <div className="pdp-info">
      <div className="pdp-info__subtitle">
        <span>
          {product.condition}
          {product.soldText ? `  |  ${product.soldText.replace("mil", " mil")}` : ""}
        </span>
        <a href="#" className="pdp-info__heart" aria-label="Agregar a favoritos">
          <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden>
            <path
              d="M11 18.5l-1.3-1.2C4.8 12.9 1.8 10.2 1.8 6.6 1.8 3.8 4 1.6 6.8 1.6c1.6 0 3.1.7 4.2 1.9 1.1-1.2 2.6-1.9 4.2-1.9 2.8 0 5 2.2 5 5 0 3.6-3 6.3-7.9 10.7L11 18.5z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </a>
      </div>

      {product.badge && (
        <div className="pdp-info__badges">
          <span className="pdp-badge">{product.badge}</span>
          {product.badgeRanking && <a href="#">{product.badgeRanking}</a>}
        </div>
      )}

      <h1 className="pdp-info__title">{product.title}</h1>

      {product.rating !== undefined && (
        <a href="#reviews" className="pdp-rating">
          <span>{product.rating}</span>
          <Stars rating={product.rating} />
          <span>({product.reviewsCount})</span>
        </a>
      )}

      <div className="pdp-price">
        {product.originalPrice && <OriginalPrice value={product.originalPrice} />}
        <div className="pdp-price__row">
          <Money value={product.price} />
          {product.discountPct ? <span className="pdp-off">{product.discountPct}% OFF</span> : null}
        </div>
      </div>

      {product.installments && (
        <p className="pdp-installments">
          <span className="pdp-green">{product.installments}</span> con tarjeta Mercado Pago
        </p>
      )}
      <p className="pdp-taxes">Precio sin impuestos nacionales: {formatARS(product.price / IVA)}</p>
      <a href="#" className="pdp-link-sm">
        Ver los medios de pago
      </a>

      {product.seller.official && (
        <div className="pdp-coupon">
          <span className="pdp-coupon__check" />
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
            <path
              d="M1 1h14v3a2 2 0 000 4v3H1V8a2 2 0 000-4V1z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
          <span>
            Comprá <strong>{formatARS(89999)}</strong> y ganá 5% OFF por seguir a la tienda
          </span>
        </div>
      )}
      <a href="#" className="pdp-link-sm" style={{ marginTop: 16 }}>
        Ver cupones disponibles
      </a>

      {product.colors && product.colors.length > 0 && (
        <div className="pdp-variations">
          <p className="pdp-variations__label">
            Color: <strong>{product.selectedColor ?? product.colors[0].name}</strong>
          </p>
          <div className="pdp-variations__swatches">
            {product.colors.map((c) => (
              <span key={c.name} className="pdp-swatch" title={c.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.name} />
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
