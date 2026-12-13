import { getProduct } from "@/lib/products";

export default async function Highlights({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product || product.highlights.length === 0) return null;

  return (
    <section className="pdp-highlights">
      <h2 className="pdp-highlights__title">Lo que tenés que saber de este producto</h2>
      <ul>
        {product.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <a href="#specs" className="pdp-link-sm">
        Ver características
      </a>
    </section>
  );
}
