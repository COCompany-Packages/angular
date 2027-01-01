import { CoColorDirective } from '@co-company/angular/directives';
import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  computed,
  inject,
  input,
  signal,
  type Signal,
} from '@angular/core';
import { CO_LABELS_CONFIG, type BadgeVariant } from '@co-company/angular';
import { CoBadge, CoButton, CoProgressBar } from '@co-company/angular/components/ui';
import { CO_LOGGER } from '@co-company/angular/services';

/** Execution lifecycle status of a background task. */
export type CoBackgroundTaskStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

/** Scheduling priority of a background task. */
export type CoBackgroundTaskPriority = 'low' | 'normal' | 'high' | 'critical';

const PRIORITY_WEIGHT: Record<CoBackgroundTaskPriority, number> = {
  low: 1,
  normal: 2,
  high: 3,
  critical: 4,
};

/** Runtime context passed to in-process async task executors. */
export interface CoBackgroundTaskContext {
  readonly taskId: string;
  readonly attempt: number;
  readonly signal: AbortSignal;
  reportProgress(percent: number, message?: string): void;
}

/** Standard message protocol emitted by Web Workers used with `CoBackgroundTaskService`. */
export type CoWorkerOutboundMessage<TResult = unknown> =
  | { readonly type: 'progress'; readonly percent: number; readonly message?: string }
  | { readonly type: 'result'; readonly value: TResult }
  | { readonly type: 'error'; readonly message: string };

/** Configuration for enqueuing a background task. */
export interface CoBackgroundTaskOptions<TResult = unknown, TPayload = unknown> {
  readonly id?: string;
  readonly name: string;
  readonly priority?: CoBackgroundTaskPriority;
  readonly maxRetries?: number;
  readonly retryDelayMs?: number;
  readonly timeoutMs?: number;
  readonly payload?: TPayload;
  /** Optional Web Worker factory for off-main-thread execution when supported by the browser. */
  readonly workerFactory?: () => Worker;
  /** Main-thread async fallback (or primary executor when `workerFactory` is omitted). */
  readonly run?: (context: CoBackgroundTaskContext) => Promise<TResult> | TResult;
}

/** Immutable snapshot of a background task's current state. */
export interface CoBackgroundTaskSnapshot<TResult = unknown> {
  readonly id: string;
  readonly name: string;
  readonly priority: CoBackgroundTaskPriority;
  readonly status: CoBackgroundTaskStatus;
  readonly progress: number;
  readonly progressMessage?: string;
  readonly attempts: number;
  readonly maxRetries: number;
  readonly createdAt: Temporal.Instant;
  readonly startedAt?: Temporal.Instant;
  readonly finishedAt?: Temporal.Instant;
  readonly duration?: Temporal.Duration;
  readonly result?: TResult;
  readonly error?: string;
}

/** Reactive handle returned when enqueueing a background task. */
export interface CoBackgroundTaskHandle<TResult = unknown> {
  readonly id: string;
  readonly snapshot: Signal<CoBackgroundTaskSnapshot<TResult>>;
  readonly promise: Promise<TResult>;
  cancel(): void;
}

