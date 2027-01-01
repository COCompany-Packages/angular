> **Idioma:** [English](./chart-core.md) | **Español** · [README del paquete](../../README.es.md)

# Núcleo de gráficas (`chart.types` y `CoChartFrame`)

```ts
import {
  CoChartFrame,
  DEFAULT_CO_CHART_COLORS,
  computeNumericTicks,
  downsampleLTTB,
  formatChartXValue,
  resolveChartColor,
  toNumericX,
  type CoChartAxisConfig,
  type CoChartDatum,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoChartSeries,
  type CoChartTooltipItem,
  type CoDataTableColumn,
  type CoGaugeThreshold,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';
```

## Descripción general

El módulo núcleo de gráficas (`chart.types.ts` y `chart-frame.component.ts`) proporciona los contratos TypeScript compartidos, la paleta de colores accesible, las utilidades de formateo compatibles de forma nativa con TC39 `Temporal`, el muestreo descendente Largest-Triangle-Three-Buckets (LTTB), la generación de marcas numéricas (*ticks*) y el contenedor accesible `CoChartFrame` utilizado por todo `@co-company/angular/components/charts`.

Utiliza estas exportaciones cuando necesites:

- Tipar series, ejes, leyendas, mapas de calor (*heatmaps*), umbrales de medidor (*gauge*) o columnas de tabla pasadas a los componentes de gráficas.
- Construir visualizaciones SVG/Canvas personalizadas que reutilicen la misma tarjeta, ubicación de leyenda, estados de carga/vacío/error y *tooltip* flotante inteligente con giro automático izquierda/derecha (`CoChartFrame`).
- Reducir series temporales de alto volumen antes de renderizar (`downsampleLTTB`) o formatear valores X de tipo `Temporal.Instant` y `Temporal.PlainDate` de forma consistente (`formatChartXValue`, `toNumericX`).

