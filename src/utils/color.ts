/**
 * Returns a readable dark or light ink colour against a hex background colour.
 */
export function getContrastInk(hex: string, threshold = 0.62): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#ffffff";
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > threshold ? "#161412" : "#ffffff";
}

/**
 * Builds the linear gradient track fill for `<input type="range" className="frost-slider" />`.
 */
export function sliderTrackBg(
  value: number,
  min = 0,
  max = 100,
  fillColor = "var(--accent)"
): string {
  const span = Math.max(1e-6, max - min);
  const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
  return `linear-gradient(to right, ${fillColor} 0%, ${fillColor} ${pct}%, rgba(40,24,20,0.16) ${pct}%, rgba(40,24,20,0.16) 100%)`;
}
