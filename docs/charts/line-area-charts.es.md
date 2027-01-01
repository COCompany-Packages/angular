> **Idioma:** [English](./line-area-charts.md) | **Español** · [README del paquete](../../README.es.md)

# Gráficas de líneas y áreas (`CoLineChart` y `CoAreaChart`)

```ts
import {
  CoAreaChart,
  CoLineChart,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';
```

## Descripción general

`CoLineChart` (`co-line-chart`) y `CoAreaChart` (`co-area-chart`) son componentes cartesianos SVG *standalone* y responsivos construidos sobre `CoChartFrame`. Ambos soportan múltiples series, muestreo descendente Largest-Triangle-Three-Buckets (LTTB) para grandes volúmenes de datos, formateo nativo de TC39 `Temporal` en el eje X (`Temporal.Instant` y `Temporal.PlainDate`), puntos enfocables por teclado (`tabindex="0"`, `role="graphics-symbol"`), *tooltips* inteligentes, leyendas, estados de carga/vacío/error y temas claro/oscuro.

Utiliza:

- **`CoLineChart`** para comparar tendencias o trayectorias temporales entre una o más series con marcadores opcionales (`[showPoints]`).
- **`CoAreaChart`** para resaltar volumen, magnitud acumulada o evolución apilada en el tiempo (`[stacked]="true"`).

> **Nota sobre detección de cambios, SSR y zoneless:** Ambos componentes son `standalone: true`, usan `ChangeDetectionStrategy.OnPush` y APIs basadas en señales (`input()`, `computed()`, `signal()`). Toda la geometría SVG se calcula de forma pura en TypeScript sin mediciones imperativas del DOM durante el renderizado, por lo que son seguros en SSR y aplicaciones *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Selector | Punto de entrada | Descripción |
| --- | --- | --- | --- | --- |
| `CoLineChart` | Clase (`@Component`) | `co-line-chart` | `@co-company/angular/components/charts` | Gráfica multi-serie de líneas/series temporales con muestreo LTTB. |
| `CoAreaChart` | Clase (`@Component`) | `co-area-chart` | `@co-company/angular/components/charts` | Gráfica multi-serie de áreas normales o apiladas con muestreo LTTB. |

### Metadatos compartidos

