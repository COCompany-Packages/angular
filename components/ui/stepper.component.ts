import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { CO_LABELS_CONFIG, type MaterialIcon } from '@co-company/angular';
import { CoButton } from './button.component';
import { CoIcon } from './icon.component';

export type CoStepperOrientation = 'horizontal' | 'vertical';

export interface CoStepperStep {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly optional?: boolean;
  readonly completed?: boolean;
  readonly disabled?: boolean;
}

/**
 * Interactive multi-step Wizard / Stepper (`co-stepper`) supporting responsive horizontal
 * and vertical layouts, animated progress connectors, directional step transitions,
 * optional linear progression, and full CSS token parameterization.
 */
@Component({
  selector: 'co-stepper',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="co-stepper"
      [class.co-stepper--vertical]="orientation() === 'vertical'"
      [attr.aria-label]="ariaLabel()"
    >
      <ol class="co-stepper-header" role="list">
        @for (step of steps(); track step.id; let idx = $index; let last = $last) {
          <li
            class="co-stepper-item"
            [class.co-stepper-item--active]="activeStepIndex() === idx"
            [class.co-stepper-item--completed]="isStepCompleted(step, idx)"
            [class.co-stepper-item--last]="last"
          >
            <div class="co-stepper-node-row">
              <button
                type="button"
                class="co-stepper-trigger"
                [disabled]="!canJumpTo(idx)"
                [attr.aria-current]="activeStepIndex() === idx ? 'step' : null"
                (click)="goToStep(idx)"
              >
                <span class="co-stepper-circle">
                  @if (isStepCompleted(step, idx)) {
                    <span class="co-stepper-check" aria-hidden="true">
                      <co-icon icon="check" size="0.95rem" />
                    </span>
                  } @else if (step.icon) {
                    <co-icon [icon]="step.icon" size="0.95rem" />
                  } @else {
                    <span class="co-stepper-num">{{ idx + 1 }}</span>
                  }
                </span>
                <span class="co-stepper-labels">
                  <span class="co-stepper-label">{{ step.label }}</span>
                  @if (step.optional) {
                    <small class="co-stepper-optional">{{ resolvedOptionalLabel() }}</small>
                  }
                </span>
              </button>

              @if (!last) {
                <span class="co-stepper-track" aria-hidden="true">
                  <span
                    class="co-stepper-track-fill"
                    [class.co-stepper-track-fill--done]="idx < activeStepIndex()"
                  ></span>
                </span>
              }
            </div>
          </li>
        }
      </ol>

      @if (activeStep(); as current) {
        <div class="co-stepper-viewport">
          @for (step of [current]; track step.id) {
            <div
              class="co-stepper-content"
              [class.co-stepper-content--forward]="stepDirection() === 'forward'"
              [class.co-stepper-content--backward]="stepDirection() === 'backward'"
            >
              @if (step.description) {
                <p class="co-stepper-desc">{{ step.description }}</p>
              }
              <ng-content />
            </div>
          }
        </div>
      }

      @if (showNavigation() && steps().length > 0) {
        <footer class="co-stepper-footer">
          <co-button
            class="co-stepper-btn co-stepper-btn--secondary"
            variant="outline"
            size="sm"
            [disabled]="activeStepIndex() <= 0"
            (clicked)="previous()"
          >
            {{ resolvedBackLabel() }}
          </co-button>

          @if (activeStepIndex() < steps().length - 1) {
            <co-button
              class="co-stepper-btn co-stepper-btn--primary"
              variant="solid"
              size="sm"
              (clicked)="next()"
            >
              {{ resolvedNextLabel() }}
            </co-button>
          } @else {
            <co-button
              class="co-stepper-btn co-stepper-btn--primary"
              variant="solid"
              size="sm"
              (clicked)="finish()"
            >
              {{ resolvedFinishLabel() }}
            </co-button>
          }
        </footer>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-stepper {
        container-type: inline-size;
        container-name: co-stepper;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: var(--co-space-4, 1rem);
        padding: var(--co-space-4, 1rem);
        border-radius: var(--co-stepper-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-stepper-border, var(--co-border-subtle, #deded9));
        background: var(--co-stepper-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-stepper-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-stepper-font, var(--co-font-sans, system-ui, sans-serif));
      }

      /* Horizontal responsive header: stacked circle + centered label + short inset connector */
      .co-stepper-header {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        align-items: flex-start;
        width: 100%;
      }
      .co-stepper-item {
        position: relative;
        flex: 1 1 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .co-stepper-node-row {
        position: relative;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .co-stepper-trigger {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.45rem;
        width: 100%;
        padding: 0.2rem 0.35rem;
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: center;
        cursor: pointer;
        transition: opacity 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-stepper-trigger:hover:not(:disabled) .co-stepper-circle {
        transform: scale(1.07);
      }
      .co-stepper-trigger:active:not(:disabled) .co-stepper-circle {
        transform: scale(0.96);
      }
      .co-stepper-trigger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .co-stepper-circle {
        width: 32px;
        height: 32px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        border: 1.5px solid var(--co-border-strong, #8a8a84);
        background: var(--co-stepper-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-stepper-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
        transition:
          background-color 240ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 240ms cubic-bezier(0.22, 1, 0.36, 1),
          color 200ms ease,
          transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-stepper-item--active .co-stepper-circle {
        border-color: var(--co-stepper-accent, var(--co-accent, #1652cc));
        background: var(--co-stepper-accent, var(--co-accent, #1652cc));
        color: var(--co-accent-contrast, #f6f6f6);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--co-stepper-accent, var(--co-accent, #1652cc)) 22%, transparent);
      }
      .co-stepper-item--completed .co-stepper-circle {
        border-color: var(--co-stepper-success, var(--co-status-success, #15803d));
        background: var(--co-stepper-success, var(--co-status-success, #15803d));
        color: #ffffff;
      }
      .co-stepper-check {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        animation: co-step-check-pop 260ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .co-stepper-labels {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.08rem;
        width: 100%;
        min-width: 0;
        padding: 0 0.2rem;
      }
      .co-stepper-label {
        font-size: 0.78rem;
        font-weight: 500;
        line-height: 1.3;
        color: var(--co-stepper-muted, var(--co-text-secondary, #4a4a46));
        overflow-wrap: anywhere;
        transition: color 200ms ease;
      }
      .co-stepper-item--active .co-stepper-label,
      .co-stepper-item--completed .co-stepper-label {
        color: var(--co-stepper-text, var(--co-text-primary, #1d1d1b));
      }
      .co-stepper-optional {
        font-size: 0.68rem;
        color: var(--co-stepper-muted, var(--co-text-secondary, #4a4a46));
      }

      /* Shortened horizontal connector inset cleanly between circles (never overlaps text) */
      .co-stepper-track {
        position: absolute;
        top: calc(0.2rem + 15px);
        left: calc(50% + 24px);
        right: calc(-50% + 24px);
        height: 2px;
        border-radius: 999px;
        background: var(--co-stepper-border, var(--co-border-subtle, #deded9));
        overflow: hidden;
        pointer-events: none;
      }
      .co-stepper-track-fill {
        display: block;
        width: 100%;
        height: 100%;
        background: var(--co-stepper-success, var(--co-status-success, #15803d));
        transform: scaleX(0);
        transform-origin: left center;
        transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-stepper-track-fill--done {
        transform: scaleX(1);
      }

      /* Vertical orientation */
      .co-stepper--vertical .co-stepper-header {
        flex-direction: column;
        align-items: stretch;
        gap: 0.15rem;
      }
      .co-stepper--vertical .co-stepper-item {
        flex: none;
        align-items: stretch;
      }
      .co-stepper--vertical .co-stepper-node-row {
        align-items: stretch;
      }
      .co-stepper--vertical .co-stepper-trigger {
        flex-direction: row;
        align-items: center;
        text-align: left;
        gap: 0.65rem;
        padding: 0.3rem 0.4rem;
      }
      .co-stepper--vertical .co-stepper-labels {
        align-items: flex-start;
        padding: 0;
      }
      .co-stepper--vertical .co-stepper-track {
        position: static;
        width: 2px;
        height: 18px;
        margin: 0.15rem 0 0.15rem calc(0.4rem + 15px);
      }
      .co-stepper--vertical .co-stepper-track-fill {
        transform: scaleY(0);
        transform-origin: top center;
      }
      .co-stepper--vertical .co-stepper-track-fill--done {
        transform: scaleY(1);
      }

      /* Responsive container fallback: switch horizontal to vertical when narrow */
      @container co-stepper (max-width: 440px) {
        .co-stepper-header {
          flex-direction: column;
          align-items: stretch;
          gap: 0.15rem;
        }
        .co-stepper-item {
          flex: none;
          align-items: stretch;
        }
        .co-stepper-node-row {
          align-items: stretch;
        }
        .co-stepper-trigger {
          flex-direction: row;
          align-items: center;
          text-align: left;
          gap: 0.65rem;
          padding: 0.3rem 0.4rem;
        }
        .co-stepper-labels {
          align-items: flex-start;
          padding: 0;
        }
        .co-stepper-track {
          position: static;
          width: 2px;
          height: 18px;
          margin: 0.15rem 0 0.15rem calc(0.4rem + 15px);
        }
        .co-stepper-track-fill {
          transform: scaleY(0);
          transform-origin: top center;
        }
        .co-stepper-track-fill--done {
          transform: scaleY(1);
        }
      }

      .co-stepper-viewport {
        overflow-x: clip;
        overflow-y: visible;
        border-radius: var(--co-radius-sm, 4px);
      }
      .co-stepper-content {
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        border-radius: var(--co-radius-sm, 4px);
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-stepper-content--forward {
        animation: co-step-enter-forward 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-stepper-content--backward {
        animation: co-step-enter-backward 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-stepper-desc {
        margin: 0;
        font-size: 0.84rem;
        line-height: 1.5;
        color: var(--co-stepper-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-stepper-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-stepper-btn--primary {
        --co-btn-accent: var(--co-stepper-accent, var(--co-accent, #1652cc));
      }

      @keyframes co-step-check-pop {
        from {
          opacity: 0;
          transform: scale(0.55);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      @keyframes co-step-enter-forward {
        from {
          opacity: 0;
          transform: translate3d(16px, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes co-step-enter-backward {
        from {
          opacity: 0;
          transform: translate3d(-16px, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-stepper-circle,
        .co-stepper-track-fill,
        .co-stepper-trigger,
        .co-stepper-btn {
          transition: none;
        }
        .co-stepper-check,
        .co-stepper-content--forward,
        .co-stepper-content--backward {
          animation: none;
        }
      }
    `,
  ],
})
export class CoStepper {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly steps = input<readonly CoStepperStep[]>([]);
  readonly activeStepIndex = model<number>(0);
  readonly orientation = input<CoStepperOrientation>('horizontal');
  readonly linear = input<boolean>(false);
  readonly showNavigation = input<boolean>(true);
  readonly backLabel = input<string | undefined>(undefined);
  readonly nextLabel = input<string | undefined>(undefined);
  readonly finishLabel = input<string | undefined>(undefined);
  readonly optionalLabel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string>('Step wizard');

  protected readonly resolvedBackLabel = computed(
    () => this.backLabel() ?? this.labels?.stepper?.backLabel ?? this.labels?.common?.back ?? 'Back',
  );
  protected readonly resolvedNextLabel = computed(
    () => this.nextLabel() ?? this.labels?.stepper?.nextLabel ?? this.labels?.common?.next ?? 'Next',
  );
  protected readonly resolvedFinishLabel = computed(
    () =>
      this.finishLabel() ??
      this.labels?.stepper?.finishLabel ??
      this.labels?.common?.finish ??
      'Finish',
  );
  protected readonly resolvedOptionalLabel = computed(
    () =>
      this.optionalLabel() ??
      this.labels?.stepper?.optionalLabel ??
      this.labels?.common?.optional ??
      'Optional',
  );

  readonly stepChange = output<{ readonly index: number; readonly step: CoStepperStep }>();
  readonly finished = output<void>();

  protected readonly stepDirection = signal<'forward' | 'backward'>('forward');
  protected readonly completedAll = signal<boolean>(false);

  protected readonly activeStep = computed<CoStepperStep | null>(
    () => this.steps()[this.activeStepIndex()] ?? null,
  );

  protected isStepCompleted(step: CoStepperStep, idx: number): boolean {
    return this.completedAll() || Boolean(step.completed) || idx < this.activeStepIndex();
  }

  protected canJumpTo(index: number): boolean {
    const step = this.steps()[index];
    if (!step || step.disabled) return false;
    if (!this.linear()) return true;
    return index <= this.activeStepIndex() + 1;
  }

  goToStep(index: number): void {
    const list = this.steps();
    if (index < 0 || index >= list.length || !this.canJumpTo(index)) return;
    const target = list[index];
    if (!target) return;
    const currentIdx = this.activeStepIndex();
    if (index === currentIdx) return;
    if (index < list.length - 1) {
      this.completedAll.set(false);
    }
    this.stepDirection.set(index > currentIdx ? 'forward' : 'backward');
    this.activeStepIndex.set(index);
    this.stepChange.emit({ index, step: target });
  }

  previous(): void {
    this.goToStep(this.activeStepIndex() - 1);
  }

  next(): void {
    this.goToStep(this.activeStepIndex() + 1);
  }

  finish(): void {
    this.completedAll.set(true);
    this.finished.emit();
  }

  reset(): void {
    this.completedAll.set(false);
    this.activeStepIndex.set(0);
  }
}
