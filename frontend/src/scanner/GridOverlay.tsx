export function GridOverlay() {
  return (
    <svg
      className="aspect-square w-3/4 stroke-red-500"
      viewBox="0 0 90 90"
      fill="none"
    >
      {/* outer */}
      <rect x="0.5" y="0.5" width="89" height="89" strokeWidth="1" />
      {/* vertical lines */}
      <line x1="30" y1="0" x2="30" y2="90" strokeWidth="1" />
      <line x1="60" y1="0" x2="60" y2="90" strokeWidth="1" />
      {/* horizontal lines */}
      <line x1="0" y1="30" x2="90" y2="30" strokeWidth="1" />
      <line x1="0" y1="60" x2="90" y2="60" strokeWidth="1" />
    </svg>
  );
}
