> **Language:** **English** | [Español](./analytics-charts.es.md) · [Package README](../../README.md)

# Analytics Charts & Data Widgets

```ts
import {
  CoDataTable,
  CoGaugeChart,
  CoHeatmapChart,
  CoHistogramChart,
  CoKpiCard,
  CoScatterChart,
  CoSparkline,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
  type CoDataTableColumn,
  type CoGaugeThreshold,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';
```

## Overview

`analytics-charts.component.ts` exports seven standalone, zero-Material analytics and dashboard components built with Angular Signals and `ChangeDetectionStrategy.OnPush`:

- **`CoHeatmapChart`** (`co-heatmap-chart`): 2D categorical matrix with opacity-scaled cells.
- **`CoHistogramChart`** (`co-histogram-chart`): Equal-width frequency histogram binning raw numeric observations.
- **`CoScatterChart`** (`co-scatter-chart`): Multi-series numeric or TC39 `Temporal` scatter plot.
- **`CoGaugeChart`** (`co-gauge-chart`): Semicircular accessible meter (`role="meter"`) with threshold color stops.
- **`CoSparkline`** (`co-sparkline`): Compact inline trend chart with smart floating tooltip for KPI cards and tables.
- **`CoKpiCard`** (`co-kpi-card`): Metric card with trend delta badge, optional embedded `CoSparkline`, and loading/error states.
- **`CoDataTable<TRow>`** (`co-data-table`): Lightweight accessible table with sortable columns (`aria-sort`), client-side search filter, pagination, and shared loading/empty/error states.

> **Change detection, SSR & zoneless note:** All seven components are `standalone: true`, `ChangeDetectionStrategy.OnPush`, and use `CoColorDirective` (`inputs: ['color']`). Pointer/focus tooltip positioning in `CoSparkline` runs only inside event handlers, so every component is safe for SSR and zoneless Angular applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Selector | Wraps `CoChartFrame` | Description |
| --- | --- | --- | --- | --- |
| `CoHeatmapChart` | Class (`@Component`) | `co-heatmap-chart` | Yes | 2D intensity heatmap with keyboard-focusable cells. |
| `CoHistogramChart` | Class (`@Component`) | `co-histogram-chart` | Yes | Frequency distribution histogram with configurable bin count. |
| `CoScatterChart` | Class (`@Component`) | `co-scatter-chart` | Yes | Multi-series scatter plot supporting numeric & `Temporal` X coordinates. |
| `CoGaugeChart` | Class (`@Component`) | `co-gauge-chart` | Yes | Semicircular gauge meter (`role="meter"`) with threshold colors. |
| `CoSparkline` | Class (`@Component`) | `co-sparkline` | No | Inline SVG sparkline with hover/focus tooltip and optional area fill. |
| `CoKpiCard` | Class (`@Component`) | `co-kpi-card` | No | KPI summary card with delta badge and optional sparkline. |
| `CoDataTable` | Class (`@Component`, generic `<TRow>`) | `co-data-table` | Yes | Sortable, searchable, paginated accessible data table. |

All seven components set `standalone: true`, `changeDetection: ChangeDetectionStrategy.OnPush`, and `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`. Every component except `CoSparkline` and `CoKpiCard` also sets `host: { '[attr.title]': 'null' }`.

---

### `CoHeatmapChart` (`co-heatmap-chart`)

