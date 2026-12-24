# `@co-company/angular/components/charts`

Biblioteca completa de visualización de datos SVG standalone, accesible por teclado, con soporte nativo para **TC39 Temporal API**, submuestreo **LTTB** (*Largest-Triangle-Three-Buckets*) para series de alto volumen, tooltips flotantes inteligentes con giro automático izquierda/derecha y tematización dinámica mediante variables CSS (`--co-chart-color-*`). Incluye 11 componentes de gráficos/KPI/tabla ligera más el contenedor compartido `CoChartFrame` y utilidades de datos.

```ts
import {
  // Contenedor compartido
  CoChartFrame,
  // 11 componentes de visualización, KPI y tabla analítica
  CoLineChart,
  CoAreaChart,
  CoBarChart,
  CoPieChart,
  CoHeatmapChart,
  CoHistogramChart,
  CoScatterChart,
  CoGaugeChart,
  CoSparkline,
  CoKpiCard,
  CoDataTable,
  // Constantes, funciones y tipos compartidos
  DEFAULT_CO_CHART_COLORS,
  resolveChartColor,
  formatChartXValue,
  toNumericX,
  downsampleLTTB,
  computeNumericTicks,
  type CoChartDatum,
  type CoChartSeries,
  type CoChartAxisConfig,
  type CoChartTooltipItem,
  type CoChartLegendConfig,
  type CoChartLegendEntry,
  type CoHeatmapCell,
  type CoGaugeThreshold,
  type CoDataTableColumn,
} from '@co-company/angular/components/charts';
```

---

## Contenedor compartido: `CoChartFrame`

- **Selector:** `co-chart-frame`
- **Slot (`ng-content`):** Contenido principal del gráfico (SVG o tabla) dentro de `.co-chart-canvas`.

Proporciona la tarjeta accesible (`role="figure"`), encabezado (`title` / `subtitle`), leyenda superior o inferior, estados unificados de carga/vacío/error y tooltip flotante que sigue el puntero o el foco de teclado.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Título principal mostrado en `<figcaption>`. |
| `subtitle` | `string` | `''` | Subtítulo descriptivo debajo del título. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible del `<figure>` (fallback: `title()` o `'Chart'`). |
| `loading` | `boolean` | `false` | Muestra estado de carga con spinner y `aria-busy="true"`. |
| `empty` | `boolean` | `false` | Muestra estado vacío cuando no hay datos. |
| `error` | `string \| null` | `null` | Muestra mensaje de error accesible (`role="alert"`). |
| `loadingMessage` | `string` | `'Loading chart data…'` | Texto mostrado durante el estado `loading`. |
| `emptyMessage` | `string` | `'No data available.'` | Texto mostrado durante el estado `empty`. |
| `legend` | `readonly CoChartLegendEntry[]` | `[]` | Entradas de leyenda (`{ name, color }`). |
| `showLegend` | `boolean` | `true` | Muestra u oculta la leyenda. |
| `legendPosition` | `'top' \| 'bottom'` | `'top'` | Posición de la leyenda respecto al área de dibujo. |
| `tooltipEnabled` | `boolean` | `true` | Habilita o deshabilita el tooltip flotante. |
| `activeTooltip` | `CoChartTooltipItem \| null` | `null` | Elemento activo a renderizar dentro del tooltip. |

---

## 1. `CoLineChart` (`co-line-chart`)

