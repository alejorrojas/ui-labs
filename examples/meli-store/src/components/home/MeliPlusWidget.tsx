/* eslint-disable @next/next/no-img-element */
import { getMeliPlusWidget } from "@/lib/home-data";

export default async function MeliPlusWidget() {
  const widget = await getMeliPlusWidget();
  return (
    <section className="loyalty-widget-v2 loyalty-widget-v2__version--rebranding">
      <section className="loyalty-widget-v2__header" style={{ "--loyalty-widget-v2-background-header": "#E60063" } as React.CSSProperties}>
        <div className="loyalty-widget-v2__header--left-section loyalty-widget-v2__header--left-section--separator">
          <img src={widget.pill} className="loyalty-widget-v2__pill" alt="Meli+" style={{ width: 90 }} />
          <div className="loyalty-widget-v2__header--title-container">
            <h2 className="loyalty-widget-v2__title" style={{ "--loyalty-widget-title-color-v2": "#000000e6", color: "#fff" } as React.CSSProperties}>
              <span>
                <span>{widget.title}</span>
              </span>
            </h2>
          </div>
        </div>
        <div
          className="loyalty-widget-v2__header--right-section"
          style={{ "--color-text-button-widget-v2": "#3483FA", "--background-button-widget-v2": "#fff" } as React.CSSProperties}
        >
          <a href="#" className="andes-button loyalty-widget-v2__button andes-button--medium andes-button--loud">
            <span className="andes-button__content">
              <span>{widget.cta}</span>
            </span>
          </a>
        </div>
      </section>
      <section
        className={`loyalty-widget-v2__body loyalty-widget-v2__body__count--${widget.benefits.length}`}
        style={{ "--loyalty-widget-horizontal-padding-body": "56px", "--loyalty-widget-vertical-padding-body": "28px" } as React.CSSProperties}
      >
        {widget.benefits.map((benefit) => (
          <div key={benefit.text} className="loyalty-widget-v2__benefit loyalty-widget-v2__benefit--separator">
            <img src={benefit.image} className="loyalty-widget-v2__benefit-image loyalty-widget-v2__benefit-image--old" alt={benefit.text} />
            <p className="loyalty-widget-v2__benefit-text">
              <span>
                <span>{benefit.text}</span>
              </span>
            </p>
          </div>
        ))}
      </section>
    </section>
  );
}
