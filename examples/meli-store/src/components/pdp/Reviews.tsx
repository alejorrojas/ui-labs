import { getProduct } from "@/lib/products";
import Stars from "./Stars";

const DISTRIBUTION = [0.86, 0.09, 0.03, 0.01, 0.01];

export default async function Reviews({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product || product.rating === undefined) return null;

  return (
    <section id="reviews" className="pdp-section pdp-reviews">
      <h2 className="pdp-section__title">Opiniones del producto</h2>
      <div className="pdp-reviews__wrap">
        <div>
          <div className="pdp-reviews__avg-row">
            <span className="pdp-reviews__avg">{product.rating}</span>
            <div>
              <Stars rating={product.rating} size={16} />
              <p className="pdp-reviews__count">{product.reviewsCount} calificaciones</p>
            </div>
          </div>
          <div className="pdp-reviews__bars">
            {DISTRIBUTION.map((share, i) => (
              <div key={i} className="pdp-reviews__bar">
                <span className="pdp-reviews__track">
                  <span style={{ width: `${share * 100}%` }} />
                </span>
                <span>{5 - i} ★</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          {(product.reviews ?? []).map((r) => (
            <article key={r.text} className="pdp-review">
              <div className="pdp-review__head">
                <Stars rating={r.rating} size={12} />
                <span>{r.date}</span>
              </div>
              <p className="pdp-review__text">{r.text}</p>
              <span className="pdp-review__likes">Es útil · {r.likes}</span>
            </article>
          ))}
          <a href="#" className="pdp-link-sm">
            Mostrar todas las opiniones
          </a>
        </div>
      </div>
    </section>
  );
}
