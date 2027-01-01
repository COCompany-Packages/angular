> **Language:** **English** | [Español](./temporal-date-adapter.es.md) · [Package README](../../README.md)

# Temporal Date Adapter & Form Error Helpers

```ts
import {
  TemporalDateAdapter,
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  DEFAULT_FORM_ERROR_MESSAGES,
  createControlErrorSignal,
} from '@co-company/angular/forms';
```

## Overview

This reference covers the TC39 `Temporal`-backed Angular Material date adapter and the shared form error resolution utilities exported from `@co-company/angular/forms`:

- **`TemporalDateAdapter`**: An `@Injectable()` subclass of Angular Material's `DateAdapter<Temporal.PlainDateTime>` that powers `MatDatepicker`, `MatDateRangePicker`, and `MatTimepicker` without constructing any legacy JavaScript `Date`.
- **`TEMPORAL_DATE_FORMATS`**: Default `MatDateFormats` configured with `Intl.DateTimeFormatOptions` for parsing and displaying `Temporal.PlainDateTime` dates and times.
- **`provideTemporalDateAdapter`**: Provider helper registering `TemporalDateAdapter` and `MAT_DATE_FORMATS` (defaulting to `TEMPORAL_DATE_FORMATS`).
- **`DEFAULT_FORM_ERROR_MESSAGES`**: Built-in English validation message map (aliased from `CO_DEFAULT_FORM_ERROR_MESSAGES` in `@co-company/angular/directives`).
- **`createControlErrorSignal`**: Reactive helper that combines `DEFAULT_FORM_ERROR_MESSAGES`, the optional `CO_FORM_ERROR_MESSAGES` DI token, and a component-level message signal into a single `Signal<string>`.

### When to use it

- Register `provideTemporalDateAdapter()` at application, route, or component level whenever you use Angular Material date/time pickers with TC39 `Temporal` values (note that `CoDatePicker` already provides it internally).
- Override `TEMPORAL_DATE_FORMATS` when your application requires custom `Intl.DateTimeFormatOptions` (for example, 24-hour times or long month names).
- Use `createControlErrorSignal()` when building custom form controls outside `CoFormControlBase<T>` that still need consistent error resolution with `DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `TemporalDateAdapter` | `class` | Angular Material `DateAdapter<Temporal.PlainDateTime>` backed 100% by the TC39 `Temporal` API. |
| `provideTemporalDateAdapter` | `function` | Returns `Provider[]` binding `DateAdapter` to `TemporalDateAdapter` and `MAT_DATE_FORMATS` to `formats`. |
| `TEMPORAL_DATE_FORMATS` | `const` | Default `MatDateFormats` configuration for date, date-range, and time pickers. |
| `DEFAULT_FORM_ERROR_MESSAGES` | `const` | Default validation `ErrorMessages` map (reference alias of `CO_DEFAULT_FORM_ERROR_MESSAGES`). |
| `createControlErrorSignal` | `function` | Creates a reactive `Signal<string>` resolving the first active error message on an `AbstractControl`. |

### `provideTemporalDateAdapter(formats?)`

```ts
export function provideTemporalDateAdapter(
  formats: MatDateFormats = TEMPORAL_DATE_FORMATS,
): Provider[]
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `formats` | `MatDateFormats` | `TEMPORAL_DATE_FORMATS` | Format definitions provided via `MAT_DATE_FORMATS`. |

**Returns:** `Provider[]` containing:
- `{ provide: DateAdapter, useClass: TemporalDateAdapter }`
- `{ provide: MAT_DATE_FORMATS, useValue: formats }`

### `TEMPORAL_DATE_FORMATS`

Exact `MatDateFormats` object exported by `@co-company/angular/forms`:

