/** Pure helpers for the 24-hour time field. */

/** Formats what is being typed: "1230" -> "12:30", "930" -> "9:30". Unfinished input stays unfinished. */
export function maskTime(raw: string): string {
  const cleaned = raw.replace(/[^\d:]/g, '');
  const withColon = cleaned.match(/^(\d{1,2}):(\d{0,2})/);
  if (withColon) return `${withColon[1]}:${withColon[2]}`;

  const digits = cleaned.replace(/:/g, '').slice(0, 4);
  if (digits.length < 2) return digits;
  // "93" cannot start with hour 93, so it is 9:3_
  const hourLength = Number(digits.slice(0, 2)) > 23 ? 1 : 2;
  if (digits.length === hourLength) return digits;
  return `${digits.slice(0, hourLength)}:${digits.slice(hourLength, hourLength + 2)}`;
}

/** Completes a finished value: "9" -> "09:00", "9:30" -> "09:30". Anything ambiguous or invalid is returned as is. */
export function normalizeTime(value: string): string {
  const m = value.trim().match(/^(\d{1,2})(?::(\d{2})?)?$/);
  if (!m || Number(m[1]) > 23 || Number(m[2] || 0) > 59) return value;
  return `${m[1].padStart(2, '0')}:${m[2] || '00'}`;
}