> **Nota sobre detección de cambios, SSR y zoneless:** `CoChartFrame` es `standalone: true`, usa `ChangeDetectionStrategy.OnPush` y APIs basadas en señales (`input()`, `signal()`, `viewChild()`). El cálculo de coordenadas del puntero/foco (`getBoundingClientRect()`) ocurre únicamente dentro de manejadores de eventos del navegador (`pointermove`, `mousemove`, `focusin`), por lo que es seguro para SSR y aplicaciones Angular *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoChartDatum` | Interfaz | `@co-company/angular/components/charts` | Punto individual dentro de una serie de datos. |
| `CoChartSeries` | Interfaz | `@co-company/angular/components/charts` | Serie con nombre compartida entre gráficas de líneas, áreas, barras, pastel, dispersión y *sparklines*. |
| `CoChartAxisConfig` | Interfaz | `@co-company/angular/components/charts` | Configuración de eje compartida en gráficas cartesianas. |
| `CoChartTooltipItem` | Interfaz | `@co-company/angular/components/charts` | Descriptor del *tooltip* mostrado por `CoChartFrame` al pasar el cursor o enfocar. |
| `CoChartLegendConfig` | Interfaz | `@co-company/angular/components/charts` | Configuración de visibilidad y posición de la leyenda. |
| `CoChartLegendEntry` | Interfaz | `@co-company/angular/components/charts` | Entrada de leyenda resuelta (`name` + `color`) renderizada por `CoChartFrame`. |
| `CoHeatmapCell` | Interfaz | `@co-company/angular/components/charts` | Celda individual en un mapa de calor 2D (`CoHeatmapChart`). |
| `CoGaugeThreshold` | Interfaz | `@co-company/angular/components/charts` | Umbral de color para `CoGaugeChart`. |
| `CoDataTableColumn` | Interfaz | `@co-company/angular/components/charts` | Definición de columna para `CoDataTable`. |
| `DEFAULT_CO_CHART_COLORS` | Constante | `@co-company/angular/components/charts` | Paleta accesible por defecto de 6 colores respaldada por `--co-chart-color-1..6`. |
| `resolveChartColor` | Función | `@co-company/angular/components/charts` | Resuelve el color de serie o dato usando anulación, paleta personalizada o paleta por defecto. |
| `formatChartXValue` | Función | `@co-company/angular/components/charts` | Formatea un valor X con soporte nativo para `Temporal.Instant` y `Temporal.PlainDate`. |
| `toNumericX` | Función | `@co-company/angular/components/charts` | Convierte un valor X en coordenada numérica para cálculos de series temporales y dispersión. |
| `downsampleLTTB` | Función | `@co-company/angular/components/charts` | Muestreo descendente LTTB para series de alto volumen. |
| `computeNumericTicks` | Función | `@co-company/angular/components/charts` | Genera marcas numéricas espaciadas uniformemente entre `min` y `max`. |
| `CoChartFrame` | Clase (`@Component`) | `@co-company/angular/components/charts` | Contenedor accesible compartido (`co-chart-frame`). |

---

### Interfaces

#### `CoChartDatum`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | No | Etiqueta explícita de visualización (tiene prioridad sobre `x` en `formatChartXValue`). |
| `x` | `number \| string \| Temporal.Instant \| Temporal.PlainDate` | No | Coordenada horizontal o valor temporal. |
| `y` | `number` | Sí | Valor numérico Y (o magnitud de barra/porción). |
| `color` | `string` | No | Anulación opcional de color por punto (usada por `CoBarChart`, `CoPieChart`, `CoScatterChart`). |
| `meta` | `Readonly<Record<string, unknown>>` | No | Metadatos de solo lectura asociados al punto. |

#### `CoChartSeries`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | No | Identificador estable opcional (clave de rastreo en `@for` en `CoLineChart` / `CoAreaChart`). |
| `name` | `string` | Sí | Nombre mostrado en leyendas, *tooltips* y etiquetas ARIA. |
| `data` | `readonly CoChartDatum[]` | Sí | Arreglo ordenado de puntos de datos. |
| `color` | `string` | No | Anulación opcional de color CSS para la serie. |

#### `CoChartAxisConfig`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | No | Texto de etiqueta del eje. *(Declarado en la interfaz compartida; actualmente los componentes incluidos no renderizan un título de eje en el SVG.)* |
| `min` | `number` | No | Límite inferior explícito del eje. |
| `max` | `number` | No | Límite superior explícito del eje. |
| `tickCount` | `number` | No | Cantidad deseada de marcas (por defecto `4` en las gráficas). |
| `grid` | `boolean` | No | Controla las líneas de cuadrícula (`false` las oculta en `CoLineChart`, `CoAreaChart`, `CoBarChart`). |
| `format` | `(value: number \| string) => string` | No | Formateador opcional de etiquetas de marca. |

#### `CoChartTooltipItem`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `seriesName` | `string` | Sí | Nombre de la serie o fila en negrita. |
| `label` | `string` | Sí | Etiqueta X/categoría seguida de `:`. |
| `value` | `number` | Sí | Valor numérico mostrado con `tabular-nums`. |
| `color` | `string` | Sí | Color de la muestra dentro del *tooltip*. |
| `x` | `number \| string` | No | Valor X opcional de referencia. |

#### `CoChartLegendConfig`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `visible` | `boolean` | No | Controla si se muestra la leyenda (solo se oculta cuando es explícitamente `false`). |
| `position` | `'top' \| 'bottom'` | No | Posición respecto al lienzo de la gráfica. |

#### `CoChartLegendEntry`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `name` | `string` | Sí | Texto de la leyenda (también usado como clave de `@for`). |
| `color` | `string` | Sí | Color CSS aplicado a la muestra de 10×10 px. |

#### `CoHeatmapCell`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `x` | `string` | Sí | Etiqueta de categoría en columnas. |
| `y` | `string` | Sí | Etiqueta de categoría en filas. |
| `value` | `number` | Sí | Valor numérico de intensidad de la celda. |

#### `CoGaugeThreshold`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `value` | `number` | Sí | Límite inferior; se aplica cuando el valor acotado del medidor es `>= value`. |
| `color` | `string` | Sí | Color CSS aplicado al arco cuando este umbral está activo. |

#### `CoDataTableColumn<TRow = Record<string, unknown>>`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `key` | `string` | Sí | Clave de propiedad leída de cada objeto de fila. |
| `label` | `string` | Sí | Etiqueta de cabecera de columna. |
| `sortable` | `boolean` | No | Habilita ordenamiento cuando no es `false` (por defecto: ordenable). |
| `align` | `'left' \| 'center' \| 'right'` | No | Alineación horizontal de `<th>` y `<td>` (por defecto `'left'`). |
| `format` | `(value: unknown, row: TRow) => string` | No | Formateador personalizado usado tanto para visualización como para búsqueda en cliente. |

---

### Constantes

#### `DEFAULT_CO_CHART_COLORS`

```ts
export const DEFAULT_CO_CHART_COLORS: readonly string[] = [
  'var(--co-chart-color-1, #1652cc)',
  'var(--co-chart-color-2, #5b93ff)',
  'var(--co-chart-color-3, #1d1d1b)',
  'var(--co-chart-color-4, #0284c7)',
  'var(--co-chart-color-5, #b45309)',
  'var(--co-chart-color-6, #c91d26)',
];
```

---

### Funciones

#### `resolveChartColor`

```ts
function resolveChartColor(
  index: number,
  seriesColor?: string,
  customColors?: readonly string[] | null,
): string
```

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `index` | `number` | — | Índice base cero (ajustado con módulo `palette.length`). |
| `seriesColor` | `string` | `undefined` | Color explícito; se devuelve inmediatamente si es válido/truthy. |
| `customColors` | `readonly string[] \| null` | `undefined` | Paleta personalizada; si no está vacía reemplaza a `DEFAULT_CO_CHART_COLORS`. |

**Retorna:** `string` — color CSS resuelto. **Errores lanzados:** Ninguno.

#### `formatChartXValue`

```ts
function formatChartXValue(
  x: CoChartDatum['x'],
  fallbackLabel?: string,
  index?: number,
): string
```

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `x` | `CoChartDatum['x']` | — | Coordenada X de entrada (`number \| string \| Temporal.Instant \| Temporal.PlainDate \| undefined`). |
| `fallbackLabel` | `string` | `undefined` | Se devuelve inmediatamente si es truthy. |
| `index` | `number` | `0` | Índice de respaldo usado como `String(index + 1)` si `x` es `undefined` o no compatible. |

**Comportamiento de formateo:**
- `fallbackLabel` presente → devuelve `fallbackLabel`.
- `x === undefined` → devuelve `String(index + 1)`.
- `string` o `number` → devuelve `String(x)`.
- `Temporal.Instant` → convierte con `x.toZonedDateTimeISO('UTC')` y formatea como `HH:mm` (24h UTC con ceros a la izquierda).
- `Temporal.PlainDate` → devuelve `x.toString()` (`YYYY-MM-DD`).

**Retorna:** `string`. **Errores lanzados:** Ninguno.

#### `toNumericX`

```ts
function toNumericX(x: CoChartDatum['x'], index: number): number
```

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `x` | `CoChartDatum['x']` | — | Valor a convertir a número finito. |
| `index` | `number` | — | Posición numérica de respaldo para cadenas, `undefined` o números no finitos. |

**Comportamiento de conversión:**
- `number` finito → devuelve `x`.
- `Temporal.Instant` → devuelve `x.epochMilliseconds`.
- `Temporal.PlainDate` → devuelve `x.toZonedDateTime('UTC').epochMilliseconds`.
- En otro caso → devuelve `index`.

**Retorna:** `number`. **Errores lanzados:** Ninguno.

#### `downsampleLTTB`

```ts
function downsampleLTTB<T extends { readonly y: number; readonly x?: CoChartDatum['x'] }>(
  points: readonly T[],
  threshold: number,
): readonly T[]
```

El muestreo descendente Largest-Triangle-Three-Buckets preserva la forma visual, picos y valles mientras limita la cantidad de nodos SVG renderizados. Usa `toNumericX` internamente para soportar `Temporal.Instant` y `Temporal.PlainDate`.

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `points` | `readonly T[]` | — | Puntos de datos originales. |
| `threshold` | `number` | — | Límite máximo deseado. Devuelve `points` sin cambios si `threshold < 3` o `points.length <= threshold`. |

**Retorna:** `readonly T[]` — siempre conserva el primer y último punto cuando aplica muestreo. **Errores lanzados:** Ninguno.

#### `computeNumericTicks`

```ts
function computeNumericTicks(min: number, max: number, count?: number): readonly number[]
```

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `min` | `number` | — | Límite inferior. |
| `max` | `number` | — | Límite superior. Si `max <= min`, devuelve `[min, min + 1]`. |
| `count` | `number` | `4` | Cantidad de marcas (mínimo efectivo `2`). |

**Retorna:** `readonly number[]` — marcas espaciadas uniformemente y redondeadas a 2 decimales (`toFixed(2)`). **Errores lanzados:** Ninguno.

---

### Componente: `CoChartFrame`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-chart-frame` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas de host | `CoColorDirective` (`inputs: ['color']`) |
| Enlaces de host | `'[attr.title]': 'null'` (evita *tooltip* nativo del navegador) |
| Visualización del host | `display: block; width: 100%; height: 100%;` |

