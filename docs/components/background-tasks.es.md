> **Idioma:** [English](./background-tasks.md) | **Español** · [README del paquete](../../README.es.md)

# Tareas en segundo plano (`CoBackgroundTaskService` y `CoBackgroundTasksPanel`)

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

## Descripción general

Este punto de entrada ofrece un planificador reactivo de tareas en segundo plano junto con su panel visual accesible:

- **`CoBackgroundTaskService`**: servicio singleton con colas por prioridad (`critical > high > normal > low`), límite de concurrencia (`maxConcurrency = 2` por defecto), ejecución opcional en **Web Workers**, respaldo en hilo principal, cancelación con `AbortController`, timeout por intento, reintentos automáticos con retroceso exponencial (`retryDelayMs * 2^(attempt - 1)`), tiempos exactos con **TC39 `Temporal.Instant` / `Temporal.Duration`**, estado reactivo con Signals y logging opcional vía `CO_LOGGER`.
- **`CoBackgroundTasksPanel`**: panel standalone `OnPush` accesible (`role="region"`) que muestra contadores de tareas activas y en cola, insignias de prioridad y estado (`CoBadge`), barras de progreso (`CoProgressBar`), duración formateada, alertas de error (`role="alert"`) y botones para cancelar, reintentar o limpiar finalizadas (`CoButton`).

Úsalo para exportaciones CSV/PDF, cargas masivas, procesamiento intensivo en Web Workers o sincronizaciones en cola que requieran progreso claro y cancelación.

> **Nota sobre SSR y modo zoneless:** `CoBackgroundTaskService` comprueba `typeof Worker !== 'undefined'` antes de invocar `workerFactory` y recurre a `run` en SSR/pruebas (o rechaza con error explícito si no se definió `run`). Todo el estado usa Signals de Angular, por lo que ambos artefactos son seguros en aplicaciones *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Descripción |
| --- | --- | --- |
| `CoBackgroundTaskService` | Clase (`@Injectable({ providedIn: 'root' })`) | Planificador de tareas con prioridad y concurrencia limitada. |
| `CoBackgroundTasksPanel` | Clase (`@Component`) | Panel visual accesible de monitoreo (`co-background-tasks-panel`). |
| `CoBackgroundTaskStatus` | Tipo | `'queued' \| 'running' \| 'completed' \| 'failed' \| 'cancelled'`. |
| `CoBackgroundTaskPriority` | Tipo | `'low' \| 'normal' \| 'high' \| 'critical'`. |
| `CoBackgroundTaskContext` | Interfaz | Contexto de ejecución pasado a `run(context)`. |
| `CoWorkerOutboundMessage<TResult = unknown>` | Tipo | Unión discriminada del protocolo emitido por Web Workers. |
| `CoBackgroundTaskOptions<TResult = unknown, TPayload = unknown>` | Interfaz | Configuración aceptada por `enqueue()`. |
| `CoBackgroundTaskSnapshot<TResult = unknown>` | Interfaz | Instantánea inmutable del estado y tiempos de una tarea. |
| `CoBackgroundTaskHandle<TResult = unknown>` | Interfaz | Handle reactivo devuelto por `enqueue()`. |

### `CoBackgroundTaskService`

| Propiedad | Valor |
| --- | --- |
| Decorador | `@Injectable({ providedIn: 'root' })` |
| DI opcional | `CO_LOGGER` (`@co-company/angular/services`) — cualquier fallo del logger se captura para no interrumpir las tareas. |

#### Signals públicas

| Signal | Tipo | Valor inicial | Descripción |
| --- | --- | --- | --- |
| `maxConcurrency` | `Signal<number>` | `2` | Límite actual de tareas ejecutándose en paralelo. |
| `tasks` | `Signal<readonly CoBackgroundTaskSnapshot[]>` | `[]` | Lista reactiva con las instantáneas de todas las tareas registradas. |
| `runningCount` | `Signal<number>` | `0` | Cantidad de tareas con `status === 'running'`. |
| `queuedCount` | `Signal<number>` | `0` | Cantidad de tareas con `status === 'queued'`. |
| `completedCount` | `Signal<number>` | `0` | Cantidad de tareas con `status === 'completed'`. |
| `failedCount` | `Signal<number>` | `0` | Cantidad de tareas con `status === 'failed'`. |

#### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `setMaxConcurrency` | `setMaxConcurrency(limit: number): void` | Normaliza `limit` con `Math.max(1, Math.floor(limit))`, actualiza `maxConcurrency` y despacha tareas en cola si hay nueva capacidad. |
| `enqueue` | `enqueue<TResult, TPayload = unknown>(options: CoBackgroundTaskOptions<TResult, TPayload>): CoBackgroundTaskHandle<TResult>` | Inserta la tarea según prioridad (`critical: 4 > high: 3 > normal: 2 > low: 1`), inicia ejecución si hay cupo y devuelve su handle. Lanza error sincrónico si faltan tanto `run` como `workerFactory`. |
| `cancel` | `cancel(id: string): void` | Retira una tarea en cola o aborta una en ejecución (`AbortController.abort()`), termina cualquier Web Worker activo, registra `finishedAt`/`duration`, fija `status: 'cancelled'`, `error: 'Task cancelled'` y rechaza su promesa si seguía pendiente. No hace nada si no existe o ya finalizó. |
| `cancelAll` | `cancelAll(): void` | Invoca `cancel(id)` sobre todos los IDs registrados. |
| `retry` | `retry(id: string): boolean` | Reencola una tarea `'failed'` o `'cancelled'` con un nuevo `AbortController` y contadores/tiempos reiniciados. Devuelve `true` si pudo reencolarse o `false` si no existe o no estaba en `'failed'`/`'cancelled'`. **Nota:** dado que la `promise` del handle original ya quedó resuelta o rechazada, `retry()` desvincula `resolve`/`reject`; observa el progreso y resultado mediante la señal `snapshot` o `service.tasks()`. |
| `clearFinished` | `clearFinished(): void` | Elimina las tareas `'completed'`, `'failed'` y `'cancelled'` y actualiza `tasks`. |

### `CoBackgroundTasksPanel`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-background-tasks-panel` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `CoBadge`, `CoButton`, `CoProgressBar` |
| Display del host | `display: block; width: 100%;` |

#### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `title` | `string` | `'Background tasks'` | Título visible (`<h3>`) y etiqueta `aria-label` de la región. |
| `tasks` | `readonly CoBackgroundTaskSnapshot[] \| null` | `null` | Lista explícita opcional. Cuando es `null`, lee `CoBackgroundTaskService.tasks()`. |
| `emptyMessage` | `string` | `'No background tasks yet.'` | Mensaje mostrado cuando no hay tareas para listar. |
| `showActions` | `boolean` | `true` | Muestra los botones **Clear finished**, **Cancel** (en cola/ejecución) y **Retry** (fallidas/canceladas). |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados para insignias, barras de progreso y botones. |

#### Outputs y métodos públicos

`CoBackgroundTasksPanel` no define outputs ni métodos públicos. Sus acciones invocan directamente `clearFinished()`, `cancel(id)` y `retry(id)` en `CoBackgroundTaskService`.

#### Slots de contenido proyectado (`ng-content`)

`CoBackgroundTasksPanel` no define slots `ng-content`.

#### Mapeo de insignias de estado y prioridad

| Estado | Variante `CoBadge` | Pulso | Barra de progreso |
| --- | --- | --- | --- |
| `'queued'` | `'neutral'` | `false` | Oculta |
| `'running'` | `'info'` | `true` | Visible (`variant="primary"`) |
| `'completed'` | `'success'` | `false` | Visible (`variant="success"`) |
| `'failed'` | `'error'` | `false` | Oculta |
| `'cancelled'` | `'warning'` | `false` | Oculta |

| Prioridad | Variante `CoBadge` |
| --- | --- |
| `'critical'` | `'error'` |
| `'high'` | `'warning'` |
| `'normal'` / `'low'` | `'neutral'` |

