export default async function RegretLinks() {
  return (
    <section className="regret">
      <div className="container regret__container">
        <div className="regret__box">
          <p className="regret__content" color="gray_450">
            <a target="_blank" href="#">
              Botón de arrepentimiento y baja de servicio<span className="clipped"> Se abrirá en una nueva ventana</span>
            </a>
          </p>
        </div>
        <div className="regret__box">
          <p className="regret__content" color="gray_450">
            Conoce las normas que aplican cuando compras
            <br />
            <a target="_blank" href="#">
              Ver contratos de adhesión - Ley N.º 24.240 de Defensa del Consumidor
              <span className="clipped"> Se abrirá en una nueva ventana</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
