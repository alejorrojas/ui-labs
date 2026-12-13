import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import { formatARS } from "@/lib/format";
import TrackOnMount from "@/components/analytics/TrackOnMount";
import "@/components/pdp/pdp.css";

export const metadata: Metadata = { title: "¡Listo! Tu compra está confirmada | Mercado Libre" };

export default async function CompraRealizadaPage({ searchParams }: PageProps<"/compra-realizada">) {
  const { id } = await searchParams;
  const product = typeof id === "string" ? await getProduct(id) : null;
  if (!product) notFound();

  return (
    <main className="pdp-page">
      <TrackOnMount
        event="purchase_completed"
        properties={{ product_id: product.id, price: product.price, category: product.categoryPath[0] }}
      />
      <div className="pdp-success">
        <div className="pdp-success__banner">
          <span className="pdp-success__icon">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
              <path d="M7 16.5l6 6L25 10" fill="none" stroke="#00a650" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <h1>¡Listo! Tu compra está confirmada</h1>
            <p>Te enviamos el detalle por e-mail. Podés seguir el envío desde Mis compras.</p>
          </div>
        </div>
        <div className="pdp-success__card">
          <div className="pdp-success__item">
            <span className="pdp-success__thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.images[0]} alt={product.title} />
            </span>
            <div>
              <p className="pdp-success__title">{product.title}</p>
              <p className="pdp-success__meta">Cantidad: 1 · Vendido por {product.seller.soldBy ?? product.seller.name}</p>
            </div>
          </div>
          <div className="pdp-success__rows">
            <div className="pdp-success__row">
              <span>Producto</span>
              <span>{formatARS(product.price, { cents: true })}</span>
            </div>
            <div className="pdp-success__row">
              <span>Envío</span>
              <span style={{ color: product.freeShipping ? "#00a650" : undefined }}>
                {product.freeShipping ? "Gratis" : formatARS(4999)}
              </span>
            </div>
            <div className="pdp-success__row pdp-success__row--total">
              <span>Pagaste</span>
              <span>{formatARS(product.price + (product.freeShipping ? 0 : 4999), { cents: true })}</span>
            </div>
          </div>
          <div className="pdp-success__shipping">
            <strong>{product.shippingText ?? "Llega entre el miércoles y el jueves"}</strong>
            <br />
            Enviaremos tu compra a Pasaje Rolcan 965.
          </div>
          <div className="pdp-success__actions">
            <Link href="/" className="pdp-btn pdp-btn--primary">
              Volver al inicio
            </Link>
            <Link href={`/p/${product.id}`} className="pdp-btn pdp-btn--secondary" data-track="product-link" data-product-id={product.id} data-source="other">
              Ver producto
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
