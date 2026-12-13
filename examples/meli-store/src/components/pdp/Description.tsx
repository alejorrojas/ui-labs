import { getProduct } from "@/lib/products";

export default async function Description({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product || !product.description) return null;

  return (
    <section className="pdp-section pdp-description">
      <h2 className="pdp-section__title">Descripción</h2>
      <p>{product.description}</p>
    </section>
  );
}