Gráfico de líneas y series temporales con submuestreo automático LTTB y formateo nativo de `Temporal.Instant` (`HH:mm` UTC) y `Temporal.PlainDate` (`YYYY-MM-DD`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series de puntos a trazar. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Configuración del eje X. |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Configuración del eje Y (`min`, `max`, `tickCount`, `grid`, `format`). |
| `colors` | `readonly string[] \| null` | `null` | Paleta personalizada opcional por índice de serie. |
| `tooltip` | `boolean` | `true` | Activa el tooltip al pasar o enfocar puntos. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Visibilidad y ubicación de la leyenda. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío (se detecta vacío automáticamente si todas las series están vacías). |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |
| `maxPoints` | `number` | `240` | Umbral máximo de puntos por serie antes de aplicar `downsampleLTTB`. |
| `showPoints` | `boolean` | `true` | Renderiza círculos interactivos enfocados por teclado (si la serie tiene ≤ 60 puntos). |

---

## 2. `CoAreaChart` (`co-area-chart`)

Gráfico de áreas simples o apiladas con LTTB y puntos interactivos.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series de datos a rellenar bajo la curva. |
| `stacked` | `boolean` | `false` | Apila los valores acumulados de cada serie sobre las anteriores. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `xAxis` / `yAxis` | `CoChartAxisConfig \| null` | `null` | Configuración de ejes X e Y. |
| `colors` | `readonly string[] \| null` | `null` | Paleta personalizada. |
| `tooltip` | `boolean` | `true` | Activa tooltip flotante. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Configuración de leyenda. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |
| `maxPoints` | `number` | `240` | Límite de puntos por serie para submuestreo LTTB. |

---

## 3. `CoBarChart` (`co-bar-chart`)

Gráfico de barras verticales agrupadas o apiladas por categoría.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series categóricas de barras. |
| `stacked` | `boolean` | `false` | Apila las barras por categoría en lugar de agruparlas en paralelo. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `xAxis` / `yAxis` | `CoChartAxisConfig \| null` | `null` | Configuración de ejes y formato de marcas Y. |
| `colors` | `readonly string[] \| null` | `null` | Paleta de colores alternativa. |
| `tooltip` | `boolean` | `true` | Activa tooltip flotante por barra. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Configuración de leyenda. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 4. `CoPieChart` (`co-pie-chart`)

Gráfico circular (pastel) y de dona (`[donut]="true"`) con porcentajes automáticos en la leyenda y valor total central.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Usa los puntos positivos de `series[0].data` como porciones. |
| `donut` | `boolean` | `false` | Convierte el pastel en dona con etiqueta y valor central. |
| `innerRadiusRatio` | `number` | `0.58` | Proporción del radio interno respecto al externo (acotada entre `0.2` y `0.85`). |
| `centerLabel` | `string` | `'Total'` | Subtítulo mostrado en el centro de la dona. |
| `centerValue` | `string \| number \| null` | `null` | Valor central explícito; si es `null`, muestra la suma automática de porciones. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `colors` | `readonly string[] \| null` | `null` | Paleta de colores por porción. |
| `tooltip` | `boolean` | `true` | Activa tooltip con porcentaje y valor. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'bottom' }` | Configuración de leyenda (por defecto debajo). |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 5. `CoHeatmapChart` (`co-heatmap-chart`)

Mapa de calor 2D con escala de opacidad normalizada (`0.15..1.0`) y celdas navegables con teclado.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `cells` | `readonly CoHeatmapCell[]` | `[]` | Celdas `{ x: string; y: string; value: number }`. |
| `baseColor` | `string` | `'var(--co-accent, #1652cc)'` | Color base cuya opacidad varía según la intensidad de `value`. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `tooltip` | `boolean` | `true` | Muestra fila, columna y valor al pasar/enfocar cada celda. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 6. `CoHistogramChart` (`co-histogram-chart`)

Histograma que agrupa observaciones numéricas crudas en intervalos (*bins*) de igual ancho.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `values` | `readonly number[]` | `[]` | Arreglo de observaciones numéricas finitas a distribuir. |
| `binCount` | `number` | `8` | Número de contenedores (acotado entre `2` y `24`). |
| `color` | `string` | `'var(--co-accent, #1652cc)'` | Color de relleno de las barras de frecuencia. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `tooltip` | `boolean` | `true` | Muestra rango del intervalo y frecuencia. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 7. `CoScatterChart` (`co-scatter-chart`)

Gráfico de dispersión XY multiserie con soporte numérico y `Temporal` en el eje X.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series con coordenadas `(x, y)` (soporta `number`, `Temporal.Instant` o `Temporal.PlainDate` en `x`). |
| `xAxis` / `yAxis` | `CoChartAxisConfig \| null` | `null` | Límites (`min`, `max`) y cantidad de marcas (`tickCount`) para ambos ejes. |
| `colors` | `readonly string[] \| null` | `null` | Paleta de colores alternativa. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `tooltip` | `boolean` | `true` | Muestra serie, `x` e `y` al enfocar o pasar por cada punto. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Configuración de leyenda. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 8. `CoGaugeChart` (`co-gauge-chart`)

Medidor semicircular accesible (`role="meter"`) con umbrales dinámicos de color.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Valor medido actual (acotado automáticamente entre `min` y `max`). |
| `min` | `number` | `0` | Límite inferior de la escala. |
| `max` | `number` | `100` | Límite superior de la escala. |
| `unit` | `string` | `'%'` | Sufijo mostrado junto al número central. |
| `thresholds` | `readonly CoGaugeThreshold[]` | `[]` | Lista de paradas `{ value: number; color: string }`; se aplica el último umbral con `value <= clampedValue`. |
| `color` | `string` | `'var(--co-accent, #1652cc)'` | Color base del arco cuando ningún umbral coincide. |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## 9. `CoSparkline` (`co-sparkline`)

Línea de tendencia compacta sin marco ideal para tarjetas KPI, celdas de tabla o paneles resumidos, con tooltip flotante interactivo por punto.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` | `readonly number[]` | `[]` | Secuencia numérica de tendencia. |
| `width` | `number` | `140` | Ancho lógico del `viewBox` SVG. |
| `height` | `number` | `36` | Alto lógico del `viewBox` SVG. |
| `color` | `string` | `'var(--co-accent, #1652cc)'` | Color de la línea, relleno suave y punto final. |
| `fill` | `boolean` | `true` | Rellena el área bajo la línea con opacidad `0.18`. |
| `showEndDot` | `boolean` | `true` | Resalta el último punto cuando no hay punto bajo hover/foco. |
| `ariaLabel` | `string` | `'Trend sparkline'` | Etiqueta accesible del SVG. |