| Section | Key | Value (`Intl.DateTimeFormatOptions`) |
| --- | --- | --- |
| `parse` | `dateInput` | `{ year: 'numeric', month: '2-digit', day: '2-digit' }` |
| `parse` | `timeInput` | `{ hour: '2-digit', minute: '2-digit' }` |
| `display` | `dateInput` | `{ year: 'numeric', month: 'short', day: '2-digit' }` |
| `display` | `monthLabel` | `{ month: 'short' }` |
| `display` | `monthYearLabel` | `{ year: 'numeric', month: 'short' }` |
| `display` | `dateA11yLabel` | `{ year: 'numeric', month: 'long', day: 'numeric' }` |
| `display` | `monthYearA11yLabel` | `{ year: 'numeric', month: 'long' }` |
| `display` | `timeInput` | `{ hour: '2-digit', minute: '2-digit' }` |
| `display` | `timeOptionLabel` | `{ hour: '2-digit', minute: '2-digit' }` |

### `TemporalDateAdapter`

Extends `DateAdapter<Temporal.PlainDateTime>`. Decorated with `@Injectable()`.

In its constructor, `TemporalDateAdapter` injects `MAT_DATE_LOCALE` (`{ optional: true }`) and calls `this.setLocale(...)`, falling back to `'en-US'` when `MAT_DATE_LOCALE` is missing, not a string, or empty.

#### Calendar & Component Accessor Methods

| Method | Signature | Return / Behavior |
| --- | --- | --- |
| `getYear` | `getYear(value: Temporal.PlainDateTime): number` | Returns `value.year`. |
| `getMonth` | `getMonth(value: Temporal.PlainDateTime): number` | Returns 0-based month index (`value.month - 1`). |
| `getDate` | `getDate(value: Temporal.PlainDateTime): number` | Returns day of month (`value.day`). |
| `getDayOfWeek` | `getDayOfWeek(value: Temporal.PlainDateTime): number` | Converts ISO `dayOfWeek` (`1` Mon .. `7` Sun) to Material's `0` (Sun) .. `6` (Sat) via `value.dayOfWeek % 7`. |
| `getHours` | `override getHours(value: Temporal.PlainDateTime): number` | Returns `value.hour`. |
| `getMinutes` | `override getMinutes(value: Temporal.PlainDateTime): number` | Returns `value.minute`. |
| `getSeconds` | `override getSeconds(value: Temporal.PlainDateTime): number` | Returns `value.second`. |
| `getMonthNames` | `getMonthNames(style: 'long' \| 'short' \| 'narrow'): string[]` | Formats all 12 months with `Intl.DateTimeFormat(this.locale \|\| 'en-US', { month: style })` using `Temporal.PlainDate.from({ year: 2026, month: idx + 1, day: 1 })`. |
| `getDateNames` | `getDateNames(): string[]` | Returns `['1', '2', ..., '31']`. |
| `getDayOfWeekNames` | `getDayOfWeekNames(style: 'long' \| 'short' \| 'narrow'): string[]` | Formats 7 weekday labels starting from Sunday `Temporal.PlainDate.from('2026-01-04')` using `Intl.DateTimeFormat`. |
| `getYearName` | `getYearName(value: Temporal.PlainDateTime): string` | Returns `String(value.year)`. |
| `getFirstDayOfWeek` | `getFirstDayOfWeek(): number` | Returns `0` (Sunday). |
| `getNumDaysInMonth` | `getNumDaysInMonth(value: Temporal.PlainDateTime): number` | Returns `value.daysInMonth`. |

#### Creation, Cloning & Arithmetic Methods

| Method | Signature | Return / Behavior | Thrown Errors |
| --- | --- | --- | --- |
| `clone` | `clone(value: Temporal.PlainDateTime): Temporal.PlainDateTime` | Returns `Temporal.PlainDateTime.from(value)`. | Propagates `Temporal` range/type errors on invalid inputs. |
| `createDate` | `createDate(year: number, month: number, day: number): Temporal.PlainDateTime` | Creates `Temporal.PlainDateTime.from({ year, month: month + 1, day })`. `month` is 0-indexed (`0`–`11`). | Throws `RangeError` if `month < 0 \|\| month > 11` (`Invalid month index "<month>". Month index must be between 0 and 11.`) or if `day < 1` (`Invalid day "<day>". Day must be greater than 0.`). |
| `today` | `today(): Temporal.PlainDateTime` | Returns `Temporal.Now.plainDateTimeISO()` truncated to midnight (`00:00:00.000000000`). | None. |
| `addCalendarYears` | `addCalendarYears(value: Temporal.PlainDateTime, years: number): Temporal.PlainDateTime` | Returns `value.add({ years })`. | None. |
| `addCalendarMonths` | `addCalendarMonths(value: Temporal.PlainDateTime, months: number): Temporal.PlainDateTime` | Returns `value.add({ months })`. | None. |
| `addCalendarDays` | `addCalendarDays(value: Temporal.PlainDateTime, days: number): Temporal.PlainDateTime` | Returns `value.add({ days })`. | None. |
| `addSeconds` | `override addSeconds(value: Temporal.PlainDateTime, amount: number): Temporal.PlainDateTime` | Returns `value.add({ seconds: amount })`. | None. |
| `setTime` | `override setTime(target: Temporal.PlainDateTime, hours: number, minutes: number, seconds: number): Temporal.PlainDateTime` | Returns `target.with({ hour: hours, minute: minutes, second: seconds, millisecond: 0, microsecond: 0, nanosecond: 0 })`. | Propagates `RangeError` for out-of-range time components. |