Dynamic SVG `viewBox` width is `80 + uniqueXs.length * cellW + 12` (where `cellW = Math.max(24, Math.floor(520 / Math.max(1, uniqueXs.length)))`) and height is `12 + uniqueYs.length * 30 + 28`. Cell `fill-opacity` scales linearly from `0.15` (min) to `1.00` (max). Legend is hardcoded hidden.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `cells` | `readonly CoHeatmapCell[]` | `[]` | Array of `{ x, y, value }` cells. |
| `title` | `string` | `''` | Card title. |
| `subtitle` | `string` | `''` | Card subtitle. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()` or `'Heatmap chart'`. |
| `baseColor` | `string` | `'var(--co-accent, #1652cc)'` | Base fill color modulated by opacity. Automatically reacts to `[color]` via `--co-accent` when left at default. |
| `tooltip` | `boolean` | `true` | Enables/disables floating tooltip. |
| `loading` | `boolean` | `false` | Shows loading state. |
| `empty` | `boolean` | `false` | Forces empty state (also empty when `cells().length === 0`). |
| `error` | `string \| null` | `null` | Shows error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Local `--co-accent` override. |

---

### `CoHistogramChart` (`co-histogram-chart`)

Fixed SVG `viewBox="0 0 640 260"`. Filters input values with `Number.isFinite(v)` and distributes them across equal-width buckets. Legend is hardcoded hidden; tooltip `seriesName` is `'Frequency'`.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | `readonly number[]` | `[]` | Raw numeric observations to bin. |
| `binCount` | `number` | `8` | Number of histogram buckets (clamped to `[2, 24]`). |
| `title` | `string` | `''` | Card title. |
| `subtitle` | `string` | `''` | Card subtitle. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()` or `'Histogram chart'`. |
| `tooltip` | `boolean` | `true` | Enables/disables floating tooltip. |
| `loading` | `boolean` | `false` | Shows loading state. |
| `empty` | `boolean` | `false` | Forces empty state (also empty when `values().length === 0`). |
| `error` | `string \| null` | `null` | Shows error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Resolves bar fill via `colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`. |

---

### `CoScatterChart` (`co-scatter-chart`)

