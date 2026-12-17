/**
 * Parses a price out of any text, e.g. "$29.99", "Item total: $39.98", "€ 1.234,50".
 * Supports both "1,234.50" and "1.234,50" notations.
 */
export function parsePrice(text: string): number {
  const match = text.match(/-?\d[\d.,]*/);
  if (!match) throw new Error(`No price found in "${text}"`);

  let value = match[0];
  const lastComma = value.lastIndexOf(',');
  const lastDot = value.lastIndexOf('.');
  if (lastComma > lastDot) {
    // European: 1.234,50
    value = value.replace(/\./g, '').replace(',', '.');
  } else {
    // US: 1,234.50
    value = value.replace(/,/g, '');
  }
  return Number.parseFloat(value);
}

/** Rounds to 2 decimals, avoiding floating point surprises (0.1 + 0.2). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sum(values: number[]): number {
  return roundMoney(values.reduce((total, v) => total + v, 0));
}

export function formatCurrency(value: number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

/** Collapses whitespace and trims, handy for comparing UI text. */
export function normalizeText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}
