> **Idioma:** [English](./analytics-charts.md) | **Español** · [README del paquete](../../README.es.md)

# Gráficas analíticas y widgets de datos

```ts
import {
  CoDataTable,
  CoGaugeChart,
  CoHeatmapChart,
  CoHistogramChart,
  CoKpiCard,
  CoScatterChart,
  CoSparkline,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
  type CoDataTableColumn,
  type CoGaugeThreshold,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';
```

## Descripción general

`analytics-charts.component.ts` exporta siete componentes analíticos y de panel *standalone*, sin dependencia de Angular Material, construidos con Angular Signals y `ChangeDetectionStrategy.OnPush`:

- **`CoHeatmapChart`** (`co-heatmap-chart`): matriz categórica 2D con celdas escaladas por opacidad.
- **`CoHistogramChart`** (`co-histogram-chart`): histograma de frecuencias con intervalos de igual ancho para observaciones numéricas.
- **`CoScatterChart`** (`co-scatter-chart`): gráfica de dispersión multi-serie compatible con números y TC39 `Temporal`.
- **`CoGaugeChart`** (`co-gauge-chart`): medidor semicircular accesible (`role="meter"`) con umbrales de color.
- **`CoSparkline`** (`co-sparkline`): línea de tendencia compacta en línea con *tooltip* flotante inteligente para tarjetas KPI y tablas.
- **`CoKpiCard`** (`co-kpi-card`): tarjeta métrica con insignia de variación (*delta*), `CoSparkline` opcional y estados de carga/error.
- **`CoDataTable<TRow>`** (`co-data-table`): tabla accesible ligera con columnas ordenables (`aria-sort`), filtro de búsqueda en cliente, paginación y estados de carga/vacío/error compartidos.

> **Nota sobre detección de cambios, SSR y zoneless:** Los siete componentes son `standalone: true`, usan `ChangeDetectionStrategy.OnPush` y `CoColorDirective` (`inputs: ['color']`). El posicionamiento del *tooltip* de `CoSparkline` ocurre únicamente dentro de manejadores de eventos, por lo que todos son seguros en SSR y aplicaciones *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Selector | Envuelve `CoChartFrame` | Descripción |
| --- | --- | --- | --- | --- |
| `CoHeatmapChart` | Clase (`@Component`) | `co-heatmap-chart` | Sí | Mapa de calor 2D con celdas enfocables por teclado. |
| `CoHistogramChart` | Clase (`@Component`) | `co-histogram-chart` | Sí | Histograma de distribución de frecuencias con número de intervalos configurable. |
| `CoScatterChart` | Clase (`@Component`) | `co-scatter-chart` | Sí | Gráfica de dispersión multi-serie para coordenadas numéricas y `Temporal`. |
| `CoGaugeChart` | Clase (`@Component`) | `co-gauge-chart` | Sí | Medidor semicircular (`role="meter"`) con colores por umbral. |
| `CoSparkline` | Clase (`@Component`) | `co-sparkline` | No | *Sparkline* SVG en línea con *tooltip* y relleno de área opcional. |
| `CoKpiCard` | Clase (`@Component`) | `co-kpi-card` | No | Tarjeta KPI con insignia de variación y *sparkline* opcional. |
| `CoDataTable` | Clase (`@Component`, genérica `<TRow>`) | `co-data-table` | Sí | Tabla accesible ordenable, filtrable y paginada. |

Los siete componentes definen `standalone: true`, `changeDetection: ChangeDetectionStrategy.OnPush` y `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`. Todos excepto `CoSparkline` y `CoKpiCard` añaden `host: { '[attr.title]': 'null' }`.

---

### `CoHeatmapChart` (`co-heatmap-chart`)

El `viewBox` SVG es dinámico: ancho `80 + uniqueXs.length * cellW + 12` (donde `cellW = Math.max(24, Math.floor(520 / Math.max(1, uniqueXs.length)))`) y alto `12 + uniqueYs.length * 30 + 28`. La opacidad `fill-opacity` varía linealmente entre `0.15` (mínimo) y `1.00` (máximo). La leyenda está fija en oculto.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `cells` | `readonly CoHeatmapCell[]` | `[]` | Arreglo de celdas `{ x, y, value }`. |
| `title` | `string` | `''` | Título de la tarjeta. |
| `subtitle` | `string` | `''` | Subtítulo de la tarjeta. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; respaldo: `title()` o `'Heatmap chart'`. |
| `baseColor` | `string` | `'var(--co-accent, #1652cc)'` | Color base modulado por opacidad. Reacciona a `[color]` vía `--co-accent` cuando se mantiene por defecto. |
| `tooltip` | `boolean` | `true` | Habilita/deshabilita el *tooltip* flotante. |
| `loading` | `boolean` | `false` | Muestra estado de carga. |
| `empty` | `boolean` | `false` | Fuerza estado vacío (también vacío si `cells().length === 0`). |
| `error` | `string \| null` | `null` | Muestra alerta de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Anulación local de `--co-accent`. |

