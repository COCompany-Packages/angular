> **Language:** **English** | [Español](./chart-core.es.md) · [Package README](../../README.md)

# Chart Core (`chart.types` & `CoChartFrame`)

```ts
import {
  CoChartFrame,
  DEFAULT_CO_CHART_COLORS,
  computeNumericTicks,
  downsampleLTTB,
  formatChartXValue,
  resolveChartColor,
  toNumericX,
  type CoChartAxisConfig,
  type CoChartDatum,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoChartSeries,
  type CoChartTooltipItem,
  type CoDataTableColumn,
  type CoGaugeThreshold,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';
```

## Overview

The chart core module (`chart.types.ts` and `chart-frame.component.ts`) provides the shared TypeScript contracts, color palette helpers, TC39 `Temporal`-aware formatting utilities, Largest-Triangle-Three-Buckets (LTTB) downsampling, tick generation, and the accessible `CoChartFrame` container used across `@co-company/angular/components/charts`.

Use these exports when:

- Typing datasets, axes, legends, heatmaps, gauge thresholds, or data-table columns passed to built-in charts.
- Building custom SVG/Canvas chart components that should share the same card chrome, legend placement, loading/empty/error states, and smart auto-flipping pointer tooltip (`CoChartFrame`).
- Downsampling high-volume time-series streams before rendering (`downsampleLTTB`) or formatting `Temporal.Instant` / `Temporal.PlainDate` X values consistently (`formatChartXValue`, `toNumericX`).

