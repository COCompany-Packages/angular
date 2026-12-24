# `@co-company/angular/components/pipeline`

Componente visual de pipeline secuencial en tiempo real respaldado por `executeObservablePipeline` (`@co-company/utils/patterns`). Muestra cada etapa con su estado en vivo (`pending`, `running`, `completed`, `error`, `skipped`), duración en milisegundos/segundos, alertas accesibles y reintento directo desde la etapa que falló reutilizando la salida de la etapa previa.

```ts
import {
  CoPipeline,
  type PipelineOrientation,
  type PipelineRunResult,
} from '@co-company/angular/components/pipeline';
```

---

## `CoPipeline<TInput, TOutput>`

- **Selector:** `co-pipeline`
- **Importación:** `@co-company/angular/components/pipeline`
- **Standalone:** Sí (`ChangeDetectionStrategy.OnPush`)
- **Logging:** Inyecta opcionalmente `CO_LOGGER` (`@co-company/angular/services`) para registrar advertencias cuando una ejecución falla.

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `stages` *(requerido)* | `readonly NamedPipelineStage<unknown, unknown>[]` | — | Definición ordenada de etapas del pipeline (`id`, `label`, `description?`, `execute(input)`). Cada cambio en `stages` reinicia el estado visual a `'pending'`. |
| `initialInput` | `TInput` | `undefined` | Valor inicial que recibe la primera etapa al invocar `run()` sin argumentos. |
| `orientation` | `PipelineOrientation` (`'horizontal' \| 'vertical'`) | `'horizontal'` | Disposición visual de los nodos y conectores del pipeline. |
| `allowRetry` | `boolean` | `true` | Muestra el botón de reintento dentro de la tarjeta de error de una etapa fallida. |
| `retryLabel` | `string` | `'Retry'` | Texto del botón de reintento. |
| `ariaLabel` | `string` | `'Task pipeline progress'` | Etiqueta `aria-label` de la región `aria-live="polite"`. |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `stepChange` | `PipelineStepSnapshot` | — | Emite cada transición de estado de una etapa individual (inicio, éxito, error o salto). |
| `completed` | `PipelineRunResult<TOutput>` | — | Emite el resultado consolidado al terminar la ejecución completa o detenerse en una etapa con error. |

### Señales y métodos públicos

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `steps` | `WritableSignal<readonly PipelineStepSnapshot[]>` | Derivado de `stages` | Instantánea reactiva de todas las etapas del pipeline. |
| `running` | `WritableSignal<boolean>` | `false` | Indica si el pipeline se encuentra actualmente en ejecución. |
| `completedCount` | `Signal<number>` | `0` | Cantidad de etapas en estado `'completed'`. |
| `progressPercent` | `Signal<number>` | `0` | Porcentaje redondeado (`0..100`) de etapas completadas. |
| `run(overrideInput?)` | `(overrideInput?: TInput) => Promise<PipelineRunResult<TOutput>>` | `initialInput()` | Ejecuta el pipeline completo desde la etapa `0`, opcionalmente sobrescribiendo la entrada inicial. |
| `retryFrom(stepIndex)` | `(stepIndex: number) => Promise<PipelineRunResult<TOutput>>` | — | Reanuda la ejecución exactamente desde `stepIndex`, alimentándolo con la última salida válida previa. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | Color CSS | `#ffffff` | Fondo del contenedor principal del pipeline. |
| `--co-surface-layer-2` | Color CSS | `#f8fafc` | Fondo de los nodos pendientes e insignias de estado. |
| `--co-border-subtle` / `--co-border-strong` | Color CSS | `#e2e8f0` / `#cbd5e1` | Borde del contenedor, conectores y nodos pendientes. |
| `--co-color-primary` | Color CSS | `#2563eb` | Borde y texto del nodo en estado `'running'`. |
| `--co-color-success` | Color CSS | `#16a34a` | Fondo y borde del nodo en estado `'completed'`. |
| `--co-color-danger` | Color CSS | `#dc2626` | Color del nodo y alerta en estado `'error'`. |
| `--co-text-primary` / `--co-text-secondary` / `--co-text-helper` | Color CSS | `#0f172a` / `#475569` / `#64748b` | Jerarquía tipográfica de títulos, descripciones y duraciones. |

---

## Tipos exportados

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `PipelineOrientation` | `'horizontal' \| 'vertical'` | — | Orientación de layout de `CoPipeline`. |
| `PipelineRunResult<TOutput>` | `{ ok: boolean; value?: TOutput; error?: unknown; failedIndex?: number; steps: readonly PipelineStepSnapshot[] }` | — | Objeto de retorno de `run()`, `retryFrom()` y del evento `completed`. |

---

## Ejemplo práctico completo

```ts
import { Component, signal, viewChild } from '@angular/core';
import {
  CoPipeline,
  type PipelineRunResult,
} from '@co-company/angular/components/pipeline';
import type { NamedPipelineStage } from '@co-company/utils/patterns';

@Component({
  selector: 'app-deploy-pipeline',
  standalone: true,
  imports: [CoPipeline],
  template: `
    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
      <button type="button" [disabled]="pipeline()?.running()" (click)="startDeploy()">
        Ejecutar despliegue
      </button>
      <span>Progreso: {{ pipeline()?.progressPercent() ?? 0 }}%</span>
    </div>

    <co-pipeline
      #pipelineRef
      [stages]="stages"
      [initialInput]="{ env: 'staging', startedAt: nowIso }"
      orientation="vertical"
      [allowRetry]="true"
      retryLabel="Reintentar etapa"
      ariaLabel="Progreso del despliegue"
      (completed)="lastOutcome.set($event)"
    />
  `,
})
export class DeployPipelineComponent {
  readonly pipeline = viewChild<CoPipeline>('pipelineRef');
  readonly lastOutcome = signal<PipelineRunResult | null>(null);
  readonly nowIso = Temporal.Now.instant().toString();

  readonly stages: readonly NamedPipelineStage<unknown, unknown>[] = [
    {
      id: 'validate',
      label: 'Validar manifiesto',
      description: 'Verifica esquema y variables de entorno.',
      execute: async (ctx) => {
        await new Promise((r) => setTimeout(r, 250));
        return { ...(ctx as object), validated: true };
      },
    },
    {
      id: 'build',
      label: 'Compilar artefactos',
      description: 'Genera paquetes optimizados de producción.',
      execute: async (ctx) => {
        await new Promise((r) => setTimeout(r, 400));
        return { ...(ctx as object), artifactId: 'rel-2026-05' };
      },
    },
    {
      id: 'publish',
      label: 'Publicar en CDN',
      description: 'Despliega e invalida caché global.',
      execute: async (ctx) => {
        await new Promise((r) => setTimeout(r, 300));
        return { ...(ctx as object), deployedAt: Temporal.Now.instant().toString() };
      },
    },
  ];

  async startDeploy(): Promise<void> {
    await this.pipeline()?.run();
  }
}
```
