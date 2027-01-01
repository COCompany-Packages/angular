> **Language:** **English** | [Español](./date-picker.es.md) · [Package README](../../README.md)

# `CoDatePicker` (`co-date-picker`)

```ts
import {
  CoDatePicker,
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  TemporalDateAdapter,
} from '@co-company/angular/forms';
import type {
  DateRangeText,
  PickerTypes,
  TemporalRangeValue,
} from '@co-company/angular';
```

## Overview

`CoDatePicker` is a unified, standalone, `OnPush`, **TC39 `Temporal`-native** picker component covering three modes: single date (`'date:single'`), date range (`'date:range'`), and time (`'time'`). It extends `CoFormControlBase<Temporal.PlainDateTime | TemporalRangeValue | null>`, provides `TemporalDateAdapter` at the component level with zero legacy JavaScript `Date` usage, supports all 5 Angular 22+ form binding modes, and propagates `[color]` into CDK calendar and timepicker overlay panes.

### When to use it

- Selecting a single `Temporal.PlainDateTime` date (`type="date:single"`).
- Selecting a start/end `TemporalRangeValue` window (`type="date:range"`).
- Picking a time slot as `Temporal.PlainDateTime` (`type="time"`) with configurable step `interval`.
- Any form requiring strict TC39 `Temporal` interoperability across Reactive Forms, Template-driven Forms, standalone signals, or Signal Forms.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-date-picker` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<Temporal.PlainDateTime \| TemporalRangeValue \| null>` (implements `ControlValueAccessor`, `FormValueControl<Temporal.PlainDateTime \| TemporalRangeValue \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Providers | `[provideTemporalDateAdapter()]` (component-scoped) |
| Template Dependencies | `ReactiveFormsModule`, `MatFormFieldModule`, `MatInputModule`, `MatDatepickerModule`, `MatTimepickerModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Entry Point | Definition / Summary |
| --- | --- | --- | --- |
| `CoDatePicker` | `class` | `@co-company/angular/forms` | Unified date, date-range, and time picker component. |
| `TemporalDateAdapter` | `class` | `@co-company/angular/forms` | `@Injectable()` Angular Material `DateAdapter<Temporal.PlainDateTime>` backed 100% by TC39 `Temporal`. |
| `TEMPORAL_DATE_FORMATS` | `const` | `@co-company/angular/forms` | Default `MatDateFormats` configuration using `Intl.DateTimeFormatOptions`. |
| `provideTemporalDateAdapter` | `function` | `@co-company/angular/forms` | Returns `Provider[]` binding `DateAdapter` to `TemporalDateAdapter` and `MAT_DATE_FORMATS` to `formats` (defaults to `TEMPORAL_DATE_FORMATS`). |
| `PickerTypes` | `type` | `@co-company/angular` | `'date:single' \| 'date:range' \| 'time'` |
| `TemporalRangeValue` | `interface` | `@co-company/angular` | `{ readonly start: Temporal.PlainDateTime \| null; readonly end: Temporal.PlainDateTime \| null; }` |
| `DateRangeText` | `interface` | `@co-company/angular` | `{ readonly start: string; readonly end: string; }` |

### Component-Specific Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | `input()` | `PickerTypes` | `'date:single'` | Active picker mode: `'date:single'`, `'date:range'`, or `'time'`. |
| `namesRange` | `input()` | `DateRangeText` | `{ start: 'Start', end: 'End' }` | Placeholders for the `start` and `end` inputs when `type === 'date:range'`. |
| `interval` | `input()` | `string` | `'15m'` | Option step interval passed to `<mat-timepicker [interval]="interval()">` in `'time'` mode. |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>`. |
| `icon` | `input()` | `MaterialIcon` | `'calendar_today'` | Toggle icon rendered via `CoIcon` in `'date:single'` and `'date:range'` modes. In `'time'` mode, the default `mat-timepicker-toggle` icon is used. |
| `disablePast` | `input()` | `boolean` | `false` | Sets `[min]` to `Temporal.Now.plainDateTimeISO()` in `'date:single'` and `'date:range'` modes. |
| `disableFuture` | `input()` | `boolean` | `false` | Sets `[max]` to `Temporal.Now.plainDateTimeISO()` in `'date:single'` and `'date:range'` modes. |

> **Mode-specific behavior notes:**
> - **Internal controls:** Uses `singleControl` (`FormControl<Temporal.PlainDateTime | null>`) for `'date:single'` and `'time'`, and `rangeGroup` (`FormGroup<{ start, end }>`) for `'date:range'`.
> - **External sync (`onExternalValueSync`):** In `'date:range'` mode, patches `{ start, end }` if the incoming value is an object with `'start'`, otherwise resets both to `null`. In `'date:single'` / `'time'` mode, accepts instances of `Temporal.PlainDateTime` and normalizes other values to `null`.
> - **`disablePast` / `disableFuture`:** Bound as `[min]` / `[max]` on `'date:single'` and `'date:range'` inputs only (not on the `'time'` input).
> - **Validation display:** `'date:single'` and `'time'` bind `[errorStateMatcher]`; `'date:range'` syncs `showError()` via an `effect()` that calls `rangeGroup.markAllAsTouched()` and sets `{ invalid: true }` (removing it when `showError()` clears).
> - **Overlay `[color]` propagation:** Date and range pickers apply `[panelClass]="overlayPanelClass"` and call `syncOverlayColor(true)` on `(opened)`. The time picker calls `syncTimepickerOverlayColor()` on `(opened)`, applying `applyColorVarsToElement()` to `.mat-timepicker-panel` elements in the DOM (SSR-safe via `isBrowser` check).

### Inherited Inputs, Model & Outputs (`CoFormControlBase<Temporal.PlainDateTime | TemporalRangeValue | null>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<T> \| FormControl<T \| null> \| null` | `null` | Direct Reactive Forms binding (`T = Temporal.PlainDateTime \| TemporalRangeValue \| null`). |
| `value` | `model()` | `Temporal.PlainDateTime \| TemporalRangeValue \| null` | `null` | Two-way standalone & Signal Forms `FormValueControl` model signal. |
| `disabled` | `input()` | `boolean` | `false` | Disables internal `singleControl`, `rangeGroup`, and toggle buttons. |
| `readonly` | `input()` | `boolean` | `false` | Sets `[readonly]` on the text input(s) and blocks `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marks the control as required (merged with `Validators.required` and Signal Forms `required`). |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched for showing errors. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance error message overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color applied to the host field and propagated to CDK calendar/timepicker overlays. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on blur. |

### Public Signals & Methods (Inherited from `CoFormControlBase`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<Temporal.PlainDateTime \| TemporalRangeValue \| null>` | Canonical Temporal value synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `valueChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: Temporal.PlainDateTime \| TemporalRangeValue \| null) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### `TEMPORAL_DATE_FORMATS`

```ts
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
```

### `TemporalDateAdapter` API

Injects `MAT_DATE_LOCALE` (optional; defaults to `'en-US'`). Uses a symbol-tagged sentinel (`INVALID_TEMPORAL`) for `invalid()` so `isValid()` returns `false` without constructing a legacy `Date`.

| Method | Signature | Notes / Thrown Errors |
| --- | --- | --- |
| `getYear` | `(value: Temporal.PlainDateTime): number` | Returns `value.year`. |
| `getMonth` | `(value: Temporal.PlainDateTime): number` | Returns `value.month - 1` (0-indexed for Material). |
| `getDate` | `(value: Temporal.PlainDateTime): number` | Returns `value.day`. |
| `getDayOfWeek` | `(value: Temporal.PlainDateTime): number` | Returns `value.dayOfWeek % 7` (`0` = Sunday .. `6` = Saturday). |
| `getMonthNames` | `(style: 'long' \| 'short' \| 'narrow'): string[]` | Formats via `Intl.DateTimeFormat` and `Temporal.PlainDate`. |
| `getDateNames` | `(): string[]` | Returns `['1', ..., '31']`. |
| `getDayOfWeekNames` | `(style: 'long' \| 'short' \| 'narrow'): string[]` | Formats 7 weekdays starting from Sunday (`2026-01-04`). |
| `getYearName` | `(value: Temporal.PlainDateTime): string` | Returns `String(value.year)`. |
| `getFirstDayOfWeek` | `(): number` | Returns `0` (Sunday). |
| `getNumDaysInMonth` | `(value: Temporal.PlainDateTime): number` | Returns `value.daysInMonth`. |
| `clone` | `(value: Temporal.PlainDateTime): Temporal.PlainDateTime` | Returns `Temporal.PlainDateTime.from(value)`. |
| `createDate` | `(year: number, month: number, day: number): Temporal.PlainDateTime` | **Throws `RangeError`** if `month < 0 \|\| month > 11` (`Invalid month index "<month>". Month index must be between 0 and 11.`) or `day < 1` (`Invalid day "<day>". Day must be greater than 0.`). |
| `today` | `(): Temporal.PlainDateTime` | `Temporal.Now.plainDateTimeISO()` truncated to `00:00:00.000000000`. |
| `parse` | `(value: unknown): Temporal.PlainDateTime \| null` | Accepts `PlainDateTime`, `PlainDate`, `ZonedDateTime`, `Instant`, ISO strings (`YYYY-MM-DD` or `PlainDateTime`), and `MM/DD/YYYY`; returns `invalid()` on unparseable values. |
| `parseTime` | `(userValue: unknown): Temporal.PlainDateTime \| null` | Accepts `PlainDateTime`, `PlainTime`, 12h (`h:mm[:ss] AM/PM`), and 24h (`HH:mm[:ss]`) strings; returns `invalid()` on unparseable values. |
| `format` | `(value: Temporal.PlainDateTime, displayFormat: Intl.DateTimeFormatOptions): string` | **Throws `Error`** (`TemporalDateAdapter: cannot format an invalid Temporal.PlainDateTime.`) if `!isValid(value)`. |
| `addCalendarYears` | `(value: Temporal.PlainDateTime, years: number): Temporal.PlainDateTime` | `value.add({ years })`. |
| `addCalendarMonths` | `(value: Temporal.PlainDateTime, months: number): Temporal.PlainDateTime` | `value.add({ months })`. |
| `addCalendarDays` | `(value: Temporal.PlainDateTime, days: number): Temporal.PlainDateTime` | `value.add({ days })`. |
| `addSeconds` | `(value: Temporal.PlainDateTime, amount: number): Temporal.PlainDateTime` | `value.add({ seconds: amount })`. |
| `setTime` | `(target: Temporal.PlainDateTime, hours: number, minutes: number, seconds: number): Temporal.PlainDateTime` | Sets `hour`, `minute`, `second`, zeroes sub-second fields. |
| `getHours` / `getMinutes` / `getSeconds` | `(value: Temporal.PlainDateTime): number` | Returns `value.hour` / `value.minute` / `value.second`. |
| `toIso8601` | `(value: Temporal.PlainDateTime): string` | Returns `value.toString()`. |
| `deserialize` | `(value: unknown): Temporal.PlainDateTime \| null` | Parses ISO `Instant` strings into local `PlainDateTime`, falling back to `parse()`. |
| `isDateInstance` | `(obj: unknown): obj is Temporal.PlainDateTime` | Returns `obj instanceof Temporal.PlainDateTime`. |
| `isValid` | `(value: Temporal.PlainDateTime): boolean` | `true` for non-sentinel `Temporal.PlainDateTime` instances. |
| `invalid` | `(): Temporal.PlainDateTime` | Returns the invalid sentinel instance. |

### Supported Form Binding Modes (All 5)

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-date-picker [control]="publishDateControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-date-picker formControlName="publishDate" />` or `<co-date-picker [formControl]="publishDateControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-date-picker [(ngModel)]="publishDate" name="publishDate" />` |
| 4 | Standalone `[(value)]` | `<co-date-picker [(value)]="publishDate" />` (or `[value]` + `(valueChange)`) |
| 5 | Signal Forms (`[formField]`) | `<co-date-picker [formField]="eventForm.when" />` |

**Thrown dev-mode error:** Combining incompatible modes on the same host element throws:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Provider Functions

- `provideTemporalDateAdapter(formats: MatDateFormats = TEMPORAL_DATE_FORMATS): Provider[]` — provided automatically by `CoDatePicker`; also exported for app-wide or test configuration (`TestBed.configureTestingModule({ providers: [provideTemporalDateAdapter()] })`).
- `CO_FORM_ERROR_MESSAGES` — optional DI token injected by `CoFormControlBase` for global validation message overrides (via `provideCoAngular({ formErrorMessages })`).

### CSS Custom Properties

| Token | Fallback / Source | Purpose |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Accent color (overridden by `[color]`). |
| `--co-text-secondary` | `#4a4a46` | Secondary text/icon color token in the form field stylesheet. |
| `--co-status-error` | `#c91d26` | Semantic error color (excluded from `[color]` overrides). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Material 3 error hover token. |
| `--mat-datepicker-calendar-date-selected-state-background-color` | set by `[color]` | Selected calendar day fill (propagated to overlay). |
| `--mat-datepicker-calendar-date-selected-state-text-color` | set by `[color]` | Contrasting selected day foreground. |
| `--mat-datepicker-calendar-date-in-range-state-background-color` | set by `[color]` | In-range highlight fill for `date:range`. |
| `--mat-datepicker-calendar-date-today-outline-color` | set by `[color]` | Outline ring for today's cell. |
| `--mat-form-field-outlined-focus-outline-color` / `--mat-form-field-outlined-focus-label-text-color` / `--mat-form-field-outlined-caret-color` | set by `[color]` | Focused outlined field styling. |

---

## Examples

### 1. Quick Start — Single Date, Range, and Time Modes

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDatePicker } from '@co-company/angular/forms';
import type { TemporalRangeValue } from '@co-company/angular';

