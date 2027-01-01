import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CO_CHARTS_CONFIG } from '@co-company/angular';
import { CoChartFrame } from './chart-frame.component';
import {
  computeNumericTicks,
  downsampleLTTB,
  formatChartXValue,
  resolveChartColor,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoChartSeries,
  type CoChartTooltipItem,
} from './chart.types';

interface PlottedPoint {
  readonly cx: number;
  readonly cy: number;
  readonly label: string;
  readonly value: number;
  readonly seriesName: string;
  readonly color: string;
}

interface PlottedSeries {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly path: string;
  readonly areaPath: string;
  readonly points: readonly PlottedPoint[];
}

const SVG_WIDTH = 640;
const SVG_HEIGHT = 280;
const PAD = { top: 18, right: 20, bottom: 36, left: 48 };
const PLOT_W = SVG_WIDTH - PAD.left - PAD.right;
const PLOT_H = SVG_HEIGHT - PAD.top - PAD.bottom;

function buildCartesianSeries(
  seriesList: readonly CoChartSeries[],
  maxPoints: number,
  colors: readonly string[] | null,
  yAxis: CoChartAxisConfig | null,
  stacked: boolean,
): {
  readonly plotted: readonly PlottedSeries[];
  readonly yTicks: readonly { readonly value: number; readonly y: number }[];
  readonly xLabels: readonly { readonly label: string; readonly x: number }[];
  readonly legend: readonly CoChartLegendEntry[];
} {
  const downsampled = seriesList.map((s, idx) => ({
    id: s.id ?? `series-${idx}`,
    name: s.name,
    color: resolveChartColor(idx, s.color, colors),
    data: downsampleLTTB(s.data, maxPoints),
  }));

  const maxLen = Math.max(0, ...downsampled.map((s) => s.data.length));
  const cumulativeByIndex = Array.from({ length: maxLen }, () => 0);

  const allValues: number[] = [];
  for (const s of downsampled) {
    s.data.forEach((d, i) => {
      if (stacked) {
        cumulativeByIndex[i] += d.y;
        allValues.push(cumulativeByIndex[i]);
      } else {
        allValues.push(d.y);
      }
    });
  }

  const rawMin = allValues.length > 0 ? Math.min(0, ...allValues) : 0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 1;
  const yMin = yAxis?.min ?? rawMin;
  const yMax = yAxis?.max ?? (rawMax === yMin ? yMin + 1 : rawMax);
  const ySpan = yMax - yMin || 1;
  const baselineY = PAD.top + PLOT_H - ((0 - yMin) / ySpan) * PLOT_H;
  const clampedBaselineY = Math.max(PAD.top, Math.min(PAD.top + PLOT_H, baselineY));

  const runningBase = Array.from({ length: maxLen }, () => 0);

  const plotted: PlottedSeries[] = downsampled.map((s) => {
    const len = s.data.length;
    const pts: PlottedPoint[] = [];
    const basePts: { readonly cx: number; readonly cy: number }[] = [];

    for (let i = 0; i < len; i += 1) {
      const datum = s.data[i];
      const cx = len <= 1 ? PAD.left + PLOT_W / 2 : PAD.left + (i / (len - 1)) * PLOT_W;
      const baseVal = stacked ? runningBase[i] : 0;
      const topVal = stacked ? baseVal + datum.y : datum.y;
      if (stacked) {
        runningBase[i] = topVal;
      }

      const cy = PAD.top + PLOT_H - ((topVal - yMin) / ySpan) * PLOT_H;
      const baseCy = stacked
        ? PAD.top + PLOT_H - ((baseVal - yMin) / ySpan) * PLOT_H
        : clampedBaselineY;

      pts.push({
        cx,
        cy,
        label: formatChartXValue(datum.x, datum.label, i),
        value: datum.y,
        seriesName: s.name,
        color: s.color,
      });
      basePts.push({ cx, cy: baseCy });
    }

    const linePath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`)
      .join(' ');

    let areaPath = '';
    if (pts.length > 0) {
      const bottomReverse = [...basePts]
        .reverse()
        .map((p) => `L${p.cx.toFixed(1)},${p.cy.toFixed(1)}`)
        .join(' ');
      areaPath = `${linePath} ${bottomReverse} Z`;
    }

    return {
      id: s.id,
      name: s.name,
      color: s.color,
      path: linePath,
      areaPath,
      points: pts,
    };
  });

  const yTicks = computeNumericTicks(yMin, yMax, yAxis?.tickCount ?? 4).map((value) => ({
    value,
    y: PAD.top + PLOT_H - ((value - yMin) / ySpan) * PLOT_H,
  }));

  const firstSeries = downsampled[0];
  const xLabels: { readonly label: string; readonly x: number }[] = [];
  if (firstSeries && firstSeries.data.length > 0) {
    const n = firstSeries.data.length;
    const step = Math.max(1, Math.floor((n - 1) / 4));
    const indices = new Set<number>([0, n - 1]);
    for (let i = 0; i < n; i += step) indices.add(i);
    for (const i of [...indices].sort((a, b) => a - b)) {
      const x = n <= 1 ? PAD.left + PLOT_W / 2 : PAD.left + (i / (n - 1)) * PLOT_W;
      xLabels.push({
        label: formatChartXValue(firstSeries.data[i].x, firstSeries.data[i].label, i),
        x,
      });
    }
  }

  return {
    plotted,
    yTicks,
    xLabels,
    legend: downsampled.map((s) => ({ name: s.name, color: s.color })),
  };
}

/**
 * Responsive standalone Line / Time-Series Chart with LTTB high-volume downsampling,
 * native TC39 `Temporal` X-axis formatting, keyboard-accessible points, and light/dark theming.
 */
@Component({
  selector: 'co-line-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Line chart'"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [legend]="model().legend"
      [showLegend]="resolvedLegend().visible !== false"
      [legendPosition]="resolvedLegend().position ?? 'top'"
      [tooltipEnabled]="resolvedTooltip()"
      [activeTooltip]="activeTooltip()"
    >
      <svg
        class="co-svg-chart"
        viewBox="0 0 640 280"
        role="img"
        [attr.aria-label]="ariaLabel() || title() || 'Line chart visualization'"
      >
        @for (tick of model().yTicks; track tick.value) {
          @if (yAxis()?.grid !== false) {
            <line
              class="co-grid-line"
              [attr.x1]="padLeft"
              [attr.x2]="svgWidth - padRight"
              [attr.y1]="tick.y"
              [attr.y2]="tick.y"
            />
          }
          <text class="co-axis-text" [attr.x]="padLeft - 8" [attr.y]="tick.y + 4" text-anchor="end">
            {{ formatY(tick.value) }}
          </text>
        }

        @for (xTick of model().xLabels; track xTick.x) {
          <text class="co-axis-text" [attr.x]="xTick.x" [attr.y]="svgHeight - 10" text-anchor="middle">
            {{ xTick.label }}
          </text>
        }

        @for (s of model().plotted; track s.id) {
          <path
            class="co-line-path"
            [attr.d]="s.path"
            [attr.stroke]="s.color"
            fill="none"
            stroke-width="2.25"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          @if (showPoints() && s.points.length <= 60) {
            @for (pt of s.points; track $index) {
              <circle
                class="co-point"
                [attr.cx]="pt.cx"
                [attr.cy]="pt.cy"
                r="3.5"
                [attr.fill]="pt.color"
                tabindex="0"
                role="graphics-symbol"
                [attr.aria-label]="pt.seriesName + ' ' + pt.label + ': ' + pt.value"
                (mouseenter)="selectPoint(pt)"
                (focus)="selectPoint(pt)"
                (mouseleave)="activeTooltip.set(null)"
                (blur)="activeTooltip.set(null)"
              />
            }
          }
        }
      </svg>
    </co-chart-frame>
  `,
  styles: [
    `
      .co-svg-chart {
        width: 100%;
        height: auto;
        display: block;
      }
      .co-grid-line {
        stroke: var(--co-border-subtle, #e2e6ea);
        stroke-dasharray: 3 3;
      }
      .co-axis-text {
        fill: var(--co-text-secondary, #4a525a);
        font-size: 11px;
        font-family: var(--co-font-mono, monospace);
      }
      .co-point {
        cursor: pointer;
        stroke: var(--co-surface-layer-1, #ffffff);
        stroke-width: 1.5;
      }
      .co-point:focus {
        outline: none;
        r: 5.5;
      }
    `,
  ],
})
export class CoLineChart {
  private readonly chartsConfig = inject(CO_CHARTS_CONFIG, { optional: true });

  readonly series = input<readonly CoChartSeries[]>([]);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly xAxis = input<CoChartAxisConfig | null>(null);
  readonly yAxis = input<CoChartAxisConfig | null>(null);
  readonly colors = input<readonly string[] | null | undefined>(undefined);
  readonly tooltip = input<boolean | undefined>(undefined);
  readonly legend = input<CoChartLegendConfig | undefined>(undefined);
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly maxPoints = input<number | undefined>(undefined);
  readonly showPoints = input<boolean>(true);

  protected readonly resolvedColors = computed<readonly string[] | null>(() => {
    const local = this.colors();
    return local !== undefined ? local : (this.chartsConfig?.colors ?? null);
  });
  protected readonly resolvedTooltip = computed<boolean>(
    () => this.tooltip() ?? this.chartsConfig?.tooltip ?? true,
  );
  protected readonly resolvedLegend = computed<CoChartLegendConfig>(
    () => this.legend() ?? this.chartsConfig?.legend ?? { visible: true, position: 'top' },
  );
  protected readonly resolvedMaxPoints = computed<number>(
    () => this.maxPoints() ?? this.chartsConfig?.maxPoints ?? 240,
  );

  protected readonly svgWidth = SVG_WIDTH;
  protected readonly svgHeight = SVG_HEIGHT;
  protected readonly padLeft = PAD.left;
  protected readonly padRight = PAD.right;
  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  protected readonly isEmpty = computed(
    () => this.empty() || this.series().every((s) => s.data.length === 0),
  );

  protected readonly model = computed(() =>
    buildCartesianSeries(
      this.series(),
      this.resolvedMaxPoints(),
      this.resolvedColors(),
      this.yAxis(),
      false,
    ),
  );

  protected formatY(value: number): string {
    const fmt = this.yAxis()?.format;
    return fmt ? fmt(value) : String(value);
  }

  protected selectPoint(pt: PlottedPoint): void {
    this.activeTooltip.set({
      seriesName: pt.seriesName,
      label: pt.label,
      value: pt.value,
      color: pt.color,
    });
  }
}

/**
 * Responsive standalone Area Chart (normal or stacked) with LTTB downsampling,
 * keyboard-accessible points, tooltip, legend, and loading/empty/error states.
 */
@Component({
  selector: 'co-area-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Area chart'"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [legend]="model().legend"
      [showLegend]="resolvedLegend().visible !== false"
      [legendPosition]="resolvedLegend().position ?? 'top'"
      [tooltipEnabled]="resolvedTooltip()"
      [activeTooltip]="activeTooltip()"
    >
      <svg
        class="co-svg-chart"
        viewBox="0 0 640 280"
        role="img"
        [attr.aria-label]="ariaLabel() || title() || 'Area chart visualization'"
      >
        @for (tick of model().yTicks; track tick.value) {
          @if (yAxis()?.grid !== false) {
            <line
              class="co-grid-line"
              [attr.x1]="padLeft"
              [attr.x2]="svgWidth - padRight"
              [attr.y1]="tick.y"
              [attr.y2]="tick.y"
            />
          }
          <text class="co-axis-text" [attr.x]="padLeft - 8" [attr.y]="tick.y + 4" text-anchor="end">
            {{ formatY(tick.value) }}
          </text>
        }

        @for (xTick of model().xLabels; track xTick.x) {
          <text class="co-axis-text" [attr.x]="xTick.x" [attr.y]="svgHeight - 10" text-anchor="middle">
            {{ xTick.label }}
          </text>
        }

        @for (s of model().plotted; track s.id) {
          <path
            [attr.d]="s.areaPath"
            [attr.fill]="s.color"
            fill-opacity="0.22"
          />
          <path
            [attr.d]="s.path"
            [attr.stroke]="s.color"
            fill="none"
            stroke-width="2"
            stroke-linejoin="round"
          />
          @if (s.points.length <= 60) {
            @for (pt of s.points; track $index) {
              <circle
                class="co-point"
                [attr.cx]="pt.cx"
                [attr.cy]="pt.cy"
                r="3.2"
                [attr.fill]="pt.color"
                tabindex="0"
                role="graphics-symbol"
                [attr.aria-label]="pt.seriesName + ' ' + pt.label + ': ' + pt.value"
                (mouseenter)="selectPoint(pt)"
                (focus)="selectPoint(pt)"
                (mouseleave)="activeTooltip.set(null)"
                (blur)="activeTooltip.set(null)"
              />
            }
          }
        }
      </svg>
    </co-chart-frame>
  `,
  styles: [
    `
      .co-svg-chart {
        width: 100%;
        height: auto;
        display: block;
      }
      .co-grid-line {
        stroke: var(--co-border-subtle, #e2e6ea);
        stroke-dasharray: 3 3;
      }
      .co-axis-text {
        fill: var(--co-text-secondary, #4a525a);
        font-size: 11px;
        font-family: var(--co-font-mono, monospace);
      }
      .co-point {
        cursor: pointer;
        stroke: var(--co-surface-layer-1, #ffffff);
        stroke-width: 1.5;
      }
    `,
  ],
})
export class CoAreaChart {
  private readonly chartsConfig = inject(CO_CHARTS_CONFIG, { optional: true });

  readonly series = input<readonly CoChartSeries[]>([]);
  readonly stacked = input<boolean>(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly xAxis = input<CoChartAxisConfig | null>(null);
  readonly yAxis = input<CoChartAxisConfig | null>(null);
  readonly colors = input<readonly string[] | null | undefined>(undefined);
  readonly tooltip = input<boolean | undefined>(undefined);
  readonly legend = input<CoChartLegendConfig | undefined>(undefined);
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly maxPoints = input<number | undefined>(undefined);

  protected readonly resolvedColors = computed<readonly string[] | null>(() => {
    const local = this.colors();
    return local !== undefined ? local : (this.chartsConfig?.colors ?? null);
  });
  protected readonly resolvedTooltip = computed<boolean>(
    () => this.tooltip() ?? this.chartsConfig?.tooltip ?? true,
  );
  protected readonly resolvedLegend = computed<CoChartLegendConfig>(
    () => this.legend() ?? this.chartsConfig?.legend ?? { visible: true, position: 'top' },
  );
  protected readonly resolvedMaxPoints = computed<number>(
    () => this.maxPoints() ?? this.chartsConfig?.maxPoints ?? 240,
  );

  protected readonly svgWidth = SVG_WIDTH;
  protected readonly svgHeight = SVG_HEIGHT;
  protected readonly padLeft = PAD.left;
  protected readonly padRight = PAD.right;
  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  protected readonly isEmpty = computed(
    () => this.empty() || this.series().every((s) => s.data.length === 0),
  );

  protected readonly model = computed(() =>
    buildCartesianSeries(
      this.series(),
      this.resolvedMaxPoints(),
      this.resolvedColors(),
      this.yAxis(),
      this.stacked(),
    ),
  );

  protected formatY(value: number): string {
    const fmt = this.yAxis()?.format;
    return fmt ? fmt(value) : String(value);
  }

  protected selectPoint(pt: PlottedPoint): void {
    this.activeTooltip.set({
      seriesName: pt.seriesName,
      label: pt.label,
      value: pt.value,
      color: pt.color,
    });
  }
}
