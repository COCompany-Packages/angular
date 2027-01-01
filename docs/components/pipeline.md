> **Language:** **English** | [Español](./pipeline.es.md) · [Package README](../../README.md)

# `CoPipeline` (`co-pipeline`)

```ts
import {
  CoPipeline,
  type PipelineOrientation,
  type PipelineRunResult,
} from '@co-company/angular/components/pipeline';
```

## Overview

`CoPipeline<TInput, TOutput>` is a real-time sequential workflow visualization component backed by `executeObservablePipeline` from `@co-company/utils/patterns`.

It displays an ordered list of stages in `horizontal` or `vertical` orientation (automatically collapsing `horizontal` to vertical when the container is `<= 520px` wide via CSS container queries), showing live status badges (`pending`, `running`, `completed`, `error`, `skipped`), formatted execution duration (`ms` or `s`), accessible error alerts (`role="alert"`), and one-click retry directly from the failed stage reusing the last successful upstream output.

Use `CoPipeline` for deployment wizards, document ingestion workflows, data ETL steps, multi-stage validation sequences, or any asynchronous task chain where users need step-by-step progress and error recovery.

> **Important stage property name:** Each `NamedPipelineStage` from `@co-company/utils/patterns` uses **`run: (input, context) => Promise<TOutput> | TOutput`** (not `execute`). It also accepts an optional `skip?: (input, context) => boolean` predicate.

> **Change detection, SSR & zoneless note:** `CoPipeline` is `standalone: true` with `ChangeDetectionStrategy.OnPush` and pure Signal APIs (`input()`, `output()`, `signal()`, `computed()`, `effect()`). It is safe for SSR, `OnPush` parents, and zoneless Angular applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Description |
| --- | --- | --- |
| `CoPipeline<TInput = unknown, TOutput = unknown>` | Class (`@Component`) | Real-time sequential pipeline visualizer and runner (`co-pipeline`). |
| `PipelineOrientation` | Type | Layout orientation union: `'horizontal' \| 'vertical'`. |
| `PipelineRunResult<TOutput = unknown>` | Interface | Return and `completed` event payload describing the execution outcome. |

### Types & Interfaces

#### `PipelineOrientation`

```ts
export type PipelineOrientation = 'horizontal' | 'vertical';
```

#### `PipelineRunResult<TOutput = unknown>`

```ts
export interface PipelineRunResult<TOutput = unknown> {
  readonly ok: boolean;
  readonly value?: TOutput;
  readonly error?: unknown;
  readonly failedIndex?: number;
  readonly steps: readonly PipelineStepSnapshot[];
}
```

| Property | Type | Description |
| --- | --- | --- |
| `ok` | `boolean` | `true` if all non-skipped stages succeeded; `false` if any stage threw or rejected. |
| `value` | `TOutput` | Final stage output when `ok` is `true`. |
| `error` | `unknown` | Thrown error or rejection reason when `ok` is `false`. |
| `failedIndex` | `number` | Zero-based index of the stage that failed when `ok` is `false`. |
| `steps` | `readonly PipelineStepSnapshot[]` | Final immutable snapshot array for all stages. |

#### Referenced Types from `@co-company/utils/patterns`