---

### `CoHistogramChart` (`co-histogram-chart`)

SVG fijo `viewBox="0 0 640 260"`. Filtra observaciones con `Number.isFinite(v)` y las agrupa en intervalos de igual ancho. La leyenda está oculta; el *tooltip* muestra `seriesName: 'Frequency'`.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `values` | `readonly number[]` | `[]` | Observaciones numéricas sin agrupar. |
| `binCount` | `number` | `8` | Cantidad de intervalos (acotada a `[2, 24]`). |
| `title` | `string` | `''` | Título de la tarjeta. |
| `subtitle` | `string` | `''` | Subtítulo de la tarjeta. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; respaldo: `title()` o `'Histogram chart'`. |
| `tooltip` | `boolean` | `true` | Habilita/deshabilita el *tooltip* flotante. |
| `loading` | `boolean` | `false` | Muestra estado de carga. |
| `empty` | `boolean` | `false` | Fuerza estado vacío (también vacío si `values().length === 0`). |
| `error` | `string \| null` | `null` | Muestra alerta de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Resuelve el relleno de las barras con `colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`. |

---

### `CoScatterChart` (`co-scatter-chart`)

SVG fijo `viewBox="0 0 640 280"`. Convierte valores X con `toNumericX(d.x, idx)` para graficar números, `Temporal.Instant` y `Temporal.PlainDate` en escala continua. Soporta `datum.color ?? seriesColor`. El *tooltip* usa la etiqueta ``x=${pt.rawX}``.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series de puntos a graficar. |
| `title` | `string` | `''` | Título de la tarjeta. |
| `subtitle` | `string` | `''` | Subtítulo de la tarjeta. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; respaldo: `title()` o `'Scatter chart'`. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Configura `min`, `max` y `tickCount` (por defecto `4`). *(Las marcas muestran valores numéricos sin formatear; `format` y `label` no se aplican en la plantilla actual.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Configura `min`, `max` y `tickCount` (por defecto `4`). *(Las líneas horizontales de cuadrícula siempre se muestran.)* |
| `colors` | `readonly string[] \| null` | `null` | Paleta de colores personalizada. |
| `tooltip` | `boolean` | `true` | Habilita/deshabilita el *tooltip* flotante. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Visibilidad y posición de la leyenda. |
| `loading` | `boolean` | `false` | Muestra estado de carga. |
| `empty` | `boolean` | `false` | Fuerza estado vacío (también vacío si todas las series tienen `data.length === 0`). |
| `error` | `string \| null` | `null` | Muestra alerta de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Anulación local de `--co-accent` (`--co-chart-color-1`). |

---

### `CoGaugeChart` (`co-gauge-chart`)

SVG semicircular (`viewBox="0 0 220 132"`, longitud de arco `Math.PI * 86`) envuelto en `role="meter"` con `aria-valuemin`, `aria-valuemax` y `aria-valuenow`. La leyenda y los *tooltips* están deshabilitados.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Valor actual (acotado a `[min, max]`). |
| `min` | `number` | `0` | Límite inferior de la escala. |
| `max` | `number` | `100` | Límite superior de la escala. |
| `unit` | `string` | `'%'` | Sufijo concatenado inmediatamente tras el valor mostrado. |
| `thresholds` | `readonly CoGaugeThreshold[]` | `[]` | Umbrales ordenados ascendentemente; elige el umbral más alto donde `clampedValue >= stop.value`. |
| `title` | `string` | `''` | Título de la tarjeta. |
| `subtitle` | `string` | `''` | Subtítulo de la tarjeta. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; respaldo: `title()`, `'Gauge chart'` (contenedor) o `'Gauge'` (medidor). |
| `loading` | `boolean` | `false` | Muestra estado de carga. |
| `empty` | `boolean` | `false` | Muestra estado vacío. |
| `error` | `string \| null` | `null` | Muestra alerta de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color base del arco antes de evaluar umbrales (`colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`). |

---

### `CoSparkline` (`co-sparkline`)

Línea de tendencia compacta en línea (`display: inline-block; width: 100%;`). Incluye áreas de interacción enfocables (`r="6"`) en cada punto y su propio *tooltip* flotante inteligente (se voltea a la izquierda cuando `rect.width - relX < 84 && relX > rect.width * 0.45`).

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `data` | `readonly number[]` | `[]` | Valores numéricos ordenados. |
| `width` | `number` | `140` | Ancho del `viewBox` SVG. |
| `height` | `number` | `36` | Alto del `viewBox` SVG. |
| `fill` | `boolean` | `true` | Renderiza relleno translúcido (`fill-opacity="0.18"`) cuando `data.length > 1`. |
| `showEndDot` | `boolean` | `true` | Muestra un punto al final cuando no hay ningún punto enfocado o bajo el cursor. |
| `ariaLabel` | `string` | `'Trend sparkline'` | Etiqueta accesible del SVG. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color de línea, relleno, punto y muestra del *tooltip* (`colorDir.resolvedColor() ?? 'var(--co-accent, #1652cc)'`). |

---

### `CoKpiCard` (`co-kpi-card`)

Tarjeta `<article>` accesible (`display: block; height: 100%;`) con insignia de variación opcional (`data-trend="up|down|neutral"`) y `CoSparkline` integrado opcional.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | **Requerida** (`input.required<string>()`) | Título de la métrica y `aria-label` del `<article>`. |
| `value` | `string \| number` | `'—'` | Valor principal (`font-size: 1.75rem`, monoespaciado). |
| `subtitle` | `string` | `''` | Texto auxiliar opcional debajo del valor. |
| `delta` | `string \| null` | `null` | Texto de insignia opcional (ej. `'+12.4%'`). Se muestra cuando no es nulo/indefinido. |
| `trend` | `'up' \| 'down' \| 'neutral'` | `'neutral'` | Asigna `data-trend` para aplicar estilos de éxito/error/neutral. |
| `sparklineData` | `readonly number[]` | `[]` | Renderiza `<co-sparkline>` cuando no está vacío. |
| `sparklineColor` | `string` | `'var(--co-accent, #1652cc)'` | Color pasado al `CoSparkline` integrado. |
| `loading` | `boolean` | `false` | Muestra `'Loading…'` y establece `aria-busy="true"`. |
| `error` | `string \| null` | `null` | Muestra alerta de error (`role="alert"`). |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Anulación local de `--co-accent` (actualiza el color por defecto del *sparkline*). |

---

### `CoDataTable<TRow extends Record<string, unknown> = Record<string, unknown>>` (`co-data-table`)

Tabla accesible ligera envuelta en `CoChartFrame` (leyenda y *tooltips* deshabilitados). Las columnas son ordenables por defecto salvo `col.sortable === false`. El ordenamiento es numérico cuando ambos valores son `number`, o alfabético vía `String(va ?? '').localeCompare(String(vb ?? ''))`. La búsqueda filtra sobre el texto **formateado** de cada celda (`col.format` o `String(value)` / `'—'`). Buscar o cambiar el orden restablece la paginación a la página `1`.

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `rows` | `readonly TRow[]` | `[]` | Arreglo completo de filas. |
| `columns` | `readonly CoDataTableColumn<TRow>[]` | `[]` | Definiciones de columna (`key`, `label`, `sortable`, `align`, `format`). |
| `title` | `string` | `''` | Título de la tarjeta. |
| `subtitle` | `string` | `''` | Subtítulo de la tarjeta. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; respaldo: `title()` o `'Data table'`. |
| `searchable` | `boolean` | `true` | Muestra la barra de filtro `<input type="search">`. |
| `searchPlaceholder` | `string` | `'Filter rows…'` | Texto de marcador de posición del buscador. |
| `pageSize` | `number` | `10` | Filas por página (mínimo efectivo `1`). El paginador solo aparece si `totalPages() > 1`. |
| `loading` | `boolean` | `false` | Muestra estado de carga. |
| `empty` | `boolean` | `false` | Fuerza estado vacío (también vacío si `rows().length === 0`). *(Si una búsqueda no devuelve coincidencias, la tabla permanece montada con `<tbody>` vacío.)* |
| `error` | `string \| null` | `null` | Muestra alerta de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Anulación local de `--co-accent` en el contenedor. |

### Salidas, métodos públicos y slots

Ninguno de estos siete componentes declara salidas, métodos públicos ni slots `ng-content`.

### Propiedades CSS personalizadas

| Token | Por defecto (`tokens.css`) | Respaldo (CSS del componente) | Componentes | Uso |
| --- | --- | --- | --- | --- |
| `--co-accent` | `light-dark(#1652cc, #5b93ff)` | `#1652cc` | Heatmap, Histogram, Gauge, Sparkline, KPI | Color de acento por defecto. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Histogram, Scatter, KPI | Cuadrícula y borde de tarjeta KPI. |
| `--co-border-strong` | `light-dark(#8a8a84, #6c6c66)` | `#6c6c66` / `#cbd2d9` | Sparkline, DataTable | Bordes de *tooltip*, buscador y botones de paginación. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Heatmap, Scatter, KPI, DataTable | Contorno de celda y fondo de tarjeta/buscador/botones. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#e2e6ea` / `#2f2f2b` / `#1b1b19` | Gauge, Sparkline, DataTable | Pista del medidor, fondo del *tooltip* y respaldo de cabecera. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` / `#f6f6f6` | Heatmap, Gauge, Sparkline, KPI, DataTable | Valores principales, foco y texto del *tooltip*. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Todos | Etiquetas de eje, límites del medidor, KPI y paginación. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | KPI | Subtítulo y esqueleto de carga. |
| `--co-status-neutral` / `-bg` | Ver `tokens.css` | `#4b5563` / `#f3f4f6` | KPI | Insignia de variación neutral. |
| `--co-status-success` / `-bg` | Ver `tokens.css` | `#15803d` / `#dcfce7` | KPI | Insignia positiva (`data-trend="up"`). |
| `--co-status-error` / `-bg` | Ver `tokens.css` | `#dc2626` / `#fee2e2` | KPI | Insignia negativa (`data-trend="down"`) y mensaje de error. |
| `--co-table-header-bg` | `light-dark(#e9e9e5, #1b1b19)` | `var(--co-surface-layer-2, #1b1b19)` | DataTable | Fondo de encabezados `<th>`. |
| `--co-table-divider` | `light-dark(rgba(29,29,27,0.08), rgba(246,246,246,0.07))` | `rgba(128, 128, 128, 0.14)` | DataTable | Línea divisoria de filas. |
| `--co-table-row-hover` | `light-dark(rgba(29,29,27,0.035), rgba(246,246,246,0.04))` | `rgba(128, 128, 128, 0.06)` | DataTable | Resaltado de fila al pasar el cursor. |
| `--co-font-sans` / `--co-font-mono` | `'Poppins'` / `'IBM Plex Mono'` | `system-ui` / `monospace` | Todos | Tipografías de texto y números/ejes. |
| `--co-radius-sm` / `-md` / `-lg` / `-pill` | `4px` / `6px` / `10px` / `9999px` | `4px` / `6px` / `12px` / `9999px` | Sparkline, KPI, DataTable | Campos, botones, tarjetas, insignias y *tooltips*. |
| `--co-space-2` / `-3` / `-4` | `0.5rem` / `0.75rem` / `1rem` | Igual | KPI, DataTable | Rellenos y espaciado. |
| `--co-shadow-md` | `0 8px 24px rgba(29, 29, 27, 0.14)` | `0 6px 18px rgba(0, 0, 0, 0.25)` | Sparkline | Sombra del *tooltip* flotante. |

*(En los componentes envueltos en `CoChartFrame`, también aplican los tokens de [chart-core.es.md](./chart-core.es.md#propiedades-css-personalizadas).)*

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Fila de KPIs con `CoSparkline` integrado y `CoGaugeChart`

```ts
import { Component } from '@angular/core';
import {
  CoGaugeChart,
  CoKpiCard,
  type CoGaugeThreshold,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-ops-kpi-row',
  standalone: true,
  imports: [CoKpiCard, CoGaugeChart],
  template: `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
      <co-kpi-card
        label="Solicitudes activas / min"
        value="14,820"
        subtitle="Últimos 12 intervalos"
        delta="+8.3%"
        trend="up"
        [sparklineData]="[11200, 11800, 12100, 12900, 13400, 14100, 14820]"
        color="#15803d"
      />

      <co-kpi-card
        label="Tasa de error"
        value="0.42%"
        subtitle="Proporción HTTP 5xx"
        delta="-0.11%"
        trend="down"
        [sparklineData]="[0.72, 0.65, 0.58, 0.55, 0.49, 0.44, 0.42]"
        sparklineColor="#c91d26"
      />

      <co-gauge-chart
        title="Presión de memoria"
        [value]="76"
        [min]="0"
        [max]="100"
        unit="%"
        [thresholds]="memoryThresholds"
      />
    </div>
  `,
})
export class OpsKpiRowComponent {
  readonly memoryThresholds: readonly CoGaugeThreshold[] = [
    { value: 0, color: '#15803d' },
    { value: 65, color: '#b45309' },
    { value: 85, color: '#c91d26' },
  ];
}
```

### 2. Distribución y correlación — `CoHeatmapChart`, `CoHistogramChart` y `CoScatterChart`

```ts
import { Component } from '@angular/core';
import {
  CoHeatmapChart,
  CoHistogramChart,
  CoScatterChart,
  type CoChartSeries,
  type CoHeatmapCell,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-analytics-grid',
  standalone: true,
  imports: [CoHeatmapChart, CoHistogramChart, CoScatterChart],
  template: `
    <co-heatmap-chart
      title="Mapa de calor de tráfico"
      subtitle="Solicitudes por hora y día"
      [cells]="heatCells"
      baseColor="#0f766e"
    />

    <co-histogram-chart
      title="Distribución de tiempos de respuesta (ms)"
      [values]="latencies"
      [binCount]="6"
      color="#4f46e5"
    />

    <co-scatter-chart
      title="Tamaño de carga vs duración"
      [series]="scatterSeries"
      [xAxis]="{ min: 0, tickCount: 5 }"
      [yAxis]="{ min: 0, tickCount: 5 }"
    />
  `,
})
export class AnalyticsGridComponent {
  readonly heatCells: readonly CoHeatmapCell[] = [
    { x: '00:00', y: 'Lun', value: 12 },
    { x: '06:00', y: 'Lun', value: 38 },
    { x: '12:00', y: 'Lun', value: 94 },
    { x: '18:00', y: 'Lun', value: 61 },
    { x: '00:00', y: 'Mar', value: 15 },
    { x: '06:00', y: 'Mar', value: 44 },
    { x: '12:00', y: 'Mar', value: 89 },
    { x: '18:00', y: 'Mar', value: 72 },
  ];

  readonly latencies = [18, 22, 25, 27, 31, 34, 35, 38, 41, 49, 58, 63, 79, 95, 128];

  readonly scatterSeries: readonly CoChartSeries[] = [
    {
      name: 'GET',
      data: [
        { x: 12, y: 22 },
        { x: 28, y: 31 },
        { x: 64, y: 48 },
        { x: 120, y: 74 },
      ],
    },
    {
      name: 'POST',
      data: [
        { x: 40, y: 55 },
        { x: 96, y: 88 },
        { x: 150, y: 126 },
      ],
    },
  ];
}
```

### 3. `CoDataTable` tipada con formateo TC39 `Temporal`, ordenamiento y paginación

```ts
import { Component } from '@angular/core';
import {
  CoDataTable,
  type CoDataTableColumn,
} from '@co-company/angular/components/charts';

interface ServiceAuditRow extends Record<string, unknown> {
  readonly service: string;
  readonly requests: number;
  readonly latencyMs: number;
  readonly lastCheck: Temporal.Instant;
}

@Component({
  selector: 'app-service-audit-table',
  standalone: true,
  imports: [CoDataTable],
  template: `
    <co-data-table
      title="Auditoría de salud de servicios"
      subtitle="Vista filtrable y ordenable"
      [rows]="rows"
      [columns]="columns"
      [pageSize]="2"
      searchPlaceholder="Buscar servicio u hora…"
    />
  `,
})
export class ServiceAuditTableComponent {
  readonly columns: readonly CoDataTableColumn<ServiceAuditRow>[] = [
    { key: 'service', label: 'Servicio', align: 'left' },
    {
      key: 'requests',
      label: 'Solicitudes',
      align: 'right',
      format: (v) => Number(v).toLocaleString('es-ES'),
    },
    {
      key: 'latencyMs',
      label: 'Latencia p95',
      align: 'right',
      format: (v) => `${v} ms`,
    },
    {
      key: 'lastCheck',
      label: 'Última revisión (UTC)',
      sortable: false,
      format: (v) => (v as Temporal.Instant).toZonedDateTimeISO('UTC').toPlainTime().toString(),
    },
  ];

  readonly rows: readonly ServiceAuditRow[] = [
    {
      service: 'auth-api',
      requests: 184200,
      latencyMs: 38,
      lastCheck: Temporal.Instant.from('2026-12-31T13:10:00Z'),
    },
    {
      service: 'billing-worker',
      requests: 42150,
      latencyMs: 112,
      lastCheck: Temporal.Instant.from('2026-12-31T13:12:00Z'),
    },
    {
      service: 'search-index',
      requests: 96300,
      latencyMs: 64,
      lastCheck: Temporal.Instant.from('2026-12-31T13:14:00Z'),
    },
  ];
}
```
