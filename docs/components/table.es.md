> **Idioma:** [English](./table.md) | **Español** · [README del paquete](../../README.es.md)

# Table (`@co-company/angular/components/table`)

```ts
import {
  CoTable,
  CoTableButton,
  CoTableToggle,
  CoConditionalTableCell,
  CoParallelCell,
  CoModalFilter,
  CoTableFilter,
  type DataButtonTable,
  type DataToggleTable,
  type ConditionalTableItem,
  type DataConditionalTableCell,
  type ModalFilterColumns,
  type FilterStorageMode,
  type ModalFilterControlBase,
  type ModalFilterControl,
  type ModalFilterData,
  type FilterTableEvent,
} from '@co-company/angular/components/table';
```

Suite standalone construida sobre **Angular Material Table** con soporte para paginación en cliente y servidor, ordenamiento, selección múltiple de filas, celdas dinámicas con componentes (`NgComponentOutlet`), menú de acciones por fila (`CoMenu`), componentes de celda auxiliar, persistencia del tamaño de página vía `CO_TABLE_PREFERENCES` y filtrado modal declarativo (`CoTableFilter` + `CoModalFilter`) con persistencia en Web Storage compatible con `Temporal`.

### Cuándo usarlo
- Conjuntos de datos tabulares que requieren ordenamiento, paginación (cliente o servidor), selección múltiple o menús de acciones contextuales (`more_vert`).
- Tablas cuyas columnas incrustan controles interactivos como botones de acción (`CoTableButton`), interruptores (`CoTableToggle`), componentes condicionales (`CoConditionalTableCell`) o celdas compuestas en línea (`CoParallelCell`).
- Vistas filtrables donde los criterios viven en un diálogo modal compacto (`CoTableFilter` + `CoModalFilter`) con memoria automática por instancia y persistencia opcional en `sessionStorage` o `localStorage`.

> Los tipos relacionados (`TableConfig`, `ColumnTable`, `ColumnTableCell`, `ColumnTableComponent`, `ComponentTable`, `ActionTable`, `ServerSideConfig`, `MaterialIcon`, `SelectOptionsData`, `HTMLInputTypeAttributeText`, `PickerTypes`, `TemporalRangeValue`) y el token `CO_TABLE_PREFERENCES` se importan desde `@co-company/angular`.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoTable` | `class` (Componente) | `@co-company/angular/components/table` | Componente principal de tabla de datos (`co-table`). |
| `CoTableButton` | `class` (Componente) | `@co-company/angular/components/table` | Celda con botón outline de acción (`co-table-button`). |
| `CoTableToggle` | `class` (Componente) | `@co-company/angular/components/table` | Celda con interruptor deslizante (`co-table-toggle`). |
| `CoConditionalTableCell` | `class` (Componente) | `@co-company/angular/components/table` | Celda con componente dinámico condicional (`co-conditional-table-cell`). |
| `CoParallelCell` | `class` (Componente) | `@co-company/angular/components/table` | Celda en línea que combina componentes opcionales antes/después de un texto (`co-parallel-cell`). |
| `CoModalFilter` | `class` (Componente) | `@co-company/angular/components/table` | Componente de diálogo modal de filtros (`co-modal-filter`). |
| `CoTableFilter` | `class` (Componente) | `@co-company/angular/components/table` | Botón disparador que abre `CoModalFilter` y recuerda valores aplicados (`co-table-filter`). |
| `DataButtonTable<T>` | `interface` | `@co-company/angular/components/table` | Carga de datos para `CoTableButton`. |
| `DataToggleTable<T>` | `interface` | `@co-company/angular/components/table` | Carga de datos para `CoTableToggle`. |
| `ConditionalTableItem<T>` | `interface` | `@co-company/angular/components/table` | Par predicado + componente para `CoConditionalTableCell`. |
| `DataConditionalTableCell<T>` | `interface` | `@co-company/angular/components/table` | Carga de datos para `CoConditionalTableCell`. |
| `ModalFilterColumns` | `type` | `@co-company/angular/components/table` | Opción de columnas del grid `'auto' \| 1 \| 2` para `CoModalFilter`. |
| `FilterStorageMode` | `type` | `@co-company/angular/components/table` | Backend de Web Storage `'session' \| 'local'` para `CoTableFilter`. |
| `ModalFilterControlBase` | `interface` | `@co-company/angular/components/table` | Campos compartidos por toda definición de control de filtro modal. |
| `ModalFilterControl` | `type` | `@co-company/angular/components/table` | Unión discriminada de controles (`'input' \| 'select' \| 'checkbox' \| 'date'`). |
| `ModalFilterData` | `interface` | `@co-company/angular/components/table` | Payload `MAT_DIALOG_DATA` pasado a `CoModalFilter`. |
| `FilterTableEvent<T>` | `interface` | `@co-company/angular/components/table` | Evento emitido al aplicar o limpiar en `CoTableFilter` / `CoModalFilter`. |

---

### `CoTable<T extends object = Record<string, unknown>>`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-table` |
| Standalone | `true` |
| Detección de cambios | Default (no configura `OnPush` explícitamente) |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Slots `ng-content` proyectados | Ninguno |
| Tokens DI opcionales | `CO_TABLE_PREFERENCES` (`@co-company/angular`) para persistir tamaño de página |
| Importaciones internas | `NgComponentOutlet`, `MatTableModule`, `MatPaginatorModule`, `MatSortModule`, `MatCheckboxModule`, `CoMenu`, `CoProgressBar` |

