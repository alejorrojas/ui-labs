import { getProduct } from "@/lib/products";

export default async function Questions({ productId }: { productId: string }) {
  const product = await getProduct(productId);
  if (!product) return null;
  const questions = product.questions ?? [];

  return (
    <section className="pdp-section pdp-questions">
      <h2 className="pdp-section__title">Preguntas</h2>
      <h3>¿Qué querés saber?</h3>
      <div className="pdp-questions__ask">
        <input className="pdp-questions__input" placeholder="Escribí tu pregunta..." readOnly />
        <a href="#" className="pdp-btn pdp-btn--primary">
          Preguntar
        </a>
      </div>
      {questions.length > 0 && (
        <>
          <h3>Últimas realizadas</h3>
          {questions.map((q) => (
            <div key={q.question} className="pdp-question">
              <p className="pdp-question__q">{q.question}</p>
              <p className="pdp-question__a">
                {q.answer}
                <span>{q.date}</span>
              </p>
            </div>
          ))}
          <a href="#" className="pdp-link-sm">
            Ver todas las preguntas
          </a>
        </>
      )}
    </section>
  );
}
