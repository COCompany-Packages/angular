> **Language:** **English** | [Español](./bar-pie-charts.es.md) · [Package README](../../README.md)

# Bar & Pie Charts (`CoBarChart` & `CoPieChart`)

```ts
import {
  CoBarChart,
  CoPieChart,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';
```

## Overview

`CoBarChart` (`co-bar-chart`) and `CoPieChart` (`co-pie-chart`) are responsive, standalone SVG chart components wrapped in `CoChartFrame`. They share the standard `CoChartSeries` data contract, keyboard-focusable SVG symbols (`tabindex="0"`, `role="graphics-symbol"`), floating tooltips, legends, loading/empty/error states, and light/dark theming.

Use:

- **`CoBarChart`** to compare discrete categories across one or more series in grouped mode (default) or cumulative stacked mode (`[stacked]="true"`).
- **`CoPieChart`** to display proportional shares of a single series as a pie chart or as a donut chart (`[donut]="true"`) with a customizable center metric.

> **Change detection, SSR & zoneless note:** Both components are `standalone: true` with `ChangeDetectionStrategy.OnPush` and Angular Signal APIs (`input()`, `computed()`, `signal()`). Geometry is computed purely in TypeScript without render-time DOM reads, making them safe for SSR and zoneless Angular apps.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Selector | Entry Point | Description |
| --- | --- | --- | --- | --- |
| `CoBarChart` | Class (`@Component`) | `co-bar-chart` | `@co-company/angular/components/charts` | Grouped or stacked multi-series bar chart. |
| `CoPieChart` | Class (`@Component`) | `co-pie-chart` | `@co-company/angular/components/charts` | Pie and donut proportional chart (`[donut]="true"`). |

### Component Metadata

| Property | `CoBarChart` | `CoPieChart` |
| --- | --- | --- |
| Selector | `co-bar-chart` | `co-pie-chart` |
| Standalone | `true` | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) | `CoColorDirective` (`inputs: ['color']`) |
| Host Bindings | `'[attr.title]': 'null'` | `'[attr.title]': 'null'` |
| SVG `viewBox` | `0 0 640 280` | `0 0 240 240` (`max-width: 240px`) |
| Default Legend Position | `'top'` | `'bottom'` |

---