#### Inputs y Outputs

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `config` | `input.required()` | `TableConfig<T>` | — | Configuración principal (datos, columnas, acciones, paginación, modo servidor, selección y etiquetas). |
| `displayedColumns` | `input()` | `readonly string[]` | `[]` | Orden explícito opcional de claves de columna. Si está vacío, se infiere de `config().columns` o de `Object.keys(config().data[0])`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS personalizado aplicado como variables `--co-*` en el elemento host. |
| `rowClick` | `output()` | `OutputEmitterRef<T>` | — | Emite la fila pulsada cuando `config().rowClickable` es `true`. |
| `pageChange` | `output()` | `OutputEmitterRef<PageEvent>` | — | Emite `PageEvent` al cambiar de página o tamaño y llama a `CO_TABLE_PREFERENCES.setPageSize(event.pageSize)` si está provisto. |
| `sortChange` | `output()` | `OutputEmitterRef<Sort>` | — | Emite `Sort` al pulsar una cabecera ordenable. |
| `selectionChange` | `output()` | `OutputEmitterRef<T[]>` | — | Emite una copia superficial de las filas seleccionadas en cada cambio de checkboxes. |

#### Propiedades públicas

| Nombre | Tipo | Valor inicial | Descripción |
| --- | --- | --- | --- |
| `dataSource` | `MatTableDataSource<T>` | `new MatTableDataSource<T>([])` | Origen de datos subyacente de Angular Material. |
| `selection` | `SelectionModel<T>` | `new SelectionModel<T>(true, [])` | Modelo de selección múltiple CDK para lectura o limpieza programática (`selection.clear()`). |

#### Propiedades consumidas de `TableConfig<T>` (desde `@co-company/angular`)

