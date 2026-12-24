# `@co-company/angular/components/background-tasks`

Planificador reactivo de tareas en segundo plano con colas por prioridad, control de concurrencia, soporte para **Web Workers** (con respaldo automático en el hilo principal), cancelación mediante `AbortController`, reintentos con retroceso exponencial (*exponential backoff*), tiempos medidos con **TC39 Temporal API** y un panel visual accesible para monitorear y controlar las tareas.

```ts
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
  type CoBackgroundTaskStatus,
  type CoBackgroundTaskPriority,
  type CoBackgroundTaskContext,
  type CoWorkerOutboundMessage,
  type CoBackgroundTaskOptions,
  type CoBackgroundTaskSnapshot,
  type CoBackgroundTaskHandle,
} from '@co-company/angular/components/background-tasks';
```

---

## `CoBackgroundTaskService`

- **Tipo:** Servicio injectable (`@Injectable({ providedIn: 'root' })`)
- **Importación:** `@co-company/angular/components/background-tasks`
- **Logging:** Inyecta opcionalmente `CO_LOGGER` (`@co-company/angular/services`) para registrar encolado, reintentos, cancelaciones y errores.

Administra una cola ordenada por prioridad (`critical > high > normal > low`) y limita cuántas tareas se ejecutan simultáneamente (`maxConcurrency`, por defecto `2`). Cuando se proporciona `workerFactory` y el navegador soporta `Worker`, ejecuta la tarea fuera del hilo principal usando el protocolo tipado `CoWorkerOutboundMessage`; en entornos sin Worker (como SSR o pruebas) usa la función `run`.

### Señales y propiedades públicas

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `maxConcurrency` | `Signal<number>` | `2` | Límite actual de tareas que pueden ejecutarse en paralelo. |
| `tasks` | `Signal<readonly CoBackgroundTaskSnapshot[]>` | `[]` | Lista reactiva con la instantánea de todas las tareas registradas. |
| `runningCount` | `Signal<number>` | `0` | Cantidad de tareas actualmente en estado `'running'`. |
| `queuedCount` | `Signal<number>` | `0` | Cantidad de tareas en espera (`'queued'`). |
| `completedCount` | `Signal<number>` | `0` | Cantidad de tareas finalizadas con éxito (`'completed'`). |
| `failedCount` | `Signal<number>` | `0` | Cantidad de tareas terminadas con error (`'failed'`). |

### Métodos públicos

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `setMaxConcurrency(limit)` | `(limit: number) => void` | — | Actualiza el límite de concurrencia (mínimo `1`) y despacha inmediatamente tareas en cola si hay capacidad libre. |
| `enqueue(options)` | `<TResult, TPayload>(options: CoBackgroundTaskOptions<TResult, TPayload>) => CoBackgroundTaskHandle<TResult>` | — | Encola una tarea por prioridad y devuelve su handle reactivo (`id`, `snapshot`, `promise`, `cancel()`). Lanza error si faltan tanto `run` como `workerFactory`. |
| `cancel(id)` | `(id: string) => void` | — | Cancela una tarea en cola o en ejecución, dispara `AbortController.abort()`, termina el Web Worker si existe y rechaza la promesa asociada. |
| `cancelAll()` | `() => void` | — | Cancela todas las tareas pendientes o activas. |
| `retry(id)` | `(id: string) => boolean` | — | Reencola una tarea en estado `'failed'` o `'cancelled'` con un nuevo `AbortController` y contadores reiniciados. Devuelve `true` si pudo reencolarse. |
| `clearFinished()` | `() => void` | — | Elimina del historial las tareas en estado `'completed'`, `'failed'` o `'cancelled'`. |

---

## `CoBackgroundTasksPanel`

- **Selector:** `co-background-tasks-panel`
- **Importación:** `@co-company/angular/components/background-tasks`
- **Standalone:** Sí (`ChangeDetectionStrategy.OnPush`)

