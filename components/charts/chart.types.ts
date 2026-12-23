/** Single point in a chart series. */
export interface CoChartDatum {
  readonly label?: string;
  readonly x?: number | string | Temporal.Instant | Temporal.PlainDate;
  readonly y: number;
  readonly color?: string;
  readonly meta?: Readonly<Record<string, unknown>>;
}

/** Named data series shared across Line, Area, Bar, Pie, Scatter, and Sparkline charts. */
export interface CoChartSeries {
  readonly id?: string;
  readonly name: string;
  readonly data: readonly CoChartDatum[];
  readonly color?: string;
}

/** Axis configuration shared across Cartesian charts. */
export interface CoChartAxisConfig {
  readonly label?: string;
  readonly min?: number;
  readonly max?: number;
  readonly tickCount?: number;
  readonly grid?: boolean;
  readonly format?: (value: number | string) => string;
}

/** Hover/focus tooltip descriptor. */
export interface CoChartTooltipItem {
  readonly seriesName: string;
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly x?: number | string;
}

/** Legend display configuration. */
export interface CoChartLegendConfig {
  readonly visible?: boolean;
  readonly position?: 'top' | 'bottom';
}

/** Legend entry rendered by `CoChartFrame`. */
export interface CoChartLegendEntry {
  readonly name: string;
  readonly color: string;
}

/** Single cell in a 2D heatmap. */
export interface CoHeatmapCell {
  readonly x: string;
  readonly y: string;
  readonly value: number;
}

/** Gauge color threshold stop. */
export interface CoGaugeThreshold {
  readonly value: number;
  readonly color: string;
}

/** Column definition for `CoDataTable`. */
export interface CoDataTableColumn<TRow = Record<string, unknown>> {
  readonly key: string;
  readonly label: string;
  readonly sortable?: boolean;
  readonly align?: 'left' | 'center' | 'right';
  readonly format?: (value: unknown, row: TRow) => string;
}

/** Accessible default color palette compatible with light and dark modes. */
export const DEFAULT_CO_CHART_COLORS: readonly string[] = [
  'var(--co-chart-color-1, #0f6b57)',
  'var(--co-chart-color-2, #0284c7)',
  'var(--co-chart-color-3, #d97706)',
  'var(--co-chart-color-4, #7c3aed)',
  'var(--co-chart-color-5, #e11d48)',
  'var(--co-chart-color-6, #0d9488)',
];

/** Resolves the series color from series override, custom palette, or default palette. */
export function resolveChartColor(
  index: number,
  seriesColor?: string,
  customColors?: readonly string[] | null,
): string {
  if (seriesColor) return seriesColor;
  const palette = customColors && customColors.length > 0 ? customColors : DEFAULT_CO_CHART_COLORS;
  return palette[index % palette.length];
}

/** Formats an axis/point X value, natively supporting TC39 `Temporal.Instant` and `Temporal.PlainDate`. */
export function formatChartXValue(
  x: CoChartDatum['x'],
  fallbackLabel?: string,
  index = 0,
): string {
  if (fallbackLabel) return fallbackLabel;
  if (x === undefined) return String(index + 1);
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  if (x instanceof Temporal.Instant) {
    const zdt = x.toZonedDateTimeISO('UTC');
    return `${String(zdt.hour).padStart(2, '0')}:${String(zdt.minute).padStart(2, '0')}`;
  }
  if (x instanceof Temporal.PlainDate) {
    return x.toString();
  }
  return String(index + 1);
}

/** Converts an X value into a numeric coordinate suitable for time-series and scatter calculations. */
export function toNumericX(x: CoChartDatum['x'], index: number): number {
  if (typeof x === 'number' && Number.isFinite(x)) return x;
  if (x instanceof Temporal.Instant) return x.epochMilliseconds;
  if (x instanceof Temporal.PlainDate) {
    return x.toZonedDateTime('UTC').epochMilliseconds;
  }
  return index;
}

/**
 * Largest-Triangle-Three-Buckets (LTTB) downsampling for high-volume time series.
 * Preserves visual shape, peaks, and troughs while bounding rendered SVG nodes.
 */
export function downsampleLTTB<T extends { readonly y: number; readonly x?: CoChartDatum['x'] }>(
  points: readonly T[],
  threshold: number,
): readonly T[] {
  const len = points.length;
  if (threshold < 3 || len <= threshold) {
    return points;
  }

  const sampled: T[] = [points[0]];
  const bucketSize = (len - 2) / (threshold - 2);
  let aIndex = 0;

  for (let i = 0; i < threshold - 2; i += 1) {
    const rangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const rangeEnd = Math.min(Math.floor((i + 2) * bucketSize) + 1, len);
    const rangeLen = Math.max(1, rangeEnd - rangeStart);

    let avgX = 0;
    let avgY = 0;
    for (let j = rangeStart; j < rangeEnd; j += 1) {
      avgX += toNumericX(points[j].x, j);
      avgY += points[j].y;
    }
    avgX /= rangeLen;
    avgY /= rangeLen;

    const bucketStart = Math.floor(i * bucketSize) + 1;
    const bucketEnd = Math.min(Math.floor((i + 1) * bucketSize) + 1, len - 1);

    const pointAX = toNumericX(points[aIndex].x, aIndex);
    const pointAY = points[aIndex].y;

    let maxArea = -1;
    let bestIndex = bucketStart;

    for (let j = bucketStart; j < bucketEnd; j += 1) {
      const pointBX = toNumericX(points[j].x, j);
      const area =
        Math.abs((pointAX - avgX) * (points[j].y - pointAY) - (pointAX - pointBX) * (avgY - pointAY)) * 0.5;
      if (area > maxArea) {
        maxArea = area;
        bestIndex = j;
      }
    }

    sampled.push(points[bestIndex]);
    aIndex = bestIndex;
  }

  sampled.push(points[len - 1]);
  return sampled;
}

/** Generates evenly spaced numeric ticks between `min` and `max`. */
export function computeNumericTicks(min: number, max: number, count = 4): readonly number[] {
  const safeCount = Math.max(2, count);
  if (max <= min) return [min, min + 1];
  const step = (max - min) / (safeCount - 1);
  return Array.from({ length: safeCount }, (_, i) => Number((min + step * i).toFixed(2)));
}
