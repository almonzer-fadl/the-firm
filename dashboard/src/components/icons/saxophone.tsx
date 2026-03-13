export function Saxophone({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.5,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Mouthpiece */}
      <line x1="14" y1="2" x2="17" y2="2" />
      <line x1="16" y1="2" x2="16" y2="4" />
      {/* Neck going down-left */}
      <path d="M16 4 Q14 4 13 6" />
      {/* Main body — long tube going down */}
      <path d="M13 6 L13 15" />
      {/* Curve at bottom into bell */}
      <path d="M13 15 Q13 19 9 19 Q6 19 5 17 Q4 15 5 13 Q6 11 8 11 L13 11" />
      {/* Keys as circles */}
      <circle cx="13" cy="8" r="1" fill={color} stroke="none" opacity="0.9" />
      <circle cx="13" cy="11" r="1" fill={color} stroke="none" opacity="0.9" />
      <circle cx="11" cy="13" r="1" fill={color} stroke="none" opacity="0.9" />
      <circle cx="8" cy="14" r="1" fill={color} stroke="none" opacity="0.9" />
    </svg>
  );
}
