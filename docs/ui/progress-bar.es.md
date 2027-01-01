> **Idioma:** [English](./progress-bar.md) | **Español** · [README del paquete](../../README.es.md)

# `CoProgressBar`

```ts
import {
  CoProgressBar,
  type CoProgressMode,
  type CoProgressSize,
  type CoProgressVariant,
} from '@co-company/angular/components/ui';
```

`CoProgressBar` (`co-progress-bar`) es un indicador lineal de progreso accesible y acelerado por GPU que soporta los modos `determinate`, `indeterminate` y `buffer`, cinco variantes semánticas de color, sobrescritura de `[color]` mediante `CoColorDirective`, franjas diagonales animadas opcionales, encabezado con etiqueta y lectura de valor, y parametrización completa mediante propiedades CSS personalizadas.

Utiliza `CoProgressBar` para subidas de archivos, flujos de procesamiento en segundo plano, indicadores de búfer multimedia, medidores de cuota o estados de carga de duración desconocida.

---

## Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-progress-bar` |
| Clase | `CoProgressBar` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | `CoColorDirective` (expone la entrada `[color]`) |
| Enlaces del host | `[attr.title]="null"` (suprime el tooltip nativo del navegador) |
| Contenido proyectado (`ng-content`) | Ninguno |
| Métodos públicos | Ninguno |
| Salidas (`output`) | Ninguna |
| Archivo fuente | [`progress-bar.component.ts`](../../components/ui/progress-bar.component.ts) |

---

## Referencia de API

### Entradas de `CoProgressBar`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Valor actual de progreso, limitado al rango `[0, Math.max(1, max)]`. |
| `max` | `number` | `100` | Valor máximo usado para calcular el porcentaje y `aria-valuemax`. Los valores `< 1` se limitan a `1`. |
| `bufferValue` | `number` | `0` | Valor secundario de búfer mostrado detrás de la barra principal en `mode="buffer"`, limitado a `[0, Math.max(1, max)]`. |
| `mode` | `CoProgressMode` | `'determinate'` | Modo de renderizado: `'determinate'`, `'indeterminate'` o `'buffer'`. |
| `variant` | `CoProgressVariant` | `'primary'` | Paleta semántica de relleno: `'primary'`, `'info'`, `'success'`, `'warning'` o `'error'`. |
| `size` | `CoProgressSize` | `'md'` | Altura del carril: `'sm'` (`4px`), `'md'` (`8px`) o `'lg'` (`12px`). |
| `label` | `string` | `''` | Texto opcional a la izquierda del encabezado. También sirve de respaldo para `aria-label` cuando `ariaLabel` está vacío. |
| `valueLabel` | `string` | `''` | Texto personalizado a la derecha del encabezado cuando `showValue` es `true` y `mode !== 'indeterminate'`. Por defecto `${Math.round(percent)}%`. |
| `showValue` | `boolean` | `false` | Muestra `displayValue` en el encabezado cuando `mode !== 'indeterminate'`. |
| `striped` | `boolean` | `false` | Aplica un degradado de franjas diagonales translúcidas en barras `determinate` o `buffer`. |
| `animated` | `boolean` | `true` | Anima horizontalmente las franjas cuando `striped` es `true` (ignorado si no hay franjas o en modo `indeterminate`). |
| `ariaLabel` | `string` | `''` | `aria-label` explícito para `role="progressbar"`. Orden de resolución: `ariaLabel \|\| label \|\| 'Progress'`. |
| `color` | `string \| null` | `null` | Heredada de `CoColorDirective`. Cuando resuelve a un color CSS válido, asigna `--co-progress-fill` en línea, sobrescribiendo `variant`. |

### Tipos de unión exportados

```ts
export type CoProgressMode = 'determinate' | 'indeterminate' | 'buffer';
export type CoProgressVariant = 'primary' | 'info' | 'success' | 'warning' | 'error';
export type CoProgressSize = 'sm' | 'md' | 'lg';
```

### Accesibilidad y acotación de valores

- El carril expone `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax` enlazado a `max()` y `aria-label` resuelto como `ariaLabel() || label() || 'Progress'`.
- En modos `'determinate'` y `'buffer'`, `aria-valuenow` refleja `clampedValue`. El ancho de las barras se redondea a 1 decimal (`Math.round((clamped / upper) * 1000) / 10`), mientras que la lectura por defecto muestra el porcentaje entero redondeado (`${Math.round(percent)}%`).
- En modo `'indeterminate'`, se omite `aria-valuenow` (`null`) y se oculta la lectura numérica del encabezado.