interface InternalTaskEntry<TResult = unknown, TPayload = unknown> {
  readonly id: string;
  readonly order: number;
  readonly options: CoBackgroundTaskOptions<TResult, TPayload>;
  readonly snapshotSignal: ReturnType<typeof signal<CoBackgroundTaskSnapshot<TResult>>>;
  abortController: AbortController;
  resolve: (value: TResult) => void;
  reject: (reason: unknown) => void;
  settled: boolean;
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function waitAbortable(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Task cancelled'));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(new Error('Task cancelled'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Priority-aware, concurrency-limited background task scheduler with Web Worker support,
 * cancellation via `AbortController`, automatic retries with exponential backoff,
 * reactive Angular Signals state, and structured logging via `CO_LOGGER`.
 */
@Injectable({ providedIn: 'root' })
export class CoBackgroundTaskService {
  private readonly logger = inject(CO_LOGGER, { optional: true });
  private readonly entries = new Map<string, InternalTaskEntry<unknown, unknown>>();
  private readonly queue: InternalTaskEntry<unknown, unknown>[] = [];
  private readonly maxConcurrencySignal = signal<number>(2);
  private readonly tasksSignal = signal<readonly CoBackgroundTaskSnapshot[]>([]);
  private activeWorkers = 0;
  private sequence = 0;

  /** Current maximum number of concurrently executing background tasks. */
  readonly maxConcurrency = this.maxConcurrencySignal.asReadonly();

  /** Reactive list of all tracked task snapshots. */
  readonly tasks = this.tasksSignal.asReadonly();

  readonly runningCount = computed(
    () => this.tasksSignal().filter((t) => t.status === 'running').length,
  );
  readonly queuedCount = computed(
    () => this.tasksSignal().filter((t) => t.status === 'queued').length,
  );
  readonly completedCount = computed(
    () => this.tasksSignal().filter((t) => t.status === 'completed').length,
  );
  readonly failedCount = computed(
    () => this.tasksSignal().filter((t) => t.status === 'failed').length,
  );

  /** Updates the concurrency limit and immediately pumps queued tasks if capacity increased. */
  setMaxConcurrency(limit: number): void {
    const normalized = Math.max(1, Math.floor(limit));
    this.maxConcurrencySignal.set(normalized);
    this.pump();
  }

  /** Enqueues a new background task and returns a reactive handle with cancellation and result promise. */
  enqueue<TResult, TPayload = unknown>(
    options: CoBackgroundTaskOptions<TResult, TPayload>,
  ): CoBackgroundTaskHandle<TResult> {
    if (!options.run && !options.workerFactory) {
      throw new Error('CoBackgroundTaskService.enqueue requires either "run" or "workerFactory".');
    }

    const order = ++this.sequence;
    const id = options.id ?? `co-task-${order}`;
    const priority: CoBackgroundTaskPriority = options.priority ?? 'normal';
    const maxRetries = Math.max(0, options.maxRetries ?? 0);

    const initialSnapshot: CoBackgroundTaskSnapshot<TResult> = {
      id,
      name: options.name,
      priority,
      status: 'queued',
      progress: 0,
      attempts: 0,
      maxRetries,
      createdAt: Temporal.Now.instant(),
    };

    const snapshotSignal = signal<CoBackgroundTaskSnapshot<TResult>>(initialSnapshot);

    let resolveFn!: (value: TResult) => void;
    let rejectFn!: (reason: unknown) => void;
    const promise = new Promise<TResult>((res, rej) => {
      resolveFn = res;
      rejectFn = rej;
    });

    const entry: InternalTaskEntry<TResult, TPayload> = {
      id,
      order,
      options: { ...options, priority, maxRetries },
      snapshotSignal,
      abortController: new AbortController(),
      resolve: resolveFn,
      reject: rejectFn,
      settled: false,
    };

    const erased = entry as unknown as InternalTaskEntry<unknown, unknown>;
    this.entries.set(id, erased);
    this.insertByPriority(erased);
    this.syncTasks();
    this.pump();
    this.log('debug', 'Background task enqueued', { taskId: id, name: options.name, priority });

    return {
      id,
      snapshot: snapshotSignal.asReadonly(),
      promise,
      cancel: () => this.cancel(id),
    };
  }

  /** Cancels a queued or running task by ID. */
  cancel(id: string): void {
    const entry = this.entries.get(id);
    if (!entry) return;

    const current = entry.snapshotSignal();
    if (current.status === 'completed' || current.status === 'failed' || current.status === 'cancelled') {
      return;
    }

    const queueIdx = this.queue.indexOf(entry);
    if (queueIdx >= 0) {
      this.queue.splice(queueIdx, 1);
    }

    entry.abortController.abort();
    const finishedAt = Temporal.Now.instant();
    const duration = current.startedAt ? current.startedAt.until(finishedAt) : undefined;
    entry.snapshotSignal.set({
      ...current,
      status: 'cancelled',
      finishedAt,
      duration,
      error: 'Task cancelled',
    });
    this.syncTasks();

    if (!entry.settled) {
      entry.settled = true;
      entry.reject(new Error('Task cancelled'));
    }
    this.log('info', 'Background task cancelled', { taskId: id, name: current.name });
  }

  /** Cancels all queued and running tasks. */
  cancelAll(): void {
    for (const id of [...this.entries.keys()]) {
      this.cancel(id);
    }
  }

  /** Re-enqueues a failed or cancelled task with a fresh AbortController. */
  retry(id: string): boolean {
    const entry = this.entries.get(id);
    if (!entry) return false;

    const current = entry.snapshotSignal();
    if (current.status !== 'failed' && current.status !== 'cancelled') {
      return false;
    }

    entry.abortController = new AbortController();
    entry.settled = false;
    entry.resolve = () => undefined;
    entry.reject = () => undefined;
    entry.snapshotSignal.set({
      ...current,
      status: 'queued',
      progress: 0,
      progressMessage: undefined,
      attempts: 0,
      startedAt: undefined,
      finishedAt: undefined,
      duration: undefined,
      result: undefined,
      error: undefined,
    });
    this.insertByPriority(entry);
    this.syncTasks();
    this.pump();
    return true;
  }

  /** Removes completed, failed, and cancelled tasks from the tracked list. */
  clearFinished(): void {
    for (const [id, entry] of this.entries.entries()) {
      const status = entry.snapshotSignal().status;
      if (status === 'completed' || status === 'failed' || status === 'cancelled') {
        this.entries.delete(id);
      }
    }
    this.syncTasks();
  }

  private insertByPriority(entry: InternalTaskEntry<unknown, unknown>): void {
    const entryWeight = PRIORITY_WEIGHT[entry.options.priority ?? 'normal'];
    const idx = this.queue.findIndex((queued) => {
      const queuedWeight = PRIORITY_WEIGHT[queued.options.priority ?? 'normal'];
      return entryWeight > queuedWeight;
    });
    if (idx === -1) {
      this.queue.push(entry);
    } else {
      this.queue.splice(idx, 0, entry);
    }
  }

  private pump(): void {
    while (this.activeWorkers < this.maxConcurrencySignal() && this.queue.length > 0) {
      const next = this.queue.shift();
      if (!next) break;
      if (next.snapshotSignal().status === 'cancelled') continue;
      this.activeWorkers += 1;
      void this.executeEntry(next).finally(() => {
        this.activeWorkers = Math.max(0, this.activeWorkers - 1);
        this.pump();
      });
    }
  }

  private async executeEntry(entry: InternalTaskEntry<unknown, unknown>): Promise<void> {
    const maxRetries = entry.options.maxRetries ?? 0;
    const baseDelayMs = entry.options.retryDelayMs ?? 150;
    const startedAt = Temporal.Now.instant();

    for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
      if (entry.abortController.signal.aborted) {
        return;
      }

      const prev = entry.snapshotSignal();
      entry.snapshotSignal.set({
        ...prev,
        status: 'running',
        attempts: attempt,
        startedAt: prev.startedAt ?? startedAt,
        error: undefined,
      });
      this.syncTasks();

      try {
        const result = await this.runSingleAttempt(entry, attempt);
        if (entry.abortController.signal.aborted) {
          return;
        }
        const finishedAt = Temporal.Now.instant();
        const latest = entry.snapshotSignal();
        entry.snapshotSignal.set({
          ...latest,
          status: 'completed',
          progress: 100,
          finishedAt,
          duration: (latest.startedAt ?? startedAt).until(finishedAt),
          result,
          error: undefined,
        });
        this.syncTasks();

        if (!entry.settled) {
          entry.settled = true;
          entry.resolve(result);
        }
        this.log('debug', 'Background task completed', {
          taskId: entry.id,
          name: entry.options.name,
          attempts: attempt,
        });
        return;
      } catch (err) {
        if (entry.abortController.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : String(err);
        if (attempt <= maxRetries) {
          const delay = baseDelayMs * 2 ** (attempt - 1);
          this.log('warn', 'Background task attempt failed; retrying', {
            taskId: entry.id,
            attempt,
            maxRetries,
            delayMs: delay,
            error: message,
          });
          try {
            await waitAbortable(delay, entry.abortController.signal);
          } catch {
            return;
          }
          continue;
        }

        const finishedAt = Temporal.Now.instant();
        const latest = entry.snapshotSignal();
        entry.snapshotSignal.set({
          ...latest,
          status: 'failed',
          finishedAt,
          duration: (latest.startedAt ?? startedAt).until(finishedAt),
          error: message,
        });
        this.syncTasks();

        if (!entry.settled) {
          entry.settled = true;
          entry.reject(err instanceof Error ? err : new Error(message));
        }
        this.log('error', 'Background task failed', {
          taskId: entry.id,
          name: entry.options.name,
          attempts: attempt,
          error: message,
        });
      }
    }
  }

  private async runSingleAttempt(
    entry: InternalTaskEntry<unknown, unknown>,
    attempt: number,
  ): Promise<unknown> {
    const reportProgress = (percent: number, message?: string): void => {
      if (entry.abortController.signal.aborted) return;
      const latest = entry.snapshotSignal();
      if (latest.status !== 'running') return;
      entry.snapshotSignal.set({
        ...latest,
        progress: clampProgress(percent),
        progressMessage: message ?? latest.progressMessage,
      });
      this.syncTasks();
    };

    const runPromise =
      entry.options.workerFactory && typeof Worker !== 'undefined'
        ? this.runInWorker(entry.options.workerFactory, entry.options.payload, entry.abortController.signal, reportProgress)
        : this.runInProcess(entry, attempt, reportProgress);

    const timeoutMs = entry.options.timeoutMs;
    if (!timeoutMs || timeoutMs <= 0) {
      return runPromise;
    }

    return new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Task timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      runPromise.then(
        (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        },
      );
    });
  }