#### Entradas (`input()`)

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Título visible (`<figcaption>`) y respaldo de `aria-label`. |
| `subtitle` | `string` | `''` | Descripción secundaria debajo del título. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible para `<figure role="figure">`; usa `title()` o `'Chart'` como respaldo. |
| `loading` | `boolean` | `false` | Muestra indicador de carga y establece `aria-busy="true"`. Prioridad más alta. |
| `empty` | `boolean` | `false` | Muestra estado vacío cuando `loading` es `false` y `error` es nulo/vacío. |
| `error` | `string \| null` | `null` | Muestra alerta de error (`role="alert"`) cuando `loading` es `false`. |
| `loadingMessage` | `string` | `'Loading chart data…'` | Texto junto al indicador giratorio de carga. |
| `emptyMessage` | `string` | `'No data available.'` | Texto mostrado en el panel vacío. |
| `legend` | `readonly CoChartLegendEntry[]` | `[]` | Entradas de muestra/nombre renderizadas en la leyenda. |
| `showLegend` | `boolean` | `true` | Muestra u oculta la leyenda. |
| `legendPosition` | `'top' \| 'bottom'` | `'top'` | Ubica la leyenda en `<header>` (`'top'`) o debajo del lienzo (`'bottom'`). |
| `tooltipEnabled` | `boolean` | `true` | Habilita el *tooltip* flotante cuando `activeTooltip` no es nulo. |
| `activeTooltip` | `CoChartTooltipItem \| null` | `null` | Datos del *tooltip* activo mostrado en las coordenadas acotadas del puntero. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido aplicado como `--co-accent` local y tokens derivados en el host. |

