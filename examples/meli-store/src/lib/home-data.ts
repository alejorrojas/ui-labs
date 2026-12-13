import { listProducts } from "@/lib/products";
import type { Product } from "@/lib/types";

const DA = "https://http2.mlstatic.com/frontend-assets/homes-palpatine/dynamic-access-desktop";
const CAT = "https://http2.mlstatic.com/storage/homes-korriban/assets/icons/xxhdpi";

export type HeroBanner = { id: string; image: string; alt: string };

export type DynamicAccessCard =
  | {
      kind: "ecosistemic";
      id: string;
      title: string;
      icon: string;
      iconClass: string;
      description: string;
      action: string;
      actionAsButton?: boolean;
    }
  | { kind: "product"; id: string; title: string; product: Product };

export type MeliPlusBenefit = { image: string; text: string };

export type DiscoveryBanner = {
  id: string;
  title: string;
  lines: [string, string];
  cta: string;
  image: string;
};

export type DoubleAdBanner = {
  id: string;
  volanta: string;
  primaryTitle: string;
  secondaryTitle: string;
  legal?: string;
  cta: string;
  logo: string;
  picture: string;
  background: string;
};

export type Category = { name: string; image: string };

export type ShoppingInfoItem = { image: string; title: string; text: string; link?: string };

export type ProductCarouselData = { id: string; title: string; linkLabel: string; products: Product[] };

export async function getHeroBanners(): Promise<HeroBanner[]> {
  return [
    { id: "hero-0", image: "https://http2.mlstatic.com/D_NQ_2X_940341-MLA117366071538_102026-OO.webp", alt: "Envío gratis en tu primera compra" },
    { id: "hero-1", image: "https://http2.mlstatic.com/D_NQ_2X_620263-MLA121817512170_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-2", image: "https://http2.mlstatic.com/D_NQ_2X_999941-MLA123643635635_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-3", image: "https://http2.mlstatic.com/D_NQ_2X_840273-MLA121811370694_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-4", image: "https://http2.mlstatic.com/D_NQ_2X_726096-MLA121818501320_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-5", image: "https://http2.mlstatic.com/D_NQ_2X_928567-MLA123643901951_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-6", image: "https://http2.mlstatic.com/D_NQ_2X_754820-MLA123642370971_122026-OO.webp", alt: "Ofertas" },
    { id: "hero-7", image: "https://http2.mlstatic.com/D_NQ_2X_847092-MLA123643748087_122026-OO.webp", alt: "Ofertas" },
  ];
}

export async function getDynamicAccessCards(): Promise<DynamicAccessCard[]> {
  const products = await listProducts();
  const featured = products[0];
  const cards: DynamicAccessCard[] = [
    { kind: "ecosistemic", id: "free_shipping", title: "Envío gratis", icon: `${DA}/new-buyer.svg`, iconClass: "ui-homes-icon--da-new-buyer font-color--HOME-DA-FS-NB", description: "Beneficio por ser tu primera compra.", action: "Mostrar productos" },
    { kind: "ecosistemic", id: "registration", title: "Ingresá a tu cuenta", icon: `${DA}/registration-da.svg`, iconClass: "ui-homes-icon--da-registration font-color--HOME-DA-REGISTRATION", description: "Disfrutá de ofertas y comprá sin límites.", action: "Ingresar a tu cuenta" },
    { kind: "ecosistemic", id: "location", title: "Ingresá tu ubicación", icon: `${DA}/location.svg`, iconClass: "ui-homes-icon--da-location font-color--HOME-DA-LOCATION", description: "Consultá costos y tiempos de entrega.", action: "Ingresar ubicación", actionAsButton: true },
  ];
  if (featured) cards.push({ kind: "product", id: "recommended", title: "Porque te interesa", product: featured });
  cards.push(
    { kind: "ecosistemic", id: "payment_methods", title: "Medios de pago", icon: `${DA}/payment-methods.svg`, iconClass: "ui-homes-icon--da-payment-methods font-color--HOME-DA-PAYMENT-METHODS", description: "Pagá tus compras de forma rápida y segura.", action: "Conocer medios de pago", actionAsButton: true },
    { kind: "ecosistemic", id: "low_price", title: "Menos de $20.000", icon: `${DA}/low-price-product.svg`, iconClass: "ui-homes-icon--da-low-price-products font-color--HOME-DA-NEW-LOWPRICEPRODUCTS", description: "Descubrí productos con precios bajos.", action: "Mostrar productos" },
    { kind: "ecosistemic", id: "top_sales", title: "Más vendidos", icon: `${DA}/top-sale.svg`, iconClass: "ui-homes-icon--da-top-sales font-color--HOME-DA-TOP-SALES", description: "Explorá los productos que son tendencia.", action: "Ir a Más vendidos" },
    { kind: "ecosistemic", id: "protected_buy", title: "Compra protegida", icon: `${DA}/buy-protected.svg`, iconClass: "ui-homes-icon--da-protected-buy font-color--HOME-DA-NEW-PROTECTED-BUY", description: "Podés devolver tu compra gratis.", action: "Cómo funciona" },
    { kind: "ecosistemic", id: "official_stores", title: "Tiendas oficiales", icon: `${DA}/store-official.svg`, iconClass: "ui-homes-icon--da-official-stores font-color--HOME-DA-NEW-OFFICIAL-STORES", description: "Encontrá tus marcas preferidas.", action: "Mostrar tiendas" },
    { kind: "ecosistemic", id: "categories", title: "Nuestras categorías", icon: `${DA}/categories.svg`, iconClass: "ui-homes-icon--da-categories font-color--HOME-DA-CATEGORIES", description: "Encontrá celulares, ropa, inmuebles y más.", action: "Ir a Categorías" },
  );
  return cards;
}

