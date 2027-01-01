> **Idioma:** [English](./bar-pie-charts.md) | **Español** · [README del paquete](../../README.es.md)

# Gráficas de barras y pastel (`CoBarChart` y `CoPieChart`)

```ts
import {
  CoBarChart,
  CoPieChart,
  type CoChartAxisConfig,
  type CoChartLegendConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';
```

## Descripción general

`CoBarChart` (`co-bar-chart`) y `CoPieChart` (`co-pie-chart`) son componentes SVG *standalone* y responsivos envueltos en `CoChartFrame`. Comparten el contrato estándar `CoChartSeries`, símbolos SVG enfocables por teclado (`tabindex="0"`, `role="graphics-symbol"`), *tooltips* flotantes, leyendas, estados de carga/vacío/error y temas claro/oscuro.

Utiliza:

- **`CoBarChart`** para comparar categorías discretas entre una o más series en modo agrupado (por defecto) o apilado acumulativo (`[stacked]="true"`).
- **`CoPieChart`** para mostrar proporciones de una sola serie como gráfica de pastel o dona (`[donut]="true"`) con métrica central personalizable.

> **Nota sobre detección de cambios, SSR y zoneless:** Ambos componentes son `standalone: true` con `ChangeDetectionStrategy.OnPush` y APIs basadas en señales (`input()`, `computed()`, `signal()`). Toda la geometría se calcula de forma pura en TypeScript sin lecturas del DOM durante el renderizado, por lo que son seguros en SSR y aplicaciones *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Selector | Punto de entrada | Descripción |
| --- | --- | --- | --- | --- |
| `CoBarChart` | Clase (`@Component`) | `co-bar-chart` | `@co-company/angular/components/charts` | Gráfica de barras multi-serie agrupada o apilada. |
| `CoPieChart` | Clase (`@Component`) | `co-pie-chart` | `@co-company/angular/components/charts` | Gráfica proporcional de pastel y dona (`[donut]="true"`). |

### Metadatos de componentes

| Propiedad | `CoBarChart` | `CoPieChart` |
| --- | --- | --- |
| Selector | `co-bar-chart` | `co-pie-chart` |
| Standalone | `true` | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` | `ChangeDetectionStrategy.OnPush` |
| Directivas de host | `CoColorDirective` (`inputs: ['color']`) | `CoColorDirective` (`inputs: ['color']`) |
| Enlaces de host | `'[attr.title]': 'null'` | `'[attr.title]': 'null'` |
| `viewBox` del SVG | `0 0 640 280` | `0 0 240 240` (`max-width: 240px`) |
| Posición de leyenda por defecto | `'top'` | `'bottom'` |

---

### Entradas de `CoBarChart`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Series a graficar. El orden de categorías proviene de las etiquetas únicas formateadas con `formatChartXValue`. |
| `stacked` | `boolean` | `false` | Cambia de barras agrupadas en paralelo a barras apiladas verticalmente. |
| `title` | `string` | `''` | Título pasado a `CoChartFrame`. |
| `subtitle` | `string` | `''` | Subtítulo pasado a `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; usa `title()` o `'Bar chart'` como respaldo. |
| `xAxis` | `CoChartAxisConfig \| null` | `null` | Declarada por consistencia entre gráficas. *(Actualmente no se aplica al diseño ni al formateo de categorías.)* |
| `yAxis` | `CoChartAxisConfig \| null` | `null` | Configura `min` (por defecto `0`), `max`, `tickCount` (por defecto `4`), `grid` (oculta solo si es `false`) y `format` en el eje Y. |
| `colors` | `readonly string[] \| null` | `null` | Paleta personalizada pasada a `resolveChartColor`. Cada barra respeta `datum.color ?? series.color`. |
| `tooltip` | `boolean` | `true` | Habilita o deshabilita el *tooltip* flotante. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'top' }` | Visibilidad y posición de la leyenda. |
| `loading` | `boolean` | `false` | Muestra el estado de carga. |
| `empty` | `boolean` | `false` | Fuerza el estado vacío. También es vacío automáticamente si todas las series tienen `data.length === 0`. |
| `error` | `string \| null` | `null` | Muestra el estado de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido aplicado como `--co-accent` local (`--co-chart-color-1`). |

> **Nota sobre acotamiento de valores:** `CoBarChart` aplica `Math.max(0, datum.y)` al calcular alturas y sumas apiladas, mientras que el *tooltip* y `aria-label` muestran el valor `datum.y` original.

---

### Entradas de `CoPieChart`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `series` | `readonly CoChartSeries[]` | `[]` | Usa únicamente la **primera** serie (`series()[0]`). Los valores no positivos (`y <= 0`) se excluyen. |
| `donut` | `boolean` | `false` | Renderiza el centro hueco con valor total/personalizado y etiqueta cuando es `true`. |
| `innerRadiusRatio` | `number` | `0.58` | Proporción entre radio interno y externo en modo dona (acotada a `[0.2, 0.85]`; radio externo `104`). |
| `centerLabel` | `string` | `'Total'` | Etiqueta secundaria bajo el valor central de la dona. |
| `centerValue` | `string \| number \| null` | `null` | Texto central personalizado; por defecto usa la suma redondeada a 2 decimales. |
| `title` | `string` | `''` | Título pasado a `CoChartFrame`. |
| `subtitle` | `string` | `''` | Subtítulo pasado a `CoChartFrame`. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible; usa `title()`, `'Donut chart'` (si `donut()` es `true`) o `'Pie chart'`. |
| `colors` | `readonly string[] \| null` | `null` | Paleta personalizada para porciones. `datum.color` tiene prioridad. |
| `tooltip` | `boolean` | `true` | Habilita o deshabilita el *tooltip* flotante. |
| `legend` | `CoChartLegendConfig` | `{ visible: true, position: 'bottom' }` | Visibilidad y posición. Las entradas incluyen el porcentaje redondeado (`"${label} (${percentage}%)"`). |
| `loading` | `boolean` | `false` | Muestra el estado de carga. |
| `empty` | `boolean` | `false` | Fuerza el estado vacío. También es vacío si falta `series()[0]`, no tiene datos o todos los valores son `<= 0`. |
| `error` | `string \| null` | `null` | Muestra el estado de error. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido aplicado como `--co-accent` local (`--co-chart-color-1`). |

> **Renderizado de círculo completo:** El ángulo de barrido de cada arco se limita a `[0.01, 359.99]` grados para que una única porción del 100 % se dibuje correctamente sin degenerar el trazo SVG.

### Salidas, métodos públicos y slots

Ni `CoBarChart` ni `CoPieChart` declaran salidas, métodos públicos ni slots `ng-content`.

### Propiedades CSS personalizadas

| Token | Por defecto (`tokens.css`) | Respaldo (CSS del componente) | Componente | Uso |
| --- | --- | --- | --- | --- |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | `CoBarChart` | Líneas horizontales discontinuas. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Ambos | Etiquetas de eje (`CoBarChart`) y etiqueta central de dona (`CoPieChart`). |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | `CoPieChart` | Valor central de dona (`20px`, peso `700`). |
| `--co-font-mono` | `'IBM Plex Mono', ui-monospace, ...` | `monospace` | Ambos | Marcas de eje y valor central de dona. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | `CoPieChart` | Contorno separador entre porciones (`1.5px`). |
| `--co-chart-color-1`..`6` | Ver `chart-core.es.md` | `#1652cc`, `#5b93ff`, … | Ambos | Colores por defecto de series/porciones. |

