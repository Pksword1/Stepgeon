/**
 * Compact number for big totals (prestige points): 9,999 stays as is,
 * then 12.3k, 4.5M, 7.8B, 1.2T, and 3.4e15 beyond that.
 */
export function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a < 10_000) return sign + Math.floor(a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const units: [number, string][] = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'k'],
  ];
  if (a >= 1e15) return sign + a.toExponential(1).replace('+', '');
  for (const [size, unit] of units) {
    if (a >= size) {
      // Round down so a total never shows more than the player has.
      const v = Math.floor((a / size) * 10) / 10;
      return `${sign}${v >= 100 ? Math.floor(v) : v.toFixed(1)}${unit}`;
    }
  }
  return sign + a.toString();
}