| Propiedad | Tipo | Por defecto en `CoTable` | Comportamiento |
| --- | --- | --- | --- |
| `data` | `readonly T[]` | *(requerido)* | Filas renderizadas en la tabla (copiadas a `dataSource.data`). |
| `columns` | `ColumnTable<T>` | Inferido de `data[0]` | Mapa de columnas: texto (`ColumnTableCell<T>`) o componente dinámico (`ColumnTableComponent<T>`). |
| `actions` | `readonly ActionTable<T>[]` | `undefined` | Acciones por fila dentro de un `<co-menu>` final (`more_vert`, `align="end"`). Cada acción admite `name` / `icon` (estático o `(row) => ...`), `action(row)`, `disabled?(row)` y `hidden?(row)`. |
| `selectable` | `boolean` | `false` | Antepone la columna `__select` con checkboxes de selección individual y global. |
| `rowClickable` | `boolean` | `false` | Activa el cursor de puntero, efecto hover y emisión de `rowClick`. |
| `sizeOptions` | `readonly number[]` | `[10, 25, 50]` | Opciones del paginador. El paginador se renderiza si `sizeOptions` tiene elementos o si `server` está definido. |
| `pageSize` | `number` | `CO_TABLE_PREFERENCES?.getPageSize()` → `sizeOptions[0]` → `10` | Tamaño inicial de página. |
| `server` | `ServerSideConfig` | `undefined` | `{ totalItems: number; pageIndex?: number; loading?: boolean }`. Desactiva la vinculación del paginador cliente en `dataSource`, usa `totalItems` como longitud, enlaza `pageIndex ?? 0` y muestra `<co-progress-bar mode="indeterminate" size="sm">` cuando `loading` es `true`. |
| `sortedServer` | `boolean` | `false` | Cuando es `true`, no adjunta `MatSort` a `dataSource` para delegar el ordenamiento al servidor vía `(sortChange)`. |
| `tableMaxHeight` | `number` | `undefined` | Aplica `max-height` en píxeles al contenedor desplazable con cabecera fija (`sticky: true`). |
| `tableLayout` | `boolean` | `false` | Establece `table-layout: fixed` cuando es `true`; en caso contrario `auto`. |
| `messageNoData` | `string` | `'No data available'` | Texto mostrado en `*matNoDataRow` cuando no hay filas. |
| `ariaLabel` | `string` | `'Data table'` | Atributo `aria-label` del elemento `<table>`. |
| `actionsAriaLabel` | `string` | `'Row actions'` | `triggerAriaLabel` del `<co-menu>` de cada fila. |
| `selectAllAriaLabel` | `string` | `'Select all rows'` | `aria-label` del checkbox de seleccionar todo. |
| `selectRowAriaLabel` | `string` | `'Select row'` | `aria-label` de cada checkbox de fila. |

> **Nota:** `TableConfig<T>` en `@co-company/angular` también declara `messageLoading`, `footer`, `stickyLastRow`, `trackBy` y `visibleRows`. La plantilla actual de `CoTable` no consume esas cinco propiedades opcionales.

---

### Componentes de celda auxiliar

Los cuatro componentes auxiliares son standalone, usan detección de cambios por defecto, no definen slots `ng-content` y adjuntan `CoColorDirective` (exponiendo `[color]`).

#### `CoTableButton<T = unknown>` (`co-table-button`)

Renderiza un `<co-button>` pequeño de variante `outline` (`iconOnly` cuando hay `icon` sin `label`). Ejecuta `event.stopPropagation()` antes de `onClick` para no disparar `rowClick`.

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataButtonTable<T>` | — | Configuración del botón y elemento de fila. |
| `color` | `hostDirective` | `string \| null` | `null` | Sobrescritura CSS de color por botón. |

`DataButtonTable<T>`:

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | No | Texto del botón y respaldo para `ariaLabel`. |
| `icon` | `MaterialIcon` | No | Icono Material opcional. |
| `disabled` | `boolean` | No | Deshabilita el botón (`false` por defecto). |
| `element` | `T` | Sí | Objeto de fila pasado a `onClick`. |
| `onClick` | `(element: T) => void` | Sí | Callback de clic. |

#### `CoTableToggle<T = unknown>` (`co-table-toggle`)

Renderiza un `<mat-slide-toggle>` que detiene la propagación del clic (`$event.stopPropagation()`) para no emitir `rowClick`.

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataToggleTable<T>` | — | Estado, etiqueta accesible y manejador de cambio. |
| `color` | `hostDirective` | `string \| null` | `null` | Sobrescritura CSS de color. |

`DataToggleTable<T>`:

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `checked` | `boolean` | Sí | Estado actual del interruptor. |
| `disabled` | `boolean` | No | Deshabilita el interruptor (`false` por defecto). |
| `ariaLabel` | `string` | No | Etiqueta accesible (por defecto `'Toggle state'`). |
| `element` | `T` | Sí | Objeto de fila pasado a `onChange`. |
| `onChange` | `(checked: boolean, element: T) => void` | Sí | Callback invocado al cambiar de estado. |

#### `CoConditionalTableCell<T = unknown>` (`co-conditional-table-cell`)