  private async runInProcess(
    entry: InternalTaskEntry<unknown, unknown>,
    attempt: number,
    reportProgress: (percent: number, message?: string) => void,
  ): Promise<unknown> {
    if (!entry.options.run) {
      throw new Error('Web Worker is unavailable in this environment and no fallback "run" executor was provided.');
    }
    return await entry.options.run({
      taskId: entry.id,
      attempt,
      signal: entry.abortController.signal,
      reportProgress,
    });
  }

  private runInWorker(
    workerFactory: () => Worker,
    payload: unknown,
    signal: AbortSignal,
    reportProgress: (percent: number, message?: string) => void,
  ): Promise<unknown> {
    return new Promise<unknown>((resolve, reject) => {
      const worker = workerFactory();

      const cleanup = (): void => {
        signal.removeEventListener('abort', onAbort);
        worker.terminate();
      };

      const onAbort = (): void => {
        cleanup();
        reject(new Error('Task cancelled'));
      };

      if (signal.aborted) {
        onAbort();
        return;
      }

      signal.addEventListener('abort', onAbort, { once: true });

      worker.onmessage = (event: MessageEvent<CoWorkerOutboundMessage<unknown>>) => {
        const data = event.data;
        if (!data || typeof data !== 'object') {
          cleanup();
          resolve(data);
          return;
        }
        if (data.type === 'progress') {
          reportProgress(data.percent, data.message);
          return;
        }
        if (data.type === 'error') {
          cleanup();
          reject(new Error(data.message));
          return;
        }
        if (data.type === 'result') {
          cleanup();
          resolve(data.value);
        }
      };

      worker.onerror = (event: ErrorEvent) => {
        cleanup();
        reject(new Error(event.message || 'Worker execution failed'));
      };

      worker.postMessage(payload);
    });
  }

