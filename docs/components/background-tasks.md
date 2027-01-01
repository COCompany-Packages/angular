> **Language:** **English** | [Español](./background-tasks.es.md) · [Package README](../../README.md)

# Background Tasks (`CoBackgroundTaskService` & `CoBackgroundTasksPanel`)

```ts
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
  type CoBackgroundTaskContext,
  type CoBackgroundTaskHandle,
  type CoBackgroundTaskOptions,
  type CoBackgroundTaskPriority,
  type CoBackgroundTaskSnapshot,
  type CoBackgroundTaskStatus,
  type CoWorkerOutboundMessage,
} from '@co-company/angular/components/background-tasks';
```

## Overview

This entry point provides a reactive background job scheduler and matching accessible monitor UI:

- **`CoBackgroundTaskService`**: Root-provided priority-aware (`critical > high > normal > low`), concurrency-limited task scheduler (default `maxConcurrency = 2`) with Web Worker execution support, main-thread async fallback, `AbortController` cancellation, per-attempt timeouts, automatic retries with exponential backoff (`retryDelayMs * 2^(attempt - 1)`), TC39 `Temporal.Instant` / `Temporal.Duration` timing, Signal-based state, and optional structured logging via `CO_LOGGER`.
- **`CoBackgroundTasksPanel`**: Standalone `OnPush` accessible panel (`role="region"`) that displays running/queued counts, priority and status badges (`CoBadge`), progress bars (`CoProgressBar`), formatted durations, error alerts (`role="alert"`), and Cancel / Retry / Clear finished controls (`CoButton`).

Use this module for client-side CSV/PDF exports, bulk uploads, Web Worker image/data processing, or queued API sync jobs that should run concurrently with clear progress feedback and cancellation.

> **SSR & zoneless note:** `CoBackgroundTaskService` checks `typeof Worker !== 'undefined'` before invoking `workerFactory`, gracefully falling back to `run` in SSR/test environments (or rejecting with an explicit error if no `run` fallback is provided). All state uses Angular Signals, making both the service and panel safe for zoneless apps.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Description |
| --- | --- | --- |
| `CoBackgroundTaskService` | Class (`@Injectable({ providedIn: 'root' })`) | Priority-aware, concurrency-limited task scheduler. |
| `CoBackgroundTasksPanel` | Class (`@Component`) | Accessible visual task monitor (`co-background-tasks-panel`). |
| `CoBackgroundTaskStatus` | Type | `'queued' \| 'running' \| 'completed' \| 'failed' \| 'cancelled'`. |
| `CoBackgroundTaskPriority` | Type | `'low' \| 'normal' \| 'high' \| 'critical'`. |
| `CoBackgroundTaskContext` | Interface | Runtime context passed to `run(context)` executors. |
| `CoWorkerOutboundMessage<TResult = unknown>` | Type | Discriminated union protocol emitted by Web Workers. |
| `CoBackgroundTaskOptions<TResult = unknown, TPayload = unknown>` | Interface | Task configuration accepted by `enqueue()`. |
| `CoBackgroundTaskSnapshot<TResult = unknown>` | Interface | Immutable snapshot of a task's current state and timings. |
| `CoBackgroundTaskHandle<TResult = unknown>` | Interface | Reactive handle returned by `enqueue()`. |

### `CoBackgroundTaskService`

| Property | Value |
| --- | --- |
| Decorator | `@Injectable({ providedIn: 'root' })` |
| Optional DI | `CO_LOGGER` (`@co-company/angular/services`) — logger failures are caught so they never disrupt task execution. |

#### Public Signals

| Signal | Type | Initial Value | Description |
| --- | --- | --- | --- |
| `maxConcurrency` | `Signal<number>` | `2` | Current limit of concurrently running tasks. |
| `tasks` | `Signal<readonly CoBackgroundTaskSnapshot[]>` | `[]` | Reactive list of all tracked task snapshots. |
| `runningCount` | `Signal<number>` | `0` | Count of tasks with `status === 'running'`. |
| `queuedCount` | `Signal<number>` | `0` | Count of tasks with `status === 'queued'`. |
| `completedCount` | `Signal<number>` | `0` | Count of tasks with `status === 'completed'`. |
| `failedCount` | `Signal<number>` | `0` | Count of tasks with `status === 'failed'`. |

#### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `setMaxConcurrency` | `setMaxConcurrency(limit: number): void` | Normalizes `limit` with `Math.max(1, Math.floor(limit))`, updates `maxConcurrency`, and immediately dispatches queued tasks if capacity grew. |
| `enqueue` | `enqueue<TResult, TPayload = unknown>(options: CoBackgroundTaskOptions<TResult, TPayload>): CoBackgroundTaskHandle<TResult>` | Inserts the task into the priority queue (`critical: 4 > high: 3 > normal: 2 > low: 1`), starts execution when capacity permits, and returns a reactive handle. Throws synchronously if neither `run` nor `workerFactory` is supplied. |
| `cancel` | `cancel(id: string): void` | Removes a queued task or aborts a running task (`AbortController.abort()`), terminates any active Web Worker, records `finishedAt`/`duration`, sets `status: 'cancelled'`, `error: 'Task cancelled'`, and rejects its promise if unsettled. No-op for missing or already finished tasks. |
| `cancelAll` | `cancelAll(): void` | Calls `cancel(id)` on all tracked task IDs. |
| `retry` | `retry(id: string): boolean` | Re-queues a `'failed'` or `'cancelled'` task with a fresh `AbortController` and reset progress/attempts/timestamps. Returns `true` if re-queued, `false` if missing or not `'failed'`/`'cancelled'`. **Note:** Because the original handle's `promise` already settled, `retry()` detaches resolve/reject callbacks — observe progress and completion via the task's `snapshot` signal or `service.tasks()`. |
| `clearFinished` | `clearFinished(): void` | Removes all `'completed'`, `'failed'`, and `'cancelled'` tasks from the tracked map and refreshes `tasks`. |

### `CoBackgroundTasksPanel`

| Property | Value |
| --- | --- |
| Selector | `co-background-tasks-panel` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `CoBadge`, `CoButton`, `CoProgressBar` |
| Host Display | `display: block; width: 100%;` |

#### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Background tasks'` | Visible heading (`<h3>`) and ARIA region label (`aria-label`). |
| `tasks` | `readonly CoBackgroundTaskSnapshot[] \| null` | `null` | Optional explicit task list override. When `null`, reads `CoBackgroundTaskService.tasks()`. |
| `emptyMessage` | `string` | `'No background tasks yet.'` | Text displayed when the displayed task list is empty. |
| `showActions` | `boolean` | `true` | Toggles **Clear finished**, **Cancel** (queued/running), and **Retry** (failed/cancelled) buttons. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens for child badges, progress bars, and buttons. |

#### Outputs & Public Methods

`CoBackgroundTasksPanel` defines no outputs or public methods. Actions invoke `CoBackgroundTaskService.clearFinished()`, `cancel(id)`, and `retry(id)` directly.

#### Projected Content Slots (`ng-content`)

`CoBackgroundTasksPanel` defines no `ng-content` slots.

#### Status & Priority Badge Mapping

| Status | `CoBadge` Variant | Pulse | Progress Bar |
| --- | --- | --- | --- |
| `'queued'` | `'neutral'` | `false` | Hidden |
| `'running'` | `'info'` | `true` | Shown (`variant="primary"`) |
| `'completed'` | `'success'` | `false` | Shown (`variant="success"`) |
| `'failed'` | `'error'` | `false` | Hidden |
| `'cancelled'` | `'warning'` | `false` | Hidden |

| Priority | `CoBadge` Variant |
| --- | --- |
| `'critical'` | `'error'` |
| `'high'` | `'warning'` |
| `'normal'` / `'low'` | `'neutral'` |