Renderiza mediante `*ngComponentOutlet` el primer componente en `items` cuya función `condition(element)` devuelva `true`. Si ninguno coincide, no renderiza contenido.

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataConditionalTableCell<T>` | — | Fila y lista ordenada de pares condición/componente. |
| `color` | `hostDirective` | `string \| null` | `null` | Sobrescritura CSS de color en el host. |

`ConditionalTableItem<T>`:

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `condition` | `(element: T) => boolean` | Sí | Predicado evaluado sobre `element`. |
| `component` | `ComponentTable<T>` | Sí | `{ type: Type<unknown>; inputs: (element: T) => Record<string, unknown> }`. |

`DataConditionalTableCell<T>`:

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `element` | `T` | Sí | Fila pasada a los predicados y a `inputs`. |
| `items` | `readonly ConditionalTableItem<T>[]` | Sí | Lista ordenada de definiciones condicionales. |

#### `CoParallelCell<T = unknown>` (`co-parallel-cell`)

Contenedor inline flex (`gap: var(--co-space-2, 0.5rem)`) que combina un componente inicial opcional, una etiqueta central y un componente final opcional.

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Texto central. |
| `element` | `input()` | `T` | `undefined` | Fila pasada a `initComponent.inputs` y `lastComponent.inputs`. |
| `initComponent` | `input()` | `ComponentTable<T> \| null` | `null` | Componente renderizado antes de `label`. |
| `lastComponent` | `input()` | `ComponentTable<T> \| null` | `null` | Componente renderizado después de `label`. |
| `color` | `hostDirective` | `string \| null` | `null` | Sobrescritura CSS de color en el host. |

---

### Filtrado modal: `CoTableFilter<T>` y `CoModalFilter`

#### Tipos e interfaces

`ModalFilterColumns`: `'auto' | 1 | 2` — `'auto'` usa 2 columnas cuando `controls.length >= 3` y 1 en caso contrario (colapsando a 1 columna en `@media (max-width: 560px)`).

`FilterStorageMode`: `'session' | 'local'` — selecciona `window.sessionStorage` o `window.localStorage`.

`ModalFilterControlBase`:

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `key` | `string` | Sí | Clave del control dentro del objeto `filters` emitido. |
| `label` | `string` | Sí | Etiqueta visible del control. |
| `initialValue` | `unknown` | No | Valor inicial cuando ni `currentValues[key]` ni `ignoreInitialValues` lo sobrescriben. |
| `colSpan` | `1 \| 2` | No | Ancho en columnas dentro del grid de 2 columnas. |

`ModalFilterControl` (unión discriminada que extiende `ModalFilterControlBase`):

| `kind` | Propiedades adicionales | Componente renderizado |
| --- | --- | --- |
| `'input'` | `inputType?: HTMLInputTypeAttributeText`, `placeholder?: string` | `<co-input>` (`@co-company/angular/forms`) |
| `'select'` | `options: readonly SelectOptionsData[]`, `multiple?: boolean` | `<co-select>` (`@co-company/angular/forms`) |
| `'checkbox'` | — | `<co-checkbox>` dentro de un bloque con borde alineado al grid |
| `'date'` | `dateType?: PickerTypes` (`'date:single' \| 'date:range' \| 'time'`) | `<co-date-picker>` (basado en TC39 `Temporal`) |

`ModalFilterData` (`MAT_DIALOG_DATA` para `CoModalFilter`):

| Campo | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | `'Filters'` | Título del encabezado del diálogo. |
| `controls` | `readonly ModalFilterControl[]` | Sí | — | Definición declarativa de controles. |
| `currentValues` | `Readonly<Record<string, unknown>>` | No | `undefined` | Valores precargados. |
| `ignoreInitialValues` | `boolean` | No | `false` | Omite `ctrl.initialValue` (se activa automáticamente tras pulsar **Clear**). |
| `columns` | `ModalFilterColumns` | No | `'auto'` | Distribución de columnas del grid. |
| `clearLabel` | `string` | No | `'Clear'` | Etiqueta del botón limpiar. |
| `cancelLabel` | `string` | No | `'Cancel'` | Etiqueta del botón cancelar y `ariaLabel` del botón cerrar. |
| `applyLabel` | `string` | No | `'Apply'` | Etiqueta del botón aplicar. |
| `color` | `string \| null` | No | `null` | Color de acento aplicado mediante `applyColorVarsToElement`. |

`FilterTableEvent<T = Record<string, unknown>>`:

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `filters` | `T` | Valores del formulario al aplicar, o `{}` al limpiar. |
| `cleared` | `boolean` | `true` cuando se limpia mediante el botón Clear o `reset()`; `false` al aplicar. |

#### `CoModalFilter` (`co-modal-filter`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-modal-filter` |
| Standalone | `true` |
| Detección de cambios | Default |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Providers | `{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } }` |
| Slots `ng-content` proyectados | Ninguno |
| Propiedades públicas | `dialogRef: MatDialogRef<CoModalFilter, FilterTableEvent \| undefined>`, `data: ModalFilterData` |

