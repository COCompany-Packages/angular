import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { NamedPipelineStage } from '@co-company/utils/patterns';
import { CoPipeline } from '@co-company/angular/components/pipeline';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
  type CoWorkerOutboundMessage,
} from '@co-company/angular/components/background-tasks';
import { CO_LOGGER } from '@co-company/angular/services';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('@co-company/angular — CoPipeline (co-pipeline)', () => {
  it('executes sequential stages, supports horizontal/vertical orientation, and retries from failed stage', async () => {
    TestBed.configureTestingModule({ imports: [CoPipeline] });
    const fixture = TestBed.createComponent(CoPipeline<number, number>);

    let shouldFail = true;
    const stages: NamedPipelineStage<unknown, unknown>[] = [
      {
        id: 'validate',
        label: 'Validate',
        run: (v) => (v as number) + 10,
      },
      {
        id: 'optional-cache',
        label: 'Cache warm',
        skip: () => true,
        run: (v) => v,
      },
      {
        id: 'transform',
        label: 'Transform',
        run: (v) => {
          if (shouldFail) throw new Error('Upstream unavailable');
          return (v as number) * 2;
        },
      },
      {
        id: 'publish',
        label: 'Publish',
        run: (v) => (v as number) + 1,
      },
    ];

    fixture.componentRef.setInput('stages', stages);
    fixture.componentRef.setInput('initialInput', 5);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('.co-pipeline') as HTMLElement;
    expect(section.classList.contains('co-pipeline--vertical')).toBe(true);

    const firstRun = await fixture.componentInstance.run();
    fixture.detectChanges();

    expect(firstRun.ok).toBe(false);
    expect(firstRun.failedIndex).toBe(2);
    expect(fixture.componentInstance.steps().map((s) => s.status)).toEqual([
      'completed',
      'skipped',
      'error',
      'pending',
    ]);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Upstream unavailable',
    );

    // Retry from failed stage #2 with previous output (15) preserved
    shouldFail = false;
    const retryRun = await fixture.componentInstance.retryFrom(2);
    fixture.detectChanges();

    expect(retryRun.ok).toBe(true);
    expect(retryRun.value).toBe(31); // (5 + 10) * 2 + 1
    expect(fixture.componentInstance.steps().map((s) => s.status)).toEqual([
      'completed',
      'skipped',
      'completed',
      'completed',
    ]);
  });
});

describe('@co-company/angular — CoBackgroundTaskService & CoBackgroundTasksPanel', () => {
  it('enforces maxConcurrency, priority ordering, progress signals, retries, and cancellation', async () => {
    TestBed.configureTestingModule({ imports: [CoBackgroundTasksPanel] });
    const service = TestBed.inject(CoBackgroundTaskService);
    service.setMaxConcurrency(1);

    const order: string[] = [];
    let releaseBlocker!: () => void;
    const blockerDone = new Promise<void>((res) => {
      releaseBlocker = res;
    });

    const t1 = service.enqueue<string>({
      name: 'Blocker task',
      priority: 'normal',
      run: async (ctx) => {
        ctx.reportProgress(50, 'Working');
        order.push('blocker');
        await blockerDone;
        return 'done-blocker';
      },
    });

    const tLow = service.enqueue<string>({
      name: 'Low priority task',
      priority: 'low',
      run: () => {
        order.push('low');
        return 'done-low';
      },
    });

    const tCritical = service.enqueue<string>({
      name: 'Critical priority task',
      priority: 'critical',
      run: () => {
        order.push('critical');
        return 'done-critical';
      },
    });

    const tCancel = service.enqueue<string>({
      name: 'Cancelled task',
      priority: 'high',
      run: () => {
        order.push('cancelled');
        return 'never';
      },
    });

    expect(service.runningCount()).toBe(1);
    expect(service.queuedCount()).toBe(3);

    tCancel.cancel();
    await expect(tCancel.promise).rejects.toThrow('Task cancelled');
    expect(tCancel.snapshot().status).toBe('cancelled');

    releaseBlocker();
    const [r1, rCrit, rLow] = await Promise.all([t1.promise, tCritical.promise, tLow.promise]);
    expect(r1).toBe('done-blocker');
    expect(rCrit).toBe('done-critical');
    expect(rLow).toBe('done-low');
    expect(order).toEqual(['blocker', 'critical', 'low']);

    // Retry behavior on transient failure
    let attempts = 0;
    const tRetry = service.enqueue<number>({
      name: 'Flaky upload',
      maxRetries: 2,
      retryDelayMs: 5,
      run: () => {
        attempts += 1;
        if (attempts < 2) throw new Error('Temporary network glitch');
        return 42;
      },
    });
    expect(await tRetry.promise).toBe(42);
    expect(tRetry.snapshot().attempts).toBe(2);

    // Panel renders tracked tasks with accessible progressbar
    const fixture = TestBed.createComponent(CoBackgroundTasksPanel);
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.textContent).toContain('Flaky upload');
    expect(fixture.nativeElement.querySelectorAll('[role="progressbar"]').length).toBeGreaterThan(0);
  });

  it('executes via Web Worker factory when Worker global is present', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(CoBackgroundTaskService);

    const prevWorker = globalThis.Worker;
    class FakeWorker {
      onmessage: ((event: MessageEvent<CoWorkerOutboundMessage<number>>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      terminated = false;
      postMessage(payload: { base: number }): void {
        queueMicrotask(() => {
          this.onmessage?.({
            data: { type: 'progress', percent: 60, message: 'Computing in worker' },
          } as MessageEvent<CoWorkerOutboundMessage<number>>);
          this.onmessage?.({
            data: { type: 'result', value: payload.base * 3 },
          } as MessageEvent<CoWorkerOutboundMessage<number>>);
        });
      }
      terminate(): void {
        this.terminated = true;
      }
    }

    Object.defineProperty(globalThis, 'Worker', {
      configurable: true,
      writable: true,
      value: FakeWorker,
    });

    try {
      const handle = service.enqueue<number, { base: number }>({
        name: 'Worker math',
        payload: { base: 7 },
        workerFactory: () => new FakeWorker() as unknown as Worker,
      });

      const result = await handle.promise;
      expect(result).toBe(21);
      expect(handle.snapshot().status).toBe('completed');
      expect(handle.snapshot().progress).toBe(100);
    } finally {
      Object.defineProperty(globalThis, 'Worker', {
        configurable: true,
        writable: true,
        value: prevWorker,
      });
    }
  });

  it('continues executing and completing tasks even if CO_LOGGER throws', async () => {
    const throwingLogger = {
      debug: () => {
        throw new ReferenceError('Buffer is not defined');
      },
      info: () => {
        throw new ReferenceError('Buffer is not defined');
      },
      warn: () => {
        throw new ReferenceError('Buffer is not defined');
      },
      error: () => {
        throw new ReferenceError('Buffer is not defined');
      },
    };

    TestBed.configureTestingModule({
      providers: [{ provide: CO_LOGGER, useValue: throwingLogger }],
    });
    const service = TestBed.inject(CoBackgroundTaskService);

    const handle = service.enqueue<string>({
      name: 'Resilient task',
      run: (ctx) => {
        ctx.reportProgress(50, 'Halfway');
        return 'ok';
      },
    });

    expect(await handle.promise).toBe('ok');
    expect(handle.snapshot().status).toBe('completed');
    expect(handle.snapshot().progress).toBe(100);
    expect(service.runningCount()).toBe(0);
    expect(service.queuedCount()).toBe(0);
  });
});
