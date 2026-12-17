/** Date helpers without extra dependencies. */

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Formats as yyyy-mm-dd (local time), the format used by <input type="date">. */
export function toIsoDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Formats as dd/mm/yyyy (Belgian/European notation). */
export function toEuropeanDate(date: Date): string {
  const [yyyy, mm, dd] = toIsoDate(date).split('-');
  return `${dd}/${mm}/${yyyy}`;
}

export function today(): Date {
  return new Date();
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}
