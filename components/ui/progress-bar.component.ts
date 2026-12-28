import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CoColorDirective } from '@co-company/angular/directives';

export type CoProgressMode = 'determinate' | 'indeterminate' | 'buffer';
export type CoProgressVariant = 'primary' | 'info' | 'success' | 'warning' | 'error';
export type CoProgressSize = 'sm' | 'md' | 'lg';

/**
 * Accessible, GPU-accelerated Progress Bar (`co-progress-bar`) supporting `determinate`,
 * `indeterminate`, and `buffer` modes, semantic variants, custom color override,
 * optional animated stripes, live percentage readout, and full CSS token parameterization.
 */
@Component({
  selector: 'co-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  host: { '[attr.title]': 'null' },
  template: `
    <div
      class="co-progress"
      [class]="'co-progress co-progress--' + variant() + ' co-progress--' + size()"
      [style.--co-progress-fill]="colorDir.resolvedColor()"
    >
      @if (label() || (showValue() && mode() !== 'indeterminate')) {
        <div class="co-progress-header">
          @if (label()) {
            <span class="co-progress-label">{{ label() }}</span>
          }
          @if (showValue() && mode() !== 'indeterminate') {
            <span class="co-progress-value">{{ displayValue() }}</span>
          }
        </div>
      }

      <div
        class="co-progress-track"
        role="progressbar"
        [attr.aria-label]="ariaLabel() || label() || 'Progress'"
        [attr.aria-valuemin]="0"
        [attr.aria-valuemax]="max()"
        [attr.aria-valuenow]="mode() === 'indeterminate' ? null : clampedValue()"
      >
        @if (mode() === 'buffer') {
          <div class="co-progress-buffer" [style.width.%]="bufferPercent()"></div>
        }

        @if (mode() === 'indeterminate') {
          <div class="co-progress-bar co-progress-bar--indeterminate"></div>
        } @else {
          <div
            class="co-progress-bar"
            [class.co-progress-bar--striped]="striped()"
            [class.co-progress-bar--animated]="striped() && animated()"
            [style.width.%]="percent()"
          ></div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-progress {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        width: 100%;
        font-family: var(--co-progress-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-progress--primary {
        --co-progress-fill: var(--co-accent, #1652cc);
      }
      .co-progress--info {
        --co-progress-fill: var(--co-status-info, #0284c7);
      }
      .co-progress--success {
        --co-progress-fill: var(--co-status-success, #15803d);
      }
      .co-progress--warning {
        --co-progress-fill: var(--co-status-warning, #b45309);
      }
      .co-progress--error {
        --co-progress-fill: var(--co-status-error, #c91d26);
      }
      .co-progress-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.8rem;
        line-height: 1.3;
      }
      .co-progress-label {
        font-weight: 500;
        color: var(--co-progress-text, var(--co-text-primary, #1d1d1b));
      }
      .co-progress-value {
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--co-progress-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-progress-track {
        position: relative;
        width: 100%;
        height: var(--co-progress-height-md, 8px);
        border-radius: var(--co-progress-radius, var(--co-radius-pill, 9999px));
        background: var(--co-progress-bg, var(--co-surface-layer-2, #ecece9));
        overflow: hidden;
      }
      .co-progress--sm .co-progress-track {
        height: var(--co-progress-height-sm, 4px);
      }
      .co-progress--lg .co-progress-track {
        height: var(--co-progress-height-lg, 12px);
      }
      .co-progress-buffer {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: inherit;
        background: var(
          --co-progress-buffer,
          color-mix(in srgb, var(--co-progress-fill, #1652cc) 28%, transparent)
        );
        transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-progress-bar {
        position: relative;
        height: 100%;
        border-radius: inherit;
        background: var(--co-progress-fill, var(--co-accent, #1652cc));
        transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease;
      }
      .co-progress-bar--striped {
        background-image: linear-gradient(
          45deg,
          rgba(255, 255, 255, 0.22) 25%,
          transparent 25%,
          transparent 50%,
          rgba(255, 255, 255, 0.22) 50%,
          rgba(255, 255, 255, 0.22) 75%,
          transparent 75%,
          transparent
        );
        background-size: 1rem 1rem;
      }
      .co-progress-bar--animated {
        animation: co-progress-stripes 0.9s linear infinite;
      }
      .co-progress-bar--indeterminate {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 40%;
        transition: none;
        animation: co-progress-indeterminate 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes co-progress-stripes {
        from {
          background-position: 1rem 0;
        }
        to {
          background-position: 0 0;
        }
      }
      @keyframes co-progress-indeterminate {
        0% {
          transform: translate3d(-105%, 0, 0);
        }
        100% {
          transform: translate3d(260%, 0, 0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-progress-bar,
        .co-progress-buffer {
          transition: none;
        }
        .co-progress-bar--animated,
        .co-progress-bar--indeterminate {
          animation: none;
        }
      }
    `,
  ],
})
export class CoProgressBar {
  protected readonly colorDir = inject(CoColorDirective);

  readonly value = input<number>(0);
  readonly max = input<number>(100);
  readonly bufferValue = input<number>(0);
  readonly mode = input<CoProgressMode>('determinate');
  readonly variant = input<CoProgressVariant>('primary');
  readonly size = input<CoProgressSize>('md');
  readonly label = input<string>('');
  readonly valueLabel = input<string>('');
  readonly showValue = input<boolean>(false);
  readonly striped = input<boolean>(false);
  readonly animated = input<boolean>(true);
  readonly ariaLabel = input<string>('');

  protected readonly clampedValue = computed(() => {
    const upper = Math.max(1, this.max());
    return Math.min(upper, Math.max(0, this.value()));
  });

  protected readonly percent = computed(() => {
    const upper = Math.max(1, this.max());
    return Math.round((this.clampedValue() / upper) * 1000) / 10;
  });

  protected readonly bufferPercent = computed(() => {
    const upper = Math.max(1, this.max());
    const clamped = Math.min(upper, Math.max(0, this.bufferValue()));
    return Math.round((clamped / upper) * 1000) / 10;
  });

  protected readonly displayValue = computed(
    () => this.valueLabel() || `${Math.round(this.percent())}%`,
  );
}