#### CSS Custom Properties (`--co-*`)

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Panel background. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f3f5` | Individual task card background. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Panel and task card border color. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Panel primary text color. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Running/queued counters and task metadata text. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Empty state message color. |
| `--co-status-error` | `light-dark(#c91d26, #ff8389)` | `#dc2626` | Error message text inside `.co-task-error`. |
| `--co-radius-lg` / `--co-radius-md` | `10px` / `6px` | `12px` / `8px` | Panel and task item corner radii. |
| `--co-space-2` / `--co-space-3` / `--co-space-4` | `0.5rem` / `0.75rem` / `1rem` | `0.5rem` / `0.75rem` / `1rem` | Layout gaps and padding. |
| `--co-font-sans` | `'Poppins', ...` | `system-ui, sans-serif` | Panel font family. |

Child `CoBadge`, `CoButton`, and `CoProgressBar` primitives inherit their own `--co-progress-*`, `--co-btn-*`, and `--co-status-*` tokens from the active theme and host `[color]`.

---

### Types & Interfaces

#### `CoBackgroundTaskOptions<TResult, TPayload>`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | `` `co-task-${sequence}` `` | Optional unique task ID. |
| `name` | `string` | *(required)* | Human-readable label shown in the panel and logs. |
| `priority` | `CoBackgroundTaskPriority` | `'normal'` | Queue scheduling priority (`'low' \| 'normal' \| 'high' \| 'critical'`). |
| `maxRetries` | `number` | `0` | Retry count after failed attempts (clamped `>= 0`). Uses exponential backoff: `retryDelayMs * 2^(attempt - 1)`. |
| `retryDelayMs` | `number` | `150` | Base delay in ms before the first retry attempt. |
| `timeoutMs` | `number` | `undefined` (no limit) | Per-attempt timeout in ms (`> 0`). |
| `payload` | `TPayload` | `undefined` | Data sent to the Web Worker via `worker.postMessage(payload)`. |
| `workerFactory` | `() => Worker` | `undefined` | Optional Web Worker factory used when `typeof Worker !== 'undefined'`. |
| `run` | `(context: CoBackgroundTaskContext) => Promise<TResult> \| TResult` | `undefined` | Main-thread async executor (or fallback when `Worker` is unavailable). |

#### `CoBackgroundTaskContext`

| Property / Method | Signature | Description |
| --- | --- | --- |
| `taskId` | `string` | Assigned task ID. |
| `attempt` | `number` | 1-based attempt number. |
| `signal` | `AbortSignal` | Cancellation signal aborted when `cancel()` or `cancelAll()` is called. |
| `reportProgress` | `(percent: number, message?: string) => void` | Clamps `percent` to integer `0..100` (non-finite becomes `0`) and updates the task snapshot while running. |

#### `CoBackgroundTaskSnapshot<TResult>`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique task identifier. |
| `name` | `string` | Task name. |
| `priority` | `CoBackgroundTaskPriority` | Assigned scheduling priority. |
| `status` | `CoBackgroundTaskStatus` | Current lifecycle status. |
| `progress` | `number` | Integer progress percentage (`0..100`; automatically `100` on completion). |
| `progressMessage` | `string \| undefined` | Latest optional status detail from `reportProgress()`. |
| `attempts` | `number` | Attempts executed so far. |
| `maxRetries` | `number` | Maximum retry attempts configured. |
| `createdAt` | `Temporal.Instant` | Instant captured with `Temporal.Now.instant()` on enqueue. |
| `startedAt` | `Temporal.Instant \| undefined` | Instant captured when execution starts. |
| `finishedAt` | `Temporal.Instant \| undefined` | Instant captured on completion, failure, or cancellation. |
| `duration` | `Temporal.Duration \| undefined` | Computed via `startedAt.until(finishedAt)`. |
| `result` | `TResult \| undefined` | Resolved return value when `status === 'completed'`. |
| `error` | `string \| undefined` | Error message when `status === 'failed'` or `'cancelled'`. |

#### `CoBackgroundTaskHandle<TResult>`

```ts
export interface CoBackgroundTaskHandle<TResult = unknown> {
  readonly id: string;
  readonly snapshot: Signal<CoBackgroundTaskSnapshot<TResult>>;
  readonly promise: Promise<TResult>;
  cancel(): void;
}
```

#### `CoWorkerOutboundMessage<TResult>`

```ts
export type CoWorkerOutboundMessage<TResult = unknown> =
  | { readonly type: 'progress'; readonly percent: number; readonly message?: string }
  | { readonly type: 'result'; readonly value: TResult }
  | { readonly type: 'error'; readonly message: string };
```

> If a worker posts a non-object value (or `null`), `CoBackgroundTaskService` terminates the worker and resolves the task with that raw value.

### Thrown Errors & Rejection Messages

| Condition | Exact Error Message | Behavior |
| --- | --- | --- |
| `enqueue()` called without `run` and without `workerFactory` | `'CoBackgroundTaskService.enqueue requires either "run" or "workerFactory".'` | Thrown synchronously. |
| Task cancelled while queued, running, waiting for retry backoff, or in Worker | `'Task cancelled'` | Rejects `promise` and sets `snapshot.error`. |
| Attempt exceeds `timeoutMs` | `` `Task timed out after ${timeoutMs}ms` `` | Triggers retry (if remaining) or rejects `promise`. |
| `workerFactory` provided, `typeof Worker === 'undefined'`, and `run` omitted | `'Web Worker is unavailable in this environment and no fallback "run" executor was provided.'` | Triggers retry (if remaining) or rejects `promise`. |
| Web Worker posts `{ type: 'error', message }` | `data.message` | Terminates worker, triggers retry or rejects `promise`. |
| Web Worker fires `onerror` without `event.message` | `'Worker execution failed'` | Terminates worker, triggers retry or rejects `promise`. |

---

## Examples

### 1. Quick Start — Priority Export Queue with Connected Panel

```ts
import { Component, inject } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
} from '@co-company/angular/components/background-tasks';

@Component({
  selector: 'app-export-center',
  standalone: true,
  imports: [CoBackgroundTasksPanel, CoButton],
  template: `
    <div style="display: flex; gap: 0.75rem; margin-bottom: 1rem;">
      <co-button variant="solid" (clicked)="startCsvExport()">Export CSV</co-button>
      <co-button variant="outline" (clicked)="tasks.cancelAll()">Cancel all</co-button>
    </div>

    <co-background-tasks-panel
      title="Active jobs"
      emptyMessage="No background jobs queued."
      [showActions]="true"
    />
  `,
})
export class ExportCenterComponent {
  readonly tasks = inject(CoBackgroundTaskService);

  constructor() {
    this.tasks.setMaxConcurrency(3);
  }

  async startCsvExport(): Promise<void> {
    const requestedAt = Temporal.Now.instant();

    const handle = this.tasks.enqueue<{ rows: number; generatedAt: string }>({
      name: 'Monthly CSV export',
      priority: 'high',
      maxRetries: 2,
      retryDelayMs: 300,
      timeoutMs: 15_000,
      run: async ({ signal, reportProgress }) => {
        for (let batch = 1; batch <= 4; batch += 1) {
          if (signal.aborted) throw new Error('Task cancelled');
          reportProgress(batch * 25, `Processing batch ${batch} of 4…`);
          await new Promise((r) => setTimeout(r, 300));
        }
        return { rows: 4820, generatedAt: requestedAt.toString() };
      },
    });

    try {
      const result = await handle.promise;
      console.info('Export complete:', result);
    } catch (error) {
      console.warn('Export stopped:', error);
    }
  }
}
```

### 2. Web Worker Execution with Main-Thread Fallback

```ts
// hash.worker.ts (inside your app)
/// <reference lib="webworker" />
import type { CoWorkerOutboundMessage } from '@co-company/angular/components/background-tasks';

addEventListener('message', ({ data }: MessageEvent<{ chunks: number }>) => {
  try {
    for (let i = 1; i <= data.chunks; i += 1) {
      const progress: CoWorkerOutboundMessage = {
        type: 'progress',
        percent: (i / data.chunks) * 100,
        message: `Hashing chunk ${i}/${data.chunks}`,
      };
      postMessage(progress);
    }
    const done: CoWorkerOutboundMessage<{ digest: string }> = {
      type: 'result',
      value: { digest: 'sha256:9f86d081884c7d659a2feaa0' },
    };
    postMessage(done);
  } catch (err) {
    const failure: CoWorkerOutboundMessage = {
      type: 'error',
      message: err instanceof Error ? err.message : 'Hash worker failed',
    };
    postMessage(failure);
  }
});
```

```ts
// Consumer component
const handle = this.tasks.enqueue<{ digest: string }, { chunks: number }>({
  name: 'Verify archive checksum',
  priority: 'critical',
  payload: { chunks: 10 },
  workerFactory: () => new Worker(new URL('./hash.worker', import.meta.url)),
  // Fallback used automatically in SSR or environments without Worker support
  run: async ({ reportProgress }) => {
    reportProgress(100, 'Computed checksum on main thread');
    return { digest: 'sha256:9f86d081884c7d659a2feaa0' };
  },
});
```

### 3. Filtered Read-Only Monitor Panel with Custom `[color]`

```ts
import { Component, computed, inject } from '@angular/core';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
} from '@co-company/angular/components/background-tasks';

@Component({
  selector: 'app-failed-jobs-monitor',
  standalone: true,
  imports: [CoBackgroundTasksPanel],
  template: `
    <co-background-tasks-panel
      title="Failed jobs"
      color="#dc2626"
      [tasks]="failedTasks()"
      [showActions]="false"
      emptyMessage="All background jobs are healthy."
    />
  `,
})
export class FailedJobsMonitorComponent {
  private readonly service = inject(CoBackgroundTaskService);
  readonly failedTasks = computed(() =>
    this.service.tasks().filter((t) => t.status === 'failed'),
  );
}
```
