const { getPeriod } = require('../../src/utils/period');

describe('getPeriod', () => {
  const now = new Date(2026, 10, 14, 8, 21, 57, 123);

  test('resolves today from local midnight to now', () => {
    const period = getPeriod('today', now);
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    expect(period.name).toBe('today');
    expect(period.start).toEqual(start);
    expect(period.end).toEqual(now);
    expect(period.minutes).toBe((now.getTime() - start.getTime()) / 60_000);
  });

  test('resolves yesterday between consecutive local midnights', () => {
    const period = getPeriod('yesterday', now);
    const end = new Date(now);
    end.setHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setDate(start.getDate() - 1);

    expect(period.name).toBe('yesterday');
    expect(period.start).toEqual(start);
    expect(period.end).toEqual(end);
    expect(period.minutes).toBe((end.getTime() - start.getTime()) / 60_000);
  });

  test('resolves last_week from seven local calendar days ago to today', () => {
    const period = getPeriod('last_week', now);
    const end = new Date(now);
    end.setHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);

    expect(period.name).toBe('last_week');
    expect(period.start).toEqual(start);
    expect(period.end).toEqual(end);
    expect(period.minutes).toBe((end.getTime() - start.getTime()) / 60_000);
  });

  test('defaults to today', () => {
    const period = getPeriod(undefined, now);
    expect(period.name).toBe('today');
    expect(period.end).toEqual(now);
  });

  test('rejects unknown period values with statusCode 400', () => {
    expect(() => getPeriod('invalid', now)).toThrow('Invalid period');
    try {
      getPeriod('invalid', now);
    } catch (error) {
      expect(error.statusCode).toBe(400);
    }
  });
});