Fixed SVG `viewBox="0 0 640 280"`. Converts X values with `toNumericX(d.x, idx)` so numbers, `Temporal.Instant`, and `Temporal.PlainDate` plot on a continuous numeric scale. Supports per-point `datum.color ?? seriesColor`. Tooltip label displays ``x=${pt.rawX}``.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series of points to plot. |
| `title` | `string` | `''` | Card title. |
| `subtitle` | `string` | `''` | Card subtitle. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()` or `'Scatter chart'`. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Configures `min`, `max`, and `tickCount` (default `4`). *(Tick labels render raw numeric values; `format` and `label` are not applied in the current template.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Configures `min`, `max`, and `tickCount` (default `4`). *(Horizontal gridlines are always drawn for Y ticks.)* |
| `colors` | `readonly string[] \| null` | `null` | Custom color palette. |
| `tooltip` | `boolean` | `true` | Enables/disables floating tooltip. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Legend visibility and placement. |
| `loading` | `boolean` | `false` | Shows loading state. |
| `empty` | `boolean` | `false` | Forces empty state (also empty when all series have `data.length === 0`). |
| `error` | `string \| null` | `null` | Shows error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Local `--co-accent` override (`--co-chart-color-1`). |

---

### `CoGaugeChart` (`co-gauge-chart`)

Semicircular SVG (`viewBox="0 0 220 132"`, arc length `Math.PI * 86`) wrapped in `role="meter"` with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`. Legend and tooltips are hardcoded disabled.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Current gauge value (clamped to `[min, max]`). |
| `min` | `number` | `0` | Minimum scale bound. |
| `max` | `number` | `100` | Maximum scale bound. |
| `unit` | `string` | `'%'` | Unit suffix concatenated right after the displayed value. |
| `thresholds` | `readonly CoGaugeThreshold[]` | `[]` | Color stops sorted ascending; picks the highest stop where `clampedValue >= stop.value`. |
| `title` | `string` | `''` | Card title. |
| `subtitle` | `string` | `''` | Card subtitle. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()`, `'Gauge chart'` (frame), or `'Gauge'` (meter). |
| `loading` | `boolean` | `false` | Shows loading state. |
| `empty` | `boolean` | `false` | Shows empty state. |
| `error` | `string \| null` | `null` | Shows error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Base arc color before threshold matching (`colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`). |

---

### `CoSparkline` (`co-sparkline`)

Standalone inline trend sparkline (`display: inline-block; width: 100%;`). Includes keyboard-focusable hit targets (`r="6"`) on every point and its own smart auto-flipping floating tooltip (flips left when `rect.width - relX < 84 && relX > rect.width * 0.45`).

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `readonly number[]` | `[]` | Ordered numeric trend values. |
| `width` | `number` | `140` | SVG `viewBox` width. |
| `height` | `number` | `36` | SVG `viewBox` height. |
| `fill` | `boolean` | `true` | Renders translucent area fill (`fill-opacity="0.18"`) when `data.length > 1`. |
| `showEndDot` | `boolean` | `true` | Renders a marker dot on the final point when no point is hovered/focused. |
| `ariaLabel` | `string` | `'Trend sparkline'` | Accessible SVG label. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Stroke, fill, dot, and tooltip swatch color (`colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`). |

---

### `CoKpiCard` (`co-kpi-card`)

Accessible `<article>` KPI card (`display: block; height: 100%;`) with optional trend delta pill (`data-trend="up|down|neutral"`) and optional embedded `CoSparkline`.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **Required** (`input.required<string>()`) | Metric title and `<article aria-label>`. |
| `value` | `string \| number` | `'—'` | Primary metric readout (`font-size: 1.75rem`, monospace). |
| `subtitle` | `string` | `''` | Optional helper text below the value. |
| `delta` | `string \| null` | `null` | Optional badge text (e.g., `'+12.4%'`). Rendered when non-null/defined. |
| `trend` | `'up' \| 'down' \| 'neutral'` | `'neutral'` | Sets `data-trend` attribute for success/error/neutral pill colors. |
| `sparklineData` | `readonly number[]` | `[]` | Renders `<co-sparkline>` when non-empty. |
| `sparklineColor` | `string` | `'var(--co-accent, #1652cc)'` | Color passed to the embedded `CoSparkline`. |
| `loading` | `boolean` | `false` | Shows `'Loading…'` status text and sets `aria-busy="true"`. |
| `error` | `string \| null` | `null` | Shows error alert (`role="alert"`). |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Local `--co-accent` override (updates default `sparklineColor`). |

---

### `CoDataTable<TRow extends Record<string, unknown> = Record<string, unknown>>` (`co-data-table`)

Lightweight accessible table wrapped in `CoChartFrame` (legend and tooltips disabled). Columns are sortable by default unless `col.sortable === false`. Sorting compares numbers numerically when both cells are `number`, otherwise via `String(va ?? '').localeCompare(String(vb ?? ''))`. Client-side search filters against the **formatted** cell text (`col.format` when present, or `String(value)` / `'—'`). Both search and sort changes reset pagination to page `1`.

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `readonly TRow[]` | `[]` | Full dataset array. |
| `columns` | `readonly CoDataTableColumn<TRow>[]` | `[]` | Column definitions (`key`, `label`, `sortable`, `align`, `format`). |
| `title` | `string` | `''` | Card title. |
| `subtitle` | `string` | `''` | Card subtitle. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()` or `'Data table'`. |
| `searchable` | `boolean` | `true` | Displays the client-side `<input type="search">` toolbar. |
| `searchPlaceholder` | `string` | `'Filter rows…'` | Placeholder for the search input. |
| `pageSize` | `number` | `10` | Rows per page (clamped to minimum `1`). Pager renders only when `totalPages() > 1`. |
| `loading` | `boolean` | `false` | Shows loading state. |
| `empty` | `boolean` | `false` | Forces empty state (also empty when `rows().length === 0`). *(When a search yields 0 matches, the table stays mounted with an empty `<tbody>`.)* |
| `error` | `string \| null` | `null` | Shows error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Local `--co-accent` override on the frame. |

### Outputs, Public Methods & Content Slots

None of these seven components declare outputs, public methods, or projected `ng-content` slots.