Al pulsar **Cerrar** (`×`) o **Cancel**, se cierra con `undefined`. **Clear** (deshabilitado cuando `activeCount() === 0`) reinicia el formulario y cierra con `{ filters: {}, cleared: true }`. **Apply** envía el formulario y cierra con `{ filters: form.getRawValue(), cleared: false }`.

#### `CoTableFilter<T = Record<string, unknown>>` (`co-table-filter`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-table-filter` |
| Standalone | `true` |
| Detección de cambios | Default |
| Host Directives | `CoColorDirective` (expone `[color]`; se reenvía a `CoModalFilter`) |
| Slots `ng-content` proyectados | Ninguno |
| Configuración de diálogo | `maxWidth: '94vw'`, `panelClass: ['co-filter-dialog']` |

| Nombre | Tipo de miembro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `controls` | `input.required()` | `readonly ModalFilterControl[]` | — | Definiciones declarativas de filtros. |
| `currentValues` | `input()` | `Readonly<Record<string, unknown>> \| undefined` | `undefined` | Valores externos opcionales; actualiza la memoria interna cuando cambia la referencia. |
| `title` | `input()` | `string` | `'Filters'` | Título del diálogo modal. |
| `label` | `input()` | `string` | `'Filter'` | Texto del botón disparador. |
| `columns` | `input()` | `ModalFilterColumns` | `'auto'` | Número de columnas del grid del modal. |
| `clearLabel` | `input()` | `string` | `'Clear'` | Etiqueta del botón limpiar. |
| `cancelLabel` | `input()` | `string` | `'Cancel'` | Etiqueta del botón cancelar. |
| `applyLabel` | `input()` | `string` | `'Apply'` | Etiqueta del botón aplicar. |
| `showActiveCount` | `input()` | `boolean` | `true` | Muestra un badge informativo con la cantidad de filtros activos cuando `activeCount() > 0`. |
| `storageKey` | `input()` | `string \| null` | `null` | Clave única de Web Storage para persistencia SSR-safe entre recargas/rutas (`Temporal.PlainDateTime` y `TemporalRangeValue` se serializan con `.toString()` y se restauran con `Temporal.PlainDateTime.from()`). |
| `storage` | `input()` | `FilterStorageMode` | `'session'` | Backend de almacenamiento cuando `storageKey` está definido. |
| `emitOnRestore` | `input()` | `boolean` | `false` | Si es `true`, emite `filterChange` automáticamente al inicializar en navegador cuando se restauran filtros activos. |
| `color` | `hostDirective` | `string \| null` | `null` | Color de acento para el botón disparador y el diálogo `CoModalFilter`. |
| `filterChange` | `output()` | `OutputEmitterRef<FilterTableEvent<T>>` | — | Se emite al pulsar Apply o Clear, en `reset(true)` o al restaurar con `emitOnRestore() === true`. |

Señales y métodos públicos de `CoTableFilter`:

| Miembro | Tipo / Firma | Descripción |
| --- | --- | --- |
| `values` | `Signal<Readonly<Record<string, unknown>>>` | Valores actuales recordados (`savedValues() ?? currentValues() ?? {}`). |
| `activeCount` | `Signal<number>` | Cantidad de filtros activos (no vacíos) en esta instancia. |
| `open()` | `() => void` | Abre `CoModalFilter` precargado con los valores recordados. |
| `reset(emit?)` | `(emit?: boolean) => void` | Limpia los filtros recordados y elimina la entrada persistida. Por defecto `emit = true`. |

---

### Propiedades CSS personalizadas (`--co-*`)