> **Prioridad de estados y leyenda:** La precedencia es `loading` → `error` → `empty` → lienzo (`<ng-content />`). La leyenda en posición `'bottom'` se oculta durante `loading`, `error` y `empty`; la leyenda `'top'` en `<header>` permanece visible siempre que `showLegend() && legend().length > 0`.

> **Posicionamiento inteligente del *tooltip*:** Las coordenadas se acotan a `[8, width - 8]` en horizontal y `[22, height - 22]` en vertical. Cuando `width - clampedX < 185` y `clampedX > width * 0.42`, se añade `.co-chart-tooltip--left` para voltear el *tooltip* hacia la izquierda y evitar desbordamientos.

#### Salidas (`output()`) y métodos públicos

`CoChartFrame` no declara salidas ni métodos públicos.

#### Slots de contenido proyectado (`ng-content`)

| Selector | Elemento contenedor | Condición de renderizado |
| --- | --- | --- |
| *(por defecto)* | `<div class="co-chart-canvas">` | Solo cuando `!loading() && !error() && !empty()`. |

#### Propiedades CSS personalizadas

| Token | Por defecto (`tokens.css`) | Respaldo (CSS del componente) | Uso |
| --- | --- | --- | --- |
| `--co-chart-color-1` | `var(--co-accent)` | `#1652cc` | Color de serie por defecto 1 (`DEFAULT_CO_CHART_COLORS[0]`). |
| `--co-chart-color-2` | `color-mix(in srgb, var(--co-accent) 62%, light-dark(#ffffff, #e2e8f0))` | `#5b93ff` | Color de serie por defecto 2. |
| `--co-chart-color-3` | `light-dark(#1d1d1b, #e2e2dd)` | `#1d1d1b` | Color de serie por defecto 3. |
| `--co-chart-color-4` | `color-mix(in srgb, var(--co-accent) 45%, #06b6d4)` | `#0284c7` | Color de serie por defecto 4. |
| `--co-chart-color-5` | `light-dark(#b45309, #fbbf24)` | `#b45309` | Color de serie por defecto 5. |
| `--co-chart-color-6` | `light-dark(#c91d26, #ff8389)` | `#c91d26` | Color de serie por defecto 6. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Fondo de la tarjeta. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f3f5` (estado) / `#2f2f2b` (*tooltip*) | Fondo de paneles de estado y *tooltip*. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` (tarjeta) / `#f6f6f6` (*tooltip*) | Título y texto del *tooltip*. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` (tarjeta) / `#ccccc7` (*tooltip*) | Subtítulo, leyenda, mensajes de estado y etiqueta del *tooltip*. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Borde exterior de la tarjeta. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#cbd2d9` (*spinner*) / `#6c6c66` (*tooltip*) | Anillo del *spinner* y borde del *tooltip*. |
| `--co-status-error` / `--co-status-error-bg` | Ver `tokens.css` | `#dc2626` / `#fee2e2` | Texto y fondo del estado de error. |
| `--co-accent` | `light-dark(#1652cc, #5b93ff)` | `#1652cc` | Segmento activo del *spinner*. |
| `--co-radius-lg` / `--co-radius-md` | `10px` / `6px` | `12px` / `8px` (estado) o `6px` (*tooltip*) | Radios de borde de tarjeta, estado y *tooltip*. |
| `--co-space-2` / `--co-space-3` / `--co-space-4` | `0.5rem` / `0.75rem` / `1rem` | Igual | Relleno y separación interna. |
| `--co-shadow-md` | `0 8px 24px rgba(29, 29, 27, 0.14)` | `0 8px 24px rgba(0, 0, 0, 0.28)` | Sombra del *tooltip*. |
| `--co-font-sans` | `'Poppins', system-ui, ...` | `system-ui, sans-serif` | Familia tipográfica. |

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Envolver una visualización SVG personalizada en `CoChartFrame`

