/* eslint-disable @next/next/no-img-element */
import { getDoubleAdBanners } from "@/lib/home-data";

export default async function DoubleAdBanner() {
  const banners = await getDoubleAdBanners();
  return (
    <section className="adn AD_ADN_area">
      <div className="home-double-banner">
        {banners.map((banner) => (
          <a key={banner.id} href="#" className="home-double-banner__item" style={{ backgroundColor: banner.background }}>
            <div className="home-double-banner__info">
              <img className="home-double-banner__logo" src={banner.logo} alt="" />
              <span className="home-double-banner__volanta">{banner.volanta}</span>
              <span className="home-double-banner__title">{banner.primaryTitle}</span>
              <span className="home-double-banner__title">{banner.secondaryTitle}</span>
              {banner.legal ? <span className="home-double-banner__legal">{banner.legal}</span> : null}
              <span className="home-double-banner__cta">{banner.cta}</span>
            </div>
            <div className="home-double-banner__picture">
              <img src={banner.picture} alt={`${banner.volanta} ${banner.primaryTitle}`} />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