---

## 10. `CoKpiCard` (`co-kpi-card`)

Tarjeta de indicador clave (KPI) con valor principal, insignia de variación direccional, sparkline integrado opcional y estados de carga/error.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `label` *(requerido)* | `string` | — | Nombre del KPI (y `aria-label` del `<article>`). |
| `value` | `string \| number` | `'—'` | Valor principal formateado. |
| `subtitle` | `string` | `''` | Texto aclaratorio inferior (ej. periodo de comparación). |
| `delta` | `string \| null` | `null` | Texto de variación mostrado en píldora (ej. `'+12.4%'`). |
| `trend` | `'up' \| 'down' \| 'neutral'` | `'neutral'` | Colorea la píldora `delta` (verde éxito en `'up'`, rojo error en `'down'`, neutro en `'neutral'`). |
| `sparklineData` | `readonly number[]` | `[]` | Serie numérica opcional renderizada mediante `<co-sparkline>`. |
| `sparklineColor` | `string` | `'var(--co-accent, #1652cc)'` | Color del sparkline incrustado. |
| `loading` | `boolean` | `false` | Activa estado de carga (`aria-busy="true"`). |
| `error` | `string \| null` | `null` | Muestra mensaje de error accesible (`role="alert"`). |

---

## 11. `CoDataTable<TRow>` (`co-data-table`)

Tabla analítica standalone ligera (sin dependencia de Angular Material) envuelta en `CoChartFrame`, con ordenamiento por columna (`aria-sort`), buscador cliente y paginación integrada.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `rows` | `readonly TRow[]` | `[]` | Filas de datos a mostrar. |
| `columns` | `readonly CoDataTableColumn<TRow>[]` | `[]` | Definición de columnas (`{ key, label, sortable?, align?, format? }`). |
| `title` / `subtitle` / `ariaLabel` | `string` | `''` | Encabezados y etiqueta accesible. |
| `searchable` | `boolean` | `true` | Muestra el campo de búsqueda instantánea en cliente. |
| `searchPlaceholder` | `string` | `'Filter rows…'` | Placeholder del cuadro de búsqueda. |
| `pageSize` | `number` | `10` | Cantidad de filas por página. |
| `loading` / `empty` | `boolean` | `false` | Estados de carga y vacío. |
| `error` | `string \| null` | `null` | Mensaje de error opcional. |

---

## Tipos compartidos y utilidades (`chart.types.ts`)

| Símbolo | Tipo / Firma | Qué hace |
| --- | --- | --- |
| `CoChartDatum` | `{ label?: string; x?: number \| string \| Temporal.Instant \| Temporal.PlainDate; y: number; color?: string; meta?: Record<string, unknown> }` | Punto individual de una serie. |
| `CoChartSeries` | `{ id?: string; name: string; data: readonly CoChartDatum[]; color?: string }` | Serie nombrada usada en Line, Area, Bar, Pie y Scatter. |
| `CoChartAxisConfig` | `{ label?: string; min?: number; max?: number; tickCount?: number; grid?: boolean; format?: (v) => string }` | Configuración de ejes cartesianos. |
| `CoChartTooltipItem` | `{ seriesName: string; label: string; value: number; color: string; x?: number \| string }` | Estructura del tooltip activo. |
| `CoChartLegendConfig` | `{ visible?: boolean; position?: 'top' \| 'bottom' }` | Configuración de visibilidad y posición de leyenda. |
| `CoChartLegendEntry` | `{ name: string; color: string }` | Entrada de leyenda renderizada por `CoChartFrame`. |
| `CoHeatmapCell` | `{ x: string; y: string; value: number }` | Celda de `CoHeatmapChart`. |
| `CoGaugeThreshold` | `{ value: number; color: string }` | Umbral de color para `CoGaugeChart`. |
| `CoDataTableColumn<TRow>` | `{ key: string; label: string; sortable?: boolean; align?: 'left' \| 'center' \| 'right'; format?: (v, row) => string }` | Columna de `CoDataTable`. |
| `DEFAULT_CO_CHART_COLORS` | `readonly string[]` | Paleta institucional de 6 colores basada en `--co-chart-color-1..6`. |
| `resolveChartColor(idx, seriesColor?, customColors?)` | `string` | Resuelve color con prioridad: serie → paleta personalizada → paleta por defecto. |
| `formatChartXValue(x, fallbackLabel?, index?)` | `string` | Formatea valores X incluyendo `Temporal.Instant` y `Temporal.PlainDate`. |
| `toNumericX(x, index)` | `number` | Convierte números o valores `Temporal` a coordenadas numéricas. |
| `downsampleLTTB(points, threshold)` | `readonly T[]` | Reduce series extensas preservando picos y valles visuales. |
| `computeNumericTicks(min, max, count?)` | `readonly number[]` | Genera marcas numéricas equiespaciadas para los ejes. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-chart-color-1` … `--co-chart-color-6` | Color CSS | Basados en `--co-accent` y paleta semántica | Paleta institucional adaptativa para claro/oscuro. |
| `--co-surface-layer-1` / `--co-surface-layer-2` | Color CSS | `#ffffff` / `#2f2f2b` | Fondos de tarjeta, estados vacíos y tooltip flotante. |
| `--co-border-subtle` / `--co-border-strong` | Color CSS | `#e2e6ea` / `#6c6c66` | Líneas de cuadrícula, bordes de tarjeta y tooltip. |
| `--co-text-primary` / `--co-text-secondary` | Color CSS | `#1d1d1b` / `#4a525a` | Títulos, valores KPI y etiquetas de ejes. |

