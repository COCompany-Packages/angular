> **Idioma:** [English](./pipeline.md) | **Español** · [README del paquete](../../README.es.md)

# `CoPipeline` (`co-pipeline`)

```ts
import {
  CoPipeline,
  type PipelineOrientation,
  type PipelineRunResult,
} from '@co-company/angular/components/pipeline';
```

## Descripción general

`CoPipeline<TInput, TOutput>` es un componente visual de ejecución secuencial en tiempo real respaldado por `executeObservablePipeline` de `@co-company/utils/patterns`.

Muestra una secuencia ordenada de etapas en orientación `horizontal` o `vertical` (colapsando `horizontal` a vertical automáticamente cuando el contenedor mide `<= 520px` mediante *container queries* CSS), con insignias de estado en vivo (`pending`, `running`, `completed`, `error`, `skipped`), duración formateada (`ms` o `s`), alertas de error accesibles (`role="alert"`) y reintento directo desde la etapa fallida reutilizando la última salida válida previa.

Úsalo para asistentes de despliegue, flujos de ingestión de documentos, procesos ETL, secuencias de validación o cualquier cadena asíncrona donde se requiera visibilidad paso a paso y recuperación ante fallos.

> **Propiedad importante en las etapas:** Cada `NamedPipelineStage` de `@co-company/utils/patterns` utiliza **`run: (input, context) => Promise<TOutput> | TOutput`** (no `execute`). También admite el predicado opcional `skip?: (input, context) => boolean`.

> **Nota sobre detección de cambios, SSR y modo zoneless:** `CoPipeline` es `standalone: true`, utiliza `ChangeDetectionStrategy.OnPush` y se basa únicamente en Signals (`input()`, `output()`, `signal()`, `computed()`, `effect()`). Es seguro para SSR, componentes padre `OnPush` y aplicaciones Angular *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Descripción |
| --- | --- | --- |
| `CoPipeline<TInput = unknown, TOutput = unknown>` | Clase (`@Component`) | Visualizador y ejecutor secuencial de pipelines en tiempo real (`co-pipeline`). |
| `PipelineOrientation` | Tipo | Unión de orientación de diseño: `'horizontal' \| 'vertical'`. |
| `PipelineRunResult<TOutput = unknown>` | Interfaz | Objeto de retorno y payload de `completed` con el resultado consolidado. |

### Tipos e interfaces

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

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `ok` | `boolean` | `true` si todas las etapas no omitidas tuvieron éxito; `false` si alguna lanzó error o rechazó. |
| `value` | `TOutput` | Salida de la etapa final cuando `ok` es `true`. |
| `error` | `unknown` | Error capturado cuando `ok` es `false`. |
| `failedIndex` | `number` | Índice base cero de la etapa fallida cuando `ok` es `false`. |
| `steps` | `readonly PipelineStepSnapshot[]` | Instantánea inmutable final de todas las etapas. |

#### Tipos referenciados de `@co-company/utils/patterns`

