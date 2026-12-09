import { DEFAULT_TIMEZONE } from '@/server/config/constants';

export type DateRangePreset = 'today' | 'yesterday' | '7days' | '1month' | 'custom';

interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidCalendarParts(parts: CalendarDateParts): boolean {
  if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31) {
    return false;
  }
  const check = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return (
    check.getUTCFullYear() === parts.year &&
    check.getUTCMonth() === parts.month - 1 &&
    check.getUTCDate() === parts.day
  );
}

function getZonedDateTimeParts(date: Date, timezone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const parts = formatter.formatToParts(date);
  const lookup = (type: Intl.DateTimeFormatPartTypes): number => {
    const found = parts.find((part) => part.type === type);
    return found ? Number(found.value) : 0;
  };

  const rawHour = lookup('hour');
  return {
    year: lookup('year'),
    month: lookup('month'),
    day: lookup('day'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: lookup('minute'),
    second: lookup('second'),
  };
}

function getTimezoneOffsetMs(utcInstantMs: number, timezone: string): number {
  const parts = getZonedDateTimeParts(new Date(utcInstantMs), timezone);
  const zonedAsUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    0,
  );
  const alignedUtcMs = Math.floor(utcInstantMs / 1000) * 1000;
  return zonedAsUtcMs - alignedUtcMs;
}

function zonedWallClockToUtc(
  parts: CalendarDateParts,
  hour: number,
  minute: number,
  second: number,
  ms: number,
  timezone: string,
): Date {
  const wallAsUtcMs = Date.UTC(parts.year, parts.month - 1, parts.day, hour, minute, second, ms);
  const initialOffset = getTimezoneOffsetMs(wallAsUtcMs, timezone);
  const candidateMs = wallAsUtcMs - initialOffset;
  const refinedOffset = getTimezoneOffsetMs(candidateMs, timezone);
  return new Date(wallAsUtcMs - refinedOffset);
}

function parseCalendarDate(input: string | Date, timezone: string): CalendarDateParts {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    const dateOnlyMatch = DATE_ONLY_REGEX.exec(trimmed);
    if (dateOnlyMatch) {
      const parts = {
        year: Number(dateOnlyMatch[1]),
        month: Number(dateOnlyMatch[2]),
        day: Number(dateOnlyMatch[3]),
      };
      if (!isValidCalendarParts(parts)) {
        throw new Error(`Invalid calendar date: ${input}`);
      }
      return parts;
    }
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid date value: ${input}`);
    }
    const parts = getZonedDateTimeParts(parsed, timezone);
    return { year: parts.year, month: parts.month, day: parts.day };
  }

  const parts = getZonedDateTimeParts(input, timezone);
  return { year: parts.year, month: parts.month, day: parts.day };
}

function shiftCalendarDays(parts: CalendarDateParts, deltaDays: number): CalendarDateParts {
  const shifted = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + deltaDays));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function isValidTimeZone(timezone: string): boolean {
  if (!timezone || !timezone.trim()) {
    return false;
  }
  try {
    Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function isValidDateInput(
  input: string,
  timezone: string = DEFAULT_TIMEZONE,
): boolean {
  if (!isValidTimeZone(timezone)) {
    return false;
  }
  try {
    parseCalendarDate(input, timezone);
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns exact UTC Date bounds corresponding to 00:00:00.000 and 23:59:59.999
 * for the given calendar date in the specified IANA timezone.
 */
export function getStartAndEndOfDay(
  date: Date | string = new Date(),
  timezone: string = DEFAULT_TIMEZONE,
): { startOfDay: Date; endOfDay: Date } {
  const parts = parseCalendarDate(date, timezone);
  return {
    startOfDay: zonedWallClockToUtc(parts, 0, 0, 0, 0, timezone),
    endOfDay: zonedWallClockToUtc(parts, 23, 59, 59, 999, timezone),
  };
}

/**
 * Parses a preset or custom date range and returns exact UTC boundaries in the given timezone.
 */
export function getDateRangeBounds(
  range: DateRangePreset,
  customStartDate?: string,
  customEndDate?: string,
  timezone: string = DEFAULT_TIMEZONE,
  now: Date = new Date(),
): { start: Date; end: Date } {
  if (range === 'custom' && customStartDate && customEndDate) {
    const { startOfDay } = getStartAndEndOfDay(customStartDate, timezone);
    const { endOfDay } = getStartAndEndOfDay(customEndDate, timezone);
    return { start: startOfDay, end: endOfDay };
  }

  const todayParts = parseCalendarDate(now, timezone);
  const { startOfDay: todayStart, endOfDay: todayEnd } = getStartAndEndOfDay(now, timezone);

  if (range === 'yesterday') {
    const yesterdayParts = shiftCalendarDays(todayParts, -1);
    return {
      start: zonedWallClockToUtc(yesterdayParts, 0, 0, 0, 0, timezone),
      end: zonedWallClockToUtc(yesterdayParts, 23, 59, 59, 999, timezone),
    };
  }

  if (range === '7days') {
    const sevenDaysAgoParts = shiftCalendarDays(todayParts, -6);
    return {
      start: zonedWallClockToUtc(sevenDaysAgoParts, 0, 0, 0, 0, timezone),
      end: todayEnd,
    };
  }

  if (range === '1month') {
    const oneMonthAgoParts = shiftCalendarDays(todayParts, -29);
    return {
      start: zonedWallClockToUtc(oneMonthAgoParts, 0, 0, 0, 0, timezone),
      end: todayEnd,
    };
  }

  return { start: todayStart, end: todayEnd };
}