- `NamedPipelineStage<TInput, TOutput>`: `{ readonly id: string; readonly label: string; readonly description?: string; readonly skip?: (input: TInput, context: PipelineContext) => boolean; readonly run: (input: TInput, context: PipelineContext) => Promise<TOutput> | TOutput }`
- `PipelineStepSnapshot`: `{ readonly id: string; readonly label: string; readonly description?: string; readonly status: 'pending' | 'running' | 'completed' | 'error' | 'skipped'; readonly durationMs: number | null; readonly error?: string; readonly output?: unknown }`
- `PipelineContext`: `{ readonly correlationId: string; readonly startedAtMs: number; readonly metadata: Record<string, unknown> }`

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-pipeline` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `CoBadge`, `CoButton` |
| Host Display | `display: block; width: 100%; container-type: inline-size; container-name: co-pipeline;` |

### DI Tokens & Optional Dependencies

| Token | Optional | Purpose |
| --- | --- | --- |
| `CO_LOGGER` (`@co-company/angular/services`) | Yes | Logs a warning (`'Pipeline execution failed'`) with `{ failedIndex }` whenever `executeObservablePipeline` resolves with `ok: false`. |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `stages` *(required)* | `readonly NamedPipelineStage<unknown, unknown>[]` | — | Ordered list of stage definitions (`id`, `label`, `description?`, `skip?`, `run`). Updating `stages` resets all step snapshots to `'pending'` and clears cached outputs. |
| `initialInput` | `TInput` | `undefined` | Default input value passed to stage `0` when calling `run()` without an argument. Also used as fallback start input for `retryFrom()` when no prior completed stage output exists. |
| `orientation` | `PipelineOrientation` | `'horizontal'` | Layout direction. In `'horizontal'` mode, collapses automatically to vertical when the container is `<= 520px` wide. |
| `allowRetry` | `boolean` | `true` | Renders a retry button (`CoButton`) inside the error alert box of a failed step. |
| `retryLabel` | `string` | `'Retry'` | Label text for the retry button. |
| `ariaLabel` | `string` | `'Task pipeline progress'` | Accessible `aria-label` applied to the `aria-live="polite"` `<section>`. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and `--co-color-primary` override inside the pipeline host. |

### Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `stepChange` | `PipelineStepSnapshot` | Emits every time a stage transitions state (`running`, `completed`, `error`, or `skipped`). |
| `completed` | `PipelineRunResult<TOutput>` | Emits the consolidated outcome when a run completes or stops at a failed stage. |

### Public Signals & Computed Properties

| Property | Type | Description |
| --- | --- | --- |
| `steps` | `WritableSignal<readonly PipelineStepSnapshot[]>` | Reactive list of step snapshots displayed in the UI. Initialized to `'pending'` from `stages()`. |
| `running` | `WritableSignal<boolean>` | `true` while `run()` or `retryFrom()` is executing. |
| `completedCount` | `Signal<number>` | Count of steps currently in `'completed'` status. |
| `progressPercent` | `Signal<number>` | Rounded percentage (`0`–`100`) of completed steps (`0` when `steps().length === 0`). |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `run` | `run(overrideInput?: TInput): Promise<PipelineRunResult<TOutput>>` | Clears cached intermediate outputs and executes the pipeline from stage index `0`, using `overrideInput` when not `undefined` or `initialInput()` otherwise. |
| `retryFrom` | `retryFrom(stepIndex: number): Promise<PipelineRunResult<TOutput>>` | Resumes execution starting at `stepIndex`, passing the most recent cached output from indices `< stepIndex` (or `initialInput()` if none exist). |

### Status Badge & Indicator Mapping

| Step Status | Node Glyph | `CoBadge` Variant | Pulse |
| --- | --- | --- | --- |
| `'pending'` | 1-based step index | `'neutral'` | `false` |
| `'running'` | `◌` | `'info'` | `true` |
| `'completed'` | `✓` | `'success'` | `false` |
| `'error'` | `!` | `'error'` | `false` |
| `'skipped'` | `—` | `'warning'` | `false` |

### Projected Content Slots (`ng-content`)

`CoPipeline` defines no `ng-content` slots.

### CSS Custom Properties (`--co-*`)

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Container background color. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f8fafc` | Pending node background color. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e8f0` | Container border and connector line color. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#cbd5e1` | Pending node border color. |
| `--co-color-primary` | `var(--co-accent)` | `#2563eb` | Border and glyph color of `'running'` nodes. |
| `--co-color-success` | *(unset in `tokens.css`)* | `#16a34a` | Border and background color of `'completed'` nodes. |
| `--co-color-danger` | *(unset in `tokens.css`)* | `#dc2626` (`node`), `#b91c1c` (`error box text`) | Error node and alert text color. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#0f172a` | Primary step title and container text color. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#475569` | Step description and pending node text color. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#64748b` | Step duration text color (`tabular-nums`). |
| `--co-radius-md` / `--co-radius-sm` | `6px` / `4px` | `8px` / `6px` | Container and error-box corner radii. |
| `--co-space-3` / `--co-space-4` | `0.75rem` / `1rem` | `0.75rem` / `1rem` | Step spacing and container padding. |

### Thrown Errors

`CoPipeline` catches stage exceptions internally inside `executeObservablePipeline`, updates the failing step to `'error'`, logs a warning via `CO_LOGGER` (if provided), emits `completed` with `{ ok: false, error, failedIndex, steps }`, and resolves the returned `Promise` with that same result object.

---

## Examples

### 1. Quick Start — Deployment Pipeline with Live Progress

