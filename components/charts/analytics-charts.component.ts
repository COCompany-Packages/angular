import { CoColorDirective } from '@co-company/angular/directives';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CO_CHARTS_CONFIG, CO_LABELS_CONFIG } from '@co-company/angular';
import { CoChartFrame } from './chart-frame.component';
import {
  computeNumericTicks,
  resolveChartColor,
  toNumericX,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoChartSeries,
  type CoChartTooltipItem,
  type CoDataTableColumn,
  type CoGaugeThreshold,
  type CoHeatmapCell,
} from './chart.types';

/**
 * Responsive standalone 2D Heatmap Chart with keyboard-focusable cells and intensity scaling.
 */
@Component({
  selector: 'co-heatmap-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Heatmap chart'"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [showLegend]="false"
      [tooltipEnabled]="resolvedTooltip()"
      [activeTooltip]="activeTooltip()"
    >
      <svg
        class="co-svg-chart"
        [attr.viewBox]="'0 0 ' + model().width + ' ' + model().height"
        role="img"
        [attr.aria-label]="ariaLabel() || title() || 'Heatmap visualization'"
      >
        @for (row of model().yLabels; track row.label) {
          <text class="co-axis-text" x="72" [attr.y]="row.y" text-anchor="end">{{ row.label }}</text>
        }
        @for (col of model().xLabels; track col.label) {
          <text class="co-axis-text" [attr.x]="col.x" [attr.y]="model().height - 8" text-anchor="middle">
            {{ col.label }}
          </text>
        }
        @for (cell of model().cells; track cell.key) {
          <rect
            class="co-heat-cell"
            [attr.x]="cell.rectX"
            [attr.y]="cell.rectY"
            [attr.width]="cell.sizeW"
            [attr.height]="cell.sizeH"
            [attr.fill]="baseColor()"
            [attr.fill-opacity]="cell.opacity"
            rx="4"
            tabindex="0"
            role="graphics-symbol"
            [attr.aria-label]="cell.y + ' / ' + cell.x + ': ' + cell.value"
            (mouseenter)="selectCell(cell)"
            (focus)="selectCell(cell)"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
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
      .co-axis-text {
        fill: var(--co-text-secondary, #4a525a);
        font-size: 11px;
        font-family: var(--co-font-mono, monospace);
      }
      .co-heat-cell {
        cursor: pointer;
        stroke: var(--co-surface-layer-1, #ffffff);
        stroke-width: 1.5;
      }
      .co-heat-cell:focus {
        outline: none;
        stroke: var(--co-text-primary, #1d1d1b);
      }
    `,
  ],
})
export class CoHeatmapChart {
  private readonly chartsConfig = inject(CO_CHARTS_CONFIG, { optional: true });

  readonly cells = input<readonly CoHeatmapCell[]>([]);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly baseColor = input<string>('var(--co-accent, #1652cc)');
  readonly tooltip = input<boolean | undefined>(undefined);
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);

  protected readonly resolvedTooltip = computed<boolean>(
    () => this.tooltip() ?? this.chartsConfig?.tooltip ?? true,
  );

  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);
  protected readonly isEmpty = computed(() => this.empty() || this.cells().length === 0);

  protected readonly model = computed(() => {
    const raw = this.cells();
    const xs = [...new Set(raw.map((c) => c.x))];
    const ys = [...new Set(raw.map((c) => c.y))];
    const vals = raw.map((c) => c.value);
    const min = vals.length ? Math.min(...vals) : 0;
    const max = vals.length ? Math.max(...vals) : 1;
    const span = max - min || 1;

    const padLeft = 80;
    const padTop = 12;
    const padBottom = 28;
    const cellW = Math.max(24, Math.floor(520 / Math.max(1, xs.length)));
    const cellH = 30;
    const width = padLeft + xs.length * cellW + 12;
    const height = padTop + ys.length * cellH + padBottom;

    const mapped = raw.map((c) => {
      const xi = xs.indexOf(c.x);
      const yi = ys.indexOf(c.y);
      const norm = (c.value - min) / span;
      return {
        key: `${c.x}-${c.y}`,
        x: c.x,
        y: c.y,
        value: c.value,
        rectX: padLeft + xi * cellW,
        rectY: padTop + yi * cellH,
        sizeW: cellW - 2,
        sizeH: cellH - 2,
        opacity: Number((0.15 + norm * 0.85).toFixed(2)),
      };
    });

    return {
      width,
      height,
      cells: mapped,
      xLabels: xs.map((label, i) => ({ label, x: padLeft + i * cellW + cellW / 2 })),
      yLabels: ys.map((label, i) => ({ label, y: padTop + i * cellH + cellH / 2 + 4 })),
    };
  });

  protected selectCell(cell: { x: string; y: string; value: number }): void {
    this.activeTooltip.set({
      seriesName: cell.y,
      label: cell.x,
      value: cell.value,
      color: this.baseColor(),
    });
  }
}

/**
 * Responsive standalone Histogram Chart binning raw numeric observations into equal-width buckets.
 */
@Component({
  selector: 'co-histogram-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Histogram chart'"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [showLegend]="false"
      [tooltipEnabled]="tooltip()"
      [activeTooltip]="activeTooltip()"
    >
      <svg
        class="co-svg-chart"
        viewBox="0 0 640 260"
        role="img"
        [attr.aria-label]="ariaLabel() || title() || 'Histogram visualization'"
      >
        @for (tick of model().yTicks; track tick.value) {
          <line class="co-grid-line" x1="48" x2="620" [attr.y1]="tick.y" [attr.y2]="tick.y" />
          <text class="co-axis-text" x="40" [attr.y]="tick.y + 4" text-anchor="end">{{ tick.value }}</text>
        }

        @for (bin of model().bins; track bin.label) {
          <rect
            class="co-hist-bar"
            [attr.x]="bin.x"
            [attr.y]="bin.y"
            [attr.width]="bin.width"
            [attr.height]="bin.height"
            [attr.fill]="color()"
            rx="2"
            tabindex="0"
            role="graphics-symbol"
            [attr.aria-label]="'Range ' + bin.label + ': ' + bin.count + ' items'"
            (mouseenter)="selectBin(bin)"
            (focus)="selectBin(bin)"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
          <text class="co-axis-text" [attr.x]="bin.x + bin.width / 2" y="246" text-anchor="middle">
            {{ bin.shortLabel }}
          </text>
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
        font-size: 10.5px;
        font-family: var(--co-font-mono, monospace);
      }
      .co-hist-bar {
        cursor: pointer;
      }
      .co-hist-bar:hover,
      .co-hist-bar:focus {
        opacity: 0.85;
        outline: none;
      }
    `,
  ],
})
export class CoHistogramChart {
  private readonly colorDir = inject(CoColorDirective);

  readonly values = input<readonly number[]>([]);
  readonly binCount = input<number>(8);
  protected readonly color = computed(() => this.colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly tooltip = input<boolean>(true);
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);

  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);
  protected readonly isEmpty = computed(() => this.empty() || this.values().length === 0);

  protected readonly model = computed(() => {
    const nums = this.values().filter((v) => Number.isFinite(v));
    if (nums.length === 0) return { bins: [], yTicks: [] };
    const count = Math.max(2, Math.min(24, this.binCount()));
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const span = max - min || 1;
    const width = span / count;

    const counts = Array.from({ length: count }, () => 0);
    for (const v of nums) {
      const idx = Math.min(count - 1, Math.floor((v - min) / width));
      counts[idx] += 1;
    }

    const maxCount = Math.max(1, ...counts);
    const plotLeft = 48;
    const plotW = 572;
    const plotTop = 16;
    const plotH = 204;
    const barW = plotW / count;

    const bins = counts.map((c, i) => {
      const start = Number((min + i * width).toFixed(1));
      const end = Number((min + (i + 1) * width).toFixed(1));
      const h = (c / maxCount) * plotH;
      return {
        label: `${start}–${end}`,
        shortLabel: String(start),
        count: c,
        x: plotLeft + i * barW + 2,
        y: plotTop + plotH - h,
        width: Math.max(4, barW - 4),
        height: Math.max(1, h),
      };
    });

    const yTicks = computeNumericTicks(0, maxCount, 4).map((value) => ({
      value: Math.round(value),
      y: plotTop + plotH - (value / maxCount) * plotH,
    }));

    return { bins, yTicks };
  });

  protected selectBin(bin: { label: string; count: number }): void {
    this.activeTooltip.set({
      seriesName: 'Frequency',
      label: bin.label,
      value: bin.count,
      color: this.color(),
    });
  }
}

/**
 * Responsive standalone multi-series Scatter Plot.
 */
@Component({
  selector: 'co-scatter-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Scatter chart'"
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
        [attr.aria-label]="ariaLabel() || title() || 'Scatter plot visualization'"
      >
        @for (tick of model().yTicks; track tick.value) {
          <line class="co-grid-line" x1="48" x2="620" [attr.y1]="tick.y" [attr.y2]="tick.y" />
          <text class="co-axis-text" x="40" [attr.y]="tick.y + 4" text-anchor="end">{{ tick.value }}</text>
        }
        @for (tick of model().xTicks; track tick.value) {
          <text class="co-axis-text" [attr.x]="tick.x" y="268" text-anchor="middle">{{ tick.value }}</text>
        }

        @for (pt of model().points; track pt.key) {
          <circle
            class="co-scatter-dot"
            [attr.cx]="pt.cx"
            [attr.cy]="pt.cy"
            r="4.5"
            [attr.fill]="pt.color"
            fill-opacity="0.82"
            tabindex="0"
            role="graphics-symbol"
            [attr.aria-label]="pt.seriesName + ' (' + pt.rawX + ', ' + pt.value + ')'"
            (mouseenter)="selectPoint(pt)"
            (focus)="selectPoint(pt)"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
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
      .co-scatter-dot {
        cursor: pointer;
        stroke: var(--co-surface-layer-1, #ffffff);
        stroke-width: 1;
      }
    `,
  ],
})
export class CoScatterChart {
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

  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);
  protected readonly isEmpty = computed(
    () => this.empty() || this.series().every((s) => s.data.length === 0),
  );

  protected readonly model = computed(() => {
    const list = this.series();
    const xs: number[] = [];
    const ys: number[] = [];

    list.forEach((s) => {
      s.data.forEach((d, idx) => {
        xs.push(toNumericX(d.x, idx));
        ys.push(d.y);
      });
    });

    const xMin = this.xAxis()?.min ?? (xs.length ? Math.min(...xs) : 0);
    const xMax = this.xAxis()?.max ?? (xs.length ? Math.max(...xs) : 1);
    const yMin = this.yAxis()?.min ?? (ys.length ? Math.min(...ys) : 0);
    const yMax = this.yAxis()?.max ?? (ys.length ? Math.max(...ys) : 1);
    const xSpan = xMax - xMin || 1;
    const ySpan = yMax - yMin || 1;

    const plotLeft = 48;
    const plotTop = 18;
    const plotW = 572;
    const plotH = 224;

    const points: {
      readonly key: string;
      readonly cx: number;
      readonly cy: number;
      readonly rawX: number;
      readonly value: number;
      readonly seriesName: string;
      readonly color: string;
    }[] = [];

    const legend: CoChartLegendEntry[] = [];

    list.forEach((s, sIdx) => {
      const color = resolveChartColor(sIdx, s.color, this.resolvedColors());
      legend.push({ name: s.name, color });
      s.data.forEach((d, idx) => {
        const rawX = toNumericX(d.x, idx);
        points.push({
          key: `${sIdx}-${idx}`,
          cx: plotLeft + ((rawX - xMin) / xSpan) * plotW,
          cy: plotTop + plotH - ((d.y - yMin) / ySpan) * plotH,
          rawX,
          value: d.y,
          seriesName: s.name,
          color: d.color ?? color,
        });
      });
    });

    const xTicks = computeNumericTicks(xMin, xMax, this.xAxis()?.tickCount ?? 4).map((value) => ({
      value,
      x: plotLeft + ((value - xMin) / xSpan) * plotW,
    }));

    const yTicks = computeNumericTicks(yMin, yMax, this.yAxis()?.tickCount ?? 4).map((value) => ({
      value,
      y: plotTop + plotH - ((value - yMin) / ySpan) * plotH,
    }));

    return { points, xTicks, yTicks, legend };
  });

  protected selectPoint(pt: { seriesName: string; rawX: number; value: number; color: string }): void {
    this.activeTooltip.set({
      seriesName: pt.seriesName,
      label: `x=${pt.rawX}`,
      value: pt.value,
      color: pt.color,
    });
  }
}

/**
 * Accessible semicircular Gauge Chart (`role="meter"`).
 */
@Component({
  selector: 'co-gauge-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Gauge chart'"
      [loading]="loading()"
      [empty]="empty()"
      [error]="error()"
      [showLegend]="false"
      [tooltipEnabled]="false"
    >
      <div
        class="co-gauge-wrap"
        role="meter"
        [attr.aria-label]="ariaLabel() || title() || 'Gauge'"
        [attr.aria-valuemin]="min()"
        [attr.aria-valuemax]="max()"
        [attr.aria-valuenow]="clampedValue()"
      >
        <svg class="co-gauge-svg" viewBox="0 0 220 132" aria-hidden="true">
          <path
            class="co-gauge-track"
            d="M 24 110 A 86 86 0 0 1 196 110"
            fill="none"
            stroke-width="16"
            stroke-linecap="round"
          />
          <path
            class="co-gauge-arc"
            d="M 24 110 A 86 86 0 0 1 196 110"
            fill="none"
            [attr.stroke]="activeColor()"
            stroke-width="16"
            stroke-linecap="round"
            [attr.stroke-dasharray]="arcLength"
            [attr.stroke-dashoffset]="dashOffset()"
          />
          <text class="co-gauge-val" x="110" y="98" text-anchor="middle">
            {{ clampedValue() }}{{ unit() }}
          </text>
          <text class="co-gauge-bounds" x="24" y="128" text-anchor="middle">{{ min() }}</text>
          <text class="co-gauge-bounds" x="196" y="128" text-anchor="middle">{{ max() }}</text>
        </svg>
      </div>
    </co-chart-frame>
  `,
  styles: [
    `
      .co-gauge-wrap {
        display: flex;
        justify-content: center;
      }
      .co-gauge-svg {
        width: 100%;
        max-width: 240px;
        height: auto;
      }
      .co-gauge-track {
        stroke: var(--co-surface-layer-2, #e2e6ea);
      }
      .co-gauge-arc {
        transition: stroke-dashoffset 220ms ease;
      }
      .co-gauge-val {
        fill: var(--co-text-primary, #1d1d1b);
        font-size: 24px;
        font-weight: 700;
        font-family: var(--co-font-mono, monospace);
      }
      .co-gauge-bounds {
        fill: var(--co-text-secondary, #4a525a);
        font-size: 11px;
        font-family: var(--co-font-mono, monospace);
      }
    `,
  ],
})
export class CoGaugeChart {
  private readonly colorDir = inject(CoColorDirective);

  readonly value = input<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly unit = input<string>('%');
  readonly thresholds = input<readonly CoGaugeThreshold[]>([]);
  protected readonly color = computed(() => this.colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);

  protected readonly arcLength = Math.PI * 86;

  protected readonly clampedValue = computed(() =>
    Math.max(this.min(), Math.min(this.max(), this.value())),
  );

  protected readonly dashOffset = computed(() => {
    const span = this.max() - this.min() || 1;
    const ratio = (this.clampedValue() - this.min()) / span;
    return Number((this.arcLength * (1 - ratio)).toFixed(2));
  });

  protected readonly activeColor = computed(() => {
    const v = this.clampedValue();
    const sorted = [...this.thresholds()].sort((a, b) => a.value - b.value);
    let chosen = this.color();
    for (const stop of sorted) {
      if (v >= stop.value) chosen = stop.color;
    }
    return chosen;
  });
}

/**
 * Compact inline Sparkline for KPI cards, tables, and summary dashboards.
 */
@Component({
  selector: 'co-sparkline',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #sparkWrap
      class="co-sparkline-wrap"
      (pointermove)="onPointerMove($event)"
      (mousemove)="onPointerMove($event)"
      (mouseleave)="hoveredPoint.set(null)"
    >
      <svg
        class="co-sparkline-svg"
        [attr.viewBox]="'0 0 ' + width() + ' ' + height()"
        role="img"
        [attr.aria-label]="ariaLabel()"
      >
        @if (fill() && geometry().areaPath) {
          <path [attr.d]="geometry().areaPath" [attr.fill]="color()" fill-opacity="0.18" />
        }
        @if (geometry().linePath) {
          <path
            [attr.d]="geometry().linePath"
            [attr.stroke]="color()"
            fill="none"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        }
        @for (pt of geometry().coords; track $index) {
          <circle
            class="co-spark-hit"
            [attr.cx]="pt.x"
            [attr.cy]="pt.y"
            r="6"
            fill="transparent"
            tabindex="0"
            [attr.aria-label]="'Point ' + ($index + 1) + ': ' + pt.value"
            (mouseenter)="hoveredPoint.set(pt)"
            (focus)="onPointFocus($event, pt)"
            (blur)="hoveredPoint.set(null)"
          />
          @if (hoveredPoint()?.index === $index) {
            <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="3.5" [attr.fill]="color()" />
          }
        }
        @if (showEndDot() && !hoveredPoint() && geometry().lastPoint; as last) {
          <circle [attr.cx]="last.x" [attr.cy]="last.y" r="3" [attr.fill]="color()" />
        }
      </svg>

      @if (hoveredPoint(); as tip) {
        <div
          class="co-spark-tooltip"
          [class.co-spark-tooltip--left]="tooltipFlipLeft()"
          [style.left.px]="tooltipX()"
          [style.top.px]="tooltipY()"
          role="status"
          aria-live="polite"
        >
          <span class="co-spark-dot" [style.background]="color()" aria-hidden="true"></span>
          <span>{{ tip.value }}</span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-block;
        width: 100%;
      }
      .co-sparkline-wrap {
        position: relative;
        width: 100%;
      }
      .co-sparkline-svg {
        width: 100%;
        height: auto;
        display: block;
      }
      .co-spark-hit {
        cursor: pointer;
      }
      .co-spark-hit:focus {
        outline: none;
      }
      .co-spark-tooltip {
        position: absolute;
        z-index: 25;
        pointer-events: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: var(--co-radius-sm, 4px);
        background: var(--co-surface-layer-2, #2f2f2b);
        color: var(--co-text-primary, #f6f6f6);
        border: 1px solid var(--co-border-strong, #6c6c66);
        box-shadow: var(--co-shadow-md, 0 6px 18px rgba(0, 0, 0, 0.25));
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.74rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        transform: translate(12px, -50%);
      }
      .co-spark-tooltip--left {
        transform: translate(calc(-100% - 12px), -50%);
      }
      .co-spark-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
      }
    `,
  ],
})
export class CoSparkline {
  private readonly colorDir = inject(CoColorDirective);

  readonly data = input<readonly number[]>([]);
  readonly width = input<number>(140);
  readonly height = input<number>(36);
  protected readonly color = computed(() => this.colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)');
  readonly fill = input<boolean>(true);
  readonly showEndDot = input<boolean>(true);
  readonly ariaLabel = input<string>('Trend sparkline');

  private readonly sparkWrap = viewChild<ElementRef<HTMLElement>>('sparkWrap');
  protected readonly hoveredPoint = signal<{
    readonly index: number;
    readonly x: number;
    readonly y: number;
    readonly value: number;
  } | null>(null);
  protected readonly tooltipX = signal<number>(12);
  protected readonly tooltipY = signal<number>(16);
  protected readonly tooltipFlipLeft = signal<boolean>(false);

  protected readonly geometry = computed(() => {
    const pts = this.data();
    const w = this.width();
    const h = this.height();
    const pad = 4;
    if (pts.length === 0) {
      return {
        linePath: '',
        areaPath: '',
        coords: [] as readonly { readonly index: number; readonly x: number; readonly y: number; readonly value: number }[],
        lastPoint: null as { readonly x: number; readonly y: number } | null,
      };
    }
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;

    const coords = pts.map((v, i) => ({
      index: i,
      value: v,
      x: pts.length === 1 ? w / 2 : pad + (i / (pts.length - 1)) * (w - pad * 2),
      y: pad + (h - pad * 2) - ((v - min) / span) * (h - pad * 2),
    }));

    const linePath = coords
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 1
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(h - pad).toFixed(1)} L${coords[0].x.toFixed(1)},${(h - pad).toFixed(1)} Z`
        : '';

    return { linePath, areaPath, coords, lastPoint: coords[coords.length - 1] };
  });

  protected onPointerMove(event: MouseEvent): void {
    const wrap = this.sparkWrap()?.nativeElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = Math.max(4, Math.min(rect.width - 4, event.clientX - rect.left));
    const relY = Math.max(12, Math.min(rect.height - 12, event.clientY - rect.top));
    this.tooltipX.set(Math.round(relX));
    this.tooltipY.set(Math.round(relY));
    this.tooltipFlipLeft.set(rect.width - relX < 84 && relX > rect.width * 0.45);
  }

  protected onPointFocus(
    event: FocusEvent,
    pt: { readonly index: number; readonly x: number; readonly y: number; readonly value: number },
  ): void {
    this.hoveredPoint.set(pt);
    const wrap = this.sparkWrap()?.nativeElement;
    const target = event.target as Element | null;
    if (!wrap || !target) return;
    const rect = wrap.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const relX = tRect.left + tRect.width / 2 - rect.left;
    const relY = tRect.top + tRect.height / 2 - rect.top;
    this.tooltipX.set(Math.round(relX));
    this.tooltipY.set(Math.round(relY));
    this.tooltipFlipLeft.set(rect.width - relX < 84 && relX > rect.width * 0.45);
  }
}

/**
 * Accessible KPI Card with value, trend delta badge, optional sparkline, and loading/error states.
 */
@Component({
  selector: 'co-kpi-card',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoSparkline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="co-kpi-card"
      [attr.aria-label]="label()"
      [attr.aria-busy]="loading()"
    >
      <div class="co-kpi-header">
        <span class="co-kpi-label">{{ label() }}</span>
        @if (delta() !== null && delta() !== undefined) {
          <span class="co-kpi-delta" [attr.data-trend]="trend()">
            {{ delta() }}
          </span>
        }
      </div>

      @if (loading()) {
        <div class="co-kpi-skeleton" role="status">Loading…</div>
      } @else if (error()) {
        <p class="co-kpi-error" role="alert">{{ error() }}</p>
      } @else {
        <div class="co-kpi-value">{{ value() }}</div>
        @if (subtitle()) {
          <p class="co-kpi-subtitle">{{ subtitle() }}</p>
        }
        @if (sparklineData().length > 0) {
          <co-sparkline
            class="co-kpi-spark"
            [data]="sparklineData()"
            [color]="sparklineColor()"
            [ariaLabel]="label() + ' trend'"
          />
        }
      }
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
      }
      .co-kpi-card {
        box-sizing: border-box;
        height: 100%;
        padding: var(--co-space-4, 1rem);
        border-radius: var(--co-radius-lg, 12px);
        background: var(--co-surface-layer-1, #ffffff);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        color: var(--co-text-primary, #1d1d1b);
        font-family: var(--co-font-sans, system-ui, sans-serif);
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-kpi-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-kpi-label {
        font-size: 0.82rem;
        font-weight: 500;
        color: var(--co-text-secondary, #4a525a);
      }
      .co-kpi-value {
        font-size: 1.75rem;
        font-weight: 700;
        line-height: 1.15;
        font-family: var(--co-font-mono, monospace);
      }
      .co-kpi-subtitle {
        margin: 0;
        font-size: 0.78rem;
        color: var(--co-text-helper, #6b7280);
      }
      .co-kpi-delta {
        display: inline-flex;
        align-items: center;
        line-height: 1.25;
        font-size: 0.75rem;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-status-neutral-bg, #f3f4f6);
        color: var(--co-status-neutral, #4b5563);
      }
      .co-kpi-delta[data-trend='up'] {
        background: var(--co-status-success-bg, #dcfce7);
        color: var(--co-status-success, #15803d);
      }
      .co-kpi-delta[data-trend='down'] {
        background: var(--co-status-error-bg, #fee2e2);
        color: var(--co-status-error, #dc2626);
      }
      .co-kpi-error {
        margin: 0;
        font-size: 0.82rem;
        color: var(--co-status-error, #dc2626);
      }
      .co-kpi-skeleton {
        font-size: 0.85rem;
        color: var(--co-text-helper, #6b7280);
      }
    `,
  ],
})
export class CoKpiCard {
  readonly label = input.required<string>();
  readonly value = input<string | number>('—');
  readonly subtitle = input<string>('');
  readonly delta = input<string | null>(null);
  readonly trend = input<'up' | 'down' | 'neutral'>('neutral');
  readonly sparklineData = input<readonly number[]>([]);
  readonly sparklineColor = input<string>('var(--co-accent, #1652cc)');
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
}

/**
 * Lightweight, zero-Material standalone accessible Data Table with column sorting (`aria-sort`),
 * client-side search filter, pagination, and shared loading/empty/error states.
 */
@Component({
  selector: 'co-data-table',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Data table'"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [showLegend]="false"
      [tooltipEnabled]="false"
    >
      @if (searchable()) {
        <div class="co-dt-toolbar">
          <input
            type="search"
            class="co-dt-search"
            [value]="query()"
            [placeholder]="resolvedSearchPlaceholder()"
            aria-label="Filter table rows"
            (input)="onSearch($event)"
          />
        </div>
      }

      <div class="co-dt-scroll">
        <table class="co-dt-table">
          <thead>
            <tr>
              @for (col of columns(); track col.key) {
                <th
                  scope="col"
                  [style.text-align]="col.align ?? 'left'"
                  [attr.aria-sort]="getAriaSort(col.key)"
                >
                  @if (col.sortable !== false) {
                    <button type="button" class="co-dt-sort-btn" (click)="toggleSort(col.key)">
                      <span>{{ col.label }}</span>
                      @if (sortKey() === col.key) {
                        <span aria-hidden="true">{{ sortDirection() === 'asc' ? '▲' : '▼' }}</span>
                      }
                    </button>
                  } @else {
                    <span>{{ col.label }}</span>
                  }
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of pagedRows(); track $index) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td [style.text-align]="col.align ?? 'left'">
                    {{ formatCell(col, row) }}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (totalPages() > 1) {
        <nav class="co-dt-pager" aria-label="Table pagination">
          <button
            type="button"
            class="co-dt-page-btn"
            [disabled]="currentPage() <= 1"
            (click)="goToPage(currentPage() - 1)"
          >
            Previous
          </button>
          <span class="co-dt-page-info">
            Page {{ currentPage() }} of {{ totalPages() }}
          </span>
          <button
            type="button"
            class="co-dt-page-btn"
            [disabled]="currentPage() >= totalPages()"
            (click)="goToPage(currentPage() + 1)"
          >
            Next
          </button>
        </nav>
      }
    </co-chart-frame>
  `,
  styles: [
    `
      .co-dt-toolbar {
        margin-bottom: var(--co-space-2, 0.5rem);
      }
      .co-dt-search {
        width: 100%;
        max-width: 280px;
        padding: 6px 10px;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-border-strong, #cbd2d9);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        font-size: 0.85rem;
      }
      .co-dt-scroll {
        width: 100%;
        overflow-x: auto;
      }
      .co-dt-table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
        font-size: 0.85rem;
      }
      .co-dt-table th,
      .co-dt-table td {
        padding: 10px 12px;
        vertical-align: middle;
        border-bottom: 1px solid var(--co-table-divider, rgba(128, 128, 128, 0.14));
      }
      .co-dt-table tbody tr:last-child td {
        border-bottom: 0;
      }
      .co-dt-table tbody tr:hover td {
        background: var(--co-table-row-hover, rgba(128, 128, 128, 0.06));
      }
      .co-dt-table th {
        font-weight: 500;
        border-bottom: 0;
        color: var(--co-text-secondary, #4a525a);
        background: var(--co-table-header-bg, var(--co-surface-layer-2, #1b1b19));
      }
      .co-dt-table th:first-child {
        border-top-left-radius: var(--co-radius-md, 6px);
        border-bottom-left-radius: var(--co-radius-md, 6px);
      }
      .co-dt-table th:last-child {
        border-top-right-radius: var(--co-radius-md, 6px);
        border-bottom-right-radius: var(--co-radius-md, 6px);
      }
      .co-dt-sort-btn {
        cursor: pointer;
        border: none;
        background: transparent;
        color: inherit;
        font: inherit;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 0;
      }
      .co-dt-pager {
        margin-top: var(--co-space-3, 0.75rem);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-dt-page-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border: 1px solid var(--co-border-strong, #cbd2d9);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        border-radius: var(--co-radius-sm, 4px);
        padding: 4px 10px;
        font-size: 0.78rem;
      }
      .co-dt-page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .co-dt-page-info {
        font-size: 0.78rem;
        color: var(--co-text-secondary, #4a525a);
      }
    `,
  ],
})
export class CoDataTable<TRow extends Record<string, unknown> = Record<string, unknown>> {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly rows = input<readonly TRow[]>([]);
  readonly columns = input<readonly CoDataTableColumn<TRow>[]>([]);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly searchable = input<boolean>(true);
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly pageSize = input<number>(10);
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);

  protected readonly resolvedSearchPlaceholder = computed(
    () =>
      this.searchPlaceholder() ??
      this.labels?.charts?.searchPlaceholder ??
      this.labels?.common?.search ??
      'Filter rows…',
  );

  protected readonly query = signal<string>('');
  protected readonly sortKey = signal<string | null>(null);
  protected readonly sortDirection = signal<'asc' | 'desc'>('asc');
  protected readonly currentPage = signal<number>(1);

  protected readonly filteredRows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.rows();
    if (!q) return list;
    return list.filter((row) =>
      this.columns().some((col) => {
        const text = this.formatCell(col, row).toLowerCase();
        return text.includes(q);
      }),
    );
  });

  protected readonly sortedRows = computed(() => {
    const key = this.sortKey();
    const list = [...this.filteredRows()];
    if (!key) return list;
    const dir = this.sortDirection() === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const va = a[key];
      const vb = b[key];
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va ?? '').localeCompare(String(vb ?? '')) * dir;
    });
  });

  protected readonly totalPages = computed(() => {
    const size = Math.max(1, this.pageSize());
    return Math.max(1, Math.ceil(this.sortedRows().length / size));
  });

  protected readonly pagedRows = computed(() => {
    const size = Math.max(1, this.pageSize());
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * size;
    return this.sortedRows().slice(start, start + size);
  });

  protected readonly isEmpty = computed(() => this.empty() || this.rows().length === 0);

  protected onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.query.set(target?.value ?? '');
    this.currentPage.set(1);
  }

  protected toggleSort(key: string): void {
    if (this.sortKey() === key) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
    this.currentPage.set(1);
  }

  protected getAriaSort(key: string): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.sortDirection() === 'asc' ? 'ascending' : 'descending';
  }

  protected goToPage(page: number): void {
    this.currentPage.set(Math.max(1, Math.min(this.totalPages(), page)));
  }

  protected formatCell(col: CoDataTableColumn<TRow>, row: TRow): string {
    const value = row[col.key];
    if (col.format) return col.format(value, row);
    if (value === null || value === undefined) return '—';
    return String(value);
  }
}