export async function getMeliPlusWidget() {
  return {
    pill: "https://http2.mlstatic.com/resources/frontend/statics/loyal/partners/meliplus/vdp/meliplus-magenta.png",
    title: "BENEFICIOS QUE SE PAGAN SOLOS",
    cta: "Suscribirme desde $\u00a05.490",
    benefits: [
      { image: "https://http2.mlstatic.com/resources/frontend/statics/loyal/partners/melimas/widget_home/rebranding/envio_gratis_box.png", text: "Envíos gratis en productos desde\u00a0$\u00a015.000" },
      { image: "https://http2.mlstatic.com/resources/frontend/statics/loyal/partners/melimas/widget_home/rebranding/partners.png", text: "Las mejores plataformas de entretenimiento" },
      { image: "https://http2.mlstatic.com/resources/frontend/statics/loyal/partners/beneficio-alimentos-MLA-MOBILE.png", text: "Envíos gratis en pedidos de “Restaurantes”" },
    ] satisfies MeliPlusBenefit[],
  };
}

export async function getMercadoPlayBanner() {
  return {
    logo: "https://http2.mlstatic.com/storage/homes-korriban/assets/images/touchpoint_trailer/logo-mercado-play-v3.png",
    primaryTitle: "Tomá el control.",
    secondaryTitle: "Mirá lo que querés.",
    badge: "gratis",
    cta: "Ir a Mercado Play",
  };
}

export async function getDiscoveryBanners(slot: "top" | "bottom"): Promise<DiscoveryBanner[]> {
  if (slot === "top") {
    return [
      { id: "calzado", title: "¡CALZADO!", lines: ["HASTA 40% OFF Y", "6X SIN INTERÉS"], cta: "Ver ofertas", image: "https://http2.mlstatic.com/D_NQ_768331-MLA115335730361_072026-OO.jpg" },
      { id: "juguetes", title: "APROVECHÁ AHORA", lines: ["¡HASTA 40% OFF!", "EN JUGUETES"], cta: "Ver ofertas", image: "https://http2.mlstatic.com/D_NQ_729222-MLA121194225510_122026-OO.jpg" },
    ];
  }
  return [
    { id: "gaming", title: "HOY GANÁS VOS", lines: ["¡HASTA 40% OFF!", "EN GAMING"], cta: "Ver ofertas", image: "https://http2.mlstatic.com/D_NQ_611259-MLA121237708046_122026-OO.jpg" },
    { id: "smartphones", title: "RENOVÁ HOY", lines: ["¡HASTA 40% OFF!", "EN SMARTPHONES"], cta: "Ver ofertas", image: "https://http2.mlstatic.com/D_NQ_801041-MLA123043357483_122026-OO.jpg" },
  ];
}

export async function getDoubleAdBanners(): Promise<DoubleAdBanner[]> {
  return [
    { id: "natura", volanta: "NAVIDAD NATURA", primaryTitle: "TU KIT FAVORITO", secondaryTitle: "EN ESTA NAVIDAD", cta: "Ver más", logo: "https://http2.mlstatic.com/D_NQ_2X_664369-MLA122953454423_122026-OO.jpg", picture: "https://http2.mlstatic.com/D_NQ_2X_885160-MLA122953454335_122026-OO.jpg", background: "#ff7733" },
    { id: "vw", volanta: "TODO PARA TU VW", primaryTitle: "COMPRAR REPUESTOS", secondaryTitle: "AHORA ES FÁCIL", legal: "VER BASES Y CONDICIONES EN WWW.VOLKSWAGEN.COM", cta: "Ver tienda", logo: "https://http2.mlstatic.com/D_NQ_2X_693907-MLA75955951865_042024-OO.jpg", picture: "https://http2.mlstatic.com/D_NQ_2X_993303-MLA75956019503_042024-OO.jpg", background: "#2968c8" },
  ];
}

export async function getProductCarousel(kind: "offers" | "bestsellers"): Promise<ProductCarouselData> {
  const products = await listProducts();
  if (kind === "offers") {
    const discounted = products.filter((p) => p.discountPct);
    return { id: "offers", title: "Ofertas", linkLabel: "Mostrar todas las ofertas", products: (discounted.length >= 6 ? discounted : products).slice(0, 12) };
  }
  return { id: "bestsellers", title: "Más vendidos", linkLabel: "Ir a Más vendidos", products: products.slice(12, 24) };
}

