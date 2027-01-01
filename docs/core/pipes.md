> **Language:** **English** | [Español](./pipes.es.md) · [Package README](../../README.md)

# Pipes (`@co-company/angular/pipes`)

Standalone, pure Angular pipes backed by `@co-company/utils` for formatting byte sizes, durations, and TC39 **Temporal API** dates/times directly in templates—with zero legacy `Date` usage.

```ts
import {
  CoBytesPipe,
  CoDurationPipe,
  CoDateTimePipe,
} from '@co-company/angular/pipes';
```

## Overview & When to Use

Import these pipes directly into any standalone component, directive, or module `imports` array when you need consistent, SSR-safe, and zoneless-friendly display formatting in Angular templates:

- **`CoBytesPipe` (`coBytes`)** — Human-readable binary storage sizes (`B`, `KB`, `MB`, `GB`, `TB`, `PB`). Ideal for upload previews, attachment lists, and storage quotas.
- **`CoDurationPipe` (`coDuration`)** — Compact `MM:SS`, `HH:MM:SS`, or calendar-unit durations from seconds or `Temporal.Duration`. Ideal for audio/video players, call logs, and background job elapsed times.
- **`CoDateTimePipe` (`coDateTime`)** — Locale- and time-zone-aware formatting via `Intl.DateTimeFormat` for `Temporal.Instant`, `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`, ISO-8601 strings, epoch milliseconds (`number`), and epoch nanoseconds (`bigint`).

> **Note on `Date`:** Neither `@co-company/angular/pipes` nor `@co-company/utils` accepts legacy JavaScript `Date` objects. Always pass TC39 `Temporal` instances, ISO strings, or epoch timestamps.

## API Reference

### Exported Symbols

| Symbol | Kind | Template Name | Standalone | Pure | Underlying Helper (`@co-company/utils`) |
| --- | --- | --- | --- | --- | --- |
| `CoBytesPipe` | `class` (`PipeTransform`) | `coBytes` | Yes | Yes (default) | `formatBytes(value, decimals)` |
| `CoDurationPipe` | `class` (`PipeTransform`) | `coDuration` | Yes | Yes (default) | `formatDuration(input)` |
| `CoDateTimePipe` | `class` (`PipeTransform`) | `coDateTime` | Yes | Yes (default) | `formatDateTime(value, options)` |

> These pipes declare no selectors, `input()` / `model()` / `output()` bindings, projected `ng-content` slots, DI tokens, provider functions, or `--co-*` CSS custom properties.

### `CoBytesPipe` (`coBytes`)

```ts
transform(value: number | null | undefined, decimals = 1): string
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number \| null \| undefined` | — | Byte count to format using base-1024 units (`B`, `KB`, `MB`, `GB`, `TB`, `PB`). |
| `decimals` | `number` | `1` | Number of fractional digits to display. Normalized to a finite non-negative integer; non-finite values fall back to `1`, and negative values clamp to `0`. |

**Return value & behavior:**
- Returns `string`.
- Returns `'0 B'` when `value` is `null`, `undefined`, non-finite (`NaN`, `±Infinity`), or `<= 0`.
- Integer values below `1024` bytes (`exponent === 0 && Number.isInteger(value)`) are always formatted with `0` decimal places (e.g., `512` → `'512 B'`, regardless of `decimals`).
- Values ≥ `1024^5` clamp to `PB`.
- **Errors thrown:** None.

### `CoDurationPipe` (`coDuration`)

