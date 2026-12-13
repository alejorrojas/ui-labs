/* eslint-disable @next/next/no-img-element */
import { getShoppingInfo } from "@/lib/home-data";

export default async function ShoppingInfo() {
  const items = await getShoppingInfo();
  return (
    <section className="site-shopping-info">
      <div className="container">
        {items.map((item) => (
          <div key={item.title} className="info-slide">
            <div className="img-container">
              <img src={item.image} className="img-container" alt="" />
            </div>
            <h2>{item.title}</h2>
            <p>{item.text} </p>
            {item.link ? <a href="#">{item.link}</a> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