- `NamedPipelineStage<TInput, TOutput>`: `{ readonly id: string; readonly label: string; readonly description?: string; readonly skip?: (input: TInput, context: PipelineContext) => boolean; readonly run: (input: TInput, context: PipelineContext) => Promise<TOutput> | TOutput }`
- `PipelineStepSnapshot`: `{ readonly id: string; readonly label: string; readonly description?: string; readonly status: 'pending' | 'running' | 'completed' | 'error' | 'skipped'; readonly durationMs: number | null; readonly error?: string; readonly output?: unknown }`
- `PipelineContext`: `{ readonly correlationId: string; readonly startedAtMs: number; readonly metadata: Record<string, unknown> }`

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-pipeline` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `CoBadge`, `CoButton` |
| Display del host | `display: block; width: 100%; container-type: inline-size; container-name: co-pipeline;` |

### Tokens DI y dependencias opcionales

| Token | Opcional | Propósito |
| --- | --- | --- |
| `CO_LOGGER` (`@co-company/angular/services`) | Sí | Registra advertencia (`'Pipeline execution failed'`) con `{ failedIndex }` cuando `executeObservablePipeline` termina con `ok: false`. |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `stages` *(requerido)* | `readonly NamedPipelineStage<unknown, unknown>[]` | — | Definición ordenada de etapas (`id`, `label`, `description?`, `skip?`, `run`). Cambiar `stages` reinicia los estados a `'pending'` y limpia las salidas cacheadas. |
| `initialInput` | `TInput` | `undefined` | Valor inicial enviado a la etapa `0` al llamar `run()` sin argumentos. También se usa como respaldo en `retryFrom()` si no existe salida previa. |
| `orientation` | `PipelineOrientation` | `'horizontal'` | Dirección visual. En modo `'horizontal'`, colapsa automáticamente a vertical si el contenedor mide `<= 520px`. |
| `allowRetry` | `boolean` | `true` | Muestra el botón de reintento (`CoButton`) dentro de la alerta de error de una etapa fallida. |
| `retryLabel` | `string` | `'Retry'` | Texto del botón de reintento. |
| `ariaLabel` | `string` | `'Task pipeline progress'` | Etiqueta accesible `aria-label` de la región `<section aria-live="polite">`. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` y `--co-color-primary` local dentro del host. |

### Outputs

| Output | Tipo de payload | Descripción |
| --- | --- | --- |
| `stepChange` | `PipelineStepSnapshot` | Emite cada transición de estado de una etapa (`running`, `completed`, `error` o `skipped`). |
| `completed` | `PipelineRunResult<TOutput>` | Emite el resultado consolidado al terminar la ejecución o detenerse por error. |

### Signals y propiedades computadas públicas

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `steps` | `WritableSignal<readonly PipelineStepSnapshot[]>` | Lista reactiva de instantáneas renderizadas en la UI, inicializada en `'pending'` desde `stages()`. |
| `running` | `WritableSignal<boolean>` | `true` mientras `run()` o `retryFrom()` están en ejecución. |
| `completedCount` | `Signal<number>` | Cantidad de etapas actualmente en estado `'completed'`. |
| `progressPercent` | `Signal<number>` | Porcentaje redondeado (`0`–`100`) de etapas completadas (`0` cuando `steps().length === 0`). |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `run` | `run(overrideInput?: TInput): Promise<PipelineRunResult<TOutput>>` | Limpia salidas intermedias cacheadas y ejecuta desde la etapa `0` usando `overrideInput` (si no es `undefined`) o `initialInput()`. |
| `retryFrom` | `retryFrom(stepIndex: number): Promise<PipelineRunResult<TOutput>>` | Reanuda desde `stepIndex` alimentándolo con la salida cacheada más reciente de índices `< stepIndex` (o `initialInput()` si no hay ninguna). |

### Mapeo de insignias e indicadores de estado

| Estado | Símbolo del nodo | Variante `CoBadge` | Pulso |
| --- | --- | --- | --- |
| `'pending'` | Índice base 1 | `'neutral'` | `false` |
| `'running'` | `◌` | `'info'` | `true` |
| `'completed'` | `✓` | `'success'` | `false` |
| `'error'` | `!` | `'error'` | `false` |
| `'skipped'` | `—` | `'warning'` | `false` |

### Slots de contenido proyectado (`ng-content`)

`CoPipeline` no define slots `ng-content`.

### Propiedades CSS personalizadas (`--co-*`)

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Color de fondo del contenedor. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f8fafc` | Color de fondo de los nodos pendientes. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e8f0` | Borde del contenedor y color de los conectores. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#cbd5e1` | Color de borde de los nodos pendientes. |
| `--co-color-primary` | `var(--co-accent)` | `#2563eb` | Borde y símbolo del nodo `'running'`. |
| `--co-color-success` | *(no definido en `tokens.css`)* | `#16a34a` | Borde y fondo del nodo `'completed'`. |
| `--co-color-danger` | *(no definido en `tokens.css`)* | `#dc2626` (`nodo`), `#b91c1c` (`texto de alerta`) | Color del nodo y texto de alerta en `'error'`. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#0f172a` | Color de títulos de etapa y texto principal. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#475569` | Color de descripciones y nodos pendientes. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#64748b` | Color de la duración (`tabular-nums`). |
| `--co-radius-md` / `--co-radius-sm` | `6px` / `4px` | `8px` / `6px` | Radios de borde del contenedor y cuadro de error. |
| `--co-space-3` / `--co-space-4` | `0.75rem` / `1rem` | `0.75rem` / `1rem` | Espaciado entre etapas y relleno del contenedor. |

