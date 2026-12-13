import { priceParts } from "@/lib/format";

type Props = {
  value: number;
  size?: "xl" | "l" | "m";
  className?: string;
};

export default function Money({ value, size = "xl", className }: Props) {
  const { integer, cents } = priceParts(value);
  return (
    <span className={`pdp-money pdp-money--${size} ${className ?? ""}`}>
      <span>$&nbsp;{integer}</span>
      {cents ? <sup>{cents}</sup> : null}
    </span>
  );
}

export function OriginalPrice({ value }: { value: number }) {
  const { integer, cents } = priceParts(value);
  return (
    <s className="pdp-price__original">
      $&nbsp;{integer}
      {cents ? <sup>{cents}</sup> : null}
    </s>
  );
}