**Errores lanzados:** Ninguno. Los valores negativos, mayores que `max` o con `max <= 0` se acotan de forma segura.

---

## Propiedades CSS personalizadas

| Token | Valor por defecto | Uso |
| --- | --- | --- |
| `--co-progress-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica para etiqueta y valor del encabezado. |
| `--co-progress-fill` | Determinado por `variant` (o `[color]` en línea) | Relleno de la barra principal y color base del búfer translúcido. |
| `--co-progress-buffer` | `color-mix(in srgb, var(--co-progress-fill, #1652cc) 28%, transparent)` | Color de fondo de la barra de búfer en `mode="buffer"`. |
| `--co-progress-bg` | `var(--co-surface-layer-2, #ecece9)` | Color de fondo del carril. |
| `--co-progress-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto de la etiqueta. |
| `--co-progress-muted` | `var(--co-text-secondary, #4a4a46)` | Color de la lectura del valor en el encabezado. |
| `--co-progress-radius` | `var(--co-radius-pill, 9999px)` | Radio de esquina del carril y relleno. |
| `--co-progress-height-sm` | `4px` | Altura del carril cuando `size="sm"`. |
| `--co-progress-height-md` | `8px` | Altura del carril cuando `size="md"`. |
| `--co-progress-height-lg` | `12px` | Altura del carril cuando `size="lg"`. |

Tokens de respaldo por variante cuando no se especifica `[color]`:
- `primary`: `var(--co-accent, #1652cc)`
- `info`: `var(--co-status-info, #0284c7)`
- `success`: `var(--co-status-success, #15803d)`
- `warning`: `var(--co-status-warning, #b45309)`
- `error`: `var(--co-status-error, #c91d26)`

---

## Ejemplos de uso

### 1. Barra de subida determinada con etiqueta de valor personalizada

```ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-upload-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <co-progress-bar
      label="Subiendo video-master.mp4"
      [value]="uploadedMb()"
      [max]="totalMb()"
      [showValue]="true"
      [valueLabel]="readout()"
      [striped]="uploadedMb() < totalMb()"
      [variant]="uploadedMb() >= totalMb() ? 'success' : 'primary'"
      size="lg"
    />
  `,
})
export class UploadProgressComponent {
  readonly uploadedMb = signal(342);
  readonly totalMb = signal(500);
  readonly startedAt = Temporal.Now.instant();

  readonly readout = computed(
    () => `${this.uploadedMb()} / ${this.totalMb()} MB`,
  );
}
```

### 2. Modo `buffer` para streaming y estado indeterminado

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-stream-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <!-- Línea de tiempo con búfer multimedia -->
    <co-progress-bar
      mode="buffer"
      variant="info"
      size="sm"
      [value]="playedSeconds()"
      [bufferValue]="bufferedSeconds()"
      [max]="durationSeconds()"
      ariaLabel="Progreso de reproducción y búfer"
    />

    <!-- Estado indeterminado mientras el servidor transcodifica -->
    <co-progress-bar
      mode="indeterminate"
      label="Transcodificando segmentos HLS…"
      variant="warning"
    />
  `,
})
export class StreamBarsComponent {
  readonly playedSeconds = signal(42);
  readonly bufferedSeconds = signal(118);
  readonly durationSeconds = signal(240);
}
```

### 3. `[color]` personalizado, franjas estáticas y tokens de superficie oscura

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-quota-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <div class="quota-card">
      <co-progress-bar
        label="Cuota de almacenamiento"
        [value]="82"
        [showValue]="true"
        [striped]="true"
        [animated]="false"
        color="#7c3aed"
      />
      <co-progress-bar
        label="Umbral de error"
        [value]="96"
        [showValue]="true"
        variant="error"
      />
    </div>
  `,
  styles: [`
    .quota-card {
      --co-progress-bg: #262c38;
      --co-progress-text: #f1f5f9;
      --co-progress-muted: #94a3b8;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 1rem;
      background: #141821;
      border-radius: 10px;
    }
  `],
})
export class QuotaBarsComponent {}
```

### 4. Notas de movimiento, SSR y zoneless

- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` desactiva las transiciones de ancho y detiene las animaciones de `.co-progress-bar--animated` y `.co-progress-bar--indeterminate`.
- **SSR y Zoneless:** Plantilla pura y señales `input()`/`computed()` sin globales del DOM — seguro para SSR y `provideZonelessChangeDetection()`.
