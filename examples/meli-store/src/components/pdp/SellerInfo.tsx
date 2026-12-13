import { getProduct } from "@/lib/products";

const THERMOMETER = ["#fff0f0", "#fff5e8", "#fffcda", "#f1fdd7", "#00a650"];

export default async function SellerInfo({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  const { seller } = product;

  return (
    <section className="pdp-box">
      <div className="pdp-seller__head">
        <span className="pdp-seller__logo">{seller.name.slice(0, 1).toUpperCase()}</span>
        <div>
          <p className="pdp-seller__name">{seller.official ? `Tienda oficial ${seller.name}` : seller.name}</p>
          <p className="pdp-seller__meta">{seller.official ? "Tienda oficial de Mercado Libre" : "Vendedor"}</p>
        </div>
      </div>
      <p className="pdp-seller__meta" style={{ marginTop: 16, fontSize: 14, color: "#00a650", fontWeight: 600 }}>
        MercadoLíder Platinum
      </p>
      <p className="pdp-seller__meta">¡Es uno de los mejores del sitio!</p>
      <div className="pdp-thermometer" aria-hidden>
        {THERMOMETER.map((c, i) => (
          <span key={c} style={{ background: c, opacity: i === 4 ? 1 : 0.9 }} />
        ))}
      </div>
      <div className="pdp-seller__stats">
        <div>
          <strong>{seller.sales?.replace(" ventas", "")}</strong>
          Ventas concretadas
        </div>
        <div>
          <strong>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M3 9h3v8H3zM7 9l4-6c1.5 0 2 1 2 2l-1 3h5c1 0 1.6 1 1.3 2l-1.8 6c-.2.6-.8 1-1.4 1H7z" fill="none" stroke="#00a650" strokeWidth="1.3" />
            </svg>
          </strong>
          Brinda buena atención
        </div>
        <div>
          <strong>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <circle cx="10" cy="10" r="7.5" fill="none" stroke="#00a650" strokeWidth="1.3" />
              <path d="M10 5.5v4.5l3 2" fill="none" stroke="#00a650" strokeWidth="1.3" />
            </svg>
          </strong>
          Despacha sus productos a tiempo
        </div>
      </div>
      <a href="#" className="pdp-link-sm" style={{ marginTop: 24 }}>
        Ir a la tienda oficial
      </a>
    </section>
  );
}
