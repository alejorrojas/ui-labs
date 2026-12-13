import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, listProducts } from "@/lib/products";
import Breadcrumb from "@/components/pdp/Breadcrumb";
import Gallery from "@/components/pdp/Gallery";
import ProductInfo from "@/components/pdp/ProductInfo";
import Highlights from "@/components/pdp/Highlights";
import BuyBox from "@/components/pdp/BuyBox";
import SellerInfo from "@/components/pdp/SellerInfo";
import PaymentMethods from "@/components/pdp/PaymentMethods";
import RelatedProducts from "@/components/pdp/RelatedProducts";
import Specs from "@/components/pdp/Specs";
import Description from "@/components/pdp/Description";
import Questions from "@/components/pdp/Questions";
import Reviews from "@/components/pdp/Reviews";
import TrackOnMount from "@/components/analytics/TrackOnMount";
import "@/components/pdp/pdp.css";

export async function generateStaticParams() {
  const products = await listProducts();
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product ? `${product.title} | Mercado Libre` : "Mercado Libre" };
}

export default async function ProductPage({ params }: PageProps<"/p/[id]">) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main className="pdp-page">
      <TrackOnMount
        event="product_viewed"
        properties={{ product_id: product.id, title: product.title, category: product.categoryPath[0], price: product.price }}
      />
      <div className="pdp-container">
        <Breadcrumb productId={id} />
        <div className="pdp-card">
          <div className="pdp-left">
            <div className="pdp-top">
              <Gallery productId={id} />
              <div>
                <ProductInfo productId={id} />
                <Highlights productId={id} />
              </div>
            </div>
            <RelatedProducts productId={id} />
            <Specs productId={id} />
            <Description productId={id} />
            <Questions productId={id} />
            <Reviews productId={id} />
          </div>
          <aside className="pdp-right">
            <BuyBox productId={id} />
            <SellerInfo productId={id} />
            <PaymentMethods productId={id} />
          </aside>
        </div>
      </div>
    </main>
  );
}