| Propiedad | `CoLineChart` | `CoAreaChart` |
| --- | --- | --- |
| Selector | `co-line-chart` | `co-area-chart` |
| Standalone | `true` | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` | `ChangeDetectionStrategy.OnPush` |
| Directivas de host | `CoColorDirective` (`inputs: ['color']`) | `CoColorDirective` (`inputs: ['color']`) |
| Enlaces de host | `'[attr.title]': 'null'` | `'[attr.title]': 'null'` |
| `viewBox` del SVG | `0 0 640 280` | `0 0 640 280` |
| Márgenes internos | `{ top: 18, right: 20, bottom: 36, left: 48 }` | `{ top: 18, right: 20, bottom: 36, left: 48 }` |
| Opacidad de relleno | — | `0.22` |
| Grosor de línea | `2.25` (extremos y uniones redondeados) | `2` (uniones redondeadas) |

### Entradas (`input()`)

| Entrada | Tipo | Valor por defecto | Aplica a | Descripción |
| --- | --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Ambas | Series a graficar; cada serie se muestrea de forma independiente con `downsampleLTTB`. |
| `stacked` | `boolean` | `false` | `CoAreaChart` | Apila cada serie de forma acumulativa sobre las anteriores por índice. |
| `showPoints` | `boolean` | `true` | `CoLineChart` | Renderiza marcadores circulares interactivos cuando la serie tiene `<= 60` puntos. |
| `title` | `string` | `''` | Ambas | Título pasado a `CoChartFrame`. |
| `subtitle` | `string` | `''` | Ambas | Subtítulo pasado a `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Ambas | Etiqueta accesible; usa `title()` o `'Line chart'` / `'Area chart'` como respaldo. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Ambas | Declarada por consistencia entre gráficas. *(Actualmente no altera el espaciado ni el formateo del eje X; los puntos se distribuyen uniformemente por índice y las etiquetas provienen de `series[0]` vía `formatChartXValue`.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Ambas | Configura `min`, `max`, `tickCount` (por defecto `4`), `grid` (se oculta solo si es `false`) y `format` en el eje Y. |
| `colors` | `readonly string[] \| null` | `null` | Ambas | Paleta de colores personalizada pasada a `resolveChartColor`. |
| `tooltip` | `boolean` | `true` | Ambas | Habilita o deshabilita el *tooltip* flotante de `CoChartFrame`. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Ambas | Visibilidad y posición de la leyenda (`'top'` o `'bottom'`). |
| `loading` | `boolean` | `false` | Ambas | Muestra el estado de carga. |
| `empty` | `boolean` | `false` | Ambas | Fuerza el estado vacío. También se activa automáticamente si todas las series tienen `data.length === 0`. |
| `error` | `string \| null` | `null` | Ambas | Muestra el estado de error. |
| `maxPoints` | `number` | `240` | Ambas | Umbral de muestreo LTTB aplicado por serie antes de construir el trazo SVG. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Ambas | Color CSS válido aplicado como `--co-accent` local (y por ende `--co-chart-color-1`). |

> **Límite de marcadores interactivos:** Los elementos `<circle>` enfocables/interactivos solo se renderizan cuando una serie muestreada tiene `<= 60` puntos (y `showPoints()` es `true` en `CoLineChart`), evitando saturar el DOM o el orden de tabulación en series densas.

### Salidas, métodos públicos y slots

Ni `CoLineChart` ni `CoAreaChart` declaran salidas, métodos públicos ni slots `ng-content`.

### Propiedades CSS personalizadas

| Token | Por defecto (`tokens.css`) | Respaldo (CSS del componente) | Uso |
| --- | --- | --- | --- |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Líneas horizontales discontinuas (`stroke-dasharray: 3 3`). |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Etiquetas de marcas en ejes (`11px`). |
| `--co-font-mono` | `'IBM Plex Mono', ui-monospace, ...` | `monospace` | Tipografía de las etiquetas de ejes. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Contorno de los marcadores circulares (`1.5px`). |
| `--co-chart-color-1`..`6` | Ver `chart-core.es.md` | `#1652cc`, `#5b93ff`, … | Colores de serie por defecto sin anulación. |

*(También aplican todos los tokens de `CoChartFrame`; consulta [chart-core.es.md](./chart-core.es.md#propiedades-css-personalizadas).)*

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — `CoLineChart` temporal multi-serie con TC39 `Temporal`

```ts
import { Component } from '@angular/core';
import {
  CoLineChart,
  type CoChartAxisConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-latency-line-demo',
  standalone: true,
  imports: [CoLineChart],
  template: `
    <co-line-chart
      title="Latencia de API (UTC)"
      subtitle="p50 vs p95 en las últimas 6 horas"
      [series]="series"
      [yAxis]="yAxis"
    />
  `,
})
export class LatencyLineDemoComponent {
  private readonly base = Temporal.Instant.from('2026-12-31T08:00:00Z');

  readonly series: readonly CoChartSeries[] = [
    {
      id: 'p50',
      name: 'p50',
      data: [42, 39, 44, 48, 41, 38, 40].map((y, i) => ({
        x: this.base.add({ hours: i }),
        y,
      })),
    },
    {
      id: 'p95',
      name: 'p95',
      data: [118, 132, 125, 160, 142, 129, 121].map((y, i) => ({
        x: this.base.add({ hours: i }),
        y,
      })),
    },
  ];

  readonly yAxis: CoChartAxisConfig = {
    min: 0,
    tickCount: 5,
    format: (v) => `${v} ms`,
  };
}
```

### 2. `CoAreaChart` apilado con `Temporal.PlainDate` y leyenda inferior

```ts
import { Component } from '@angular/core';
import {
  CoAreaChart,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-traffic-area-demo',
  standalone: true,
  imports: [CoAreaChart],
  template: `
    <co-area-chart
      title="Solicitudes diarias por canal"
      [series]="series"
      [stacked]="true"
      [legend]="legend"
      [yAxis]="{ min: 0, tickCount: 4, format: formatK }"
    />
  `,
})
export class TrafficAreaDemoComponent {
  private readonly startDay = Temporal.PlainDate.from('2026-12-25');

  readonly legend: CoChartLegendConfig = { visible: true, position: 'bottom' };

  readonly series: readonly CoChartSeries[] = [
    {
      id: 'web',
      name: 'App Web',
      data: [12000, 13400, 14100, 12800, 15200, 16400, 15900].map((y, d) => ({
        x: this.startDay.add({ days: d }),
        y,
      })),
    },
    {
      id: 'mobile',
      name: 'SDK Móvil',
      data: [8200, 9100, 9600, 8900, 10400, 11800, 11200].map((y, d) => ({
        x: this.startDay.add({ days: d }),
        y,
      })),
    },
  ];

  readonly formatK = (value: number | string) => `${(Number(value) / 1000).toFixed(1)}k`;
}
```

### 3. Serie de alto volumen con muestreo LTTB y tema `[color]`

```ts
import { Component, signal } from '@angular/core';
import { CoLineChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-high-volume-line-demo',
  standalone: true,
  imports: [CoLineChart],
  template: `
    <co-line-chart
      title="Uso de CPU"
      subtitle="2,000 muestras originales reducidas a 160 puntos SVG"
      color="#0f766e"
      [series]="series()"
      [maxPoints]="160"
      [showPoints]="false"
      [yAxis]="{ min: 0, max: 100, grid: true, format: formatPct }"
    />
  `,
})
export class HighVolumeLineDemoComponent {
  private readonly start = Temporal.Instant.from('2026-12-31T00:00:00Z');

  readonly series = signal<readonly CoChartSeries[]>([
    {
      id: 'cpu',
      name: 'Clúster A',
      data: Array.from({ length: 2000 }, (_, i) => ({
        x: this.start.add({ seconds: i * 15 }),
        y: Math.round(52 + 18 * Math.sin(i / 45) + (i % 180 === 0 ? 24 : 0)),
      })),
    },
  ]);

  readonly formatPct = (v: number | string) => `${v}%`;
}
```

### 4. Manejo de estados de error y vacío

```ts
import { Component, signal } from '@angular/core';
import { CoAreaChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-area-states-demo',
  standalone: true,
  imports: [CoAreaChart],
  template: `
    <co-area-chart
      title="Rendimiento"
      [series]="series()"
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && !error() && series().length === 0"
    />
  `,
})
export class AreaStatesDemoComponent {
  readonly series = signal<readonly CoChartSeries[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>('No se pudieron cargar las métricas desde el almacén de datos.');
}
```
