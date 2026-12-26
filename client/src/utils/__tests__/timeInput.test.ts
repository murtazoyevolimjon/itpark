import { describe, expect, it } from 'vitest';
import { maskTime, normalizeTime } from '../timeInput';

const type = (keys: string) => [...keys].reduce((value, key) => maskTime(value + key), '');

describe('maskTime', () => {
  it('adds the colon while typing', () => {
    expect(type('1230')).toBe('12:30');
    expect(type('0900')).toBe('09:00');
    expect(type('930')).toBe('9:30');
    expect(type('9:30')).toBe('9:30');
  });
  it('ignores letters and extra digits', () => {
    expect(type('12:30 AM')).toBe('12:30');
    expect(type('123045')).toBe('12:30');
  });
  it('lets the user erase everything', () => {
    let value = '12:30';
    while (value) {
      const next = maskTime(value.slice(0, -1));
      expect(next.length).toBeLessThan(value.length);
      value = next;
    }
  });
  it('drops seconds of stored values', () => {
    expect(maskTime('09:00:00')).toBe('09:00');
  });
});

describe('normalizeTime', () => {
  it('completes finished values', () => {
    expect(normalizeTime('9')).toBe('09:00');
    expect(normalizeTime('12:')).toBe('12:00');
    expect(normalizeTime('9:30')).toBe('09:30');
    expect(normalizeTime('12:30')).toBe('12:30');
  });
  it('does not guess invalid or unfinished values', () => {
    for (const value of ['', '9:3', '24:00', '12:75']) expect(normalizeTime(value)).toBe(value);
  });
});
