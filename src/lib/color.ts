/** Picks black or white text for readable contrast on the given #rrggbb background. */
export function getReadableTextColor(hex: string): "#000000" | "#ffffff" {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.6 ? "#000000" : "#ffffff";
}