```ts
transform(input: number | Temporal.Duration | null | undefined): string
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `input` | `number \| Temporal.Duration \| null \| undefined` | — | Duration in seconds (numeric) or a `Temporal.Duration` instance. |

**Return value & behavior:**
- Returns `string`.
- Returns `'00:00'` when `input` is `null`, `undefined`, a non-finite or negative `number`, or a negative `Temporal.Duration` (`input.sign < 0`).
- Floors fractional seconds (`Math.floor`).
- Sub-day durations format as `MM:SS` (when under 1 hour) or `HH:MM:SS` (1 hour or more), zero-padded to at least 2 digits per component.
- When a `Temporal.Duration` has non-zero `years`, `months`, or `weeks`, it emits space-separated calendar tokens (`<y>y`, `<mo>mo`, `<w>w`, `<d>d`) followed by the remaining sub-day `MM:SS` or `HH:MM:SS` clock value (omitting `00:00` if there are already calendar tokens and no sub-day remainder).
- **Errors thrown:** None for normal inputs. Note that `Temporal.Duration.total({ unit: 'seconds' })` is only called on the sub-day portion (`hours`–`nanoseconds`) or durations without `years`/`months`/`weeks`; passing a duration with `days` only succeeds without a `relativeTo` option.

### `CoDateTimePipe` (`coDateTime`)

```ts
transform(
  value: InstantInput | Temporal.PlainDate | Temporal.PlainDateTime | null | undefined,
  includeTime = true,
  locale = 'en-US',
  timeZone?: string,
): string
```

Where `InstantInput` (re-exported by `@co-company/utils`) is:

```ts
type InstantInput =
  | Temporal.Instant
  | Temporal.ZonedDateTime
  | string
  | number
  | bigint;
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `InstantInput \| Temporal.PlainDate \| Temporal.PlainDateTime \| null \| undefined` | — | Temporal value, ISO-8601 string, epoch milliseconds (`number`), or epoch nanoseconds (`bigint`). |
| `includeTime` | `boolean` | `true` | Includes 2-digit hour and minute when `true`; date only (`year: 'numeric'`, `month: 'short'`, `day: '2-digit'`) when `false`. Ignored for `Temporal.PlainDate`. |
| `locale` | `string` | `'en-US'` | BCP 47 locale tag passed to `Intl.DateTimeFormat` (e.g., `'en-US'`, `'es-CO'`, `'es-ES'`). |
| `timeZone` | `string \| undefined` | `undefined` (uses `value.timeZoneId` for `ZonedDateTime`, otherwise `Temporal.Now.timeZoneId()`) | Optional IANA time zone identifier (e.g., `'America/Bogota'`, `'UTC'`). Empty strings are omitted and fall back to the default resolution. Ignored for `Temporal.PlainDate` and `Temporal.PlainDateTime`. |

**Return value & behavior:**
- Returns `string`.
- Returns `'—'` (the `formatDateTime` default fallback; not configurable via pipe arguments) when `value` is `null`, `undefined`, or `''`.
- Formats `Temporal.PlainDate` without time or time zone.
- Formats `Temporal.PlainDateTime` with optional hour/minute and no time zone shift.
- Converts `InstantInput` values via `toInstant()` and formats in the resolved `timeZone`.
- **Errors thrown:** None. Conversion or `Intl.DateTimeFormat` errors (such as malformed ISO strings or invalid IANA time zone names) are caught internally inside `formatDateTime()` and return `'—'`.

## Examples

### 1. Quick Start — Recording Summary Template

```ts
import { Component } from '@angular/core';
import {
  CoBytesPipe,
  CoDateTimePipe,
  CoDurationPipe,
} from '@co-company/angular/pipes';

@Component({
  selector: 'app-recording-summary',
  standalone: true,
  imports: [CoBytesPipe, CoDurationPipe, CoDateTimePipe],
  template: `
    <dl>
      <dt>File size</dt>
      <dd>{{ fileSizeBytes | coBytes:2 }}</dd>

      <dt>Length (seconds)</dt>
      <dd>{{ durationSeconds | coDuration }}</dd>

      <dt>Length (Temporal.Duration)</dt>
      <dd>{{ retentionWindow | coDuration }}</dd>

      <dt>Uploaded (Bogota)</dt>
      <dd>{{ uploadedAt | coDateTime:true:'en-US':'America/Bogota' }}</dd>

      <dt>Release date</dt>
      <dd>{{ releaseDate | coDateTime:false:'en-GB' }}</dd>
    </dl>
  `,
})
export class RecordingSummaryComponent {
  readonly fileSizeBytes = 18_450_320; // "17.60 MB"
  readonly durationSeconds = 3745; // "01:02:25"
  readonly retentionWindow = Temporal.Duration.from({ months: 3, days: 5 }); // "3mo 5d"
  readonly uploadedAt = Temporal.Instant.from('2026-05-14T18:30:00Z');
  readonly releaseDate = Temporal.PlainDate.from('2026-06-01');
}
```

### 2. Handling Nullable, Invalid, and Edge-Case Values

Because all three pipes handle `null`, `undefined`, negative numbers, and malformed inputs gracefully without throwing, you can bind directly to optional signal values or API DTO fields:

