const intFormatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** Splits a price into MELI display parts: "33.994" and "99" (cents omitted when 0). */
export function priceParts(value: number): { integer: string; cents?: string } {
  const totalCents = Math.round(value * 100);
  const integer = intFormatter.format(Math.floor(totalCents / 100));
  const cents = totalCents % 100;
  return cents ? { integer, cents: String(cents).padStart(2, "0") } : { integer };
}

/** "$ 33.994" or, with `cents`, "$ 2.832,92". */
export function formatARS(value: number, opts: { cents?: boolean } = {}): string {
  const { integer, cents } = priceParts(value);
  return opts.cents && cents ? `$ ${integer},${cents}` : `$ ${integer}`;
}