@Component({
  selector: 'app-schedule-fields',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoDatePicker],
  template: `
    <co-date-picker
      label="Publish date"
      type="date:single"
      hint="Select a future release day."
      [disablePast]="true"
      [(value)]="publishDate"
    />

    <co-date-picker
      label="Campaign window"
      type="date:range"
      [namesRange]="{ start: 'Launch', end: 'Wrap-up' }"
      [(value)]="campaignWindow"
    />

    <co-date-picker
      label="Daily sync time"
      type="time"
      interval="30m"
      [(value)]="syncTime"
    />
  `,
})
export class ScheduleFieldsComponent {
  readonly publishDate = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(
    Temporal.PlainDateTime.from('2026-12-26T09:00:00'),
  );

  readonly campaignWindow = signal<Temporal.PlainDateTime | TemporalRangeValue | null>({
    start: Temporal.PlainDateTime.from('2026-12-26T00:00:00'),
    end: Temporal.PlainDateTime.from('2027-01-05T00:00:00'),
  });

  readonly syncTime = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(
    Temporal.PlainDateTime.from('2026-12-26T14:30:00'),
  );
}
```

### 2. All 5 Binding Modes with Reactive & Signal Forms

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoDatePicker } from '@co-company/angular/forms';
import type { TemporalRangeValue } from '@co-company/angular';

@Component({
  selector: 'app-date-picker-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoDatePicker],
  template: `
    <!-- 1. Direct [control] -->
    <co-date-picker
      label="Deadline ([control])"
      type="date:single"
      [control]="deadlineControl"
      [errorMessages]="{ required: 'Please choose a deadline.' }"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="bookingForm">
      <co-date-picker label="Check-in / Check-out" type="date:range" formControlName="stay" />
      <co-date-picker label="Arrival time" type="time" formControlName="arrival" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-date-picker label="Follow-up ([(ngModel)])" name="followUp" [(ngModel)]="followUp" />

    <!-- 4. Standalone [(value)] -->
    <co-date-picker label="Reminder ([(value)])" [(value)]="reminder" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-date-picker label="Kickoff ([formField])" type="date:single" [formField]="sf.kickoff" />
  `,
})
export class DatePickerModesComponent {
  readonly deadlineControl = new FormControl<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateTimeISO(),
    { validators: [Validators.required] },
  );

  readonly bookingForm = new FormGroup({
    stay: new FormControl<TemporalRangeValue | null>({
      start: Temporal.PlainDateTime.from('2026-12-26T00:00:00'),
      end: Temporal.PlainDateTime.from('2026-12-30T00:00:00'),
    }),
    arrival: new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-12-26T15:00:00'),
    ),
  });

  followUp: Temporal.PlainDateTime | null = Temporal.PlainDate.from('2027-01-10').toPlainDateTime();
  readonly reminder = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(null);

  readonly sfModel = signal({
    kickoff: Temporal.PlainDateTime.from('2027-01-15T10:00:00') as
      | Temporal.PlainDateTime
      | TemporalRangeValue
      | null,
  });
  readonly sf = form(this.sfModel);
}
```

