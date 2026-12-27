import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type CoSkeletonVariant = 'text' | 'circle' | 'rect' | 'card' | 'table-row';

/**
 * Zero-CLS animated loading placeholder (`co-skeleton`) supporting text lines, circles,
 * rectangles, card shells, and table rows with full CSS custom property parameterization.
 */
@Component({
  selector: 'co-skeleton',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="co-skeleton-root"
      [class.co-skeleton-root--animated]="animated()"
      role="status"
      [attr.aria-label]="ariaLabel()"
      aria-busy="true"
    >
      @switch (variant()) {
        @case ('circle') {
          <span
            class="co-sk-block co-sk-circle"
            [style.width]="width() || '40px'"
            [style.height]="height() || width() || '40px'"
          ></span>
        }
        @case ('rect') {
          <span
            class="co-sk-block"
            [style.width]="width() || '100%'"
            [style.height]="height() || '120px'"
          ></span>
        }
        @case ('card') {
          <div class="co-sk-card">
            <div class="co-sk-card-head">
              <span class="co-sk-block co-sk-circle" style="width: 38px; height: 38px"></span>
              <div class="co-sk-col">
                <span class="co-sk-block co-sk-line" style="width: 55%"></span>
                <span class="co-sk-block co-sk-line co-sk-line--sm" style="width: 35%"></span>
              </div>
            </div>
            <span class="co-sk-block" style="width: 100%; height: 84px"></span>
            <span class="co-sk-block co-sk-line" style="width: 82%"></span>
          </div>
        }
        @case ('table-row') {
          <div class="co-sk-table">
            @for (row of lineIndices(); track row) {
              <div class="co-sk-row">
                <span class="co-sk-block co-sk-line" style="width: 24%"></span>
                <span class="co-sk-block co-sk-line" style="width: 28%"></span>
                <span class="co-sk-block co-sk-line" style="width: 18%"></span>
                <span class="co-sk-block co-sk-line" style="width: 14%"></span>
              </div>
            }
          </div>
        }
        @default {
          <div class="co-sk-lines" [style.width]="width() || '100%'">
            @for (idx of lineIndices(); track idx) {
              <span
                class="co-sk-block co-sk-line"
                [style.height]="height() || null"
                [style.width]="idx === lineIndices().length - 1 && lines() > 1 ? '68%' : '100%'"
              ></span>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-skeleton-root {
        width: 100%;
        height: 100%;
      }
      .co-sk-block {
        display: block;
        border-radius: var(--co-skeleton-radius, var(--co-radius-sm, 4px));
        background: var(--co-skeleton-base, var(--co-surface-layer-2, #ecece9));
      }
      .co-skeleton-root--animated .co-sk-block {
        background: linear-gradient(
          90deg,
          var(--co-skeleton-base, var(--co-surface-layer-2, #ecece9)) 25%,
          var(--co-skeleton-highlight, var(--co-surface-layer-3, #e2e2dd)) 50%,
          var(--co-skeleton-base, var(--co-surface-layer-2, #ecece9)) 75%
        );
        background-size: 200% 100%;
        animation: co-sk-shimmer 1.4s ease-in-out infinite;
      }
      .co-sk-circle {
        border-radius: 999px;
        flex-shrink: 0;
      }
      .co-sk-lines {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .co-sk-line {
        height: 12px;
      }
      .co-sk-line--sm {
        height: 9px;
      }
      .co-sk-card {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: var(--co-space-4, 1rem);
        border: 1px solid var(--co-border-subtle, #deded9);
        border-radius: var(--co-radius-md, 6px);
        background: var(--co-surface-layer-1, #ffffff);
      }
      .co-sk-card-head {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .co-sk-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .co-sk-table {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }
      .co-sk-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.55rem 0.75rem;
        border-radius: var(--co-radius-sm, 4px);
        background: var(--co-surface-layer-1, #ffffff);
        border: 1px solid var(--co-border-subtle, #deded9);
      }
      @keyframes co-sk-shimmer {
        from {
          background-position: 200% 0;
        }
        to {
          background-position: -200% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-skeleton-root--animated .co-sk-block {
          animation: none;
        }
      }
    `,
  ],
})
export class CoSkeleton {
  readonly variant = input<CoSkeletonVariant>('text');
  readonly lines = input<number>(3);
  readonly width = input<string | null>(null);
  readonly height = input<string | null>(null);
  readonly animated = input<boolean>(true);
  readonly ariaLabel = input<string>('Loading content');

  protected readonly lineIndices = computed(() =>
    Array.from({ length: Math.max(1, Math.min(20, this.lines())) }, (_, i) => i),
  );
}