#### Propiedades CSS personalizadas (`--co-*`)

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Fondo del panel. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f3f5` | Fondo de cada tarjeta de tarea. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Borde del panel y de cada tarea. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Color principal de texto. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Contadores y metadatos de tarea. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Color del mensaje vacío. |
| `--co-status-error` | `light-dark(#c91d26, #ff8389)` | `#dc2626` | Texto de error en `.co-task-error`. |
| `--co-radius-lg` / `--co-radius-md` | `10px` / `6px` | `12px` / `8px` | Radios de borde del panel y de cada tarea. |
| `--co-space-2` / `--co-space-3` / `--co-space-4` | `0.5rem` / `0.75rem` / `1rem` | `0.5rem` / `0.75rem` / `1rem` | Espaciados y relleno. |
| `--co-font-sans` | `'Poppins', ...` | `system-ui, sans-serif` | Familia tipográfica del panel. |

Las primitivas hijas (`CoBadge`, `CoButton`, `CoProgressBar`) heredan sus propios tokens `--co-progress-*`, `--co-btn-*` y `--co-status-*` del tema activo y del `[color]` del host.

---

### Tipos e interfaces

#### `CoBackgroundTaskOptions<TResult, TPayload>`

| Propiedad | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | `` `co-task-${sequence}` `` | Identificador único opcional de la tarea. |
| `name` | `string` | *(requerido)* | Etiqueta legible mostrada en el panel y los logs. |
| `priority` | `CoBackgroundTaskPriority` | `'normal'` | Prioridad de despacho (`'low' \| 'normal' \| 'high' \| 'critical'`). |
| `maxRetries` | `number` | `0` | Número de reintentos tras fallo (normalizado `>= 0`). Usa retroceso exponencial: `retryDelayMs * 2^(attempt - 1)`. |
| `retryDelayMs` | `number` | `150` | Retardo base en ms antes del primer reintento. |
| `timeoutMs` | `number` | `undefined` (sin límite) | Timeout por intento en ms (`> 0`). |
| `payload` | `TPayload` | `undefined` | Datos enviados al Web Worker mediante `worker.postMessage(payload)`. |
| `workerFactory` | `() => Worker` | `undefined` | Fábrica opcional de Web Worker usada cuando `typeof Worker !== 'undefined'`. |
| `run` | `(context: CoBackgroundTaskContext) => Promise<TResult> \| TResult` | `undefined` | Ejecutor asíncrono en el hilo principal (o respaldo cuando no existe `Worker`). |

#### `CoBackgroundTaskContext`

| Propiedad / Método | Firma | Descripción |
| --- | --- | --- |
| `taskId` | `string` | ID asignado a la tarea. |
| `attempt` | `number` | Número de intento (base 1). |
| `signal` | `AbortSignal` | Señal de aborto disparada al llamar `cancel()` o `cancelAll()`. |
| `reportProgress` | `(percent: number, message?: string) => void` | Acota `percent` a entero `0..100` (valores no finitos pasan a `0`) y actualiza la instantánea mientras está en ejecución. |

#### `CoBackgroundTaskSnapshot<TResult>`

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `id` | `string` | Identificador único. |
| `name` | `string` | Nombre de la tarea. |
| `priority` | `CoBackgroundTaskPriority` | Prioridad asignada. |
| `status` | `CoBackgroundTaskStatus` | Estado actual del ciclo de vida. |
| `progress` | `number` | Porcentaje entero (`0..100`; `100` automáticamente al completarse). |
| `progressMessage` | `string \| undefined` | Último mensaje opcional reportado con `reportProgress()`. |
| `attempts` | `number` | Intentos ejecutados hasta el momento. |
| `maxRetries` | `number` | Máximo de reintentos configurado. |
| `createdAt` | `Temporal.Instant` | Instante capturado con `Temporal.Now.instant()` al encolar. |
| `startedAt` | `Temporal.Instant \| undefined` | Instante de inicio de ejecución. |
| `finishedAt` | `Temporal.Instant \| undefined` | Instante de finalización, fallo o cancelación. |
| `duration` | `Temporal.Duration \| undefined` | Calculado mediante `startedAt.until(finishedAt)`. |
| `result` | `TResult \| undefined` | Valor resuelto cuando `status === 'completed'`. |
| `error` | `string \| undefined` | Mensaje de error cuando `status === 'failed'` o `'cancelled'`. |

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

> Si un worker envía un valor que no sea objeto (o `null`), `CoBackgroundTaskService` termina el worker y resuelve la tarea con ese valor directamente.

### Errores lanzados y mensajes de rechazo

| Condición | Mensaje exacto | Comportamiento |
| --- | --- | --- |
| `enqueue()` invocado sin `run` ni `workerFactory` | `'CoBackgroundTaskService.enqueue requires either "run" or "workerFactory".'` | Se lanza sincrónicamente. |
| Tarea cancelada en cola, ejecución, espera de reintento o Worker | `'Task cancelled'` | Rechaza `promise` y asigna `snapshot.error`. |
| Un intento supera `timeoutMs` | `` `Task timed out after ${timeoutMs}ms` `` | Reintenta (si quedan intentos) o rechaza `promise`. |
| Se pasa `workerFactory`, `typeof Worker === 'undefined'` y falta `run` | `'Web Worker is unavailable in this environment and no fallback "run" executor was provided.'` | Reintenta (si quedan intentos) o rechaza `promise`. |
| El Web Worker envía `{ type: 'error', message }` | `data.message` | Termina el worker, reintenta o rechaza `promise`. |
| El Web Worker dispara `onerror` sin `event.message` | `'Worker execution failed'` | Termina el worker, reintenta o rechaza `promise`. |

---

## Ejemplos

### 1. Inicio rápido — Cola prioritaria de exportación con panel conectado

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
      <co-button variant="solid" (clicked)="startCsvExport()">Exportar CSV</co-button>
      <co-button variant="outline" (clicked)="tasks.cancelAll()">Cancelar todas</co-button>
    </div>

    <co-background-tasks-panel
      title="Procesos activos"
      emptyMessage="No hay tareas en cola."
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
      name: 'Exportación mensual CSV',
      priority: 'high',
      maxRetries: 2,
      retryDelayMs: 300,
      timeoutMs: 15_000,
      run: async ({ signal, reportProgress }) => {
        for (let batch = 1; batch <= 4; batch += 1) {
          if (signal.aborted) throw new Error('Task cancelled');
          reportProgress(batch * 25, `Procesando lote ${batch} de 4…`);
          await new Promise((r) => setTimeout(r, 300));
        }
        return { rows: 4820, generatedAt: requestedAt.toString() };
      },
    });

    try {
      const result = await handle.promise;
      console.info('Exportación completada:', result);
    } catch (error) {
      console.warn('Exportación detenida:', error);
    }
  }
}
```

### 2. Ejecución en Web Worker con respaldo en hilo principal

```ts
// hash.worker.ts (dentro de tu aplicación)
/// <reference lib="webworker" />
import type { CoWorkerOutboundMessage } from '@co-company/angular/components/background-tasks';