```ts
import { Component, signal } from '@angular/core';
import {
  CoBytesPipe,
  CoDateTimePipe,
  CoDurationPipe,
} from '@co-company/angular/pipes';

interface UploadAuditRow {
  readonly name: string;
  readonly bytes: number | null;
  readonly elapsedSeconds: number | null;
  readonly finishedAt: string | null;
}

@Component({
  selector: 'app-upload-audit',
  standalone: true,
  imports: [CoBytesPipe, CoDurationPipe, CoDateTimePipe],
  template: `
    <table>
      <tbody>
        @for (row of rows(); track row.name) {
          <tr>
            <td>{{ row.name }}</td>
            <td>{{ row.bytes | coBytes }}</td>
            <td>{{ row.elapsedSeconds | coDuration }}</td>
            <td>{{ row.finishedAt | coDateTime:true:userLocale():'UTC' }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UploadAuditComponent {
  readonly userLocale = signal('en-US');

  readonly rows = signal<readonly UploadAuditRow[]>([
    {
      name: 'invoice-2026-05.pdf',
      bytes: 512, // "512 B" (integer byte counts always use 0 decimals)
      elapsedSeconds: 42.9, // "00:42" (floored to whole seconds)
      finishedAt: Temporal.Now.instant().toString(),
    },
    {
      name: 'pending-export.zip',
      bytes: null, // "0 B"
      elapsedSeconds: -5, // "00:00"
      finishedAt: null, // "—"
    },
    {
      name: 'corrupted-metadata.bin',
      bytes: 0, // "0 B"
      elapsedSeconds: Number.NaN, // "00:00"
      finishedAt: 'not-an-iso-string', // "—" (no runtime error thrown)
    },
  ]);
}
```

### 3. Multi-Time-Zone Scheduling & Epoch Formats

`CoDateTimePipe` supports `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, epoch milliseconds, and `bigint` epoch nanoseconds alongside ISO strings:

```ts
import { Component, signal } from '@angular/core';
import { CoDateTimePipe } from '@co-company/angular/pipes';

@Component({
  selector: 'app-deployment-window',
  standalone: true,
  imports: [CoDateTimePipe],
  template: `
    <ul>
      <li>Event (explicit zone): {{ zonedStart | coDateTime:true:'en-US' }}</li>
      <li>Same instant in UTC: {{ zonedStart | coDateTime:true:'en-US':'UTC' }}</li>
      <li>From epoch ms: {{ epochMs | coDateTime:true:'en-US':'America/New_York' }}</li>
      <li>From epoch ns: {{ epochNs | coDateTime:true:'en-US':'Europe/Madrid' }}</li>
      <li>Local wall-clock date/time: {{ maintenanceSlot | coDateTime:true:'en-US' }}</li>
    </ul>
  `,
})
export class DeploymentWindowComponent {
  readonly zonedStart = Temporal.ZonedDateTime.from(
    '2026-11-02T09:00:00-05:00[America/Bogota]',
  );
  readonly epochMs = this.zonedStart.epochMilliseconds;
  readonly epochNs = this.zonedStart.epochNanoseconds;
  readonly maintenanceSlot = Temporal.PlainDateTime.from('2026-11-03T02:30:00');
  readonly compact = signal(false);
}
```

### 4. Composing with Signals and SSR / Zoneless Applications

Because `CoBytesPipe`, `CoDurationPipe`, and `CoDateTimePipe` are pure and stateless:

- **Zoneless change detection:** Pass Angular signals (`sizeBytes()`, `elapsed()`, `updatedAt()`) directly into the pipe expressions; Angular re-evaluates the pure pipe only when an argument reference or primitive value changes.
- **SSR hydration consistency:** Pass an explicit `locale` and `timeZone` to `coDateTime` (for example, `'en-US'` and `'UTC'`) when rendering on both server and client so server HTML matches client hydration regardless of the host OS time zone.
- **Direct reuse in TypeScript:** When formatting outside templates (such as CSV exports or toast messages), import `formatBytes`, `formatDuration`, and `formatDateTime` directly from `@co-company/utils` instead of instantiating the pipe classes.

```ts
import { Component, computed, signal } from '@angular/core';
import { CoBytesPipe, CoDateTimePipe } from '@co-company/angular/pipes';
import { formatBytes } from '@co-company/utils';

@Component({
  selector: 'app-storage-quota',
  standalone: true,
  imports: [CoBytesPipe, CoDateTimePipe],
  template: `
    <p [attr.aria-label]="quotaSummary()">
      Used {{ usedBytes() | coBytes:1 }} of {{ limitBytes() | coBytes:0 }}
      — synced {{ syncedAt() | coDateTime:true:'en-US':'UTC' }}
    </p>
  `,
})
export class StorageQuotaComponent {
  readonly usedBytes = signal(3_221_225_472); // "3.0 GB"
  readonly limitBytes = signal(10_737_418_240); // "10 GB"
  readonly syncedAt = signal(Temporal.Now.instant());

  // Use @co-company/utils directly for computed strings outside the template
  readonly quotaSummary = computed(
    () => `Used ${formatBytes(this.usedBytes(), 1)} of ${formatBytes(this.limitBytes(), 0)}`,
  );
}
```