### CSS Custom Properties

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Components | Usage |
| --- | --- | --- | --- | --- |
| `--co-accent` | `light-dark(#1652cc, #5b93ff)` | `#1652cc` | Heatmap, Histogram, Gauge, Sparkline, KPI | Default accent fill/stroke color. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Histogram, Scatter, KPI | Gridlines and KPI card border. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#6c6c66` / `#cbd2d9` | Sparkline, DataTable | Tooltip, search input, and pager button borders. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Heatmap, Scatter, KPI, DataTable | Cell stroke, card/input/button background. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#e2e6ea` / `#2f2f2b` / `#1b1b19` | Gauge, Sparkline, DataTable | Gauge track, sparkline tooltip, table header fallback. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` / `#f6f6f6` | Heatmap, Gauge, Sparkline, KPI, DataTable | Primary values, focus stroke, tooltip text. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | All | Axis labels, gauge bounds, KPI label, pager info. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | KPI | Subtitle and loading skeleton text. |
| `--co-status-neutral` / `-bg` | See `tokens.css` | `#4b5563` / `#f3f4f6` | KPI | Neutral delta pill. |
| `--co-status-success` / `-bg` | See `tokens.css` | `#15803d` / `#dcfce7` | KPI | Positive (`data-trend="up"`) delta pill. |
| `--co-status-error` / `-bg` | See `tokens.css` | `#dc2626` / `#fee2e2` | KPI | Negative (`data-trend="down"`) delta pill and error message. |
| `--co-table-header-bg` | `light-dark(#e9e9e5, #1b1b19)` | `var(--co-surface-layer-2, #1b1b19)` | DataTable | Table `<th>` background. |
| `--co-table-divider` | `light-dark(rgba(29,29,27,0.08), rgba(246,246,246,0.07))` | `rgba(128, 128, 128, 0.14)` | DataTable | Row divider border. |
| `--co-table-row-hover` | `light-dark(rgba(29,29,27,0.035), rgba(246,246,246,0.04))` | `rgba(128, 128, 128, 0.06)` | DataTable | Hover highlight on `tbody tr`. |
| `--co-font-sans` / `--co-font-mono` | `'Poppins'` / `'IBM Plex Mono'` | `system-ui` / `monospace` | All | Text and numeric/axis font families. |
| `--co-radius-sm` / `-md` / `-lg` / `-pill` | `4px` / `6px` / `10px` / `9999px` | `4px` / `6px` / `12px` / `9999px` | Sparkline, KPI, DataTable | Inputs, buttons, cards, badges, tooltips. |
| `--co-space-2` / `-3` / `-4` | `0.5rem` / `0.75rem` / `1rem` | Same | KPI, DataTable | Padding and spacing gaps. |
| `--co-shadow-md` | `0 8px 24px rgba(29, 29, 27, 0.14)` | `0 6px 18px rgba(0, 0, 0, 0.25)` | Sparkline | Sparkline floating tooltip shadow. |