### 3. Custom `provideTemporalDateAdapter` Formats & `[color]` Overlay Propagation

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTemporalDateAdapter, TEMPORAL_DATE_FORMATS } from '@co-company/angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-CO' },
    provideTemporalDateAdapter({
      ...TEMPORAL_DATE_FORMATS,
      display: {
        ...TEMPORAL_DATE_FORMATS.display,
        dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },
      },
    }),
  ],
};
```

```html
<!-- Custom accent propagates into both MatDatepicker calendar & MatTimepicker overlays -->
<co-date-picker
  label="Historical cutoff"
  type="date:single"
  icon="calendar_today"
  color="#0F766E"
  [disableFuture]="true"
  [(value)]="cutoff"
/>
```

### 4. SSR, Zoneless & Temporal Runtime Notes

- `CoDatePicker` expects the TC39 `Temporal` global (native or polyfilled at bootstrap) on both server and browser runtimes. Zero legacy JavaScript `Date` instances are created anywhere in `CoDatePicker` or `TemporalDateAdapter`.
- `syncTimepickerOverlayColor()` guards DOM queries with `this.isBrowser`, and `CoColorDirective` safely no-ops during SSR.
- With `ChangeDetectionStrategy.OnPush`, all programmatic updates through `AbstractControl` events and signal models propagate reliably in zoneless mode.