  private syncTasks(): void {
    const snapshots = [...this.entries.values()].map((entry) => entry.snapshotSignal());
    this.tasksSignal.set(snapshots);
  }

  private log(
    level: 'debug' | 'info' | 'warn' | 'error',
    message: string,
    meta?: Record<string, unknown>,
  ): void {
    try {
      this.logger?.[level](message, meta);
    } catch {
      // Never allow logger/transport failures to block or corrupt task execution.
    }
  }
}

/**
 * Accessible task monitor panel displaying active, queued, completed, and failed
 * background tasks managed by `CoBackgroundTaskService`.
 */
@Component({
  selector: 'co-background-tasks-panel',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoBadge, CoButton, CoProgressBar],
  template: `
    <section
      class="co-tasks-panel"
      role="region"
      [attr.aria-label]="resolvedTitle()"
    >
      <header class="co-tasks-header">
        <div class="co-tasks-title-group">
          <h3 class="co-tasks-title">{{ resolvedTitle() }}</h3>
          <span class="co-tasks-counters">
            {{ runningCount() }} running · {{ queuedCount() }} queued
          </span>
        </div>

        @if (showActions() && displayTasks().length > 0) {
          <div class="co-tasks-actions">
            <co-button
              variant="outline"
              size="sm"
              (clicked)="taskService.clearFinished()"
            >
              Clear finished
            </co-button>
          </div>
        }
      </header>

      @if (displayTasks().length === 0) {
        <p class="co-tasks-empty">{{ resolvedEmptyMessage() }}</p>
      } @else {
        <ul class="co-tasks-list">
          @for (task of displayTasks(); track task.id) {
            <li class="co-task-item" [attr.data-status]="task.status">
              <div class="co-task-row">
                <div class="co-task-info">
                  <span class="co-task-name">{{ task.name }}</span>
                  <co-badge
                    class="co-task-priority"
                    [text]="task.priority.toUpperCase()"
                    [variant]="priorityBadgeVariant(task.priority)"
                  />
                </div>
                <co-badge
                  class="co-task-status"
                  [text]="task.status.toUpperCase()"
                  [variant]="statusBadgeVariant(task.status)"
                  [pulse]="task.status === 'running'"
                />
              </div>

              @if (task.status === 'running' || task.status === 'completed') {
                <co-progress-bar
                  [value]="task.progress"
                  size="sm"
                  [variant]="task.status === 'completed' ? 'success' : 'primary'"
                  [ariaLabel]="task.name + ' progress'"
                />
              }

              <div class="co-task-meta">
                @if (task.progressMessage) {
                  <span>{{ task.progressMessage }}</span>
                }
                @if (task.duration) {
                  <span>{{ formatDuration(task.duration) }}</span>
                }
                @if (task.error) {
                  <span class="co-task-error" role="alert">{{ task.error }}</span>
                }
              </div>

              @if (showActions()) {
                <div class="co-task-controls">
                  @if (task.status === 'queued' || task.status === 'running') {
                    <co-button
                      variant="outline"
                      size="sm"
                      (clicked)="taskService.cancel(task.id)"
                    >
                      Cancel
                    </co-button>
                  }
                  @if (task.status === 'failed' || task.status === 'cancelled') {
                    <co-button
                      variant="outline"
                      size="sm"
                      (clicked)="taskService.retry(task.id)"
                    >
                      Retry
                    </co-button>
                  }
                </div>
              }
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .co-tasks-panel {
        box-sizing: border-box;
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-lg, 12px);
        padding: var(--co-space-4, 1rem);
        font-family: var(--co-font-sans, system-ui, sans-serif);
      }

      .co-tasks-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem) var(--co-space-3, 0.75rem);
        margin-bottom: var(--co-space-3, 0.75rem);
      }

      .co-tasks-title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
      }

      .co-tasks-counters {
        font-size: 0.78rem;
        color: var(--co-text-secondary, #4a525a);
      }

      .co-tasks-empty {
        margin: 0;
        font-size: 0.85rem;
        color: var(--co-text-helper, #6b7280);
      }

      .co-tasks-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
      }

      .co-task-item {
        background: var(--co-surface-layer-2, #f1f3f5);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-md, 8px);
        padding: var(--co-space-3, 0.75rem);
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
      }

      .co-task-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }

      .co-task-info {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
      }

      .co-task-name {
        font-weight: 600;
        font-size: 0.875rem;
      }

      .co-task-meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--co-space-2, 0.5rem);
        font-size: 0.78rem;
        color: var(--co-text-secondary, #4a525a);
      }

      .co-task-error {
        color: var(--co-status-error, #dc2626);
      }

      .co-task-controls {
        display: flex;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoBackgroundTasksPanel {
  protected readonly taskService = inject(CoBackgroundTaskService);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  /** Panel heading and ARIA region label. */
  readonly title = input<string | undefined>(undefined);

  /** Optional explicit task list override; defaults to `CoBackgroundTaskService.tasks()`. */
  readonly tasks = input<readonly CoBackgroundTaskSnapshot[] | null>(null);

  /** Message shown when there are no tasks to display. */
  readonly emptyMessage = input<string | undefined>(undefined);

  /** Whether to show Cancel / Retry / Clear controls. */
  readonly showActions = input<boolean>(true);

  protected readonly resolvedTitle = computed(
    () => this.title() ?? this.labels?.backgroundTasks?.title ?? 'Background tasks',
  );
  protected readonly resolvedEmptyMessage = computed(
    () =>
      this.emptyMessage() ??
      this.labels?.backgroundTasks?.empty ??
      this.labels?.common?.empty ??
      'No background tasks yet.',
  );

  protected readonly displayTasks = computed<readonly CoBackgroundTaskSnapshot[]>(
    () => this.tasks() ?? this.taskService.tasks(),
  );

  protected readonly runningCount = computed(
    () => this.displayTasks().filter((t) => t.status === 'running').length,
  );

  protected readonly queuedCount = computed(
    () => this.displayTasks().filter((t) => t.status === 'queued').length,
  );

  protected formatDuration(duration: Temporal.Duration): string {
    const ms = Math.round(duration.total({ unit: 'milliseconds' }));
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  }

  protected statusBadgeVariant(status: CoBackgroundTaskStatus): BadgeVariant {
    switch (status) {
      case 'running':
        return 'info';
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'cancelled':
        return 'warning';
      default:
        return 'neutral';
    }
  }

  protected priorityBadgeVariant(priority: CoBackgroundTaskPriority): BadgeVariant {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      default:
        return 'neutral';
    }
  }
}