| Token | Respaldo / Valor en `tokens.css` | Propósito |
| --- | --- | --- |
| `--co-surface-layer-1` | `#ffffff` | Fondo del contenedor de tabla y del modal de filtros. |
| `--co-surface-layer-2` | `#f1f3f5` (respaldo cabecera `#1b1b19`) | Pie del modal, bloque de checkbox y respaldo de cabecera. |
| `--co-border-subtle` | `#deded9` | Bordes exteriores de la tabla, encabezado/pie del modal y bloques de checkbox. |
| `--co-table-header-bg` | `light-dark(#e9e9e5, #1b1b19)` | Fondo de la fila de cabecera fija. |
| `--co-table-divider` | `light-dark(rgba(29, 29, 27, 0.08), rgba(246, 246, 246, 0.07))` | Divisores entre filas y borde superior del paginador. |
| `--co-table-row-hover` | `light-dark(rgba(29, 29, 27, 0.035), rgba(246, 246, 246, 0.04))` | Fondo hover de filas clicables. |
| `--co-text-primary` | `#1d1d1b` | Texto principal del modal de filtros. |
| `--co-text-secondary` | `#ccccc7` | Color de texto en celdas de cabecera. |
| `--co-text-helper` | `#6b7280` | Color de texto del estado vacío (`*matNoDataRow`). |
| `--co-accent` | `#1652cc` | Tinte del icono de título y borde hover del checkbox en el modal. |
| `--co-radius-sm` / `--co-radius-md` / `--co-radius-lg` | `4px` / `6px` / `10px` | Radios de esquina para filas en hover, extremos de cabecera y contenedor. |
| `--co-space-1` / `--co-space-2` / `--co-space-3` / `--co-space-4` / `--co-space-5` | `0.25rem` / `0.5rem` / `0.75rem` / `1rem` / `1.5rem` | Escala de espaciado usada en la tabla, barra de progreso, celda paralela y modal. |
| `--co-font-sans` | `system-ui, sans-serif` | Tipografía del modal de filtros. |

> Importa `@co-company/angular/styles/tokens.css` para que `.co-filter-dialog .mat-mdc-dialog-surface` elimine el relleno predeterminado de Material Dialog y aplique borde, radio y sombra consistentes.

---

## Ejemplos

### 1. Tabla básica con celdas auxiliares y acciones por fila

```ts
import { Component, computed, signal } from '@angular/core';
import {
  CoTable,
  CoTableButton,
  CoTableToggle,
} from '@co-company/angular/components/table';
import type { TableConfig } from '@co-company/angular';

interface InvoiceRow {
  readonly id: string;
  readonly customer: string;
  readonly amountUsd: number;
  readonly issuedOn: Temporal.PlainDate;
  readonly paid: boolean;
}

@Component({
  selector: 'app-invoices-table',
  standalone: true,
  imports: [CoTable],
  template: `
    <co-table
      [config]="tableConfig()"
      (rowClick)="openInvoice($event)"
      (selectionChange)="selectedInvoices.set($event)"
    />
  `,
})
export class InvoicesTableComponent {
  readonly selectedInvoices = signal<InvoiceRow[]>([]);

  readonly rows = signal<readonly InvoiceRow[]>([
    {
      id: 'INV-2041',
      customer: 'Northwind Logistics',
      amountUsd: 1240,
      issuedOn: Temporal.PlainDate.from('2026-10-03'),
      paid: true,
    },
    {
      id: 'INV-2042',
      customer: 'Acme Studio',
      amountUsd: 680,
      issuedOn: Temporal.PlainDate.from('2026-10-14'),
      paid: false,
    },
  ]);

  readonly tableConfig = computed<TableConfig<InvoiceRow>>(() => ({
    data: this.rows(),
    selectable: true,
    rowClickable: true,
    sizeOptions: [5, 10, 25],
    tableMaxHeight: 420,
    ariaLabel: 'Facturas de clientes',
    messageNoData: 'No se encontraron facturas.',
    columns: {
      id: { header: 'ID', cell: (r) => r.id },
      customer: { header: 'Cliente', cell: (r) => r.customer },
      issuedOn: { header: 'Emisión', cell: (r) => r.issuedOn.toString() },
      amountUsd: { header: 'Importe', cell: (r) => `$${r.amountUsd.toFixed(2)}` },
      paid: {
        header: 'Pagada',
        component: {
          type: CoTableToggle,
          inputs: (row) => ({
            data: {
              checked: row.paid,
              ariaLabel: `Marcar ${row.id} como pagada`,
              element: row,
              onChange: (checked: boolean, item: InvoiceRow) =>
                this.setPaid(item.id, checked),
            },
          }),
        },
      },
      quickAction: {
        header: 'PDF',
        component: {
          type: CoTableButton,
          inputs: (row) => ({
            data: {
              icon: 'download',
              label: 'Descargar',
              element: row,
              onClick: (item: InvoiceRow) => console.info('Descargar PDF:', item.id),
            },
          }),
        },
      },
    },
    actions: [
      { name: 'Ver detalle', icon: 'visibility', action: (r) => this.openInvoice(r) },
      {
        name: 'Anular',
        icon: 'delete',
        disabled: (r) => r.paid,
        action: (r) => console.warn('Anular factura:', r.id),
      },
    ],
  }));

  setPaid(id: string, paid: boolean): void {
    this.rows.update((list) => list.map((r) => (r.id === id ? { ...r, paid } : r)));
  }

  openInvoice(row: InvoiceRow): void {
    console.info('Abriendo factura:', row.id);
  }
}
```

