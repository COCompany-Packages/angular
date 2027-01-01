import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CO_CHARTS_CONFIG, CO_LABELS_CONFIG } from '@co-company/angular';
import { CoChartFrame } from './chart-frame.component';
import {
  computeNumericTicks,
  formatChartXValue,
  resolveChartColor,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoChartSeries,
  type CoChartTooltipItem,
} from './chart.types';

interface BarRect {
  readonly key: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly seriesName: string;
  readonly label: string;
  readonly value: number;
}

interface PieSlice {
  readonly key: string;
  readonly path: string;
  readonly color: string;
  readonly label: string;
  readonly value: number;
  readonly percentage: number;
}

const SVG_W = 640;
const SVG_H = 280;
const PAD = { top: 18, right: 20, bottom: 38, left: 48 };
const PLOT_W = SVG_W - PAD.left - PAD.right;
const PLOT_H = SVG_H - PAD.top - PAD.bottom;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArcSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const sweep = Math.min(359.99, Math.max(0.01, endDeg - startDeg));
  const adjustedEnd = startDeg + sweep;
  const startOuter = polarToCartesian(cx, cy, outerR, adjustedEnd);
  const endOuter = polarToCartesian(cx, cy, outerR, startDeg);
  const largeArc = sweep > 180 ? 1 : 0;

  if (innerR <= 0) {
    return [
      `M ${cx} ${cy}`,
      `L ${startOuter.x.toFixed(2)} ${startOuter.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 0 ${endOuter.x.toFixed(2)} ${endOuter.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  const startInner = polarToCartesian(cx, cy, innerR, adjustedEnd);
  const endInner = polarToCartesian(cx, cy, innerR, startDeg);
  return [
    `M ${startOuter.x.toFixed(2)} ${startOuter.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 0 ${endOuter.x.toFixed(2)} ${endOuter.y.toFixed(2)}`,
    `L ${endInner.x.toFixed(2)} ${endInner.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 1 ${startInner.x.toFixed(2)} ${startInner.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Responsive standalone Bar Chart supporting both grouped and stacked (`[stacked]="true"`)
 * multi-series visualizations, keyboard navigation, tooltips, and light/dark theming.
 */
@Component({
  selector: 'co-bar-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || 'Bar chart'"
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
        [attr.aria-label]="ariaLabel() || title() || 'Bar chart visualization'"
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

        @for (cat of model().categories; track cat.label) {
          <text class="co-axis-text" [attr.x]="cat.centerX" [attr.y]="svgHeight - 10" text-anchor="middle">
            {{ cat.label }}
          </text>
        }

        @for (bar of model().bars; track bar.key) {
          <rect
            class="co-bar-rect"
            [attr.x]="bar.x"
            [attr.y]="bar.y"
            [attr.width]="bar.width"
            [attr.height]="bar.height"
            [attr.fill]="bar.color"
            rx="3"
            tabindex="0"
            role="graphics-symbol"
            [attr.aria-label]="bar.seriesName + ' ' + bar.label + ': ' + bar.value"
            (mouseenter)="selectBar(bar)"
            (focus)="selectBar(bar)"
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
      .co-bar-rect {
        cursor: pointer;
        transition: opacity 120ms ease;
      }
      .co-bar-rect:hover,
      .co-bar-rect:focus {
        opacity: 0.85;
        outline: none;
      }
    `,
  ],
})
export class CoBarChart {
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

  protected readonly svgWidth = SVG_W;
  protected readonly svgHeight = SVG_H;
  protected readonly padLeft = PAD.left;
  protected readonly padRight = PAD.right;
  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  protected readonly isEmpty = computed(
    () => this.empty() || this.series().every((s) => s.data.length === 0),
  );

  protected readonly model = computed(() => {
    const list = this.series();
    const stacked = this.stacked();
    const colors = this.resolvedColors();
    const yAxis = this.yAxis();

    const categoryLabels: string[] = [];
    for (const s of list) {
      s.data.forEach((d, idx) => {
        const label = formatChartXValue(d.x, d.label, idx);
        if (!categoryLabels.includes(label)) categoryLabels.push(label);
      });
    }

    const numCats = Math.max(1, categoryLabels.length);
    let maxVal = 0;

    if (stacked) {
      for (const label of categoryLabels) {
        let sum = 0;
        for (const s of list) {
          const found = s.data.find((d, i) => formatChartXValue(d.x, d.label, i) === label);
          if (found) sum += Math.max(0, found.y);
        }
        if (sum > maxVal) maxVal = sum;
      }
    } else {
      for (const s of list) {
        for (const d of s.data) {
          if (d.y > maxVal) maxVal = d.y;
        }
      }
    }

    const yMin = yAxis?.min ?? 0;
    const yMax = yAxis?.max ?? (maxVal <= yMin ? yMin + 1 : maxVal);
    const ySpan = yMax - yMin || 1;

    const groupWidth = PLOT_W / numCats;
    const innerPad = Math.min(14, groupWidth * 0.16);
    const usableGroupW = Math.max(8, groupWidth - innerPad * 2);

    const bars: BarRect[] = [];
    const legend: CoChartLegendEntry[] = list.map((s, idx) => ({
      name: s.name,
      color: resolveChartColor(idx, s.color, colors),
    }));

    categoryLabels.forEach((catLabel, catIdx) => {
      const groupLeft = PAD.left + catIdx * groupWidth + innerPad;
      let stackBase = 0;

      list.forEach((s, sIdx) => {
        const datum = s.data.find((d, i) => formatChartXValue(d.x, d.label, i) === catLabel);
        if (!datum) return;
        const color = resolveChartColor(sIdx, datum.color ?? s.color, colors);
        const value = Math.max(0, datum.y);

        if (stacked) {
          const topVal = stackBase + value;
          const yTop = PAD.top + PLOT_H - ((topVal - yMin) / ySpan) * PLOT_H;
          const yBottom = PAD.top + PLOT_H - ((stackBase - yMin) / ySpan) * PLOT_H;
          stackBase = topVal;
          bars.push({
            key: `${catIdx}-${sIdx}`,
            x: groupLeft,
            y: yTop,
            width: usableGroupW,
            height: Math.max(1, yBottom - yTop),
            color,
            seriesName: s.name,
            label: catLabel,
            value: datum.y,
          });
        } else {
          const barW = Math.max(4, usableGroupW / Math.max(1, list.length) - 2);
          const x = groupLeft + sIdx * (barW + 2);
          const yTop = PAD.top + PLOT_H - ((value - yMin) / ySpan) * PLOT_H;
          const yBottom = PAD.top + PLOT_H;
          bars.push({
            key: `${catIdx}-${sIdx}`,
            x,
            y: yTop,
            width: barW,
            height: Math.max(1, yBottom - yTop),
            color,
            seriesName: s.name,
            label: catLabel,
            value: datum.y,
          });
        }
      });
    });

    const categories = categoryLabels.map((label, idx) => ({
      label,
      centerX: PAD.left + idx * groupWidth + groupWidth / 2,
    }));

    const yTicks = computeNumericTicks(yMin, yMax, yAxis?.tickCount ?? 4).map((value) => ({
      value,
      y: PAD.top + PLOT_H - ((value - yMin) / ySpan) * PLOT_H,
    }));

    return { bars, categories, yTicks, legend };
  });

  protected formatY(value: number): string {
    const fmt = this.yAxis()?.format;
    return fmt ? fmt(value) : String(value);
  }

  protected selectBar(bar: BarRect): void {
    this.activeTooltip.set({
      seriesName: bar.seriesName,
      label: bar.label,
      value: bar.value,
      color: bar.color,
    });
  }
}

/**
 * Responsive standalone Pie & Donut Chart (`[donut]="true"`).
 */
@Component({
  selector: 'co-pie-chart',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    <co-chart-frame
      [title]="title()"
      [subtitle]="subtitle()"
      [ariaLabel]="ariaLabel() || title() || (donut() ? 'Donut chart' : 'Pie chart')"
      [loading]="loading()"
      [empty]="isEmpty()"
      [error]="error()"
      [legend]="model().legend"
      [showLegend]="resolvedLegend().visible !== false"
      [legendPosition]="resolvedLegend().position ?? 'bottom'"
      [tooltipEnabled]="resolvedTooltip()"
      [activeTooltip]="activeTooltip()"
    >
      <svg
        class="co-pie-svg"
        viewBox="0 0 240 240"
        role="img"
        [attr.aria-label]="ariaLabel() || title() || 'Pie chart visualization'"
      >
        @for (slice of model().slices; track slice.key) {
          <path
            class="co-pie-slice"
            [attr.d]="slice.path"
            [attr.fill]="slice.color"
            tabindex="0"
            role="graphics-symbol"
            [attr.aria-label]="slice.label + ': ' + slice.value + ' (' + slice.percentage + '%)'"
            (mouseenter)="selectSlice(slice)"
            (focus)="selectSlice(slice)"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
        }

        @if (donut()) {
          <text class="co-donut-total" x="120" y="116" text-anchor="middle">
            {{ centerValue() ?? model().total }}
          </text>
          <text class="co-donut-label" x="120" y="136" text-anchor="middle">
            {{ resolvedCenterLabel() }}
          </text>
        }
      </svg>
    </co-chart-frame>
  `,
  styles: [
    `
      .co-pie-svg {
        width: 100%;
        max-width: 240px;
        height: auto;
        display: block;
        margin: 0 auto;
      }
      .co-pie-slice {
        cursor: pointer;
        stroke: var(--co-surface-layer-1, #ffffff);
        stroke-width: 1.5;
        transition: opacity 120ms ease;
      }
      .co-pie-slice:hover,
      .co-pie-slice:focus {
        opacity: 0.85;
        outline: none;
      }
      .co-donut-total {
        fill: var(--co-text-primary, #1d1d1b);
        font-size: 20px;
        font-weight: 700;
        font-family: var(--co-font-mono, monospace);
      }
      .co-donut-label {
        fill: var(--co-text-secondary, #4a525a);
        font-size: 11px;
      }
    `,
  ],
})
export class CoPieChart {
  private readonly chartsConfig = inject(CO_CHARTS_CONFIG, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly series = input<readonly CoChartSeries[]>([]);
  readonly donut = input<boolean>(false);
  readonly innerRadiusRatio = input<number>(0.58);
  readonly centerLabel = input<string | undefined>(undefined);
  readonly centerValue = input<string | number | null>(null);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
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
    () => this.legend() ?? this.chartsConfig?.legend ?? { visible: true, position: 'bottom' },
  );
  protected readonly resolvedCenterLabel = computed<string>(
    () => this.centerLabel() ?? this.labels?.charts?.centerLabel ?? 'Total',
  );

  protected readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  protected readonly isEmpty = computed(() => {
    if (this.empty()) return true;
    const first = this.series()[0];
    return !first || first.data.length === 0 || first.data.every((d) => d.y <= 0);
  });

  protected readonly model = computed(() => {
    const first = this.series()[0];
    const items = first?.data ?? [];
    const total = items.reduce((acc, d) => acc + Math.max(0, d.y), 0);
    const outerR = 104;
    const innerR = this.donut() ? outerR * Math.max(0.2, Math.min(0.85, this.innerRadiusRatio())) : 0;

    let currentAngle = 0;
    const slices: PieSlice[] = [];
    const legend: CoChartLegendEntry[] = [];

    items.forEach((d, idx) => {
      const value = Math.max(0, d.y);
      if (value <= 0 || total <= 0) return;
      const sweep = (value / total) * 360;
      const label = formatChartXValue(d.x, d.label, idx);
      const color = resolveChartColor(idx, d.color, this.resolvedColors());
      slices.push({
        key: `${idx}-${label}`,
        path: describeArcSlice(120, 120, outerR, innerR, currentAngle, currentAngle + sweep),
        color,
        label,
        value,
        percentage: Math.round((value / total) * 100),
      });
      legend.push({ name: `${label} (${Math.round((value / total) * 100)}%)`, color });
      currentAngle += sweep;
    });

    return { slices, total: Number(total.toFixed(2)), legend };
  });

  protected selectSlice(slice: PieSlice): void {
    this.activeTooltip.set({
      seriesName: this.series()[0]?.name ?? 'Share',
      label: `${slice.label} (${slice.percentage}%)`,
      value: slice.value,
      color: slice.color,
    });
  }
}