### `CoBarChart` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series to plot. Category order is derived from unique formatted labels across all series (`formatChartXValue`). |
| `stacked` | `boolean` | `false` | Switches from side-by-side grouped bars to vertically stacked bars. |
| `title` | `string` | `''` | Card title passed to `CoChartFrame`. |
| `subtitle` | `string` | `''` | Card subtitle passed to `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()` or `'Bar chart'`. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Declared for shared chart API consistency. *(Currently not applied to category layout or formatting.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Configures `min` (default `0`), `max`, `tickCount` (default `4`), `grid` (hidden only when `false`), and `format` for Y-axis ticks. |
| `colors` | `readonly string[] \| null` | `null` | Custom color palette passed to `resolveChartColor`. Individual bars respect `datum.color ?? series.color`. |
| `tooltip` | `boolean` | `true` | Enables/disables the floating tooltip. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Legend visibility and placement. |
| `loading` | `boolean` | `false` | Displays loading state. |
| `empty` | `boolean` | `false` | Forces empty state. Also automatically empty when every series has `data.length === 0`. |
| `error` | `string \| null` | `null` | Displays error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color applied as local `--co-accent` (`--co-chart-color-1`). |

> **Value clamping note:** `CoBarChart` clamps plotted bar magnitudes with `Math.max(0, datum.y)` for heights and stacking sums, while tooltips and `aria-label` display the raw `datum.y`.

---

### `CoPieChart` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Uses only the **first** series (`series()[0]`). Non-positive values (`y <= 0`) are excluded from slices. |
| `donut` | `boolean` | `false` | Renders a hollow center with total/custom value and label when `true`. |
| `innerRadiusRatio` | `number` | `0.58` | Inner-to-outer radius ratio for donut mode (clamped to `[0.2, 0.85]`; outer radius is `104`). |
| `centerLabel` | `string` | `'Total'` | Secondary label rendered beneath the donut center value. |
| `centerValue` | `string \| number \| null` | `null` | Custom center text in donut mode; defaults to the computed sum rounded to 2 decimals. |
| `title` | `string` | `''` | Card title passed to `CoChartFrame`. |
| `subtitle` | `string` | `''` | Card subtitle passed to `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Accessible label; falls back to `title()`, `'Donut chart'` (when `donut()` is `true`), or `'Pie chart'`. |
| `colors` | `readonly string[] \| null` | `null` | Custom slice color palette. Per-datum `datum.color` takes precedence. |
| `tooltip` | `boolean` | `true` | Enables/disables the floating tooltip. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'bottom' }` | Legend visibility and placement. Entry labels include rounded percentages (`"${label} (${percentage}%)"`). |
| `loading` | `boolean` | `false` | Displays loading state. |
| `empty` | `boolean` | `false` | Forces empty state. Also automatically empty if `series()[0]` is missing, has no data, or every item has `y <= 0`. |
| `error` | `string \| null` | `null` | Displays error alert state. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color applied as local `--co-accent` (`--co-chart-color-1`). |

> **Full-circle rendering:** Arc sweeps are capped to `[0.01, 359.99]` degrees so a single 100% slice renders cleanly as a closed SVG arc path without degenerating.

### Outputs, Public Methods & Content Slots

Neither `CoBarChart` nor `CoPieChart` declares outputs, public methods, or projected `ng-content` slots.

### CSS Custom Properties

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Component | Usage |
| --- | --- | --- | --- | --- |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | `CoBarChart` | Dashed horizontal gridlines. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Both | Axis tick labels (`CoBarChart`) and donut center label (`CoPieChart`). |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | `CoPieChart` | Donut center value (`20px`, weight `700`). |
| `--co-font-mono` | `'IBM Plex Mono', ui-monospace, ...` | `monospace` | Both | Axis ticks and donut center value. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | `CoPieChart` | Slice separating stroke (`1.5px`). |
| `--co-chart-color-1`..`6` | See `chart-core.md` | `#1652cc`, `#5b93ff`, … | Both | Default series/slice colors. |

*(All `CoChartFrame` tokens also apply; see [chart-core.md](./chart-core.md#css-custom-properties).)*

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Grouped `CoBarChart` with Custom Y Formatting

```ts
import { Component } from '@angular/core';
import {
  CoBarChart,
  type CoChartAxisConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-quarterly-bar-demo',
  standalone: true,
  imports: [CoBarChart],
  template: `
    <co-bar-chart
      title="Quarterly Revenue"
      subtitle="USD thousands — actual vs target"
      [series]="series"
      [yAxis]="yAxis"
    />
  `,
})
export class QuarterlyBarDemoComponent {
  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Actual',
      data: [
        { label: 'Q1', y: 420 },
        { label: 'Q2', y: 510 },
        { label: 'Q3', y: 485 },
        { label: 'Q4', y: 630 },
      ],
    },
    {
      name: 'Target',
      data: [
        { label: 'Q1', y: 400 },
        { label: 'Q2', y: 480 },
        { label: 'Q3', y: 500 },
        { label: 'Q4', y: 600 },
      ],
    },
  ];

  readonly yAxis: CoChartAxisConfig = {
    min: 0,
    tickCount: 5,
    format: (v) => `$${v}k`,
  };
}
```

### 2. Stacked `CoBarChart` Using `Temporal.PlainDate` Categories & Custom Palette

```ts
import { Component } from '@angular/core';
import { CoBarChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-stacked-deployments-demo',
  standalone: true,
  imports: [CoBarChart],
  template: `
    <co-bar-chart
      title="Deployments by Environment"
      [series]="series"
      [stacked]="true"
      [colors]="['#15803d', '#0284c7', '#b45309']"
      [legend]="{ visible: true, position: 'bottom' }"
    />
  `,
})
export class StackedDeploymentsDemoComponent {
  private readonly startDate = Temporal.PlainDate.from('2026-12-27');

  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Production',
      data: [4, 2, 6, 3, 5].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
    {
      name: 'Staging',
      data: [9, 7, 11, 8, 10].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
    {
      name: 'Preview',
      data: [14, 12, 18, 15, 16].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
  ];
}
```

### 3. Donut `CoPieChart` with Custom Center Metric & Slice Color Overrides

```ts
import { Component } from '@angular/core';
import { CoPieChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-storage-donut-demo',
  standalone: true,
  imports: [CoPieChart],
  template: `
    <co-pie-chart
      title="Object Storage Usage"
      subtitle="Breakdown across buckets"
      [series]="series"
      [donut]="true"
      [innerRadiusRatio]="0.62"
      centerValue="480 GB"
      centerLabel="Used"
      color="#4f46e5"
    />
  `,
})
export class StorageDonutDemoComponent {
  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Storage',
      data: [
        { label: 'Media', y: 220 },
        { label: 'Backups', y: 145 },
        { label: 'Exports', y: 75, color: '#0284c7' },
        { label: 'Logs', y: 40, color: '#b45309' },
      ],
    },
  ];
}
```
