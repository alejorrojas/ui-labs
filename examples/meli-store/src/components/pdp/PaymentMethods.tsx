import { getProduct } from "@/lib/products";

const GROUPS: { title: string; logos: { label: string; bg: string }[] }[] = [
  {
    title: "Cuotas sin tarjeta",
    logos: [{ label: "Mercado Pago", bg: "#009ee3" }],
  },
  {
    title: "Tarjetas de crédito",
    logos: [
      { label: "VISA", bg: "#1a1f71" },
      { label: "AMEX", bg: "#2e77bc" },
      { label: "MASTER", bg: "#eb001b" },
      { label: "NARANJA", bg: "#ff6200" },
    ],
  },
  {
    title: "Tarjetas de débito",
    logos: [
      { label: "VISA DÉBITO", bg: "#1a1f71" },
      { label: "MAESTRO", bg: "#0099df" },
      { label: "CABAL", bg: "#00566d" },
      { label: "MC DÉBITO", bg: "#eb001b" },
    ],
  },
  {
    title: "Efectivo",
    logos: [
      { label: "Pago Fácil", bg: "#ffd200" },
      { label: "Rapipago", bg: "#ec1c24" },
    ],
  },
];

export default async function PaymentMethods({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;

  return (
    <section className="pdp-box">
      <h2 className="pdp-box__title">Medios de pago</h2>
      <div className="pdp-payments__promo">
        <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden>
          <rect x="1" y="1" width="16" height="12" rx="2" fill="none" stroke="#fff" strokeWidth="1.4" />
          <path d="M1 5h16" stroke="#fff" strokeWidth="1.4" />
        </svg>
        ¡Pagá en hasta 12 cuotas sin interés!
      </div>
      {GROUPS.map((group) => (
        <div key={group.title} className="pdp-payments__group">
          <h3>{group.title}</h3>
          <div className="pdp-payments__logos">
            {group.logos.map((logo) => (
              <span
                key={logo.label}
                className="pdp-payments__logo"
                style={{ background: logo.bg, color: logo.bg === "#ffd200" ? "#333" : "#fff" }}
              >
                {logo.label}
              </span>
            ))}
          </div>
        </div>
      ))}
      <a href="#" className="pdp-link-sm" style={{ marginTop: 24 }}>
        Conocé otros medios de pago
      </a>
    </section>
  );
}