> **Change detection, SSR & zoneless note:** `CoChartFrame` is `standalone: true` with `ChangeDetectionStrategy.OnPush` and Signal-based APIs (`input()`, `signal()`, `viewChild()`). Pointer/focus coordinate measurement (`getBoundingClientRect()`) runs exclusively inside browser event handlers (`pointermove`, `mousemove`, `focusin`), so it is safe for SSR hydration and zoneless Angular applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoChartDatum` | Interface | `@co-company/angular/components/charts` | Single data point within a chart series. |
| `CoChartSeries` | Interface | `@co-company/angular/components/charts` | Named data series shared across Line, Area, Bar, Pie, Scatter, and Sparkline charts. |
| `CoChartAxisConfig` | Interface | `@co-company/angular/components/charts` | Axis configuration shared across Cartesian charts. |
| `CoChartTooltipItem` | Interface | `@co-company/angular/components/charts` | Hover/focus tooltip descriptor rendered by `CoChartFrame`. |
| `CoChartLegendConfig` | Interface | `@co-company/angular/components/charts` | Legend visibility and position configuration. |
| `CoChartLegendEntry` | Interface | `@co-company/angular/components/charts` | Resolved legend entry (`name` + `color`) rendered by `CoChartFrame`. |
| `CoHeatmapCell` | Interface | `@co-company/angular/components/charts` | Single cell in a 2D heatmap (`CoHeatmapChart`). |
| `CoGaugeThreshold` | Interface | `@co-company/angular/components/charts` | Color threshold stop for `CoGaugeChart`. |
| `CoDataTableColumn` | Interface | `@co-company/angular/components/charts` | Column definition for `CoDataTable`. |
| `DEFAULT_CO_CHART_COLORS` | Const | `@co-company/angular/components/charts` | Accessible 6-color default palette backed by `--co-chart-color-1..6`. |
| `resolveChartColor` | Function | `@co-company/angular/components/charts` | Resolves a series or datum color from override, custom palette, or default palette. |
| `formatChartXValue` | Function | `@co-company/angular/components/charts` | Formats an X value, natively handling `Temporal.Instant` and `Temporal.PlainDate`. |
| `toNumericX` | Function | `@co-company/angular/components/charts` | Converts an X value into a numeric coordinate for time-series and scatter math. |
| `downsampleLTTB` | Function | `@co-company/angular/components/charts` | Largest-Triangle-Three-Buckets (LTTB) downsampling for high-volume series. |
| `computeNumericTicks` | Function | `@co-company/angular/components/charts` | Generates evenly spaced numeric ticks between `min` and `max`. |
| `CoChartFrame` | Class (`@Component`) | `@co-company/angular/components/charts` | Shared accessible chart container (`co-chart-frame`). |

---

### Interfaces

#### `CoChartDatum`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | No | Explicit display label (takes precedence over `x` in `formatChartXValue`). |
| `x` | `number \| string \| Temporal.Instant \| Temporal.PlainDate` | No | Horizontal coordinate or temporal value. |
| `y` | `number` | Yes | Numeric Y value (or slice/bar magnitude). |
| `color` | `string` | No | Optional per-point color override (used by `CoBarChart`, `CoPieChart`, `CoScatterChart`). |
| `meta` | `Readonly<Record<string, unknown>>` | No | Arbitrary read-only metadata attached to the point. |

#### `CoChartSeries`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | No | Optional stable identifier (used as `@for` track key in `CoLineChart` / `CoAreaChart`). |
| `name` | `string` | Yes | Display name shown in legends, tooltips, and ARIA labels. |
| `data` | `readonly CoChartDatum[]` | Yes | Ordered array of data points. |
| `color` | `string` | No | Optional CSS color override for the series. |

#### `CoChartAxisConfig`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | No | Axis label text. *(Declared in the shared interface; currently not rendered as an SVG axis title by the built-in chart components.)* |
| `min` | `number` | No | Explicit minimum axis bound. |
| `max` | `number` | No | Explicit maximum axis bound. |
| `tickCount` | `number` | No | Desired number of ticks (charts default to `4`). |
| `grid` | `boolean` | No | Controls gridline visibility (`false` hides gridlines in `CoLineChart`, `CoAreaChart`, `CoBarChart`). |
| `format` | `(value: number \| string) => string` | No | Optional tick value formatter. |

#### `CoChartTooltipItem`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `seriesName` | `string` | Yes | Series or row name shown in bold. |
| `label` | `string` | Yes | Formatted X/category label followed by `:`. |
| `value` | `number` | Yes | Numeric value displayed with `tabular-nums`. |
| `color` | `string` | Yes | Swatch background color inside the tooltip. |
| `x` | `number \| string` | No | Optional X reference value. |

#### `CoChartLegendConfig`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | No | Whether to display the legend (hidden only when explicitly `false`). |
| `position` | `'top' \| 'bottom'` | No | Legend placement relative to the chart canvas. |

#### `CoChartLegendEntry`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Legend label (also used as the `@for` track key). |
| `color` | `string` | Yes | CSS color rendered inside the 10×10px swatch. |

#### `CoHeatmapCell`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `x` | `string` | Yes | Column category label. |
| `y` | `string` | Yes | Row category label. |
| `value` | `number` | Yes | Numeric intensity value for the cell. |

#### `CoGaugeThreshold`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `number` | Yes | Lower-bound threshold; applied when the clamped gauge value is `>= value`. |
| `color` | `string` | Yes | CSS color applied to the gauge arc when this stop is active. |

#### `CoDataTableColumn<TRow = Record<string, unknown>>`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Property key read from each row object. |
| `label` | `string` | Yes | Header column label. |
| `sortable` | `boolean` | No | Enables sorting when not `false` (default behavior: sortable). |
| `align` | `'left' \| 'center' \| 'right'` | No | Horizontal text alignment for both `<th>` and `<td>` (defaults to `'left'`). |
| `format` | `(value: unknown, row: TRow) => string` | No | Custom cell formatter used for both display and client-side search matching. |

---

### Constants

#### `DEFAULT_CO_CHART_COLORS`

```ts
export const DEFAULT_CO_CHART_COLORS: readonly string[] = [
  'var(--co-chart-color-1, #1652cc)',
  'var(--co-chart-color-2, #5b93ff)',
  'var(--co-chart-color-3, #1d1d1b)',
  'var(--co-chart-color-4, #0284c7)',
  'var(--co-chart-color-5, #b45309)',
  'var(--co-chart-color-6, #c91d26)',
];
```

---

### Functions

#### `resolveChartColor`

```ts
function resolveChartColor(
  index: number,
  seriesColor?: string,
  customColors?: readonly string[] | null,
): string
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | `number` | — | Zero-based series or datum index (wrapped via modulo `palette.length`). |
| `seriesColor` | `string` | `undefined` | Explicit color override; returned immediately if truthy. |
| `customColors` | `readonly string[] \| null` | `undefined` | Custom palette; used when non-empty, otherwise falls back to `DEFAULT_CO_CHART_COLORS`. |