#### Parsing, Formatting, Serialization & Validation Methods

| Method | Signature | Return / Behavior | Thrown Errors |
| --- | --- | --- | --- |
| `parse` | `parse(value: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Accepts `Temporal.PlainDateTime`, `Temporal.PlainDate` (via `toPlainDateTime()`), `Temporal.ZonedDateTime` (via `toPlainDateTime()`), `Temporal.Instant` (converted using `Temporal.Now.timeZoneId()`), ISO `YYYY-MM-DD` / `PlainDateTime` strings, and slash-delimited `MM/DD/YYYY` strings. All other or unparseable values return `this.invalid()`. | None (returns `this.invalid()` on parse failure). |
| `parseTime` | `override parseTime(userValue: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Accepts `Temporal.PlainDateTime`, `Temporal.PlainTime` (combined with `Temporal.Now.plainDateISO()`), and 12-hour (`H:MM[:SS] AM\|PM`) or 24-hour (`H:MM[:SS]`) strings. Invalid hours/minutes/seconds or unsupported types return `this.invalid()`. | None (returns `this.invalid()` on parse failure). |
| `format` | `format(value: Temporal.PlainDateTime, displayFormat: Intl.DateTimeFormatOptions): string` | Formats `value` using `new Intl.DateTimeFormat(this.locale \|\| 'en-US', displayFormat).format(value)`. | Throws `Error('TemporalDateAdapter: cannot format an invalid Temporal.PlainDateTime.')` when `!this.isValid(value)`. |
| `toIso8601` | `toIso8601(value: Temporal.PlainDateTime): string` | Returns `value.toString()`. | None. |
| `deserialize` | `override deserialize(value: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Returns existing `Temporal.PlainDateTime` instances unchanged. For strings, tries `Temporal.Instant.from(value).toZonedDateTimeISO(Temporal.Now.timeZoneId()).toPlainDateTime()` first, then falls back to `this.parse(value)`. | None (falls back to `this.parse(value)`). |
| `isDateInstance` | `isDateInstance(obj: unknown): obj is Temporal.PlainDateTime` | Type guard returning `obj instanceof Temporal.PlainDateTime`. | None. |
| `isValid` | `isValid(value: Temporal.PlainDateTime): boolean` | Returns `true` when `value instanceof Temporal.PlainDateTime` and it is not marked with the internal `INVALID_TEMPORAL` symbol. | None. |
| `invalid` | `invalid(): Temporal.PlainDateTime` | Returns the cached invalid sentinel (`Temporal.PlainDateTime.from({ year: 1970, month: 1, day: 1 })` tagged with a non-enumerable `INVALID_TEMPORAL` symbol). | None. |

### `DEFAULT_FORM_ERROR_MESSAGES`

Exported as `export const DEFAULT_FORM_ERROR_MESSAGES: ErrorMessages = CO_DEFAULT_FORM_ERROR_MESSAGES`. Exact entries:

| Error Key | Value / Formatter |
| --- | --- |
| `required` | `'This field is required.'` |
| `email` | `'Please enter a valid email address.'` |
| `minlength` | ``(e) => `Minimum length is ${e['requiredLength']} characters.` `` |
| `maxlength` | ``(e) => `Maximum length is ${e['requiredLength']} characters.` `` |
| `min` | ``(e) => `Minimum allowed value is ${e['min']}.` `` |
| `max` | ``(e) => `Maximum allowed value is ${e['max']}.` `` |
| `pattern` | `'The entered format is not valid.'` |

### `createControlErrorSignal(controlSignal, customMessagesSignal)`

```ts
export function createControlErrorSignal(
  controlSignal: Signal<AbstractControl | null | undefined>,
  customMessagesSignal: Signal<ErrorMessages>,
): Signal<string>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `controlSignal` | `Signal<AbstractControl \| null \| undefined>` | Signal yielding the active Reactive/Template-driven control. |
| `customMessagesSignal` | `Signal<ErrorMessages>` | Signal yielding component-specific validation message overrides. |

**Returns:** `Signal<string>` that:
1. Must be called inside an Angular injection context (internally invokes `inject(CO_FORM_ERROR_MESSAGES, { optional: true })`, `toObservable()`, and `toSignal()`).
2. Subscribes to both `ctrl.statusChanges` and `ctrl.valueChanges` (seeded with `startWith(ctrl.status)`) whenever `controlSignal()` changes.
3. Returns `''` when the control is missing or `ctrl.errors` is `null`.
4. Merges message maps in precedence order (lowest to highest):
   `DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` (if provided) → `customMessagesSignal()`.
5. Iterates `Object.entries(ctrl.errors)` and returns the first match:
   - If the template is a function, calls it with the error value (when it is a non-null object) or with `ctrl.errors`.
   - If the template is a string, returns it directly.
6. Falls back to `'Invalid value.'` if no error key matches any message template.

### DI Tokens & Provider Functions

| Token / Helper | Source Entry Point | Role |
| --- | --- | --- |
| `DateAdapter` | `@angular/material/core` | Bound to `TemporalDateAdapter` by `provideTemporalDateAdapter()`. |
| `MAT_DATE_FORMATS` | `@angular/material/core` | Bound to `formats` (default `TEMPORAL_DATE_FORMATS`) by `provideTemporalDateAdapter()`. |
| `MAT_DATE_LOCALE` | `@angular/material/core` | Optional locale injected by `TemporalDateAdapter` (defaults to `'en-US'`). |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Optional global `ErrorMessages` map injected by `createControlErrorSignal()`. |

### CSS Custom Properties

None defined directly by `TemporalDateAdapter` or the error helpers (they are non-visual providers/utilities). When used with `CoDatePicker`, overlay theming is handled via `CoColorDirective` and Material datepicker/timepicker tokens.

---

## Examples

### 1. Quick Start — App-Wide Temporal Adapter & Global Error Messages

```ts
import { type ApplicationConfig } from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';

export const appConfig: ApplicationConfig = {
  providers: [
    // Set locale consumed by TemporalDateAdapter (falls back to 'en-US')
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },

    // Register TemporalDateAdapter + default TEMPORAL_DATE_FORMATS globally
    provideTemporalDateAdapter(),

    // Override default error messages for both CoFormControlBase and createControlErrorSignal
    provideCoAngular({
      formErrorMessages: {
        required: 'Please complete this field.',
        slugTaken: 'That identifier is already in use.',
      },
    }),
  ],
};
```

### 2. Custom `MatDateFormats` (24-Hour Time & Full Month Labels)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MatDateFormats } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
} from '@co-company/angular/forms';

