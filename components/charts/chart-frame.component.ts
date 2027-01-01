import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { CO_CHARTS_CONFIG, CO_LABELS_CONFIG } from '@co-company/angular';
import type { CoChartLegendEntry, CoChartTooltipItem } from './chart.types';

/**
 * Shared accessible container frame for all `@co-company/angular/components/charts` components.
 * Handles header, legend, smart floating pointer-tip tooltip (auto right/left flip),
 * and loading/empty/error states with runtime CSS custom properties for light and dark themes.
 */
@Component({
  selector: 'co-chart-frame',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.title]': 'null',
  },
  template: `
    <figure
      class="co-chart-card"
      role="figure"
      [attr.aria-label]="ariaLabel() || title() || 'Chart'"
      [attr.aria-busy]="loading()"
    >
      @if (title() || subtitle() || (showLegend() && legendPosition() === 'top' && legend().length > 0)) {
        <header class="co-chart-header">
          <div class="co-chart-headings">
            @if (title()) {
              <figcaption class="co-chart-title">{{ title() }}</figcaption>
            }
            @if (subtitle()) {
              <p class="co-chart-subtitle">{{ subtitle() }}</p>
            }
          </div>

          @if (showLegend() && legendPosition() === 'top' && legend().length > 0) {
            <ul class="co-chart-legend" role="list" aria-label="Chart legend">
              @for (item of legend(); track item.name) {
                <li class="co-chart-legend-item">
                  <span class="co-chart-swatch" [style.background]="item.color" aria-hidden="true"></span>
                  <span>{{ item.name }}</span>
                </li>
              }
            </ul>
          }
        </header>
      }

      @if (loading()) {
        <div class="co-chart-state co-chart-state--loading" role="status" aria-live="polite">
          <span class="co-chart-spinner" aria-hidden="true"></span>
          <span>{{ resolvedLoadingMessage() }}</span>
        </div>
      } @else if (error()) {
        <div class="co-chart-state co-chart-state--error" role="alert">
          <span>{{ error() }}</span>
        </div>
      } @else if (empty()) {
        <div class="co-chart-state co-chart-state--empty" role="status">
          <span>{{ resolvedEmptyMessage() }}</span>
        </div>
      } @else {
        <div
          #canvasEl
          class="co-chart-canvas"
          (pointermove)="onCanvasPointerMove($event)"
          (mousemove)="onCanvasPointerMove($event)"
          (focusin)="onCanvasFocusIn($event)"
        >
          <ng-content />

          @if (tooltipEnabled() && activeTooltip(); as tip) {
            <div
              class="co-chart-tooltip"
              [class.co-chart-tooltip--left]="tooltipFlipLeft()"
              [style.left.px]="tooltipX()"
              [style.top.px]="tooltipY()"
              role="status"
              aria-live="polite"
            >
              <span class="co-chart-swatch" [style.background]="tip.color" aria-hidden="true"></span>
              <strong class="co-chart-tooltip-series">{{ tip.seriesName }}</strong>
              <span class="co-chart-tooltip-label">{{ tip.label }}:</span>
              <span class="co-chart-tooltip-val">{{ tip.value }}</span>
            </div>
          }
        </div>
      }

      @if (!loading() && !error() && !empty() && showLegend() && legendPosition() === 'bottom' && legend().length > 0) {
        <ul class="co-chart-legend co-chart-legend--bottom" role="list" aria-label="Chart legend">
          @for (item of legend(); track item.name) {
            <li class="co-chart-legend-item">
              <span class="co-chart-swatch" [style.background]="item.color" aria-hidden="true"></span>
              <span>{{ item.name }}</span>
            </li>
          }
        </ul>
      }
    </figure>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }

      .co-chart-card {
        box-sizing: border-box;
        height: 100%;
        margin: 0;
        padding: var(--co-space-4, 1rem);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-lg, 12px);
        font-family: var(--co-font-sans, system-ui, sans-serif);
        display: flex;
        flex-direction: column;
        gap: var(--co-space-3, 0.75rem);
      }

      .co-chart-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }

      .co-chart-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--co-text-primary, #1d1d1b);
      }

      .co-chart-subtitle {
        margin: 2px 0 0;
        font-size: 0.8rem;
        color: var(--co-text-secondary, #4a525a);
      }

      .co-chart-legend {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-3, 0.75rem);
        font-size: 0.78rem;
        color: var(--co-text-secondary, #4a525a);
      }

      .co-chart-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .co-chart-swatch {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        display: inline-block;
        flex-shrink: 0;
      }

      .co-chart-canvas {
        position: relative;
        flex: 1;
        width: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        overflow: visible;
      }

      .co-chart-state {
        min-height: 140px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--co-space-2, 0.5rem);
        border-radius: var(--co-radius-md, 8px);
        background: var(--co-surface-layer-2, #f1f3f5);
        color: var(--co-text-secondary, #4a525a);
        font-size: 0.875rem;
        padding: var(--co-space-4, 1rem);
      }

      .co-chart-state--error {
        background: var(--co-status-error-bg, #fee2e2);
        color: var(--co-status-error, #dc2626);
      }

      .co-chart-spinner {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid var(--co-border-strong, #cbd2d9);
        border-top-color: var(--co-accent, #1652cc);
        animation: co-chart-spin 0.8s linear infinite;
      }

      .co-chart-tooltip {
        position: absolute;
        z-index: 25;
        pointer-events: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        font-size: 0.78rem;
        line-height: 1.3;
        white-space: nowrap;
        border-radius: var(--co-radius-md, 6px);
        background: var(--co-surface-layer-2, #2f2f2b);
        color: var(--co-text-primary, #f6f6f6);
        border: 1px solid var(--co-border-strong, #6c6c66);
        box-shadow: var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.28));
        transform: translate(14px, -50%);
        transition: opacity 120ms ease;
      }

      .co-chart-tooltip--left {
        transform: translate(calc(-100% - 14px), -50%);
      }

      .co-chart-tooltip-series {
        font-weight: 500;
      }

      .co-chart-tooltip-label {
        color: var(--co-text-secondary, #ccccc7);
      }

      .co-chart-tooltip-val {
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }

      @keyframes co-chart-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class CoChartFrame {
  private readonly chartsConfig = inject(CO_CHARTS_CONFIG, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly loading = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly loadingMessage = input<string | undefined>(undefined);
  readonly emptyMessage = input<string | undefined>(undefined);
  readonly legend = input<readonly CoChartLegendEntry[]>([]);
  readonly showLegend = input<boolean>(true);
  readonly legendPosition = input<'top' | 'bottom'>('top');
  readonly tooltipEnabled = input<boolean>(true);
  readonly activeTooltip = input<CoChartTooltipItem | null>(null);

  protected readonly resolvedLoadingMessage = computed(
    () =>
      this.loadingMessage() ??
      this.chartsConfig?.loadingMessage ??
      this.labels?.charts?.loading ??
      this.labels?.common?.loading ??
      'Loading chart data…',
  );
  protected readonly resolvedEmptyMessage = computed(
    () =>
      this.emptyMessage() ??
      this.chartsConfig?.emptyMessage ??
      this.labels?.charts?.empty ??
      this.labels?.common?.empty ??
      'No data available.',
  );

  private readonly canvasEl = viewChild<ElementRef<HTMLElement>>('canvasEl');

  protected readonly tooltipX = signal<number>(16);
  protected readonly tooltipY = signal<number>(24);
  protected readonly tooltipFlipLeft = signal<boolean>(false);

  protected onCanvasPointerMove(event: MouseEvent): void {
    const canvas = this.canvasEl()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.updateTooltipPosition(event.clientX - rect.left, event.clientY - rect.top, rect);
  }

  protected onCanvasFocusIn(event: FocusEvent): void {
    const canvas = this.canvasEl()?.nativeElement;
    const target = event.target as Element | null;
    if (!canvas || !target || target === canvas) return;
    const rect = canvas.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = targetRect.left + targetRect.width / 2 - rect.left;
    const relY = targetRect.top + targetRect.height / 2 - rect.top;
    this.updateTooltipPosition(relX, relY, rect);
  }

  private updateTooltipPosition(rawX: number, rawY: number, rect: DOMRect): void {
    const clampedX = Math.max(8, Math.min(rect.width - 8, rawX));
    const clampedY = Math.max(22, Math.min(rect.height - 22, rawY));
    const spaceRight = rect.width - clampedX;
    const shouldFlipLeft = spaceRight < 185 && clampedX > rect.width * 0.42;

    this.tooltipX.set(Math.round(clampedX));
    this.tooltipY.set(Math.round(clampedY));
    this.tooltipFlipLeft.set(shouldFlipLeft);
  }
}