**Returns:** `string` — resolved CSS color string. **Throws:** Never.

#### `formatChartXValue`

```ts
function formatChartXValue(
  x: CoChartDatum['x'],
  fallbackLabel?: string,
  index?: number,
): string
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `CoChartDatum['x']` | — | Input X coordinate (`number \| string \| Temporal.Instant \| Temporal.PlainDate \| undefined`). |
| `fallbackLabel` | `string` | `undefined` | Returned immediately if truthy. |
| `index` | `number` | `0` | Fallback index used as `String(index + 1)` when `x` is `undefined` or unsupported. |

**Formatting behavior:**
- `fallbackLabel` present → returns `fallbackLabel`.
- `x === undefined` → returns `String(index + 1)`.
- `string` or `number` → returns `String(x)`.
- `Temporal.Instant` → converts via `x.toZonedDateTimeISO('UTC')` and formats as `HH:mm` (24-hour UTC, zero-padded).
- `Temporal.PlainDate` → returns `x.toString()` (`YYYY-MM-DD`).

**Returns:** `string`. **Throws:** Never.

#### `toNumericX`

```ts
function toNumericX(x: CoChartDatum['x'], index: number): number
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `CoChartDatum['x']` | — | Value to convert to a finite number. |
| `index` | `number` | — | Fallback numeric position for strings, `undefined`, or non-finite numbers. |

**Conversion behavior:**
- Finite `number` → returns `x`.
- `Temporal.Instant` → returns `x.epochMilliseconds`.
- `Temporal.PlainDate` → returns `x.toZonedDateTime('UTC').epochMilliseconds`.
- Otherwise → returns `index`.

**Returns:** `number`. **Throws:** Never.

#### `downsampleLTTB`

```ts
function downsampleLTTB<T extends { readonly y: number; readonly x?: CoChartDatum['x'] }>(
  points: readonly T[],
  threshold: number,
): readonly T[]
```

Largest-Triangle-Three-Buckets downsampling preserves visual shape, peaks, and troughs while capping the number of rendered SVG nodes. Uses `toNumericX` internally so `Temporal.Instant` and `Temporal.PlainDate` series downsample accurately.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `points` | `readonly T[]` | — | Source data points. |
| `threshold` | `number` | — | Target maximum point count. Returns `points` unchanged if `threshold < 3` or `points.length <= threshold`. |

**Returns:** `readonly T[]` — always retains the first and last point when downsampling runs. **Throws:** Never.

#### `computeNumericTicks`

