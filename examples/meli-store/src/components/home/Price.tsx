function splitArs(value: number) {
  const fixed = Math.abs(value).toFixed(2);
  const [int, cents] = fixed.split(".");
  return { fraction: int.replace(/\B(?=(\d{3})+(?!\d))/g, "."), cents: cents === "00" ? null : cents };
}

type Props = {
  value: number;
  size?: number;
  previous?: boolean;
};

export default function Price({ value, size = 24, previous = false }: Props) {
  const { fraction, cents } = splitArs(value);
  const Tag = previous ? "s" : "span";
  return (
    <Tag
      className={`andes-money-amount home-price${previous ? " home-price--previous" : ""}`}
      style={{ fontSize: size }}
      aria-label={`${fraction}${cents ? `,${cents}` : ""} pesos`}
    >
      <span className="andes-money-amount__currency-symbol" aria-hidden="true">
        $
      </span>
      <span className="andes-money-amount__fraction" aria-hidden="true">
        {fraction}
      </span>
      {cents ? (
        <span className="andes-money-amount__cents home-price__cents" aria-hidden="true">
          {cents}
        </span>
      ) : null}
    </Tag>
  );
}
