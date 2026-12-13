import Link from "next/link";

const NAV_LINKS = [
  { id: "offers", label: "Ofertas" },
  { id: "coupons", label: "Cupones" },
  { id: "supermercado", label: "Supermercado" },
  { id: "moda", label: "Moda" },
  { id: "mplay", label: "Mercado Play", tag: "Gratis" },
  { id: "sell", label: "Vender" },
  { id: "helpMain", label: "Ayuda" },
];

const GUEST_LINKS = [
  { id: "registration", label: "Creá tu cuenta" },
  { id: "login", label: "Ingresá" },
  { id: "purchases", label: "Mis compras" },
];

export default async function Header() {
  return (
    <header role="banner" data-siteid="MLA" className="nav-header nav-header-plus ui-navigation-v2">
      <div className="nav-bounds nav-bounds-with-cart">
        <div className="nav-header-plus-logo nav-area nav-top-area nav-left-area">
          <Link className="nav-logo" href="/">
            Mercado Libre Argentina - Donde comprar y vender de todo
          </Link>
        </div>

        <div className="nav-area nav-top-area nav-center-area">
          <form className="nav-search" role="search" action="#">
            <label className="nav-header-visually-hidden" htmlFor="cb1-edit">
              Ingresá lo que quieras encontrar
            </label>
            <input
              type="text"
              className="nav-search-input"
              id="cb1-edit"
              placeholder="Buscar productos, marcas y más…"
              maxLength={120}
              autoComplete="off"
              name="as_word"
            />
            <button type="submit" className="nav-search-btn">
              <div role="img" aria-label="Buscar" className="nav-icon-search" />
            </button>
          </form>
        </div>

        <div className="nav-area nav-top-area nav-right-area">
          <a href="#" className="exhibitor__picture">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://http2.mlstatic.com/D_NQ_871042-MLA96631608403_102025-OO.webp"
              alt="Envío gratis en tu primera compra"
            />
          </a>
        </div>

        <div className="nav-header-plus-cp-wrapper nav-area nav-bottom-area nav-left-area">
          <a className="nav-header-cp-anchor" href="#" role="button" rel="nofollow">
            <span className="nav-menu-cp-send">Enviar a</span>
            <span className="nav-menu-link-cp"> Buenos Aires 1772</span>
          </a>
          <div className="nav-menu-item">
            <a className="nav-menu-cp nav-menu-cp-logged" href="#" role="button" rel="nofollow">
              <span className="nav-menu-cp-send">Enviar a</span>
              <span className="nav-menu-link-cp"> Buenos Aires 1772</span>
            </a>
          </div>
        </div>

        <div className="nav-area nav-bottom-area nav-center-area">
          <div className="nav-menu">
            <ul className="nav-menu-list">
              <li className="nav-menu-item" data-link-id="categories">
                <a href="#" className="nav-menu-categories-link" role="button">
                  Categorías
                </a>
              </li>
              {NAV_LINKS.map((link) => (
                <li key={link.id} className="nav-menu-item" data-link-id={link.id}>
                  <a href="#" className="nav-menu-item-link">
                    {link.label}
                    {link.tag ? (
                      <span className="nav-link-tag nav-link-tag--small mplay">{link.tag}</span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="nav-header-plus-menu-wrapper nav-area nav-bottom-area nav-right-area">
          <nav id="nav-header-menu" aria-label="Menú de usuario">
            <ul className="nav-header-menu-list">
              {GUEST_LINKS.map((link) => (
                <li key={link.id} className="user-menu-guest-item">
                  <a href="#" data-link-id={link.id} rel="nofollow">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#" title="Carrito" aria-label="0 productos en tu carrito" className="nav-cart nav-cart-empty" id="nav-cart">
            <i className="nav-icon-cart" aria-hidden="true" />
            <span className="nav-header-visually-hidden">0 productos en tu carrito</span>
            <span className="nav-icon-cart-quantity" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