```ts
function computeNumericTicks(min: number, max: number, count?: number): readonly number[]
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `min` | `number` | — | Lower tick bound. |
| `max` | `number` | — | Upper tick bound. If `max <= min`, returns `[min, min + 1]`. |
| `count` | `number` | `4` | Desired tick count (clamped to a minimum of `2`). |

**Returns:** `readonly number[]` — evenly spaced ticks rounded to 2 decimal places (`toFixed(2)`). **Throws:** Never.

---

### Component: `CoChartFrame`

| Property | Value |
| --- | --- |
| Selector | `co-chart-frame` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Host Bindings | `'[attr.title]': 'null'` (suppresses native browser tooltip) |
| Host Display | `display: block; width: 100%; height: 100%;` |

#### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Visible card `<figcaption>` title and fallback `aria-label`. |
| `subtitle` | `string` | `''` | Secondary description displayed under the title. |
| `ariaLabel` | `string` | `''` | Accessible label for `<figure role="figure">`; falls back to `title()` or `'Chart'`. |
| `loading` | `boolean` | `false` | Displays loading spinner state and sets `aria-busy="true"`. Highest state priority. |
| `empty` | `boolean` | `false` | Displays empty message state when `loading` is `false` and `error` is null/empty. |
| `error` | `string \| null` | `null` | Displays error alert (`role="alert"`) when `loading` is `false`. |
| `loadingMessage` | `string` | `'Loading chart data…'` | Text shown next to the loading spinner. |
| `emptyMessage` | `string` | `'No data available.'` | Text shown in the empty state panel. |
| `legend` | `readonly CoChartLegendEntry[]` | `[]` | Swatch/name entries rendered in the header or footer legend. |
| `showLegend` | `boolean` | `true` | Toggles legend visibility. |
| `legendPosition` | `'top' \| 'bottom'` | `'top'` | Places legend in `<header>` (`'top'`) or below the canvas (`'bottom'`). |
| `tooltipEnabled` | `boolean` | `true` | Enables floating tooltip rendering when `activeTooltip` is non-null. |
| `activeTooltip` | `CoChartTooltipItem \| null` | `null` | Active hover/focus tooltip data displayed at the smart-clamped pointer coordinates. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color applied as local `--co-accent` and derived tokens on the frame host. |

> **State & legend rendering details:** State precedence is `loading` → `error` → `empty` → chart canvas (`<ng-content />`). A `'bottom'` legend is hidden during `loading`, `error`, and `empty` states; a `'top'` legend in `<header>` stays visible whenever `showLegend() && legend().length > 0`.

> **Smart tooltip positioning:** Tooltip coordinates clamp to `[8, width - 8]` horizontally and `[22, height - 22]` vertically. When `width - clampedX < 185` and `clampedX > width * 0.42`, `.co-chart-tooltip--left` is applied so the tooltip flips to the left of the pointer instead of overflowing.

#### Outputs & Public Methods

`CoChartFrame` declares no outputs and no public methods.

#### Projected Content Slots (`ng-content`)

| Selector | Wrapper Element | Rendering Condition |
| --- | --- | --- |
| *(default)* | `<div class="co-chart-canvas">` | Rendered only when `!loading() && !error() && !empty()`. |

#### CSS Custom Properties

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Usage |
| --- | --- | --- | --- |
| `--co-chart-color-1` | `var(--co-accent)` | `#1652cc` | Default series color 1 (`DEFAULT_CO_CHART_COLORS[0]`). |
| `--co-chart-color-2` | `color-mix(in srgb, var(--co-accent) 62%, light-dark(#ffffff, #e2e8f0))` | `#5b93ff` | Default series color 2. |
| `--co-chart-color-3` | `light-dark(#1d1d1b, #e2e2dd)` | `#1d1d1b` | Default series color 3. |
| `--co-chart-color-4` | `color-mix(in srgb, var(--co-accent) 45%, #06b6d4)` | `#0284c7` | Default series color 4. |
| `--co-chart-color-5` | `light-dark(#b45309, #fbbf24)` | `#b45309` | Default series color 5. |
| `--co-chart-color-6` | `light-dark(#c91d26, #ff8389)` | `#c91d26` | Default series color 6. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Card background. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f3f5` (state) / `#2f2f2b` (tooltip) | Loading/empty panel and tooltip background. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` (card) / `#f6f6f6` (tooltip) | Title and tooltip text. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` (card) / `#ccccc7` (tooltip) | Subtitle, legend, state text, and tooltip label. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Card outer border. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#cbd2d9` (spinner) / `#6c6c66` (tooltip) | Spinner ring and tooltip border. |
| `--co-status-error` / `--co-status-error-bg` | See `tokens.css` | `#dc2626` / `#fee2e2` | Error state text and background. |
| `--co-accent` | `light-dark(#1652cc, #5b93ff)` | `#1652cc` | Spinner active border arc. |
| `--co-radius-lg` / `--co-radius-md` | `10px` / `6px` | `12px` / `8px` (state) or `6px` (tooltip) | Card, state box, and tooltip corner radii. |
| `--co-space-2` / `--co-space-3` / `--co-space-4` | `0.5rem` / `0.75rem` / `1rem` | Same | Card padding and flex gaps. |
| `--co-shadow-md` | `0 8px 24px rgba(29, 29, 27, 0.14)` | `0 8px 24px rgba(0, 0, 0, 0.28)` | Tooltip drop shadow. |
| `--co-font-sans` | `'Poppins', system-ui, ...` | `system-ui, sans-serif` | Card and tooltip font family. |

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Wrapping a Custom SVG Visualization in `CoChartFrame`

