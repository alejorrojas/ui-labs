type Props = {
  direction: "previous" | "next";
  size?: 24 | 32;
  disabled?: boolean;
};

const PATHS = {
  24: {
    previous: "M14.0656 4.9325L15.1263 5.99316L9.12254 11.9969L15.1325 18.0069L14.0719 19.0676L7.00122 11.9969L14.0656 4.9325Z",
    next: "M9.93436 4.9325L8.8737 5.99316L14.8775 11.9969L8.86749 18.0069L9.92815 19.0676L16.9988 11.9969L9.93436 4.9325Z",
  },
  32: {
    previous: "M20.0549 6.99999L11.0596 15.9953L20.0642 25L19.0036 26.0607L8.93823 15.9953L18.9942 5.93933L20.0549 6.99999Z",
    next: "M11.943 6.99999L20.9383 15.9953L11.9336 25L12.9943 26.0607L23.0596 15.9953L13.0036 5.93933L11.943 6.99999Z",
  },
};

export default function CarouselControl({ direction, size = 32, disabled = false }: Props) {
  const state = disabled ? "visible disabled" : "visible";
  return (
    <button
      className={`andes-carousel-snapped__control andes-carousel-snapped__control--${direction} andes-carousel-snapped__control--size-large${disabled ? " andes-carousel-snapped__control--disabled" : ""}`}
      data-andes-carousel-snapped-control={direction}
      data-andes-state={state}
      type="button"
      aria-label={direction === "previous" ? "Anterior" : "Siguiente"}
      disabled={disabled}
    >
      <svg aria-hidden="true" color="var(--andes-color-icon-primary, rgba(0, 0, 0, 0.9))" width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="currentColor">
        <path d={PATHS[size][direction]} fill="currentColor" />
      </svg>
    </button>
  );
}

export function CarouselPagination({ count, variant, position }: { count: number; variant: "dark" | "light"; position: "inner" | "top" }) {
  return (
    <ul
      className={`andes-carousel-snapped__pagination andes-carousel-snapped__pagination--${variant} andes-carousel-snapped__pagination--position-${position}`}
      aria-hidden="true"
      data-andes-carousel-snapped-pagination="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} data-andes-carousel-snapped-pagination-item="true" data-andes-carousel-snapped-pagination-item-active={i === 0 ? "true" : "false"}>
          <button data-andes-carousel-snapped-pagination-action="true" tabIndex={-1} type="button">
            <span className="andes-visually-hidden">Página {i + 1}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
