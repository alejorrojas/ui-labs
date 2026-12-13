export type Seller = {
  name: string;
  official?: boolean;
  /** Text shown under "Vendido por", e.g. "ClickCompra". */
  soldBy?: string;
  sales?: string;
  reputationLevel?: 1 | 2 | 3 | 4 | 5;
  logo?: string;
};

export type SpecGroup = {
  title: string;
  rows: { label: string; value: string }[];
};

export type ProductColor = {
  name: string;
  image: string;
};

export type Review = {
  rating: number;
  date: string;
  text: string;
  likes: number;
};

export type Question = {
  question: string;
  answer: string;
  date: string;
};

export type Product = {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  discountPct?: number;
  /** e.g. "Mismo precio en 12 cuotas de $ 2.832,92" */
  installments?: string;
  freeShipping?: boolean;
  /** e.g. "Llega gratis entre el 28 y el 30/dic" */
  shippingText?: string;
  images: string[];
  rating?: number;
  reviewsCount?: number;
  /** e.g. "+10mil vendidos" */
  soldText?: string;
  condition: "Nuevo" | "Usado" | "Reacondicionado";
  /** e.g. "MÁS VENDIDO" */
  badge?: string;
  /** e.g. "1º en Molinillos de Café Eléctricos" */
  badgeRanking?: string;
  categoryPath: string[];
  seller: Seller;
  stock: number;
  highlights: string[];
  description: string;
  specs: SpecGroup[];
  /** Alternative offer shown first in the buy box ("Tienda oficial ..."). */
  officialOffer?: { price: number; originalPrice: number; installments: string };
  colors?: ProductColor[];
  selectedColor?: string;
  reviews?: Review[];
  questions?: Question[];
};