---

## Ejemplo práctico completo

```ts
import { Component } from '@angular/core';
import {
  CoLineChart,
  CoBarChart,
  CoPieChart,
  CoGaugeChart,
  CoKpiCard,
  CoDataTable,
  type CoChartSeries,
  type CoDataTableColumn,
  type CoGaugeThreshold,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CoKpiCard, CoLineChart, CoBarChart, CoPieChart, CoGaugeChart, CoDataTable],
  template: `
    <div style="display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
      <co-kpi-card
        label="Solicitudes / min"
        [value]="12480"
        delta="+8.4%"
        trend="up"
        subtitle="Últimos 7 días"
        [sparklineData]="[9800, 10400, 11100, 10950, 11800, 12100, 12480]"
      />

      <co-gauge-chart
        title="Uso de CPU"
        subtitle="Clúster principal"
        [value]="76"
        [min]="0"
        [max]="100"
        unit="%"
        [thresholds]="cpuThresholds"
      />
    </div>

    <co-line-chart
      title="Tráfico diario (Temporal.PlainDate)"
      subtitle="LTTB automático hasta 240 puntos"
      [series]="trafficSeries"
      [yAxis]="{ min: 0, tickCount: 5, grid: true, format: formatRequests }"
      [maxPoints]="240"
    />

    <co-pie-chart
      title="Distribución por región"
      [series]="regionSeries"
      [donut]="true"
      centerLabel="Nodos"
    />

    <co-data-table
      title="Resumen de servicios"
      [columns]="tableColumns"
      [rows]="serviceRows"
      [pageSize]="5"
      [searchable]="true"
    />
  `,
})
export class AnalyticsDashboardComponent {
  readonly cpuThresholds: readonly CoGaugeThreshold[] = [
    { value: 0, color: 'var(--co-status-success)' },
    { value: 70, color: 'var(--co-status-warning)' },
    { value: 90, color: 'var(--co-status-error)' },
  ];

  // Serie temporal usando TC39 Temporal.PlainDate (sin Date)
  readonly trafficSeries: readonly CoChartSeries[] = [
    {
      name: 'API Pública',
      data: [
        { x: Temporal.PlainDate.from('2026-05-01'), y: 420 },
        { x: Temporal.PlainDate.from('2026-05-02'), y: 510 },
        { x: Temporal.PlainDate.from('2026-05-03'), y: 485 },
        { x: Temporal.PlainDate.from('2026-05-04'), y: 630 },
      ],
    },
  ];

  readonly regionSeries: readonly CoChartSeries[] = [
    {
      name: 'Regiones',
      data: [
        { label: 'LatAm', y: 48 },
        { label: 'Norteamérica', y: 34 },
        { label: 'Europa', y: 18 },
      ],
    },
  ];

  readonly tableColumns: readonly CoDataTableColumn<{ service: string; uptime: number }>[] = [
    { key: 'service', label: 'Servicio', sortable: true },
    {
      key: 'uptime',
      label: 'Disponibilidad',
      align: 'right',
      format: (v) => `${Number(v).toFixed(2)}%`,
    },
  ];

  readonly serviceRows = [
    { service: 'Auth Gateway', uptime: 99.98 },
    { service: 'Billing Engine', uptime: 99.91 },
    { service: 'Media Edge', uptime: 99.95 },
  ];

  formatRequests = (v: number | string): string => `${v} req/s`;
}
```
