import type { Product, Question, Review, Seller, SpecGroup } from "./types";
import { formatARS } from "./format";

const ICON = (name: string) =>
  `https://http2.mlstatic.com/storage/homes-korriban/assets/icons/xxhdpi/home_${name}-category.webp`;

const YELMO_IMAGES = [
  "/pdp/yelmo-1.png",
  "/pdp/yelmo-2.png",
  "/pdp/yelmo-3.png",
  "/pdp/yelmo-4.png",
  "/pdp/yelmo-5.png",
  "/pdp/yelmo-6.png",
  "/pdp/yelmo-7.png",
];

type Seed = Omit<
  Product,
  "installments" | "discountPct" | "condition" | "highlights" | "description" | "specs" | "stock"
> &
  Partial<Pick<Product, "condition" | "highlights" | "description" | "specs" | "stock">> & {
    cuotas?: number;
  };

function seller(name: string, official = false, soldBy?: string): Seller {
  return { name, official, soldBy: soldBy ?? name, sales: "+50mil ventas", reputationLevel: 5 };
}

function build(seed: Seed): Product {
  const { cuotas = 12, ...rest } = seed;
  const discountPct =
    seed.originalPrice && seed.originalPrice > seed.price
      ? Math.round((1 - seed.price / seed.originalPrice) * 100)
      : undefined;
  return {
    condition: "Nuevo",
    stock: 50,
    highlights: [],
    description: "",
    specs: [],
    ...rest,
    discountPct,
    installments: `Mismo precio en ${cuotas} cuotas de ${formatARS(seed.price / cuotas, { cents: true })}`,
  };
}

const YELMO_REVIEWS: Review[] = [
  {
    rating: 5,
    date: "24 nov. 2026",
    text: "Excelente molinillo, muele el café en segundos y queda muy parejo. Lo uso también para semillas de lino y chía.",
    likes: 48,
  },
  {
    rating: 5,
    date: "11 nov. 2026",
    text: "Muy buena relación precio calidad. Es compacto y fácil de limpiar.",
    likes: 21,
  },
  {
    rating: 4,
    date: "2 oct. 2026",
    text: "Funciona muy bien, un poco ruidoso pero cumple perfecto con lo que promete.",
    likes: 9,
  },
];

const YELMO_QUESTIONS: Question[] = [
  {
    question: "¿Sirve para moler especias como pimienta y comino?",
    answer: "¡Hola! Sí, el Yelmo MO-7100 es apto para café en grano, semillas y especias secas. ¡Saludos!",
    date: "10/12/2026",
  },
  {
    question: "¿Cuántos gramos de café entran por vez?",
    answer: "Hola, tiene una capacidad de 50 g. ¡Gracias por tu consulta!",
    date: "05/12/2026",
  },
  {
    question: "¿Tiene garantía?",
    answer: "Sí, cuenta con 12 meses de garantía oficial de fábrica. ¡Saludos!",
    date: "28/11/2026",
  },
];

const YELMO_SPECS: SpecGroup[] = [
  {
    title: "Características principales",
    rows: [
      { label: "Marca", value: "Yelmo" },
      { label: "Modelo", value: "MO-7100" },
      { label: "Color", value: "Gris oscuro" },
    ],
  },
  {
    title: "Especificaciones",
    rows: [
      { label: "Potencia", value: "150 W" },
      { label: "Voltaje", value: "220V" },
      { label: "Capacidad", value: "50 g" },
      { label: "Material de las cuchillas", value: "Acero inoxidable" },
      { label: "Tipo de molienda", value: "Por cuchillas" },
    ],
  },
  {
    title: "Otros",
    rows: [
      { label: "Usos recomendados", value: "Café, semillas, especias" },
      { label: "Incluye accesorios", value: "No" },
      { label: "Es apto para lavavajillas", value: "No" },
    ],
  },
];

