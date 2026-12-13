import Link from "next/link";
import { getRelatedProducts } from "@/lib/products";
import Money, { OriginalPrice } from "./Money";

export default async function RelatedProducts({ productId }: { productId: string }) {
  const related = (await getRelatedProducts(productId)).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <section className="pdp-section pdp-related">
      <h2 className="pdp-section__title">Productos relacionados</h2>
      <div className="pdp-related__grid">
        {related.map((p, i) => (
          <Link
            key={p.id}
            href={`/p/${p.id}`}
            className="pdp-pcard"
            data-track="product-link"
            data-product-id={p.id}
            data-source="related"
            data-position={i}
          >
            <div className="pdp-pcard__img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0]} alt={p.title} />
            </div>
            <div className="pdp-pcard__body">
              <p className="pdp-pcard__title">{p.title}</p>
              {p.originalPrice ? <OriginalPrice value={p.originalPrice} /> : <span style={{ display: "block", height: 22 }} />}
              <div className="pdp-price__row">
                <Money value={p.price} size="m" />
                {p.discountPct ? <span className="pdp-off" style={{ fontSize: 14 }}>{p.discountPct}% OFF</span> : null}
              </div>
              {p.installments && <p className="pdp-pcard__cuotas">{p.installments.replace("Mismo precio en ", "")}</p>}
              {p.freeShipping && <p className="pdp-pcard__shipping">Envío gratis</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