export async function getCategories(): Promise<Category[]> {
  return [
    { name: "Autos, Motos y Otros", image: `${CAT}/home_car-front-new-category.webp` },
    { name: "Accesorios para Vehículos", image: `${CAT}/home_steering-wheel-category.webp` },
    { name: "Hogar, Muebles y Jardín", image: `${CAT}/home_armchair_blue-category.webp` },
    { name: "Celulares y Teléfonos", image: `${CAT}/home_mobile-button-category.webp` },
    { name: "Ropa y Accesorios", image: `${CAT}/home_style_summer_female-2-category.webp` },
    { name: "Computación", image: `${CAT}/home_tv-2-category.webp` },
    { name: "Electrodomésticos y Aires Ac.", image: `${CAT}/home_oven-category.webp` },
    { name: "Deportes y Fitness", image: `${CAT}/home_ball-soccer-category.webp` },
    { name: "Inmuebles", image: `${CAT}/home_building-category.webp` },
    { name: "Herramientas", image: `${CAT}/home_settings-tool-67-category.webp` },
    { name: "Belleza y Cuidado Personal", image: `${CAT}/home_makeup-category.webp` },
    { name: "Electrónica, Audio y Video", image: `${CAT}/home_audio-92-category.webp` },
    { name: "Agro", image: `${CAT}/home_tractor-category.webp` },
    { name: "Alimentos y Bebidas", image: `${CAT}/home_chef-hat-category.webp` },
    { name: "Antigüedades y Colecciones", image: `${CAT}/home_hourglass-category.webp` },
    { name: "Arte, Librería y Mercería", image: `${CAT}/home_palette-category.webp` },
    { name: "Bebés", image: `${CAT}/home_baby-category.webp` },
    { name: "Consolas y Videojuegos", image: `${CAT}/home_controller-2-category.webp` },
    { name: "Construcción", image: `${CAT}/home_factory-category.webp` },
    { name: "Cámaras y Accesorios", image: `${CAT}/home_camera-20-category.webp` },
    { name: "Entradas para Eventos", image: `${CAT}/home_ticket-75-category.webp` },
    { name: "Industrias y Oficinas", image: `${CAT}/home_chair-category.webp` },
    { name: "Instrumentos Musicales", image: `${CAT}/home_guitar-category.webp` },
    { name: "Joyas y Relojes", image: `${CAT}/home_watch-circle-category.webp` },
    { name: "Juegos y Juguetes", image: `${CAT}/home_bear-2-category.webp` },
    { name: "Libros, Revistas y Comics", image: `${CAT}/home_book-open-category.webp` },
    { name: "Mascotas", image: `${CAT}/home_mascota-category.webp` },
    { name: "Música, Películas y Series", image: `${CAT}/home_note-03-category.webp` },
    { name: "Salud y Equipamiento Médico", image: `${CAT}/home_hospital-34-category.webp` },
    { name: "Servicios", image: `${CAT}/home_multiple-11-category.webp` },
    { name: "Souvenirs, Cotillón y Fiestas", image: `${CAT}/home_baloon-category.webp` },
    { name: "Televisores", image: `${CAT}/home_tvs-category.webp` },
    { name: "Otras categorías", image: `${CAT}/home_microsoft-category.webp` },
  ];
}

export async function getShoppingInfo(): Promise<ShoppingInfoItem[]> {
  const base = "https://http2.mlstatic.com/storage/homes-korriban/assets/images/ecosystem";
  return [
    { image: `${base}/payment.svg`, title: "Elegí cómo pagar", text: "Podés pagar con tarjeta, débito, efectivo o con Cuotas sin Tarjeta.", link: "Cómo pagar tus compras" },
    { image: `${base}/shipping.svg`, title: "Envío gratis por ser tu primera compra", text: "Aprovecha este beneficio en millones de productos." },
    { image: `${base}/protected.svg`, title: "Seguridad, de principio a fin", text: "¿No te gusta? ¡Devolvelo! En Mercado Libre, no hay nada que no puedas hacer, porque estás siempre protegido.", link: "Cómo te protegemos" },
  ];
}

export async function getRegulationRow() {
  return {
    helpEmail: "ayuda@mercadolibre.com.ar",
    helpIcon: "https://http2.mlstatic.com/frontend-assets/homes-palpatine/help-email/icon_email.svg",
    insuranceLogo: "https://http2.mlstatic.com/storage/homes-korriban/assets/images/insurance/ssnlogo.svg",
    financialUserLogo: "https://http2.mlstatic.com/storage/homes-korriban/assets/images/banner/usuario-financiero.svg",
    fiscalData: "https://http2.mlstatic.com/frontend-assets/homes-palpatine/data_fiscal.png",
  };
}
