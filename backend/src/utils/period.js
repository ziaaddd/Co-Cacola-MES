const VALID_PERIODS = ['today', 'yesterday', 'last_week'];

/**
 * Resolve a reporting period using the server's local calendar boundaries.
 * @param {string | undefined} value
 * @param {Date} [now]
 * @returns {{ name: string, start: Date, end: Date, minutes: number }}
 */
function getPeriod(value = 'today', now = new Date()) {
  if (!VALID_PERIODS.includes(value)) {
    const error = new Error(`Invalid period. Expected one of: ${VALID_PERIODS.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  let start;
  let end;
  if (value === 'yesterday') {
    end = today;
    start = new Date(today);
    start.setDate(start.getDate() - 1);
  } else if (value === 'last_week') {
    end = today;
    start = new Date(today);
    start.setDate(start.getDate() - 7);
  } else {
    start = today;
    end = new Date(now);
  }

  return {
    name: value,
    start,
    end,
    minutes: Math.max(0, (end.getTime() - start.getTime()) / 60_000)
  };
}

module.exports = { getPeriod, VALID_PERIODS };