Panel visual accesible (`role="region"`) que muestra el contador de tareas activas/en cola, barras de progreso ARIA (`role="progressbar"`), prioridad, estado, duración formateada con `Temporal.Duration`, mensajes de error y botones para cancelar, reintentar o limpiar finalizadas.

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | `'Background tasks'` | Título visible del panel y atributo `aria-label` de la región. |
| `tasks` | `readonly CoBackgroundTaskSnapshot[] \| null` | `null` | Lista explícita opcional de tareas a mostrar. Cuando es `null`, lee automáticamente `CoBackgroundTaskService.tasks()`. |
| `emptyMessage` | `string` | `'No background tasks yet.'` | Mensaje mostrado cuando no hay tareas registradas. |
| `showActions` | `boolean` | `true` | Muestra los botones **Clear finished**, **Cancel** y **Retry**. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | Color CSS | `#ffffff` | Fondo del panel y de los botones de acción. |
| `--co-surface-layer-2` | Color CSS | `#f1f3f5` | Fondo de cada tarjeta de tarea. |
| `--co-border-subtle` | Color CSS | `#e2e6ea` | Bordes del panel, ítems y pista de progreso. |
| `--co-border-strong` | Color CSS | `#cbd2d9` | Borde de los botones de acción. |
| `--co-accent` | Color CSS | `#1652cc` | Relleno de la barra de progreso y anillo de foco. |
| `--co-status-info` / `--co-status-info-bg` | Color CSS | `#0284c7` / `#e0f2fe` | Colores de insignia en estado `running`. |
| `--co-status-success` / `--co-status-success-bg` | Color CSS | `#15803d` / `#dcfce7` | Colores de insignia en estado `completed`. |
| `--co-status-error` / `--co-status-error-bg` | Color CSS | `#dc2626` / `#fee2e2` | Colores de insignia y texto en estado `failed`. |

---

## Tipos e interfaces de configuración

### `CoBackgroundTaskOptions<TResult, TPayload>`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `id` | `string` | `'co-task-<n>'` | Identificador único opcional de la tarea. |
| `name` | `string` | *(requerido)* | Nombre descriptivo mostrado en el panel y logs. |
| `priority` | `CoBackgroundTaskPriority` (`'low' \| 'normal' \| 'high' \| 'critical'`) | `'normal'` | Prioridad de despacho en la cola. |
| `maxRetries` | `number` | `0` | Número de reintentos automáticos tras fallo con retroceso exponencial (`retryDelayMs * 2^(attempt-1)`). |
| `retryDelayMs` | `number` | `150` | Retardo base en milisegundos antes del primer reintento. |
| `timeoutMs` | `number` | Sin límite | Tiempo máximo por intento en milisegundos antes de fallar por timeout. |
| `payload` | `TPayload` | `undefined` | Datos enviados al Web Worker mediante `worker.postMessage(payload)`. |
| `workerFactory` | `() => Worker` | `undefined` | Fábrica de Web Worker para ejecutar trabajo intensivo fuera del hilo principal. |
| `run` | `(context: CoBackgroundTaskContext) => Promise<TResult> \| TResult` | `undefined` | Ejecutor asíncrono en el hilo principal (o fallback cuando `Worker` no está disponible). |

### `CoBackgroundTaskContext`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `taskId` | `string` | — | ID de la tarea en ejecución. |
| `attempt` | `number` | — | Número de intento actual (inicia en `1`). |
| `signal` | `AbortSignal` | — | Señal de cancelación para abortar peticiones `fetch` o bucles largos. |
| `reportProgress(percent, message?)` | `(percent: number, message?: string) => void` | — | Actualiza el porcentaje (`0..100`) y mensaje de progreso en tiempo real. |

