import { getProduct } from "@/lib/products";

export default async function Specs({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product || product.specs.length === 0) return null;

  return (
    <section id="specs" className="pdp-section pdp-specs">
      <h2 className="pdp-section__title">Características del producto</h2>
      <div className="pdp-specs__grid">
        {product.specs.map((group) => (
          <div key={group.title} className="pdp-specs__group">
            <h3>{group.title}</h3>
            <table>
              <tbody>
                {group.rows.map((row) => (
                  <tr key={row.label}>
                    <th>{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
}
