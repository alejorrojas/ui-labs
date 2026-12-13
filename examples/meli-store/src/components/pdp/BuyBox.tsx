import Link from "next/link";
import { getProduct } from "@/lib/products";
import { formatARS } from "@/lib/format";
import Money, { OriginalPrice } from "./Money";

const IVA = 1.21;

function VerifiedIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-label="Tienda oficial">
      <circle cx="6" cy="6" r="6" fill="#3483fa" />
      <path d="M3.4 6.1l1.8 1.8 3.4-3.6" fill="none" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

export default async function BuyBox({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  const offer = product.officialOffer;
  const [arrivalLead, ...arrivalRest] = (product.shippingText ?? "").split(" ");

  return (
    <div className="pdp-buybox">
      {offer && (
        <div className="pdp-offer pdp-offer--muted">
          <div className="pdp-offer__head">
            <span className="pdp-offer__store">
              Tienda oficial {product.seller.name} <VerifiedIcon />
            </span>
            <span className="pdp-radio" />
          </div>
          <div className="pdp-price">
            <OriginalPrice value={offer.originalPrice} />
            <div className="pdp-price__row">
              <Money value={offer.price} size="l" />
              <span className="pdp-off pdp-off--tag">
                {Math.round((1 - offer.price / offer.originalPrice) * 100)}% OFF
              </span>
            </div>
          </div>
          <p className="pdp-installments">
            <span className="pdp-green">{offer.installments}</span>
            <br />
            con tarjeta Mercado Pago
          </p>
        </div>
      )}

      <div className="pdp-offer">
        {offer && (
          <div className="pdp-offer__head">
            <span>En cuotas</span>
            <span className="pdp-radio pdp-radio--on" />
          </div>
        )}
        {offer && (
          <>
            <div className="pdp-price">
              {product.originalPrice && <OriginalPrice value={product.originalPrice} />}
              <div className="pdp-price__row">
                <Money value={product.price} size="l" />
                {product.discountPct ? (
                  <span className="pdp-off pdp-off--tag">{product.discountPct}% OFF</span>
                ) : null}
              </div>
            </div>
            <p className="pdp-installments">
              <span className="pdp-green">{product.installments}</span>
              <br />
              con tarjeta Mercado Pago
            </p>
            <p className="pdp-taxes">Precio sin impuestos nacionales: {formatARS(product.price / IVA)}</p>
          </>
        )}

        <p className="pdp-shipping">Llega entre el miércoles y el jueves</p>
        {product.shippingText && (
          <p className="pdp-shipping">
            <span className={product.freeShipping ? "pdp-green" : undefined}>
              {arrivalLead} {product.freeShipping ? "gratis" : ""}
            </span>{" "}
            {arrivalRest.filter((w) => w !== "gratis").join(" ")}
            <small>
              <a href="#">Más detalles y formas de entrega</a>
            </small>
          </p>
        )}

        <p className="pdp-stock">Stock disponible</p>
        <p className="pdp-qty">
          Cantidad: <strong>1 unidad</strong>
          <span className="pdp-qty__chevron">⌄</span>
          <span className="pdp-qty__available">(+{product.stock} disponibles)</span>
        </p>

        <div className="pdp-actions">
          <Link
            href={{ pathname: "/compra-realizada", query: { id: product.id } }}
            className="pdp-btn pdp-btn--primary"
            data-track="buy-now"
            data-product-id={product.id}
            data-price={product.price}
          >
            Comprar ahora
          </Link>
          <a href="#" className="pdp-btn pdp-btn--secondary">
            <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden>
              <path
                d="M1 1h2.5l2 9.5h9L16.5 4H5M7 14.2a1 1 0 100-.1M13.5 14.2a1 1 0 100-.1M10.5 4.5v4M8.5 6.5h4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
            Agregar al carrito
          </a>
        </div>

        <p className="pdp-seller-line">
          Vendido por <a href="#">{product.seller.soldBy ?? product.seller.name}</a>
          <span>{product.seller.sales}</span>
        </p>

        <ul className="pdp-benefits">
          <li>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <path d="M2 8.5l3.5 3.5L14 3.5" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="1.4" />
            </svg>
            <span>
              <a href="#">Devolución gratis.</a> Tenés 30 días desde que lo recibís.
            </span>
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <path
                d="M8 1l6 2.5V8c0 3.5-2.6 6.2-6 7-3.4-.8-6-3.5-6-7V3.5L8 1z"
                fill="none"
                stroke="rgba(0,0,0,.55)"
                strokeWidth="1.2"
              />
            </svg>
            <span>
              <a href="#">Compra Protegida</a>, recibí el producto que esperabas o te devolvemos tu dinero.
            </span>
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <circle cx="8" cy="8" r="6.5" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="1.2" />
              <path d="M8 4.5v4l2.5 1.5" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="1.2" />
            </svg>
            <span>12 meses de garantía de fábrica.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
