import { inject, Injectable, type Provider } from '@angular/core';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  type MatDateFormats,
} from '@angular/material/core';

/**
 * Sentinel instance used by `TemporalDateAdapter.invalid()` so `isValid()` returns `false`
 * without ever constructing a legacy JavaScript `Date`.
 */
const INVALID_TEMPORAL = Symbol('INVALID_TEMPORAL');

type TemporalDateValue = Temporal.PlainDateTime & { readonly [INVALID_TEMPORAL]?: true };

export const TEMPORAL_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },
    timeInput: { hour: '2-digit', minute: '2-digit' },
  },
  display: {
    dateInput: { year: 'numeric', month: 'short', day: '2-digit' },
    monthLabel: { month: 'short' },
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
    timeInput: { hour: '2-digit', minute: '2-digit' },
    timeOptionLabel: { hour: '2-digit', minute: '2-digit' },
  },
};

function createInvalidSentinel(): TemporalDateValue {
  const sentinel = Temporal.PlainDateTime.from({
    year: 1970,
    month: 1,
    day: 1,
  }) as TemporalDateValue;
  Object.defineProperty(sentinel, INVALID_TEMPORAL, { value: true, enumerable: false });
  return sentinel;
}

function parseTimeString(raw: string): Temporal.PlainTime | null {
  const trimmed = raw.trim();
  const match12 = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i.exec(trimmed);
  if (match12) {
    let hour = Number.parseInt(match12[1]!, 10);
    const minute = Number.parseInt(match12[2]!, 10);
    const second = match12[3] ? Number.parseInt(match12[3], 10) : 0;
    const period = match12[4]!.toUpperCase();
    if (hour < 1 || hour > 12 || minute > 59 || second > 59) return null;
    if (period === 'PM' && hour < 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    return Temporal.PlainTime.from({ hour, minute, second });
  }
  const match24 = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (match24) {
    const hour = Number.parseInt(match24[1]!, 10);
    const minute = Number.parseInt(match24[2]!, 10);
    const second = match24[3] ? Number.parseInt(match24[3], 10) : 0;
    if (hour > 23 || minute > 59 || second > 59) return null;
    return Temporal.PlainTime.from({ hour, minute, second });
  }
  return null;
}

/**
 * Angular Material `DateAdapter` implementation backed 100% by the TC39 Temporal API
 * (`Temporal.PlainDateTime`), supporting `MatDatepicker`, `MatDateRangePicker`, and `MatTimepicker`
 * with zero legacy `Date` usage.
 */
@Injectable()
export class TemporalDateAdapter extends DateAdapter<Temporal.PlainDateTime> {
  private readonly invalidSentinel = createInvalidSentinel();

  constructor() {
    super();
    const matLocale = inject(MAT_DATE_LOCALE, { optional: true });
    this.setLocale(typeof matLocale === 'string' && matLocale ? matLocale : 'en-US');
  }

  getYear(value: Temporal.PlainDateTime): number {
    return value.year;
  }

  getMonth(value: Temporal.PlainDateTime): number {
    return value.month - 1;
  }

  getDate(value: Temporal.PlainDateTime): number {
    return value.day;
  }

  getDayOfWeek(value: Temporal.PlainDateTime): number {
    // ISO Temporal dayOfWeek is 1 (Mon) .. 7 (Sun); Material expects 0 (Sun) .. 6 (Sat)
    return value.dayOfWeek % 7;
  }

  getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {
    const formatter = new Intl.DateTimeFormat(this.locale || 'en-US', { month: style });
    return Array.from({ length: 12 }, (_, idx) =>
      formatter.format(Temporal.PlainDate.from({ year: 2026, month: idx + 1, day: 1 })),
    );
  }

  getDateNames(): string[] {
    return Array.from({ length: 31 }, (_, idx) => String(idx + 1));
  }

  getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
    const formatter = new Intl.DateTimeFormat(this.locale || 'en-US', { weekday: style });
    // 2026-01-04 is a Sunday
    const sunday = Temporal.PlainDate.from('2026-01-04');
    return Array.from({ length: 7 }, (_, idx) => formatter.format(sunday.add({ days: idx })));
  }

  getYearName(value: Temporal.PlainDateTime): string {
    return String(value.year);
  }

  getFirstDayOfWeek(): number {
    return 0;
  }

  getNumDaysInMonth(value: Temporal.PlainDateTime): number {
    return value.daysInMonth;
  }

  clone(value: Temporal.PlainDateTime): Temporal.PlainDateTime {
    return Temporal.PlainDateTime.from(value);
  }

  createDate(year: number, month: number, day: number): Temporal.PlainDateTime {
    if (month < 0 || month > 11) {
      throw new RangeError(`Invalid month index "${month}". Month index must be between 0 and 11.`);
    }
    if (day < 1) {
      throw new RangeError(`Invalid day "${day}". Day must be greater than 0.`);
    }
    return Temporal.PlainDateTime.from({ year, month: month + 1, day });
  }

  today(): Temporal.PlainDateTime {
    return Temporal.Now.plainDateTimeISO().with({
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
      microsecond: 0,
      nanosecond: 0,
    });
  }

  parse(value: unknown): Temporal.PlainDateTime | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (value instanceof Temporal.PlainDateTime) {
      return value;
    }
    if (value instanceof Temporal.PlainDate) {
      return value.toPlainDateTime();
    }
    if (value instanceof Temporal.ZonedDateTime) {
      return value.toPlainDateTime();
    }
    if (value instanceof Temporal.Instant) {
      return value.toZonedDateTimeISO(Temporal.Now.timeZoneId()).toPlainDateTime();
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return null;
      try {
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
          return Temporal.PlainDate.from(trimmed).toPlainDateTime();
        }
        return Temporal.PlainDateTime.from(trimmed);
      } catch {
        // Support slash-delimited MM/DD/YYYY input
        const slash = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
        if (slash) {
          try {
            return Temporal.PlainDateTime.from({
              year: Number.parseInt(slash[3]!, 10),
              month: Number.parseInt(slash[1]!, 10),
              day: Number.parseInt(slash[2]!, 10),
            });
          } catch {
            return this.invalid();
          }
        }
        return this.invalid();
      }
    }
    return this.invalid();
  }

  override parseTime(userValue: unknown): Temporal.PlainDateTime | null {
    if (userValue === null || userValue === undefined || userValue === '') {
      return null;
    }
    if (userValue instanceof Temporal.PlainDateTime) {
      return userValue;
    }
    if (userValue instanceof Temporal.PlainTime) {
      return Temporal.Now.plainDateISO().toPlainDateTime(userValue);
    }
    if (typeof userValue === 'string') {
      const parsedTime = parseTimeString(userValue);
      if (parsedTime) {
        return Temporal.Now.plainDateISO().toPlainDateTime(parsedTime);
      }
      return this.invalid();
    }
    return this.invalid();
  }

  format(value: Temporal.PlainDateTime, displayFormat: Intl.DateTimeFormatOptions): string {
    if (!this.isValid(value)) {
      throw new Error('TemporalDateAdapter: cannot format an invalid Temporal.PlainDateTime.');
    }
    const formatter = new Intl.DateTimeFormat(this.locale || 'en-US', displayFormat);
    return formatter.format(value);
  }

  addCalendarYears(value: Temporal.PlainDateTime, years: number): Temporal.PlainDateTime {
    return value.add({ years });
  }

  addCalendarMonths(value: Temporal.PlainDateTime, months: number): Temporal.PlainDateTime {
    return value.add({ months });
  }

  addCalendarDays(value: Temporal.PlainDateTime, days: number): Temporal.PlainDateTime {
    return value.add({ days });
  }

  override addSeconds(value: Temporal.PlainDateTime, amount: number): Temporal.PlainDateTime {
    return value.add({ seconds: amount });
  }

  override setTime(
    target: Temporal.PlainDateTime,
    hours: number,
    minutes: number,
    seconds: number,
  ): Temporal.PlainDateTime {
    return target.with({
      hour: hours,
      minute: minutes,
      second: seconds,
      millisecond: 0,
      microsecond: 0,
      nanosecond: 0,
    });
  }

  override getHours(value: Temporal.PlainDateTime): number {
    return value.hour;
  }

  override getMinutes(value: Temporal.PlainDateTime): number {
    return value.minute;
  }

  override getSeconds(value: Temporal.PlainDateTime): number {
    return value.second;
  }

  toIso8601(value: Temporal.PlainDateTime): string {
    return value.toString();
  }

  override deserialize(value: unknown): Temporal.PlainDateTime | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (this.isDateInstance(value)) {
      return value;
    }
    if (typeof value === 'string') {
      try {
        return Temporal.Instant.from(value)
          .toZonedDateTimeISO(Temporal.Now.timeZoneId())
          .toPlainDateTime();
      } catch {
        return this.parse(value);
      }
    }
    return this.parse(value);
  }

  isDateInstance(obj: unknown): obj is Temporal.PlainDateTime {
    return obj instanceof Temporal.PlainDateTime;
  }

  isValid(value: Temporal.PlainDateTime): boolean {
    return (
      value instanceof Temporal.PlainDateTime &&
      !(value as TemporalDateValue)[INVALID_TEMPORAL]
    );
  }

  invalid(): Temporal.PlainDateTime {
    return this.invalidSentinel;
  }
}

/**
 * Provides `TemporalDateAdapter` and `TEMPORAL_DATE_FORMATS` for Angular Material
 * `MatDatepicker`, `MatDateRangePicker`, and `MatTimepicker` with zero legacy `Date` usage.
 */
export function provideTemporalDateAdapter(
  formats: MatDateFormats = TEMPORAL_DATE_FORMATS,
): Provider[] {
  return [
    { provide: DateAdapter, useClass: TemporalDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: formats },
  ];
}