*(For `CoChartFrame`-wrapped components, all tokens in [chart-core.md](./chart-core.md#css-custom-properties) also apply.)*

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — KPI Row with Embedded `CoSparkline` & `CoGaugeChart`

```ts
import { Component } from '@angular/core';
import {
  CoGaugeChart,
  CoKpiCard,
  type CoGaugeThreshold,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-ops-kpi-row',
  standalone: true,
  imports: [CoKpiCard, CoGaugeChart],
  template: `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
      <co-kpi-card
        label="Active Requests / min"
        value="14,820"
        subtitle="Last 12 intervals"
        delta="+8.3%"
        trend="up"
        [sparklineData]="[11200, 11800, 12100, 12900, 13400, 14100, 14820]"
        color="#15803d"
      />

      <co-kpi-card
        label="Error Rate"
        value="0.42%"
        subtitle="HTTP 5xx ratio"
        delta="-0.11%"
        trend="down"
        [sparklineData]="[0.72, 0.65, 0.58, 0.55, 0.49, 0.44, 0.42]"
        sparklineColor="#c91d26"
      />

      <co-gauge-chart
        title="Memory Pressure"
        [value]="76"
        [min]="0"
        [max]="100"
        unit="%"
        [thresholds]="memoryThresholds"
      />
    </div>
  `,
})
export class OpsKpiRowComponent {
  readonly memoryThresholds: readonly CoGaugeThreshold[] = [
    { value: 0, color: '#15803d' },
    { value: 65, color: '#b45309' },
    { value: 85, color: '#c91d26' },
  ];
}
```

### 2. Distribution & Correlation — `CoHeatmapChart`, `CoHistogramChart` & `CoScatterChart`

```ts
import { Component } from '@angular/core';
import {
  CoHeatmapChart,
  CoHistogramChart,
  CoScatterChart,
  type CoChartSeries,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-analytics-grid',
  standalone: true,
  imports: [CoHeatmapChart, CoHistogramChart, CoScatterChart],
  template: `
    <co-heatmap-chart
      title="Traffic Heatmap"
      subtitle="Requests per hour by day"
      [cells]="heatCells"
      baseColor="#0f766e"
    />

    <co-histogram-chart
      title="Response Time Distribution (ms)"
      [values]="latencies"
      [binCount]="6"
      color="#4f46e5"
    />

    <co-scatter-chart
      title="Payload Size vs Duration"
      [series]="scatterSeries"
      [xAxis]="{ min: 0, tickCount: 5 }"
      [yAxis]="{ min: 0, tickCount: 5 }"
    />
  `,
})
export class AnalyticsGridComponent {
  readonly heatCells: readonly CoHeatmapCell[] = [
    { x: '00:00', y: 'Mon', value: 12 },
    { x: '06:00', y: 'Mon', value: 38 },
    { x: '12:00', y: 'Mon', value: 94 },
    { x: '18:00', y: 'Mon', value: 61 },
    { x: '00:00', y: 'Tue', value: 15 },
    { x: '06:00', y: 'Tue', value: 44 },
    { x: '12:00', y: 'Tue', value: 89 },
    { x: '18:00', y: 'Tue', value: 72 },
  ];

  readonly latencies = [18, 22, 25, 27, 31, 34, 35, 38, 41, 49, 58, 63, 79, 95, 128];

  readonly scatterSeries: readonly CoChartSeries[] = [
    {
      name: 'GET',
      data: [
        { x: 12, y: 22 },
        { x: 28, y: 31 },
        { x: 64, y: 48 },
        { x: 120, y: 74 },
      ],
    },
    {
      name: 'POST',
      data: [
        { x: 40, y: 55 },
        { x: 96, y: 88 },
        { x: 150, y: 126 },
      ],
    },
  ];
}
```

### 3. Typed `CoDataTable` with TC39 `Temporal` Formatting, Sorting & Pagination

```ts
import { Component } from '@angular/core';
import {
  CoDataTable,
  type CoDataTableColumn,
} from '@co-company/angular/components/charts';

interface ServiceAuditRow extends Record<string, unknown> {
  readonly service: string;
  readonly requests: number;
  readonly latencyMs: number;
  readonly lastCheck: Temporal.Instant;
}

@Component({
  selector: 'app-service-audit-table',
  standalone: true,
  imports: [CoDataTable],
  template: `
    <co-data-table
      title="Service Health Audit"
      subtitle="Searchable and sortable snapshot"
      [rows]="rows"
      [columns]="columns"
      [pageSize]="2"
      searchPlaceholder="Search service or timestamp…"
    />
  `,
})
export class ServiceAuditTableComponent {
  readonly columns: readonly CoDataTableColumn<ServiceAuditRow>[] = [
    { key: 'service', label: 'Service', align: 'left' },
    {
      key: 'requests',
      label: 'Requests',
      align: 'right',
      format: (v) => Number(v).toLocaleString('en-US'),
    },
    {
      key: 'latencyMs',
      label: 'p95 Latency',
      align: 'right',
      format: (v) => `${v} ms`,
    },
    {
      key: 'lastCheck',
      label: 'Last Check (UTC)',
      sortable: false,
      format: (v) => (v as Temporal.Instant).toZonedDateTimeISO('UTC').toPlainTime().toString(),
    },
  ];

  readonly rows: readonly ServiceAuditRow[] = [
    {
      service: 'auth-api',
      requests: 184200,
      latencyMs: 38,
      lastCheck: Temporal.Instant.from('2026-12-31T13:10:00Z'),
    },
    {
      service: 'billing-worker',
      requests: 42150,
      latencyMs: 112,
      lastCheck: Temporal.Instant.from('2026-12-31T13:12:00Z'),
    },
    {
      service: 'search-index',
      requests: 96300,
      latencyMs: 64,
      lastCheck: Temporal.Instant.from('2026-12-31T13:14:00Z'),
    },
  ];
}
```