addEventListener('message', ({ data }: MessageEvent<{ chunks: number }>) => {
  try {
    for (let i = 1; i <= data.chunks; i += 1) {
      const progress: CoWorkerOutboundMessage = {
        type: 'progress',
        percent: (i / data.chunks) * 100,
        message: `Calculando bloque ${i}/${data.chunks}`,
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
      message: err instanceof Error ? err.message : 'Fallo en el worker de hash',
    };
    postMessage(failure);
  }
});
```

```ts
// Componente consumidor
const handle = this.tasks.enqueue<{ digest: string }, { chunks: number }>({
  name: 'Verificar suma de comprobación',
  priority: 'critical',
  payload: { chunks: 10 },
  workerFactory: () => new Worker(new URL('./hash.worker', import.meta.url)),
  // Respaldo usado automáticamente en SSR o entornos sin soporte de Worker
  run: async ({ reportProgress }) => {
    reportProgress(100, 'Checksum calculado en el hilo principal');
    return { digest: 'sha256:9f86d081884c7d659a2feaa0' };
  },
});
```

### 3. Panel filtrado de solo lectura con `[color]` personalizado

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
      title="Tareas fallidas"
      color="#dc2626"
      [tasks]="failedTasks()"
      [showActions]="false"
      emptyMessage="Todas las tareas están operando correctamente."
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
