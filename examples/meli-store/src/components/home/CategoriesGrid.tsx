/* eslint-disable @next/next/no-img-element */
import { getCategories, type Category } from "@/lib/home-data";
import CarouselControl, { CarouselPagination } from "./CarouselControl";

const PER_COLUMN = 3;
const COLUMNS_PER_PAGE = 4;

export default async function CategoriesGrid() {
  const categories = await getCategories();
  const columns: Category[][] = [];
  for (let i = 0; i < categories.length; i += PER_COLUMN) columns.push(categories.slice(i, i + PER_COLUMN));

  return (
    <section className="categories-new-design">
      <div className="row container">
        <div className="wrapper">
          <div className="section-header">
            <h2>Categorías</h2>
            <a href="#">Mostrar todas las categorías</a>
          </div>
          <section
            aria-roledescription="Carrusel"
            className="andes-carousel-snapped__container andes-carousel-snapped__container--content andes-carousel-snapped__container--with-controls andes-carousel-snapped__container--strict-boundaries andes-carousel-snapped__container--arrows-visible andes-carousel-snapped__container--pagination-position-top"
          >
            <div className="andes-carousel-snapped__header">
              <CarouselPagination count={Math.ceil(columns.length / COLUMNS_PER_PAGE)} variant="light" position="top" />
            </div>
            <div className="andes-carousel-snapped__controls-wrapper">
              <CarouselControl direction="previous" disabled />
              <div className="andes-carousel-snapped andes-carousel-snapped--scroll-hidden">
                <div className="andes-carousel-snapped__wrapper">
                  {columns.map((column, i) => (
                    <div key={i} role="group" className="andes-carousel-snapped__slide andes-carousel-snapped__slide--spacing-20" aria-label={`${i + 1} de ${columns.length}`} style={{ width: "calc(25% - 15px)" }}>
                      <div className="category-column">
                        {column.map((category) => (
                          <div key={category.name} className="andes-card card-grid-item andes-card--flat andes-card--primary andes-card--padding-8">
                            <div className="andes-card__content card-grid-container-image">
                              <img src={category.image} alt={category.name} />
                            </div>
                            <div className="andes-card__footer card-grid-footer andes-card__footer--border">
                              <p className="card-grid-item__title">
                                <a className="card-grid-anchor" href="#" data-track="category" data-category={category.name}>
                                  {category.name}
                                </a>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <CarouselControl direction="next" />
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
