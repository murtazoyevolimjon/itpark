import { describe, expect, it } from 'vitest';
import { checkAttendanceDate } from '../attendanceTime';

describe('checkAttendanceDate', () => {
  it('allows today at any hour, including late in the evening', () => {
    // 00:05, 12:00 and 23:55 in Tashkent (UTC+5)
    for (const now of ['2026-12-24T19:05:00Z', '2026-12-25T07:00:00Z', '2026-12-25T18:55:00Z']) {
      expect(checkAttendanceDate('2026-12-25', new Date(now)).canTakeAttendance).toBe(true);
    }
  });

  it('rejects past, future and empty dates', () => {
    const now = new Date('2026-12-25T07:00:00Z');
    expect(checkAttendanceDate('2026-12-24', now).status).toBe('PAST_DATE');
    expect(checkAttendanceDate('2026-12-26T00:00:00Z', now).status).toBe('FUTURE_DATE');
    expect(checkAttendanceDate('', now).canTakeAttendance).toBe(false);
  });
});
