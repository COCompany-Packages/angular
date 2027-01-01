> **Language:** **English** | [Español](./line-area-charts.es.md) · [Package README](../../README.md)

# Line & Area Charts (`CoLineChart` & `CoAreaChart`)

```ts
import {
  CoAreaChart,
  CoLineChart,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';
```

## Overview

`CoLineChart` (`co-line-chart`) and `CoAreaChart` (`co-area-chart`) are responsive, standalone SVG Cartesian chart components built on top of `CoChartFrame`. Both support multi-series plotting, Largest-Triangle-Three-Buckets (LTTB) downsampling for high-volume datasets, native TC39 `Temporal` X-axis formatting (`Temporal.Instant` and `Temporal.PlainDate`), keyboard-focusable points (`tabindex="0"`, `role="graphics-symbol"`), smart tooltips, legends, loading/empty/error states, and light/dark theming.

Use:

- **`CoLineChart`** to compare trends or time-series trajectories across one or more series with optional point markers (`[showPoints]`).
- **`CoAreaChart`** to emphasize volume, cumulative magnitude, or part-to-whole evolution over time (`[stacked]="true"`).

> **Change detection, SSR & zoneless note:** Both components use `standalone: true`, `ChangeDetectionStrategy.OnPush`, and Angular Signal APIs (`input()`, `computed()`, `signal()`). No imperative DOM measurement happens during render; SVG geometry is computed purely in TypeScript and is safe for SSR and zoneless applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Selector | Entry Point | Description |
| --- | --- | --- | --- | --- |
| `CoLineChart` | Class (`@Component`) | `co-line-chart` | `@co-company/angular/components/charts` | Multi-series line / time-series chart with LTTB downsampling. |
| `CoAreaChart` | Class (`@Component`) | `co-area-chart` | `@co-company/angular/components/charts` | Multi-series normal or stacked area chart with LTTB downsampling. |

### Shared Component Metadata

| Property | `CoLineChart` | `CoAreaChart` |
| --- | --- | --- |
| Selector | `co-line-chart` | `co-area-chart` |
| Standalone | `true` | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) | `CoColorDirective` (`inputs: ['color']`) |
| Host Bindings | `'[attr.title]': 'null'` | `'[attr.title]': 'null'` |
| SVG `viewBox` | `0 0 640 280` | `0 0 640 280` |
| Plot Padding | `{ top: 18, right: 20, bottom: 36, left: 48 }` | `{ top: 18, right: 20, bottom: 36, left: 48 }` |
| Area Fill Opacity | — | `0.22` |
| Line Stroke Width | `2.25` (round cap & join) | `2` (round join) |

### Inputs

| Input | Type | Default | Applies To | Description |
| --- | --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Both | Series to plot; each series is downsampled independently via `downsampleLTTB`. |
| `stacked` | `boolean` | `false` | `CoAreaChart` | Stacks each series cumulatively on top of previous series by index. |
| `showPoints` | `boolean` | `true` | `CoLineChart` | Renders interactive circle markers when a series has `<= 60` points. |
| `title` | `string` | `''` | Both | Card title passed to `CoChartFrame`. |
| `subtitle` | `string` | `''` | Both | Card subtitle passed to `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Both | Accessible label; falls back to `title()` or `'Line chart'` / `'Area chart'`. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Both | Declared for shared chart API consistency. *(Currently not applied to X-axis geometry or label formatting; X positions are evenly spaced by point index and labels come from `series[0]` via `formatChartXValue`.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Both | Configures `min`, `max`, `tickCount` (default `4`), `grid` (hidden only when `false`), and `format` for Y-axis ticks. |
| `colors` | `readonly string[] \| null` | `null` | Both | Custom color palette passed to `resolveChartColor`. |
| `tooltip` | `boolean` | `true` | Both | Enables/disables the floating pointer-tip tooltip in `CoChartFrame`. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Both | Legend visibility and placement (`'top'` or `'bottom'`). |
| `loading` | `boolean` | `false` | Both | Shows the loading spinner state. |
| `empty` | `boolean` | `false` | Both | Forces the empty state. Also automatically empty when every series has `data.length === 0`. |
| `error` | `string \| null` | `null` | Both | Shows the error alert state. |
| `maxPoints` | `number` | `240` | Both | LTTB downsampling threshold applied per series before SVG path generation. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Both | Valid CSS color applied as local `--co-accent` (and therefore `--co-chart-color-1`). |

> **Interactive point threshold:** Focusable/hoverable `<circle>` markers render only when a downsampled series has `<= 60` points (and `showPoints()` is `true` for `CoLineChart`). Higher-density series remain crisp line/area paths without flooding the DOM or keyboard tab order.

### Outputs, Public Methods & Content Slots

Neither `CoLineChart` nor `CoAreaChart` declares outputs, public methods, or projected `ng-content` slots.

### CSS Custom Properties

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Usage |
| --- | --- | --- | --- |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Dashed horizontal gridlines (`stroke-dasharray: 3 3`). |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Axis tick labels (`11px`). |
| `--co-font-mono` | `'IBM Plex Mono', ui-monospace, ...` | `monospace` | Axis tick label font family. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Point marker stroke outline (`1.5px`). |
| `--co-chart-color-1`..`6` | See `chart-core.md` | `#1652cc`, `#5b93ff`, … | Default series colors when no `color` or `colors` override is provided. |

