import { CoColorDirective } from '@co-company/angular/directives';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CO_LABELS_CONFIG, type BadgeVariant } from '@co-company/angular';
import { CoBadge, CoButton } from '@co-company/angular/components/ui';
import {
  executeObservablePipeline,
  type NamedPipelineStage,
  type PipelineStepSnapshot,
} from '@co-company/utils/patterns';
import { CO_LOGGER } from '@co-company/angular/services';

export type PipelineOrientation = 'horizontal' | 'vertical';

export interface PipelineRunResult<TOutput = unknown> {
  readonly ok: boolean;
  readonly value?: TOutput;
  readonly error?: unknown;
  readonly failedIndex?: number;
  readonly steps: readonly PipelineStepSnapshot[];
}

/**
 * Real-time visual Pipeline component (`co-pipeline`) backed by `@co-company/utils/patterns`.
 *
 * Displays sequential task progress in horizontal or vertical orientation with live step
 * states (`pending`, `running`, `completed`, `error`, `skipped`), duration, errors, and retry controls.
 */
@Component({
  selector: 'co-pipeline',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoBadge, CoButton],
  template: `
    <section
      class="co-pipeline"
      [class.co-pipeline--vertical]="orientation() === 'vertical'"
      [class.co-pipeline--horizontal]="orientation() === 'horizontal'"
      [attr.aria-label]="resolvedAriaLabel()"
      aria-live="polite"
    >
      <ol class="co-pipeline-list" role="list">
        @for (step of steps(); track step.id; let i = $index) {
          <li
            class="co-pipeline-step"
            [attr.data-status]="step.status"
            [attr.aria-current]="step.status === 'running' ? 'step' : null"
          >
            <div class="co-pipeline-node">
              <span class="co-pipeline-dot" aria-hidden="true">
                @switch (step.status) {
                  @case ('completed') { ✓ }
                  @case ('error') { ! }
                  @case ('skipped') { — }
                  @case ('running') { ◌ }
                  @default { {{ i + 1 }} }
                }
              </span>
              @if (i < steps().length - 1) {
                <span class="co-pipeline-connector" aria-hidden="true"></span>
              }
            </div>
            <div class="co-pipeline-body">
              <div class="co-pipeline-header">
                <span class="co-pipeline-title">{{ step.label }}</span>
                <co-badge
                  class="co-pipeline-badge"
                  [text]="step.status.toUpperCase()"
                  [variant]="stepBadgeVariant(step.status)"
                  [pulse]="step.status === 'running'"
                />
                @if (step.durationMs !== null) {
                  <span class="co-pipeline-duration">{{ formatMs(step.durationMs) }}</span>
                }
              </div>
              @if (step.description) {
                <p class="co-pipeline-desc">{{ step.description }}</p>
              }
              @if (step.status === 'error' && step.error) {
                <div class="co-pipeline-error" role="alert">
                  <span>{{ step.error }}</span>
                  @if (allowRetry()) {
                    <co-button
                      class="co-pipeline-retry-btn"
                      variant="outline"
                      size="sm"
                      icon="refresh"
                      [disabled]="running()"
                      (clicked)="retryFrom(i)"
                    >
                      {{ resolvedRetryLabel() }}
                    </co-button>
                  }
                </div>
              }
            </div>
          </li>
        }
      </ol>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-pipeline;
      }
      .co-pipeline {
        box-sizing: border-box;
        padding: var(--co-space-4, 1rem);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #0f172a);
        border: 1px solid var(--co-border-subtle, #e2e8f0);
        border-radius: var(--co-radius-md, 8px);
      }
      .co-pipeline-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        gap: var(--co-space-4, 1rem);
      }
      .co-pipeline--vertical .co-pipeline-list { flex-direction: column; }
      .co-pipeline--horizontal .co-pipeline-list {
        flex-direction: row;
        overflow-x: auto;
        align-items: flex-start;
      }
      .co-pipeline-step {
        display: flex;
        gap: var(--co-space-3, 0.75rem);
        flex: 1 1 0;
        min-width: 160px;
      }
      .co-pipeline--horizontal .co-pipeline-step { flex-direction: column; }
      .co-pipeline-node { display: flex; align-items: center; gap: 0.5rem; }
      .co-pipeline--vertical .co-pipeline-node { flex-direction: column; }
      .co-pipeline-dot {
        width: 28px;
        height: 28px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
        font-weight: 700;
        border: 2px solid var(--co-border-strong, #cbd5e1);
        background: var(--co-surface-layer-2, #f8fafc);
        color: var(--co-text-secondary, #475569);
        flex-shrink: 0;
      }
      .co-pipeline-step[data-status='running'] .co-pipeline-dot {
        border-color: var(--co-color-primary, #2563eb);
        color: var(--co-color-primary, #2563eb);
      }
      .co-pipeline-step[data-status='completed'] .co-pipeline-dot {
        border-color: var(--co-color-success, #16a34a);
        background: var(--co-color-success, #16a34a);
        color: #ffffff;
      }
      .co-pipeline-step[data-status='error'] .co-pipeline-dot {
        border-color: var(--co-color-danger, #dc2626);
        background: var(--co-color-danger, #dc2626);
        color: #ffffff;
      }
      .co-pipeline-connector {
        flex: 1;
        background: var(--co-border-subtle, #e2e8f0);
      }
      .co-pipeline--horizontal .co-pipeline-connector { height: 2px; min-width: 24px; }
      .co-pipeline--vertical .co-pipeline-connector { width: 2px; min-height: 20px; }
      .co-pipeline-body { flex: 1; min-width: 0; }
      .co-pipeline-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }
      .co-pipeline-title { font-weight: 600; font-size: 0.92rem; }
      .co-pipeline-duration {
        font-size: 0.78rem;
        font-variant-numeric: tabular-nums;
        color: var(--co-text-helper, #64748b);
      }
      .co-pipeline-desc {
        margin: 0.25rem 0 0;
        font-size: 0.82rem;
        color: var(--co-text-secondary, #475569);
      }
      .co-pipeline-error {
        margin-top: 0.5rem;
        padding: 0.5rem 0.65rem;
        border-radius: var(--co-radius-sm, 6px);
        background: rgba(220, 38, 38, 0.1);
        color: var(--co-color-danger, #b91c1c);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        font-size: 0.82rem;
      }
      .co-pipeline-retry-btn {
        flex-shrink: 0;
      }
      @container co-pipeline (max-width: 520px) {
        .co-pipeline--horizontal .co-pipeline-list {
          flex-direction: column;
          overflow-x: visible;
        }
        .co-pipeline--horizontal .co-pipeline-step {
          flex-direction: row;
          min-width: 0;
        }
        .co-pipeline--horizontal .co-pipeline-node {
          flex-direction: column;
        }
        .co-pipeline--horizontal .co-pipeline-connector {
          width: 2px;
          height: auto;
          min-width: 0;
          min-height: 20px;
        }
      }
    `,
  ],
})
export class CoPipeline<TInput = unknown, TOutput = unknown> {
  private readonly logger = inject(CO_LOGGER, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly stages = input.required<readonly NamedPipelineStage<unknown, unknown>[]>();
  readonly initialInput = input<TInput>(undefined as unknown as TInput);
  readonly orientation = input<PipelineOrientation>('horizontal');
  readonly allowRetry = input<boolean>(true);
  readonly retryLabel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly resolvedRetryLabel = computed(
    () => this.retryLabel() ?? this.labels?.pipeline?.retry ?? this.labels?.common?.retry ?? 'Retry',
  );
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabel() ?? this.labels?.pipeline?.ariaLabel ?? 'Task pipeline progress',
  );

