import { Fragment } from "react";
import Link from "next/link";
import { getProduct } from "@/lib/products";

export default async function Breadcrumb({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  const keyword = product.categoryPath.at(-1)?.toLowerCase() ?? "";

  return (
    <>
      <div className="pdp-related-searches">
        <strong>También puede interesarte:</strong>
        <a href="#">{keyword} de semillas pequenas</a> - <a href="#">{keyword} cafe y semillas ultracomb</a>
      </div>
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <div className="pdp-breadcrumb__path">
          <Link href="/" className="pdp-breadcrumb__back">
            Volver
          </Link>
          {product.categoryPath.map((cat, i) => (
            <Fragment key={cat}>
              {i > 0 && <span className="pdp-breadcrumb__sep" aria-hidden />}
              <a href="#">{cat}</a>
            </Fragment>
          ))}
        </div>
        <div className="pdp-breadcrumb__actions">
          <a href="#">Vender uno igual</a>
          <a href="#">Compartir</a>
        </div>
      </nav>
    </>
  );
}