*(All `CoChartFrame` tokens also apply; see [chart-core.md](./chart-core.md#css-custom-properties).)*

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Multi-Series Time-Series `CoLineChart` with TC39 `Temporal`

```ts
import { Component } from '@angular/core';
import {
  CoLineChart,
  type CoChartAxisConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-latency-line-demo',
  standalone: true,
  imports: [CoLineChart],
  template: `
    <co-line-chart
      title="API Latency (UTC)"
      subtitle="p50 vs p95 over the last 6 hours"
      [series]="series"
      [yAxis]="yAxis"
    />
  `,
})
export class LatencyLineDemoComponent {
  private readonly base = Temporal.Instant.from('2026-12-31T08:00:00Z');

  readonly series: readonly CoChartSeries[] = [
    {
      id: 'p50',
      name: 'p50',
      data: [42, 39, 44, 48, 41, 38, 40].map((y, i) => ({
        x: this.base.add({ hours: i }),
        y,
      })),
    },
    {
      id: 'p95',
      name: 'p95',
      data: [118, 132, 125, 160, 142, 129, 121].map((y, i) => ({
        x: this.base.add({ hours: i }),
        y,
      })),
    },
  ];

  readonly yAxis: CoChartAxisConfig = {
    min: 0,
    tickCount: 5,
    format: (v) => `${v} ms`,
  };
}
```

### 2. Stacked `CoAreaChart` with `Temporal.PlainDate` & Custom Legend Placement

```ts
import { Component } from '@angular/core';
import {
  CoAreaChart,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-traffic-area-demo',
  standalone: true,
  imports: [CoAreaChart],
  template: `
    <co-area-chart
      title="Daily Requests by Channel"
      [series]="series"
      [stacked]="true"
      [legend]="legend"
      [yAxis]="{ min: 0, tickCount: 4, format: formatK }"
    />
  `,
})
export class TrafficAreaDemoComponent {
  private readonly startDay = Temporal.PlainDate.from('2026-12-25');

  readonly legend: CoChartLegendConfig = { visible: true, position: 'bottom' };

  readonly series: readonly CoChartSeries[] = [
    {
      id: 'web',
      name: 'Web App',
      data: [12000, 13400, 14100, 12800, 15200, 16400, 15900].map((y, d) => ({
        x: this.startDay.add({ days: d }),
        y,
      })),
    },
    {
      id: 'mobile',
      name: 'Mobile SDK',
      data: [8200, 9100, 9600, 8900, 10400, 11800, 11200].map((y, d) => ({
        x: this.startDay.add({ days: d }),
        y,
      })),
    },
  ];

  readonly formatK = (value: number | string) => `${(Number(value) / 1000).toFixed(1)}k`;
}
```

### 3. High-Volume Streaming Series with LTTB Downsampling & `[color]` Theming

```ts
import { Component, signal } from '@angular/core';
import { CoLineChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-high-volume-line-demo',
  standalone: true,
  imports: [CoLineChart],
  template: `
    <co-line-chart
      title="CPU Utilization"
      subtitle="2,000 raw samples downsampled to 160 SVG points"
      color="#0f766e"
      [series]="series()"
      [maxPoints]="160"
      [showPoints]="false"
      [yAxis]="{ min: 0, max: 100, grid: true, format: formatPct }"
    />
  `,
})
export class HighVolumeLineDemoComponent {
  private readonly start = Temporal.Instant.from('2026-12-31T00:00:00Z');

  readonly series = signal<readonly CoChartSeries[]>([
    {
      id: 'cpu',
      name: 'Cluster A',
      data: Array.from({ length: 2000 }, (_, i) => ({
        x: this.start.add({ seconds: i * 15 }),
        y: Math.round(52 + 18 * Math.sin(i / 45) + (i % 180 === 0 ? 24 : 0)),
      })),
    },
  ]);

  readonly formatPct = (v: number | string) => `${v}%`;
}
```

### 4. Handling Error & Empty States

```ts
import { Component, signal } from '@angular/core';
import { CoAreaChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-area-states-demo',
  standalone: true,
  imports: [CoAreaChart],
  template: `
    <co-area-chart
      title="Throughput"
      [series]="series()"
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && !error() && series().length === 0"
    />
  `,
})
export class AreaStatesDemoComponent {
  readonly series = signal<readonly CoChartSeries[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>('Unable to load throughput metrics from the warehouse.');
}
```
