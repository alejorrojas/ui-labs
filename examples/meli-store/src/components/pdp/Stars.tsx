const STAR = "M7 0.8l1.9 4.1 4.5.5-3.4 3 1 4.4L7 10.5 3 12.8l1-4.4-3.4-3 4.5-.5z";

export default function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="pdp-stars" aria-label={`Calificación ${rating} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        const id = `half-${size}-${i}-${Math.round(fill * 10)}`;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 14 14" aria-hidden>
            <defs>
              <linearGradient id={id}>
                <stop offset={`${fill * 100}%`} stopColor="currentColor" />
                <stop offset={`${fill * 100}%`} stopColor="#fff" />
              </linearGradient>
            </defs>
            <path d={STAR} fill={`url(#${id})`} stroke="currentColor" strokeWidth="0.9" />
          </svg>
        );
      })}
    </span>
  );
}
