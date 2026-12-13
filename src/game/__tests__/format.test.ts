import { formatCompact } from '../format';

describe('formatCompact', () => {
  it('keeps numbers under 10,000 whole, with thousands separators', () => {
    expect(formatCompact(0)).toBe('0');
    expect(formatCompact(21)).toBe('21');
    expect(formatCompact(9_999)).toBe('9,999');
  });

  it('shortens big totals, rounding down', () => {
    expect(formatCompact(12_345)).toBe('12.3k');
    expect(formatCompact(999_999)).toBe('999k');
    expect(formatCompact(4_560_000)).toBe('4.5M');
    expect(formatCompact(7.89e9)).toBe('7.8B');
    expect(formatCompact(1.2e12)).toBe('1.2T');
    expect(formatCompact(3.4e15)).toBe('3.4e15');
  });
});