```ts
import { Component, signal } from '@angular/core';
import {
  CoChartFrame,
  resolveChartColor,
  type CoChartLegendEntry,
  type CoChartTooltipItem,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-custom-target-frame',
  standalone: true,
  imports: [CoChartFrame],
  template: `
    <co-chart-frame
      title="Cumplimiento de SLA"
      subtitle="Ventanas móviles de 24 horas"
      [legend]="legend"
      [activeTooltip]="activeTooltip()"
    >
      <svg viewBox="0 0 320 100" role="img" aria-label="Barras de cumplimiento de SLA">
        @for (bar of bars; track bar.label; let i = $index) {
          <rect
            [attr.x]="16 + i * 74"
            [attr.y]="90 - bar.value * 0.8"
            width="54"
            [attr.height]="bar.value * 0.8"
            [attr.fill]="bar.color"
            rx="4"
            tabindex="0"
            (mouseenter)="activeTooltip.set({ seriesName: 'SLA', label: bar.label, value: bar.value, color: bar.color })"
            (focus)="activeTooltip.set({ seriesName: 'SLA', label: bar.label, value: bar.value, color: bar.color })"
            (mouseleave)="activeTooltip.set(null)"
            (blur)="activeTooltip.set(null)"
          />
        }
      </svg>
    </co-chart-frame>
  `,
})
export class CustomTargetFrameComponent {
  readonly activeTooltip = signal<CoChartTooltipItem | null>(null);

  readonly bars = [
    { label: 'Auth', value: 99.8, color: resolveChartColor(0) },
    { label: 'API', value: 97.4, color: resolveChartColor(1) },
    { label: 'Search', value: 95.1, color: resolveChartColor(2) },
    { label: 'Billing', value: 99.2, color: resolveChartColor(3) },
  ];

  readonly legend: readonly CoChartLegendEntry[] = this.bars.map((b) => ({
    name: b.label,
    color: b.color,
  }));
}
```

### 2. Muestreo de alto volumen y formateo nativo con TC39 `Temporal`

```ts
import {
  computeNumericTicks,
  downsampleLTTB,
  formatChartXValue,
  type CoChartDatum,
} from '@co-company/angular/components/charts';

// Genera 1,200 puntos cada minuto usando TC39 Temporal (nunca Date heredado)
const startInstant = Temporal.Instant.from('2026-12-31T00:00:00Z');
const rawTelemetry: readonly CoChartDatum[] = Array.from({ length: 1200 }, (_, minute) => ({
  x: startInstant.add({ minutes: minute }),
  y: Math.round(45 + 25 * Math.sin(minute / 30) + (minute % 90 === 0 ? 35 : 0)),
}));

// Reduce a 120 puntos representativos conservando picos y valles
const sampled = downsampleLTTB(rawTelemetry, 120);

const firstLabel = formatChartXValue(sampled[0].x, sampled[0].label, 0); // p. ej. '00:00'
const yTicks = computeNumericTicks(0, 110, 5); // [0, 27.5, 55, 82.5, 110]

console.log({ original: rawTelemetry.length, sampled: sampled.length, firstLabel, yTicks });
```

### 3. Estados de carga, vacío, error y tema personalizado con `[color]`

```ts
import { Component, signal } from '@angular/core';
import { CoChartFrame } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-frame-states-demo',
  standalone: true,
  imports: [CoChartFrame],
  template: `
    <co-chart-frame
      title="Latencia regional"
      [loading]="isLoading()"
      loadingMessage="Consultando telemetría de borde…"
      [error]="errorMessage()"
      [empty]="!isLoading() && !errorMessage()"
      emptyMessage="Sin métricas para el período seleccionado."
      legendPosition="bottom"
      color="#0f766e"
    >
      <p>El contenido se renderiza cuando finaliza la carga y existen datos.</p>
    </co-chart-frame>
  `,
})
export class FrameStatesDemoComponent {
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>('Tiempo de espera agotado en telemetría (504).');
}
```