### 2. Paginación/ordenamiento en servidor y persistencia `CO_TABLE_PREFERENCES`

Configura `CO_TABLE_PREFERENCES` una vez al arrancar la aplicación para que cada `CoTable` recuerde el tamaño de página elegido por el usuario, y activa `server` + `sortedServer` para tablas conectadas a API.

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      tablePreferences: {
        getPageSize: () => {
          if (typeof localStorage === 'undefined') return undefined;
          const raw = Number(localStorage.getItem('co_table_page_size'));
          return Number.isFinite(raw) && raw > 0 ? raw : undefined;
        },
        setPageSize: (size) => {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('co_table_page_size', String(size));
          }
        },
      },
    }),
  ],
};
```

```ts
// audit-log.component.ts
import { Component, computed, signal } from '@angular/core';
import type { PageEvent } from '@angular/material/paginator';
import type { Sort } from '@angular/material/sort';
import { CoTable } from '@co-company/angular/components/table';
import type { TableConfig } from '@co-company/angular';

interface AuditEntry {
  readonly id: string;
  readonly actor: string;
  readonly event: string;
  readonly at: Temporal.Instant;
}

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CoTable],
  template: `
    <co-table
      [config]="config()"
      [displayedColumns]="['at', 'actor', 'event']"
      color="#0f766e"
      (pageChange)="onPageChange($event)"
      (sortChange)="onSortChange($event)"
    />
  `,
})
export class AuditLogComponent {
  readonly loading = signal(false);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(25);
  readonly totalItems = signal(412);
  readonly entries = signal<readonly AuditEntry[]>([]);

  readonly config = computed<TableConfig<AuditEntry>>(() => ({
    data: this.entries(),
    sizeOptions: [10, 25, 50, 100],
    pageSize: this.pageSize(),
    sortedServer: true,
    server: {
      totalItems: this.totalItems(),
      pageIndex: this.pageIndex(),
      loading: this.loading(),
    },
    columns: {
      at: { header: 'Marca de tiempo', cell: (e) => e.at.toString() },
      actor: { header: 'Usuario', cell: (e) => e.actor },
      event: { header: 'Evento', cell: (e) => e.event },
    },
  }));

  async onPageChange(event: PageEvent): Promise<void> {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    await this.fetchPage();
  }

  async onSortChange(sort: Sort): Promise<void> {
    this.pageIndex.set(0);
    console.info('Ordenamiento en servidor:', sort.active, sort.direction);
    await this.fetchPage();
  }

