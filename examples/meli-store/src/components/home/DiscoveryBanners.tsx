/* eslint-disable @next/next/no-img-element */
import { getDiscoveryBanners } from "@/lib/home-data";

export default async function DiscoveryBanners({ slot }: { slot: "top" | "bottom" }) {
  const banners = await getDiscoveryBanners(slot);
  return (
    <section className="discovery">
      <div className="container row">
        <div className="discovery">
          <div className="discovery__body">
            {banners.map((banner) => (
              <a key={banner.id} className="advertising-square" href="#">
                <div className="advertising-square__info">
                  <span className="advertising-square__info--title">{banner.title}</span>
                  {banner.lines.map((line) => (
                    <span key={line} className="advertising-square__info--text advertising-square__info--text--bold">
                      {line}
                    </span>
                  ))}
                  <span className="advertising-square__info--button andes-button andes-button--small andes-button--loud">{banner.cta}</span>
                </div>
                <div className="advertising-square__image">
                  <img src={banner.image} alt={banner.lines[0]} />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