*(También aplican todos los tokens de `CoChartFrame`; consulta [chart-core.es.md](./chart-core.es.md#propiedades-css-personalizadas).)*

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — `CoBarChart` agrupado con formateo personalizado en eje Y

```ts
import { Component } from '@angular/core';
import {
  CoBarChart,
  type CoChartAxisConfig,
  type CoChartSeries,
} from '@co-company/angular/components/charts';

@Component({
  selector: 'app-quarterly-bar-demo',
  standalone: true,
  imports: [CoBarChart],
  template: `
    <co-bar-chart
      title="Ingresos trimestrales"
      subtitle="Miles de USD — real vs objetivo"
      [series]="series"
      [yAxis]="yAxis"
    />
  `,
})
export class QuarterlyBarDemoComponent {
  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Real',
      data: [
        { label: 'T1', y: 420 },
        { label: 'T2', y: 510 },
        { label: 'T3', y: 485 },
        { label: 'T4', y: 630 },
      ],
    },
    {
      name: 'Objetivo',
      data: [
        { label: 'T1', y: 400 },
        { label: 'T2', y: 480 },
        { label: 'T3', y: 500 },
        { label: 'T4', y: 600 },
      ],
    },
  ];

  readonly yAxis: CoChartAxisConfig = {
    min: 0,
    tickCount: 5,
    format: (v) => `$${v}k`,
  };
}
```

### 2. `CoBarChart` apilado con categorías `Temporal.PlainDate` y paleta personalizada

```ts
import { Component } from '@angular/core';
import { CoBarChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-stacked-deployments-demo',
  standalone: true,
  imports: [CoBarChart],
  template: `
    <co-bar-chart
      title="Despliegues por entorno"
      [series]="series"
      [stacked]="true"
      [colors]="['#15803d', '#0284c7', '#b45309']"
      [legend]="{ visible: true, position: 'bottom' }"
    />
  `,
})
export class StackedDeploymentsDemoComponent {
  private readonly startDate = Temporal.PlainDate.from('2026-12-27');

  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Producción',
      data: [4, 2, 6, 3, 5].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
    {
      name: 'Staging',
      data: [9, 7, 11, 8, 10].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
    {
      name: 'Vista previa',
      data: [14, 12, 18, 15, 16].map((y, d) => ({ x: this.startDate.add({ days: d }), y })),
    },
  ];
}
```

### 3. `CoPieChart` en modo dona con métrica central personalizada y colores por porción

```ts
import { Component } from '@angular/core';
import { CoPieChart, type CoChartSeries } from '@co-company/angular/components/charts';

@Component({
  selector: 'app-storage-donut-demo',
  standalone: true,
  imports: [CoPieChart],
  template: `
    <co-pie-chart
      title="Uso de almacenamiento de objetos"
      subtitle="Distribución por bucket"
      [series]="series"
      [donut]="true"
      [innerRadiusRatio]="0.62"
      centerValue="480 GB"
      centerLabel="Usado"
      color="#4f46e5"
    />
  `,
})
export class StorageDonutDemoComponent {
  readonly series: readonly CoChartSeries[] = [
    {
      name: 'Almacenamiento',
      data: [
        { label: 'Multimedia', y: 220 },
        { label: 'Respaldos', y: 145 },
        { label: 'Exportaciones', y: 75, color: '#0284c7' },
        { label: 'Registros', y: 40, color: '#b45309' },
      ],
    },
  ];
}
```
