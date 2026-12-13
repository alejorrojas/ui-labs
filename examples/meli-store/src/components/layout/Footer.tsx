const SEO_SEARCHES = [
  "aire acondicionado", "aire acondicionado frio calor", "aire acondicionado inverter", "aire acondicionado split",
  "apple iphone", "auriculares jbl", "calefon", "celulares samsung", "cocina gas", "cocinas", "freezer",
  "freidora aire", "freidora sin aceite", "heladera", "heladera bajo mesada", "heladera con freezer",
  "heladera kohinoor", "heladera no frost", "heladera no frost samsung", "heladera samsung", "inmuebles",
  "iphone 14", "iphone 17 pro max", "iphone 15", "iphone 17", "iphone 16", "iphone 17 pro", "iphone 16 pro",
  "iphone 16 pro max", "lavarropas", "lavarropas automatico", "lavarropas drean", "lavarropas samsung",
  "lavasecarropas", "microondas", "notebook", "parlantes", "procesadora", "reloj inteligente",
  "reloj smart watch", "samsung", "samsung a56", "secador de pelo", "smart tv", "smart tv 43 pulgadas",
  "starlink internet", "tablets", "televisor 50 pulgadas", "televisores smart", "termotanque electrico",
  "tostadoras electricas", "tv 50 pulgadas", "tv 55 pulgadas", "ventiladores", "yogurtera",
];

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const ACCESS_COLUMNS = [
  { title: "Acerca de", links: ["Mercado Libre", "Investor relations", "Tendencias", "Sustentabilidad", "Blog"] },
  { title: "Otros sitios", links: ["Developers", "Mercado Pago", "Envíos", "Mercado Ads", "Videos"] },
  { title: "Ayuda", links: ["Comprar", "Vender", "Resolución de problemas", "Centro de seguridad"] },
  { title: "Redes sociales", links: ["X", "Facebook", "Instagram", "YouTube"] },
  { title: "Mi cuenta", links: ["Ingresá", "Vender"] },
  { title: "Suscripciones", links: ["Meli+", "Disney+", "HBO Max", "Paramount+", "ViX Premium", "Universal+"] },
  { title: "Temporadas", links: ["Hot Sale", "Cyber Monday", "Black Friday"] },
];

const LEGAL_LINKS = [
  "Trabajá con nosotros",
  "Términos y condiciones",
  "Promociones",
  "Cómo cuidamos tu privacidad",
  "Accesibilidad",
  "Información al usuario financiero",
  "Ayuda",
  "Defensa del Consumidor",
  "Información sobre seguros",
  "Libro de quejas online",
  "Programa de Afiliados",
];

export default async function Footer() {
  return (
    <>
      <nav className="nav-footer-seo" aria-label="Productos más buscados">
        <div className="nav-bounds nav-bounds-seo">
          <div className="nav-footer-seo__wrapper">
            <h3 className="nav-footer-seo__title">Productos más buscados</h3>
            <ul className="nav-footer-seo__menu">
              {SEO_SEARCHES.map((term) => (
                <li key={term} className="nav-footer-seo__item">
                  <a className="nav-footer-seo__link nav-footer-seo__link--capitalized" href="#" aria-label={term}>
                    {term}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      <nav className="nav-footer nav-footer-seo_glossary" aria-label="Buscar productos por letra inicial">
        <div className="nav-bounds">
          <div className="nav-footer-navigation__glossary-container">
            <h3 className="nav-footer-access-title">Buscar productos por letra inicial</h3>
            <div className="nav-footer-primaryinfo">
              <ul className="nav-footer-navigation__seo-list">
                {LETTERS.flatMap((letter, i) => {
                  const item = (
                    <li key={letter} className="nav-footer-navigation__glossary_item">
                      <a className="nav-footer__link" href="#" aria-label={`Buscar productos por letra inicial ${letter}`}>
                        {letter}
                      </a>
                    </li>
                  );
                  if (i === LETTERS.length - 1) return [item];
                  return [
                    item,
                    <li key={`${letter}-sep`} className="nav-footer-navigation__glossary_item_separator">
                      -
                    </li>,
                  ];
                })}
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div className="nav-footer-access nav-footer-access-collapsed">
        <h2>
          <button type="button" id="nav-footer-access-switch" aria-expanded="false">
            Más información <i className="nav-icon-chevron-up" />
          </button>
        </h2>
        <div className="nav-footer-access-content">
          <div className="nav-bounds">
            {ACCESS_COLUMNS.map((col) => (
              <div key={col.title} className="nav-footer-access-col">
                <h3 className="nav-footer-access-title">{col.title}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#">
                        {link}
                        <span className="nav-footer-access-visually-hidden">, {col.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer role="contentinfo" className="nav-footer">
        <div className="nav-footer-user-info nav-bounds">
          <div className="nav-footer-info-wrapper">
            <div className="nav-footer-primaryinfo">
              <small className="nav-footer-copyright">Copyright ©&nbsp;1999-2026. MercadoLibre S.R.L.</small>
              <nav className="nav-footer-navigation">
                <ul className="nav-footer-navigation__menu">
                  {LEGAL_LINKS.map((link) => (
                    <li key={link} className="nav-footer-navigation__item">
                      <a href="#" className="nav-footer-navigation__link">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <p className="nav-footer-secondaryinfo">Av. Caseros 3039, Piso 2, CP 1264, Parque Patricios, CABA</p>
          </div>
        </div>
        <a className="nav-footer-hp" href="#">
          Mercado Libre
        </a>
      </footer>
    </>
  );
}
