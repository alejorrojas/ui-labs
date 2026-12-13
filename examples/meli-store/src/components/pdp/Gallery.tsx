import { getProduct } from "@/lib/products";

const MAX_THUMBS = 7;

export default async function Gallery({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  const thumbs = product.images.slice(0, MAX_THUMBS);
  const extra = product.images.length - MAX_THUMBS;

  return (
    <div className="pdp-gallery">
      <div className="pdp-gallery__thumbs">
        {thumbs.map((src, i) => (
          <span key={src} className={`pdp-gallery__thumb${i === 0 ? " pdp-gallery__thumb--active" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" />
          </span>
        ))}
        {product.images.length > 1 && (
          <span className="pdp-gallery__thumb">
            <span className="pdp-gallery__more">{extra > 0 ? `+${extra}` : 4}</span>
          </span>
        )}
      </div>
      <figure className="pdp-gallery__main" style={{ margin: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.images[0]} alt={product.title} />
      </figure>
    </div>
  );
}