  private async fetchPage(): Promise<void> {
    this.loading.set(true);
    try {
      // Sustituye por tu llamada HttpClient que devuelva { items, total }
      this.entries.set([
        {
          id: 'evt-1',
          actor: 'valeria@co-company.example',
          event: 'roles.updated',
          at: Temporal.Now.instant(),
        },
      ]);
    } finally {
      this.loading.set(false);
    }
  }
}
```

### 3. Filtros modales persistidos (`CoTableFilter`) + celdas condicional y paralela

```ts
import { Component, signal } from '@angular/core';
import { CoBadge } from '@co-company/angular/components/ui';
import {
  CoConditionalTableCell,
  CoParallelCell,
  CoTable,
  CoTableFilter,
  type FilterTableEvent,
  type ModalFilterControl,
} from '@co-company/angular/components/table';
import type { TableConfig } from '@co-company/angular';

interface DeploymentRow {
  readonly service: string;
  readonly status: 'healthy' | 'degraded';
  readonly region: string;
}

@Component({
  selector: 'app-deployments-view',
  standalone: true,
  imports: [CoTable, CoTableFilter],
  template: `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
      <h2 style="margin: 0;">Despliegues</h2>
      <co-table-filter
        #filterBtn
        title="Filtrar despliegues"
        label="Filtros"
        clearLabel="Limpiar"
        cancelLabel="Cancelar"
        applyLabel="Aplicar"
        columns="auto"
        storageKey="co-deployments-filters-v1"
        storage="local"
        [emitOnRestore]="true"
        [controls]="filterControls"
        color="#6366f1"
        (filterChange)="onFilterChange($event)"
      />
    </div>

    <co-table [config]="config()" />
  `,
})
export class DeploymentsViewComponent {
  readonly filters = signal<Record<string, unknown>>({});

  readonly filterControls: readonly ModalFilterControl[] = [
    { kind: 'input', key: 'service', label: 'Servicio', placeholder: 'ej. billing-api', colSpan: 2 },
    {
      kind: 'select',
      key: 'region',
      label: 'Región',
      multiple: true,
      options: [
        { value: 'us-east-1', label: 'US East' },
        { value: 'eu-west-1', label: 'EU West' },
      ],
    },
    { kind: 'checkbox', key: 'onlyHealthy', label: 'Solo saludables', initialValue: false },
    { kind: 'date', key: 'window', label: 'Desplegado entre', dateType: 'date:range', colSpan: 2 },
  ];

  readonly config = signal<TableConfig<DeploymentRow>>({
    data: [
      { service: 'billing-api', status: 'healthy', region: 'us-east-1' },
      { service: 'media-worker', status: 'degraded', region: 'eu-west-1' },
    ],
    columns: {
      service: {
        header: 'Servicio',
        component: {
          type: CoParallelCell,
          inputs: (row) => ({
            label: row.service,
            element: row,
            lastComponent: {
              type: CoBadge,
              inputs: (r: DeploymentRow) => ({
                text: r.region,
                variant: 'neutral',
              }),
            },
          }),
        },
      },
      status: {
        header: 'Estado',
        component: {
          type: CoConditionalTableCell,
          inputs: (row) => ({
            data: {
              element: row,
              items: [
                {
                  condition: (r: DeploymentRow) => r.status === 'healthy',
                  component: {
                    type: CoBadge,
                    inputs: () => ({ text: 'Saludable', variant: 'success' }),
                  },
                },
                {
                  condition: (r: DeploymentRow) => r.status === 'degraded',
                  component: {
                    type: CoBadge,
                    inputs: () => ({ text: 'Degradado', variant: 'warning' }),
                  },
                },
              ],
            },
          }),
        },
      },
    },
  });

  onFilterChange(event: FilterTableEvent): void {
    this.filters.set(event.cleared ? {} : event.filters);
  }
}
```

### Notas de SSR y almacenamiento
- `CoTableFilter` protege cada lectura, escritura y borrado en Web Storage con `isPlatformBrowser(this.platformId)` y bloques `try/catch`, por lo que es seguro en SSR y en modos de privacidad restringidos.
- Al configurar `storageKey`, los valores `Temporal.PlainDateTime` y `date:range` (`TemporalRangeValue`) se serializan con `.toString()` y se restauran con `Temporal.PlainDateTime.from()`. Las cadenas inválidas se deserializan de forma segura a `null`.
- Tanto `CoTable` como `CoTableFilter` se adaptan automáticamente a temas claro/oscuro mediante los tokens `--co-table-*`, `--co-surface-*` y `--co-border-*`, y permiten sobrescribir el color de acento por instancia con `[color]`.