### `CoBackgroundTaskSnapshot<TResult>`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `id` | `string` | — | Identificador único de la tarea. |
| `name` | `string` | — | Nombre legible de la tarea. |
| `priority` | `CoBackgroundTaskPriority` | — | Prioridad asignada. |
| `status` | `CoBackgroundTaskStatus` (`'queued' \| 'running' \| 'completed' \| 'failed' \| 'cancelled'`) | `'queued'` | Estado actual del ciclo de vida. |
| `progress` | `number` | `0` | Porcentaje normalizado (`0..100`). |
| `progressMessage` | `string \| undefined` | `undefined` | Detalle opcional del paso en progreso. |
| `attempts` | `number` | `0` | Intentos ejecutados hasta el momento. |
| `maxRetries` | `number` | `0` | Máximo de reintentos configurado. |
| `createdAt` | `Temporal.Instant` | `Temporal.Now.instant()` | Instante exacto de creación. |
| `startedAt` | `Temporal.Instant \| undefined` | `undefined` | Instante de inicio del primer intento. |
| `finishedAt` | `Temporal.Instant \| undefined` | `undefined` | Instante de finalización, fallo o cancelación. |
| `duration` | `Temporal.Duration \| undefined` | `undefined` | Duración exacta calculada con `startedAt.until(finishedAt)`. |
| `result` | `TResult \| undefined` | `undefined` | Resultado devuelto cuando `status === 'completed'`. |
| `error` | `string \| undefined` | `undefined` | Mensaje de error cuando `status === 'failed'` o `'cancelled'`. |

### `CoBackgroundTaskHandle<TResult>` y `CoWorkerOutboundMessage<TResult>`

- `CoBackgroundTaskHandle<TResult>`: expone `{ id, snapshot: Signal<CoBackgroundTaskSnapshot<TResult>>, promise: Promise<TResult>, cancel(): void }`.
- `CoWorkerOutboundMessage<TResult>`: unión discriminada que debe emitir un Web Worker:
  - `{ type: 'progress'; percent: number; message?: string }`
  - `{ type: 'result'; value: TResult }`
  - `{ type: 'error'; message: string }`

---

## Ejemplo práctico completo

```ts
import { Component, inject } from '@angular/core';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
} from '@co-company/angular/components/background-tasks';

@Component({
  selector: 'app-export-center',
  standalone: true,
  imports: [CoBackgroundTasksPanel],
  template: `
    <div style="display: flex; gap: 0.75rem; margin-bottom: 1rem;">
      <button type="button" (click)="startCsvExport()">
        Exportar reporte CSV
      </button>
      <button type="button" (click)="tasks.cancelAll()">
        Cancelar todas
      </button>
    </div>

    <!-- Panel conectado automáticamente a CoBackgroundTaskService -->
    <co-background-tasks-panel
      title="Procesos en segundo plano"
      emptyMessage="No hay procesos activos en este momento."
      [showActions]="true"
    />
  `,
})
export class ExportCenterComponent {
  readonly tasks = inject(CoBackgroundTaskService);

  constructor() {
    // Permite hasta 3 tareas simultáneas
    this.tasks.setMaxConcurrency(3);
  }

  async startCsvExport(): Promise<void> {
    const startedAt = Temporal.Now.instant();

    const handle = this.tasks.enqueue<{ rows: number; generatedAt: string }>({
      name: 'Generación de reporte mensual CSV',
      priority: 'high',     // Se ejecuta antes que tareas 'normal' o 'low'
      maxRetries: 2,        // Hasta 2 reintentos automáticos en caso de fallo
      retryDelayMs: 300,    // Retroceso exponencial: 300ms, luego 600ms
      timeoutMs: 15_000,    // Timeout máximo por intento
      run: async ({ signal, reportProgress }) => {
        for (let step = 1; step <= 4; step += 1) {
          if (signal.aborted) throw new Error('Cancelado por el usuario');
          reportProgress(step * 25, `Procesando lote ${step} de 4…`);
          await new Promise((r) => setTimeout(r, 350));
        }
        return {
          rows: 4820,
          generatedAt: startedAt.toString(),
        };
      },
    });

    try {
      const output = await handle.promise;
      console.info('Exportación completada:', output);
    } catch (err) {
      console.warn('Exportación detenida:', err);
    }
  }
}
```