const BROADCAST_DATE_FORMATS: MatDateFormats = {
  parse: {
    ...TEMPORAL_DATE_FORMATS.parse,
  },
  display: {
    ...TEMPORAL_DATE_FORMATS.display,
    dateInput: { year: 'numeric', month: 'long', day: 'numeric' },
    timeInput: { hour: '2-digit', minute: '2-digit', hour12: false },
    timeOptionLabel: { hour: '2-digit', minute: '2-digit', hour12: false },
  },
};

@Component({
  selector: 'app-broadcast-window',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatDatepickerModule],
  providers: [provideTemporalDateAdapter(BROADCAST_DATE_FORMATS)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Air date</mat-label>
      <input
        matInput
        [matDatepicker]="picker"
        [value]="airDate()"
        (dateChange)="airDate.set($event.value)"
      />
      <mat-datepicker-toggle matIconSuffix [for]="picker" />
      <mat-datepicker #picker />
    </mat-form-field>
    <p>Scheduled ISO value: {{ airDate()?.toString() ?? 'None' }}</p>
  `,
})
export class BroadcastWindowComponent {
  readonly airDate = signal<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateISO().toPlainDateTime({ hour: 20, minute: 0 }),
  );
}
```

### 3. Direct Adapter Usage with Safe Validation & Error Handling

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { provideTemporalDateAdapter, TemporalDateAdapter } from '@co-company/angular/forms';

@Component({
  selector: 'app-temporal-parser-demo',
  standalone: true,
  providers: [provideTemporalDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<pre>{{ summary }}</pre>`,
})
export class TemporalParserDemoComponent {
  private readonly adapter = inject<TemporalDateAdapter>(DateAdapter);

  readonly summary = this.inspect('12/31/2026');

  private inspect(rawInput: string): string {
    const parsed = this.adapter.parse(rawInput);
    if (!parsed || !this.adapter.isValid(parsed)) {
      return `Invalid date string: "${rawInput}"`;
    }

    const formatted = this.adapter.format(parsed, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });

    // Guard against RangeError when calling createDate with invalid 0-based month/day
    const nextQuarter = this.adapter.addCalendarMonths(parsed, 3);
    const utcDeserialized = this.adapter.deserialize('2026-12-31T18:19:07Z');

    return [
      `Parsed: ${this.adapter.toIso8601(parsed)}`,
      `Formatted: ${formatted}`,
      `+3 months: ${this.adapter.toIso8601(nextQuarter)}`,
      `Deserialized UTC: ${utcDeserialized?.toString() ?? 'null'}`,
    ].join('\n');
  }
}
```

### 4. Building a Custom Control Error Display with `createControlErrorSignal`

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ErrorMessages } from '@co-company/angular';
import {
  createControlErrorSignal,
  DEFAULT_FORM_ERROR_MESSAGES,
} from '@co-company/angular/forms';

@Component({
  selector: 'app-validated-badge-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label>
      Channel code
      <input [formControl]="control()" />
    </label>
    @if (control().touched && errorText()) {
      <p class="error" role="alert">{{ errorText() }}</p>
    }
  `,
})
export class ValidatedBadgeFieldComponent {
  readonly control = input<FormControl<string | null>>(
    new FormControl('', [Validators.required, Validators.minLength(4)]),
  );

  // Override only the keys you want to customize; all others inherit from
  // CO_FORM_ERROR_MESSAGES and DEFAULT_FORM_ERROR_MESSAGES.
  readonly customMessages = input<ErrorMessages>({
    minlength: (e) => `Enter at least ${e['requiredLength']} characters (got ${e['actualLength']}).`,
  });

  readonly errorText = createControlErrorSignal(this.control, this.customMessages);

  readonly defaultRequiredCopy = DEFAULT_FORM_ERROR_MESSAGES['required'];
}
```

---

## SSR, Zoneless & Runtime Notes

- **Zero legacy `Date` usage:** `TemporalDateAdapter` uses `Temporal.PlainDateTime`, `Temporal.PlainDate`, `Temporal.PlainTime`, `Temporal.ZonedDateTime`, `Temporal.Instant`, and `Temporal.Now` exclusively, including its invalid sentinel (`1970-01-01` marked with a private `Symbol`).
- **Temporal runtime requirement:** Your target runtime (or polyfill loaded before Angular bootstraps) must provide the global TC39 `Temporal` object and `Intl.DateTimeFormat` support for `Temporal` values.
- **Zoneless compatibility:** `createControlErrorSignal` bridges RxJS `statusChanges` / `valueChanges` through `toSignal()`, so error messages update automatically under `ChangeDetectionStrategy.OnPush` and zoneless change detection.
- **SSR timezone note:** `parse()` (for `Temporal.Instant`) and `deserialize()` (for UTC ISO strings ending in `Z`) convert instants using `Temporal.Now.timeZoneId()`, which resolves to the server's timezone during SSR and the user's timezone on the browser.