  readonly stepChange = output<PipelineStepSnapshot>();
  readonly completed = output<PipelineRunResult<TOutput>>();

  readonly steps = signal<readonly PipelineStepSnapshot[]>([]);
  readonly running = signal<boolean>(false);
  readonly completedCount = computed(
    () => this.steps().filter((s) => s.status === 'completed').length,
  );
  readonly progressPercent = computed(() => {
    const total = this.steps().length;
    return total === 0 ? 0 : Math.round((this.completedCount() / total) * 100);
  });

  private lastOutputs = new Map<number, unknown>();

  constructor() {
    effect(() => {
      const defs = this.stages();
      this.steps.set(
        defs.map((s) => ({
          id: s.id,
          label: s.label,
          ...(s.description !== undefined ? { description: s.description } : {}),
          status: 'pending',
          durationMs: null,
        })),
      );
      this.lastOutputs.clear();
    });
  }

  async run(overrideInput?: TInput): Promise<PipelineRunResult<TOutput>> {
    this.lastOutputs.clear();
    const inputVal = overrideInput !== undefined ? overrideInput : this.initialInput();
    return this.executeFrom(0, inputVal);
  }

  protected stepBadgeVariant(status: PipelineStepSnapshot['status']): BadgeVariant {
    switch (status) {
      case 'running':
        return 'info';
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      case 'skipped':
        return 'warning';
      default:
        return 'neutral';
    }
  }

  async retryFrom(stepIndex: number): Promise<PipelineRunResult<TOutput>> {
    let startInput: unknown = this.initialInput();
    for (let i = stepIndex - 1; i >= 0; i -= 1) {
      if (this.lastOutputs.has(i)) {
        startInput = this.lastOutputs.get(i);
        break;
      }
    }
    return this.executeFrom(stepIndex, startInput);
  }

  private async executeFrom(
    startFromIndex: number,
    inputVal: unknown,
  ): Promise<PipelineRunResult<TOutput>> {
    this.running.set(true);
    const defs = this.stages();
    try {
      const outcome = await executeObservablePipeline<unknown, TOutput>(defs, inputVal, {
        startFromIndex,
        hooks: {
          onStepUpdate: (snapshot, idx) => {
            if (snapshot.status === 'completed') {
              this.lastOutputs.set(idx, snapshot.output);
            }
            this.steps.update((prev) => {
              const next = [...prev];
              next[idx] = snapshot;
              return next;
            });
            this.stepChange.emit(snapshot);
          },
        },
      });
      if (!outcome.ok) {
        this.logger?.warn('Pipeline execution failed', {
          failedIndex: outcome.failedIndex,
        });
      }
      this.completed.emit(outcome);
      return outcome;
    } finally {
      this.running.set(false);
    }
  }

  protected formatMs(ms: number): string {
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`;
  }
}
