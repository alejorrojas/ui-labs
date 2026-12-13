/* eslint-disable @next/next/no-img-element */
import { getMercadoPlayBanner } from "@/lib/home-data";

export default async function MercadoPlayBanner() {
  const banner = await getMercadoPlayBanner();
  return (
    <section className="adn ad_adn_video_banner">
      <div className="home-mplay">
        <div className="home-mplay__info">
          <div className="home-mplay__logo">
            <img src={banner.logo} alt="Mercado Play" />
          </div>
          <p className="home-mplay__title">
            {banner.primaryTitle}
            <br />
            {banner.secondaryTitle}
          </p>
          <span className="home-mplay__badge">{banner.badge}</span>
          <a href="#" className="home-mplay__cta">
            {banner.cta}
          </a>
        </div>
        <div className="home-mplay__media" aria-hidden="true">
          <div className="home-mplay__play">
            <svg width="28" height="28" viewBox="0 0 12 12">
              <path d="M3 1.5v9l7.5-4.5L3 1.5z" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