const SEEDS: Seed[] = [
  {
    id: "MLA1000001",
    title: "Molinillo de café semillas y especias Yelmo Mo-7100 150w Acero Inoxidable Gris Oscuro",
    price: 33994.99,
    originalPrice: 44199.99,
    freeShipping: true,
    shippingText: "Llega gratis entre el 28 y el 30/dic",
    images: YELMO_IMAGES,
    rating: 4.8,
    reviewsCount: 6624,
    soldText: "+10mil vendidos",
    badge: "MÁS VENDIDO",
    badgeRanking: "1º en Molinillos de Café Eléctricos",
    categoryPath: [
      "Electrodomésticos y Aires Ac.",
      "Pequeños Electrodomésticos",
      "Para Cocina",
      "Molinillos de Café Eléctricos",
      "Molinillo",
    ],
    seller: { ...seller("Yelmo", true, "ClickCompra"), sales: "+100mil ventas" },
    stock: 50,
    officialOffer: {
      price: 33998.99,
      originalPrice: 44199.83,
      installments: "Mismo precio en 12 cuotas de $ 2.833,25",
    },
    colors: [{ name: "Gris oscuro", image: YELMO_IMAGES[0] }],
    selectedColor: "Gris oscuro",
    highlights: [
      "Voltaje: 220V.",
      "Cuchillas de acero inoxidable de alta resistencia.",
      "Potencia de 150 W para una molienda rápida y uniforme.",
      "Capacidad de 50 g de café en grano.",
      "Ideal para café, semillas y especias secas.",
      "Tapa transparente para controlar el punto de molienda.",
      "Sistema de seguridad: solo funciona con la tapa colocada.",
    ],
    description:
      "MOLINILLO DE CAFÉ ELÉCTRICO YELMO MO-7100\n\nDisfrutá del aroma del café recién molido todos los días. El molinillo Yelmo MO-7100 cuenta con un motor de 150 W y cuchillas de acero inoxidable que muelen café en grano, semillas y especias en segundos.\n\nCARACTERÍSTICAS:\n- Potencia: 150 W\n- Capacidad: 50 g\n- Cuchillas de acero inoxidable\n- Tapa transparente\n- Sistema de seguridad de tapa\n- Guardacable en la base\n\nIncluye garantía oficial Yelmo por 12 meses.",
    specs: YELMO_SPECS,
    reviews: YELMO_REVIEWS,
    questions: YELMO_QUESTIONS,
  },
  {
    id: "MLA1000002",
    title: "Poroto Aduki Yin Yang 500 Gr",
    price: 4250,
    originalPrice: 4999,
    freeShipping: false,
    shippingText: "Llega entre el martes y el jueves",
    images: [ICON("chef-hat")],
    rating: 4.7,
    reviewsCount: 312,
    soldText: "+1000 vendidos",
    categoryPath: ["Alimentos y Bebidas", "Almacén", "Legumbres", "Porotos"],
    seller: seller("Dietética Natural Shop"),
    cuotas: 3,
    highlights: ["Contenido: 500 g.", "Libre de gluten.", "Producto natural, sin conservantes."],
    description: "Poroto aduki Yin Yang de primera calidad. Ideal para guisos, ensaladas y preparaciones dulces.",
    specs: [
      {
        title: "Características principales",
        rows: [
          { label: "Marca", value: "Yin Yang" },
          { label: "Peso neto", value: "500 g" },
        ],
      },
    ],
  },
  {
    id: "MLA1000003",
    title: "Kit Cubiertas Rinaldi Moto 275-18 + 300-17 Delantera Trasera",
    price: 89999,
    originalPrice: 112500,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("steering-wheel")],
    rating: 4.6,
    reviewsCount: 1487,
    soldText: "+5mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Accesorios para Vehículos", "Acc. para Motos y Cuatriciclos", "Llantas y Cubiertas", "Cubiertas"],
    seller: seller("Rinaldi", true, "MotoRepuestos BA"),
    highlights: ["Rodado delantero 18 y trasero 17.", "Uso urbano y mixto.", "Fabricación nacional."],
    description: "Kit de cubiertas Rinaldi para moto, delantera 275-18 y trasera 300-17. Excelente agarre y durabilidad.",
    specs: [
      {
        title: "Características principales",
        rows: [
          { label: "Marca", value: "Rinaldi" },
          { label: "Tipo de vehículo", value: "Moto" },
        ],
      },
    ],
  },
  {
    id: "MLA1000004",
    title: "Molinillo De Café Eléctrico Atma Mc8115 150w Acero Inoxidable",
    price: 27999,
    originalPrice: 34999,
    freeShipping: true,
    shippingText: "Llega gratis el lunes",
    images: [YELMO_IMAGES[0]],
    rating: 4.6,
    reviewsCount: 2210,
    soldText: "+5mil vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Molinillos de Café Eléctricos"],
    seller: seller("Atma", true),
  },
  {
    id: "MLA1000005",
    title: "Molinillo De Café Peabody Pe-mc9100 200w Negro",
    price: 38499,
    originalPrice: 45999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [YELMO_IMAGES[4]],
    rating: 4.7,
    reviewsCount: 980,
    soldText: "+1000 vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Molinillos de Café Eléctricos"],
    seller: seller("Peabody", true),
  },
  {
    id: "MLA1000006",
    title: "Molinillo Manual De Café Cerámico Ajustable Acero Inoxidable",
    price: 18990,
    originalPrice: 24990,
    freeShipping: false,
    images: [YELMO_IMAGES[5]],
    rating: 4.5,
    reviewsCount: 640,
    soldText: "+1000 vendidos",
    categoryPath: ["Hogar, Muebles y Jardín", "Cocina", "Utensilios", "Molinillos de Café Manuales"],
    seller: seller("Casa Barista"),
  },
  {
    id: "MLA1000007",
    title: "Cafetera Express Peabody Pe-ce4501 20 Bar Acero Inoxidable",
    price: 219999,
    originalPrice: 279999,
    freeShipping: true,
    shippingText: "Llega gratis el miércoles",
    images: [ICON("oven")],
    rating: 4.7,
    reviewsCount: 3120,
    soldText: "+5mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Cafeteras"],
    seller: seller("Peabody", true),
  },
  {
    id: "MLA1000008",
    title: "Cafetera De Filtro Atma Ca8143 1.25 L Negra",
    price: 54999,
    originalPrice: 64999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("oven")],
    rating: 4.5,
    reviewsCount: 1820,
    soldText: "+10mil vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Cafeteras"],
    seller: seller("Atma", true),
  },
  {
    id: "MLA1000009",
    title: "Cafetera Nespresso Essenza Mini C30 Automática Negra",
    price: 189999,
    freeShipping: true,
    shippingText: "Llega gratis el martes",
    images: [ICON("oven")],
    rating: 4.8,
    reviewsCount: 5420,
    soldText: "+10mil vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Cafeteras"],
    seller: seller("Nespresso", true),
  },
  {
    id: "MLA1000010",
    title: "Cafetera Italiana Moka Bialetti Express 6 Tazas Aluminio",
    price: 64500,
    originalPrice: 72000,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("chef-hat")],
    rating: 4.9,
    reviewsCount: 2750,
    soldText: "+5mil vendidos",
    categoryPath: ["Hogar, Muebles y Jardín", "Cocina", "Cafeteras", "Cafeteras Italianas"],
    seller: seller("Bialetti", true),
  },
  {
    id: "MLA1000011",
    title: "Café En Grano Cabrales Tostado Natural 1 Kg",
    price: 32490,
    originalPrice: 36990,
    freeShipping: false,
    images: [ICON("chef-hat")],
    rating: 4.8,
    reviewsCount: 1310,
    soldText: "+5mil vendidos",
    categoryPath: ["Alimentos y Bebidas", "Bebidas", "Café", "Café en Grano"],
    seller: seller("Cabrales", true),
  },
  {
    id: "MLA1000012",
    title: "Samsung Galaxy A56 5g 256 Gb Awesome Graphite 8 Gb Ram",
    price: 749999,
    originalPrice: 899999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("mobile-button")],
    rating: 4.8,
    reviewsCount: 4211,
    soldText: "+5mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Celulares y Teléfonos", "Celulares y Smartphones"],
    seller: seller("Samsung", true),
  },
  {
    id: "MLA1000013",
    title: "Motorola Moto G85 5g 256 Gb Azul Cobalto 8 Gb Ram",
    price: 429999,
    originalPrice: 549999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("mobile-button")],
    rating: 4.7,
    reviewsCount: 8730,
    soldText: "+10mil vendidos",
    categoryPath: ["Celulares y Teléfonos", "Celulares y Smartphones"],
    seller: seller("Motorola", true),
  },
  {
    id: "MLA1000014",
    title: 'Smart Tv Samsung 55" Crystal Uhd 4k Un55du7000 Tizen',
    price: 699999,
    originalPrice: 999999,
    freeShipping: true,
    shippingText: "Llega gratis el miércoles",
    images: [ICON("tv-2")],
    rating: 4.8,
    reviewsCount: 12054,
    soldText: "+10mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Electrónica, Audio y Video", "Televisores"],
    seller: seller("Samsung", true),
  },
  {
    id: "MLA1000015",
    title: 'Smart Tv TCL 43" Full Hd Google Tv L43s5400',
    price: 379999,
    originalPrice: 459999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("tvs")],
    rating: 4.6,
    reviewsCount: 3302,
    soldText: "+5mil vendidos",
    categoryPath: ["Electrónica, Audio y Video", "Televisores"],
    seller: seller("TCL", true),
  },
  {
    id: "MLA1000016",
    title: "Auriculares Inalámbricos JBL Tune 520bt Bluetooth Negro",
    price: 69999,
    originalPrice: 89999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("audio-92")],
    rating: 4.7,
    reviewsCount: 9541,
    soldText: "+10mil vendidos",
    categoryPath: ["Electrónica, Audio y Video", "Audio", "Auriculares"],
    seller: seller("JBL", true),
  },
  {
    id: "MLA1000017",
    title: "Parlante JBL Flip 6 Portátil Bluetooth Resistente Al Agua Negro",
    price: 189999,
    originalPrice: 229999,
    freeShipping: true,
    shippingText: "Llega gratis el martes",
    images: [ICON("audio-92")],
    rating: 4.9,
    reviewsCount: 6120,
    soldText: "+5mil vendidos",
    categoryPath: ["Electrónica, Audio y Video", "Audio", "Parlantes"],
    seller: seller("JBL", true),
  },
  {
    id: "MLA1000018",
    title: "Notebook Lenovo Ideapad Slim 3 15.6'' Ryzen 5 16gb 512gb Ssd",
    price: 899999,
    originalPrice: 1099999,
    freeShipping: true,
    shippingText: "Llega gratis el miércoles",
    images: [ICON("microsoft")],
    rating: 4.7,
    reviewsCount: 1820,
    soldText: "+1000 vendidos",
    categoryPath: ["Computación", "Laptops y Accesorios", "Notebooks"],
    seller: seller("Lenovo", true),
  },
  {
    id: "MLA1000019",
    title: "Joystick Inalámbrico Sony Dualsense Ps5 Midnight Black",
    price: 119999,
    originalPrice: 139999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("controller-2")],
    rating: 4.9,
    reviewsCount: 7410,
    soldText: "+10mil vendidos",
    categoryPath: ["Consolas y Videojuegos", "Accesorios para Consolas", "Joysticks"],
    seller: seller("Sony", true),
  },
  {
    id: "MLA1000020",
    title: "Smartwatch Xiaomi Redmi Watch 5 Active 2'' Negro",
    price: 54999,
    originalPrice: 74999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("watch-circle")],
    rating: 4.6,
    reviewsCount: 2940,
    soldText: "+5mil vendidos",
    categoryPath: ["Electrónica, Audio y Video", "Smartwatches y Accesorios", "Smartwatches"],
    seller: seller("Xiaomi", true),
  },
  {
    id: "MLA1000021",
    title: "Cámara De Seguridad Wifi Tp-link Tapo C200 360° Full Hd",
    price: 39999,
    originalPrice: 49999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("camera-20")],
    rating: 4.7,
    reviewsCount: 15820,
    soldText: "+10mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Electrónica, Audio y Video", "Seguridad para el Hogar", "Cámaras de Seguridad"],
    seller: seller("TP-Link", true),
  },
  {
    id: "MLA1000022",
    title: "Freidora De Aire Philco Pfa3000 5.5 L Digital Negra",
    price: 119999,
    originalPrice: 179999,
    freeShipping: true,
    shippingText: "Llega gratis el martes",
    images: [ICON("oven")],
    rating: 4.7,
    reviewsCount: 10233,
    soldText: "+10mil vendidos",
    badge: "MÁS VENDIDO",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Freidoras de Aire"],
    seller: seller("Philco", true),
  },
  {
    id: "MLA1000023",
    title: "Pava Eléctrica Atma Pe5022 1.7 L Acero Inoxidable Corte Mate",
    price: 32999,
    originalPrice: 39999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("chef-hat")],
    rating: 4.6,
    reviewsCount: 5380,
    soldText: "+10mil vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Pavas Eléctricas"],
    seller: seller("Atma", true),
  },
  {
    id: "MLA1000024",
    title: "Licuadora Oster Blstmg 1.5 L 600w Vaso De Vidrio",
    price: 74999,
    originalPrice: 92999,
    freeShipping: true,
    shippingText: "Llega gratis el lunes",
    images: [ICON("oven")],
    rating: 4.7,
    reviewsCount: 2615,
    soldText: "+5mil vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Pequeños Electrodomésticos", "Para Cocina", "Licuadoras"],
    seller: seller("Oster", true),
  },
  {
    id: "MLA1000025",
    title: "Aire Acondicionado Split Frío/calor BGH 3000 Frigorías Silent Air",
    price: 899999,
    originalPrice: 1049999,
    freeShipping: true,
    shippingText: "Llega gratis el jueves",
    images: [ICON("building")],
    rating: 4.6,
    reviewsCount: 1740,
    soldText: "+1000 vendidos",
    categoryPath: ["Electrodomésticos y Aires Ac.", "Climatización", "Aires Acondicionados"],
    seller: seller("BGH", true),
  },
  {
    id: "MLA1000026",
    title: "Silla Gamer Ergonómica Reclinable Con Almohadones Negra Y Roja",
    price: 189999,
    originalPrice: 259999,
    freeShipping: true,
    shippingText: "Llega gratis el miércoles",
    images: [ICON("chair")],
    rating: 4.5,
    reviewsCount: 3100,
    soldText: "+5mil vendidos",
    categoryPath: ["Hogar, Muebles y Jardín", "Muebles para Oficina", "Sillas de Escritorio"],
    seller: seller("Muebles Online"),
  },
  {
    id: "MLA1000027",
    title: "Sillón 3 Cuerpos Chenille Gris Patas De Madera",
    price: 459999,
    originalPrice: 589999,
    freeShipping: true,
    shippingText: "Llega gratis entre el 22 y el 26/dic",
    images: [ICON("armchair_blue")],
    rating: 4.6,
    reviewsCount: 420,
    soldText: "+500 vendidos",
    categoryPath: ["Hogar, Muebles y Jardín", "Muebles para el Hogar", "Sillones"],
    seller: seller("Deco Living"),
  },
  {
    id: "MLA1000028",
    title: "Taladro Percutor Inalámbrico Black+decker 20v 2 Baterías Maletín",
    price: 129999,
    originalPrice: 159999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("settings-tool-67")],
    rating: 4.8,
    reviewsCount: 6230,
    soldText: "+10mil vendidos",
    categoryPath: ["Herramientas", "Herramientas Eléctricas", "Taladros"],
    seller: seller("Black+Decker", true),
  },
  {
    id: "MLA1000029",
    title: "Pelota De Fútbol Adidas Tango N°5 Blanca",
    price: 49999,
    originalPrice: 59999,
    freeShipping: true,
    shippingText: "Llega gratis mañana",
    images: [ICON("ball-soccer")],
    rating: 4.8,
    reviewsCount: 1980,
    soldText: "+5mil vendidos",
    categoryPath: ["Deportes y Fitness", "Fútbol", "Pelotas"],
    seller: seller("adidas", true),
  },
  {
    id: "MLA1000030",
    title: "Set De Maquillaje Maybelline Máscara Sky High + Labial Superstay",
    price: 36999,
    originalPrice: 45999,
    freeShipping: false,
    images: [ICON("makeup")],
    rating: 4.7,
    reviewsCount: 2240,
    soldText: "+5mil vendidos",
    categoryPath: ["Belleza y Cuidado Personal", "Maquillaje", "Sets de Maquillaje"],
    seller: seller("Maybelline", true),
  },
];

const PRODUCTS: Product[] = SEEDS.map((seed) => {
  const p = build(seed);
  if (!p.highlights.length) {
    p.highlights = [
      `Marca: ${p.seller.name}.`,
      "Producto nuevo con garantía oficial.",
      "Envío a todo el país.",
    ];
  }
  if (!p.description) {
    p.description = `${p.title}.\n\nProducto nuevo, original y con garantía oficial del fabricante. Factura A y B.`;
  }
  if (!p.specs.length) {
    p.specs = [
      {
        title: "Características principales",
        rows: [
          { label: "Marca", value: p.seller.name },
          { label: "Condición", value: p.condition },
        ],
      },
    ];
  }
  return p;
});

export async function listProducts(): Promise<Product[]> {
  return PRODUCTS;
}

export async function getProduct(id: string): Promise<Product | null> {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

export async function getRelatedProducts(id: string): Promise<Product[]> {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return [];
  const leaf = product.categoryPath.at(-2) ?? product.categoryPath[0];
  const sameCategory = PRODUCTS.filter((p) => p.id !== id && p.categoryPath.includes(leaf));
  const others = PRODUCTS.filter((p) => p.id !== id && !sameCategory.includes(p));
  return [...sameCategory, ...others].slice(0, 10);
}