```ts
import { Component, signal } from '@angular/core';
import {
  CoChartFrame,
  resolveChartColor,
  type CoChartLegendEntry,
  type CoChartTooltipItem,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-custom-target-frame',
  standalone: true,
  imports: [CoChartFrame],
  template: `
    <co-chart-frame
      title="SLA Attainment"
      subtitle="Rolling 24-hour target windows"
      [legend]="legend"
      [activeTooltip]="activeTooltip()"
    >
      <svg viewBox="0 0 320 100" role="img" aria-label="SLA attainment bars">
        @for (bar of bars; track bar.label; let i = $index) {
          <rect
            [attr.x]="16 + i * 74"
            [attr.y]="90 - bar.value * 0.8"
            width="54"
            [attr.height]="bar.value * 0.8"
            [attr.fill]="bar.color"
            rx="4"
            tabindex="0"
            (mouseenter)="activeTooltip.set({ seriesName: 'SLA', label: bar.label, value: bar.value, color: bar.color })"
            (focus)="activeTooltip.set({ seriesName: 'SLA', label: bar.label, value: bar.value, color: bar.color })"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
        }
      </svg>
    </co-chart-frame>
  `,
})
export class CustomTargetFrameComponent {
  readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  readonly bars = [
    { label: 'Auth', value: 99.8, color: resolveChartColor(0) },
    { label: 'API', value: 97.4, color: resolveChartColor(1) },
    { label: 'Search', value: 95.1, color: resolveChartColor(2) },
    { label: 'Billing', value: 99.2, color: resolveChartColor(3) },
  ];

  readonly legend: readonly CoChartLegendEntry[] = this.bars.map((b) => ({
    name: b.label,
    color: b.color,
  }));
}
```

### 2. High-Volume Downsampling & TC39 `Temporal` Formatting

```ts
import {
  computeNumericTicks,
  downsampleLTTB,
  formatChartXValue,
  type CoChartDatum,
} from '@co-company/angular/components/charts';

// Generate 1,200 1-minute telemetry points using TC39 Temporal (never legacy Date)
const startInstant = Temporal.Instant.from('2026-12-31T00:00:00Z');
const rawTelemetry: readonly CoChartDatum[] = Array.from({ length: 1200 }, (_, minute) => ({
  x: startInstant.add({ minutes: minute }),
  y: Math.round(45 + 25 * Math.sin(minute / 30) + (minute % 90 === 0 ? 35 : 0)),
}));

// Reduce to 120 representative points while keeping peaks and troughs intact
const sampled = downsampleLTTB(rawTelemetry, 120);

const firstLabel = formatChartXValue(sampled[0].x, sampled[0].label, 0); // e.g. '00:00'
const yTicks = computeNumericTicks(0, 110, 5); // [0, 27.5, 55, 82.5, 110]

console.log({ original: rawTelemetry.length, sampled: sampled.length, firstLabel, yTicks });
```

### 3. Loading, Empty, Error States & Custom `[color]` Theming

```ts
import { Component, signal } from '@angular/core';
import { CoChartFrame } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-frame-states-demo',
  standalone: true,
  imports: [CoChartFrame],
  template: `
    <co-chart-frame
      title="Regional Latency"
      [loading]="isLoading()"
      loadingMessage="Fetching edge telemetry…"
      [error]="errorMessage()"
      [empty]="!isLoading() && !errorMessage()"
      emptyMessage="No metrics recorded for the selected window."
      legendPosition="bottom"
      color="#0f766e"
    >
      <p>Chart content renders once loading clears and data arrives.</p>
    </co-chart-frame>
  `,
})
export class FrameStatesDemoComponent {
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>('Telemetry endpoint timed out (504).');
}
```