```ts
import { Component, signal, viewChild } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';
import {
  CoPipeline,
  type PipelineRunResult,
} from '@co-company/angular/components/pipeline';
import type { NamedPipelineStage } from '@co-company/utils/patterns';

interface DeployPayload {
  readonly env: 'staging' | 'production';
  readonly requestedAt: string;
  readonly validated?: boolean;
  readonly artifactId?: string;
  readonly deployedAt?: string;
}

@Component({
  selector: 'app-deploy-pipeline',
  standalone: true,
  imports: [CoPipeline, CoButton],
  template: `
    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
      <co-button variant="solid" [disabled]="pipeline()?.running() ?? false" (clicked)="startDeploy()">
        Run deployment
      </co-button>
      <span>Progress: {{ pipeline()?.progressPercent() ?? 0 }}%</span>
    </div>

    <co-pipeline
      #pipelineRef
      [stages]="stages"
      [initialInput]="initialPayload"
      orientation="vertical"
      [allowRetry]="true"
      retryLabel="Retry stage"
      ariaLabel="Deployment progress"
      (completed)="lastOutcome.set($event)"
    />
  `,
})
export class DeployPipelineComponent {
  readonly pipeline = viewChild<CoPipeline<DeployPayload, DeployPayload>>('pipelineRef');
  readonly lastOutcome = signal<PipelineRunResult<DeployPayload> | null>(null);

  // Always use TC39 Temporal rather than legacy Date
  readonly initialPayload: DeployPayload = {
    env: 'staging',
    requestedAt: Temporal.Now.instant().toString(),
  };

  readonly stages: readonly NamedPipelineStage<unknown, unknown>[] = [
    {
      id: 'validate',
      label: 'Validate manifest',
      description: 'Checks schema and required environment keys.',
      run: async (input) => {
        const payload = input as DeployPayload;
        await new Promise((r) => setTimeout(r, 200));
        return { ...payload, validated: true };
      },
    },
    {
      id: 'build',
      label: 'Compile artifacts',
      description: 'Builds optimized production bundles.',
      run: async (input) => {
        const payload = input as DeployPayload;
        await new Promise((r) => setTimeout(r, 350));
        return { ...payload, artifactId: 'rel-2026-12' };
      },
    },
    {
      id: 'publish',
      label: 'Publish to CDN',
      description: 'Uploads bundles and invalidates edge cache.',
      run: async (input) => {
        const payload = input as DeployPayload;
        await new Promise((r) => setTimeout(r, 250));
        return { ...payload, deployedAt: Temporal.Now.instant().toString() };
      },
    },
  ];

  async startDeploy(): Promise<void> {
    await this.pipeline()?.run();
  }
}
```

### 2. Conditional `skip` Predicate & Transient Error Retry

When a stage fails, `CoPipeline` keeps the upstream stage outputs cached in memory so clicking **Retry** (or calling `retryFrom(failedIndex)`) resumes directly from that step:

```ts
import { Component, signal, viewChild } from '@angular/core';
import { CoPipeline } from '@co-company/angular/components/pipeline';
import type { NamedPipelineStage, PipelineStepSnapshot } from '@co-company/utils/patterns';

interface ImportJob {
  readonly dryRun: boolean;
  readonly rows: number;
}

@Component({
  selector: 'app-csv-import-pipeline',
  standalone: true,
  imports: [CoPipeline],
  template: `
    <co-pipeline
      #pipe
      [stages]="stages"
      orientation="horizontal"
      color="#0f766e"
      (stepChange)="onStep($event)"
    />
    <p>Latest event: {{ latestStatus() }}</p>
  `,
})
export class CsvImportPipelineComponent {
  readonly pipe = viewChild<CoPipeline<ImportJob, ImportJob>>('pipe');
  readonly latestStatus = signal('idle');
  private shouldFailOnce = true;

  readonly stages: readonly NamedPipelineStage<unknown, unknown>[] = [
    {
      id: 'parse',
      label: 'Parse CSV',
      run: (input) => ({ ...(input as ImportJob), rows: 1250 }),
    },
    {
      id: 'upload',
      label: 'Upload batch',
      description: 'Skipped automatically in dry-run mode.',
      skip: (input) => (input as ImportJob).dryRun,
      run: async (input) => {
        if (this.shouldFailOnce) {
          this.shouldFailOnce = false;
          throw new Error('Temporary network timeout during upload');
        }
        return input;
      },
    },
    {
      id: 'audit',
      label: 'Write audit entry',
      run: (input, ctx) => ({ ...(input as ImportJob), correlationId: ctx.correlationId }),
    },
  ];

  onStep(snapshot: PipelineStepSnapshot): void {
    this.latestStatus.set(`${snapshot.id}: ${snapshot.status}`);
  }

  async runImport(dryRun: boolean): Promise<void> {
    await this.pipe()?.run({ dryRun, rows: 0 });
  }
}
```