### Errores lanzados

`CoPipeline` captura las excepciones de cada etapa dentro de `executeObservablePipeline`, cambia la etapa fallida a `'error'`, registra una advertencia en `CO_LOGGER` (si está disponible), emite `completed` con `{ ok: false, error, failedIndex, steps }` y resuelve la `Promise` devuelta con ese mismo objeto.

---

## Ejemplos

### 1. Inicio rápido — Pipeline de despliegue con progreso en vivo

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
        Ejecutar despliegue
      </co-button>
      <span>Progreso: {{ pipeline()?.progressPercent() ?? 0 }}%</span>
    </div>

    <co-pipeline
      #pipelineRef
      [stages]="stages"
      [initialInput]="initialPayload"
      orientation="vertical"
      [allowRetry]="true"
      retryLabel="Reintentar etapa"
      ariaLabel="Progreso del despliegue"
      (completed)="lastOutcome.set($event)"
    />
  `,
})
export class DeployPipelineComponent {
  readonly pipeline = viewChild<CoPipeline<DeployPayload, DeployPayload>>('pipelineRef');
  readonly lastOutcome = signal<PipelineRunResult<DeployPayload> | null>(null);

  // Usar siempre TC39 Temporal en lugar de Date heredado
  readonly initialPayload: DeployPayload = {
    env: 'staging',
    requestedAt: Temporal.Now.instant().toString(),
  };

  readonly stages: readonly NamedPipelineStage<unknown, unknown>[] = [
    {
      id: 'validate',
      label: 'Validar manifiesto',
      description: 'Verifica el esquema y las variables requeridas.',
      run: async (input) => {
        const payload = input as DeployPayload;
        await new Promise((r) => setTimeout(r, 200));
        return { ...payload, validated: true };
      },
    },
    {
      id: 'build',
      label: 'Compilar artefactos',
      description: 'Genera paquetes optimizados para producción.',
      run: async (input) => {
        const payload = input as DeployPayload;
        await new Promise((r) => setTimeout(r, 350));
        return { ...payload, artifactId: 'rel-2026-12' };
      },
    },
    {
      id: 'publish',
      label: 'Publicar en CDN',
      description: 'Sube los paquetes e invalida la caché global.',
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

### 2. Predicado `skip` condicional y reintento ante error transitorio

Cuando una etapa falla, `CoPipeline` conserva en memoria las salidas previas válidas para que **Reintentar** (o `retryFrom(failedIndex)`) reanude directamente en ese paso:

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
    <p>Último evento: {{ latestStatus() }}</p>
  `,
})
export class CsvImportPipelineComponent {
  readonly pipe = viewChild<CoPipeline<ImportJob, ImportJob>>('pipe');
  readonly latestStatus = signal('inactivo');
  private shouldFailOnce = true;

  readonly stages: readonly NamedPipelineStage<unknown, unknown>[] = [
    {
      id: 'parse',
      label: 'Analizar CSV',
      run: (input) => ({ ...(input as ImportJob), rows: 1250 }),
    },
    {
      id: 'upload',
      label: 'Subir lote',
      description: 'Se omite automáticamente en modo de prueba (dry-run).',
      skip: (input) => (input as ImportJob).dryRun,
      run: async (input) => {
        if (this.shouldFailOnce) {
          this.shouldFailOnce = false;
          throw new Error('Timeout temporal de red durante la subida');
        }
        return input;
      },
    },
    {
      id: 'audit',
      label: 'Registrar auditoría',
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
