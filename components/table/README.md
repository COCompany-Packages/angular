# `@co-company/angular/components/table`

Suite completa de tabla de datos standalone sobre **Angular Material Table** con soporte para paginación cliente/servidor, ordenamiento, selección múltiple, columnas dinámicas con componentes inyectados (`NgComponentOutlet`), menú de acciones por fila, celdas auxiliares (`CoTableButton`, `CoTableToggle`, `CoConditionalTableCell`, `CoParallelCell`), persistencia de tamaño de página vía `CO_TABLE_PREFERENCES` y filtros en diálogo modal (`CoTableFilter` + `CoModalFilter`).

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
  type ModalFilterControlBase,
  type ModalFilterControl,
  type ModalFilterData,
  type FilterTableEvent,
} from '@co-company/angular/components/table';
```

---

## 1. `CoTable<T>`

- **Selector:** `co-table`
- **Importación:** `@co-company/angular/components/table`
- **Standalone:** Sí
- **DI opcional:** `CO_TABLE_PREFERENCES` (`@co-company/angular`) para recordar y restaurar automáticamente el tamaño de página elegido por el usuario.

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `config` *(requerido)* | `TableConfig<T>` | — | Objeto principal de configuración (datos, columnas, acciones, paginación, modo servidor, selección y textos). |
| `displayedColumns` | `readonly string[]` | `[]` | Orden explícito opcional de claves de columnas de datos. Si está vacío, se infiere de `config.columns` o de las claves del primer elemento de `config.data`. |

### Propiedades de `TableConfig<T>` (importado desde `@co-company/angular`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` | `readonly T[]` | *(requerido)* | Filas a mostrar en la tabla. |
| `columns` | `ColumnTable<T>` | Inferido de `data[0]` | Mapa de definición de columnas: cada columna puede ser texto (`{ header, cell(row) }`) o componente (`{ header, component: { type, inputs(row) } }`). |
| `actions` | `readonly ActionTable<T>[]` | `undefined` | Lista de acciones renderizadas en el menú contextual (`more_vert`) al final de cada fila. Admite `name`, `icon`, `action`, `disabled?` y `hidden?`. |
| `selectable` | `boolean` | `false` | Agrega la columna de checkboxes `__select` con selección individual y global. |
| `rowClickable` | `boolean` | `false` | Habilita el cursor interactivo, resaltado hover y emisión de `rowClick` al pulsar una fila. |
| `sizeOptions` | `readonly number[]` | `[10, 25, 50]` | Opciones del paginador. El paginador se muestra si `sizeOptions` tiene elementos o si `server` está definido. |
| `pageSize` | `number` | `CO_TABLE_PREFERENCES` o `sizeOptions[0]` o `10` | Tamaño inicial de página. |
| `server` | `ServerSideConfig` (`{ totalItems: number; loading?: boolean }`) | `undefined` | Activa paginación controlada por servidor y muestra barra de progreso indeterminada cuando `loading` es `true`. |
| `sortedServer` | `boolean` | `false` | Desactiva el ordenamiento local de `MatTableDataSource` para delegarlo al servidor vía `(sortChange)`. |
| `tableMaxHeight` | `number` | `undefined` | Altura máxima en píxeles con desplazamiento vertical interno y cabecera fija (`sticky: true`). |
| `tableLayout` | `boolean` | `false` | Aplica `table-layout: fixed` cuando es `true`, o `'auto'` en caso contrario. |
| `messageNoData` | `string` | `'No data available'` | Texto mostrado en `*matNoDataRow` cuando `data` está vacío. |
| `ariaLabel` | `string` | `'Data table'` | Etiqueta `aria-label` del elemento `<table>`. |
| `actionsAriaLabel` | `string` | `'Row actions'` | Etiqueta `aria-label` del botón de menú de acciones por fila. |
| `selectAllAriaLabel` | `string` | `'Select all rows'` | Etiqueta `aria-label` del checkbox de seleccionar todas las filas. |
| `selectRowAriaLabel` | `string` | `'Select row'` | Etiqueta `aria-label` del checkbox de selección por fila. |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `rowClick` | `T` | — | Se emite al pulsar una fila cuando `config().rowClickable` es `true`. |
| `pageChange` | `PageEvent` | — | Se emite al cambiar de página o tamaño de página (además persiste el tamaño en `CO_TABLE_PREFERENCES`). |
| `sortChange` | `Sort` | — | Se emite al cambiar la columna o dirección de ordenamiento. |
| `selectionChange` | `T[]` | — | Se emite con la lista actualizada de filas seleccionadas cada vez que cambia la selección. |

### Propiedades públicas

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `dataSource` | `MatTableDataSource<T>` | Instancia vacía | Origen de datos subyacente de Angular Material Table. |
| `selection` | `SelectionModel<T>` | Multiselección vacía | Modelo de selección CDK para lectura o limpieza programática (`selection.clear()`). |

---

## 2. Componentes de celda auxiliar

### `CoTableButton<T>` (`co-table-button`)
Botón stroked pensado para inyectarse dentro de una columna de componente (`ColumnTableComponent`). Detiene la propagación del clic para no disparar `rowClick`.

| Input | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` *(requerido)* | `DataButtonTable<T>` | — | `{ label?: string; icon?: MaterialIcon; disabled?: boolean; element: T; onClick: (element: T) => void }`. |

### `CoTableToggle<T>` (`co-table-toggle`)
Interruptor `MatSlideToggle` para cambiar estados booleanos directamente en la fila sin activar `rowClick`.

| Input | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` *(requerido)* | `DataToggleTable<T>` | — | `{ checked: boolean; disabled?: boolean; ariaLabel?: string; element: T; onChange: (checked: boolean, element: T) => void }`. |

### `CoConditionalTableCell<T>` (`co-conditional-table-cell`)
Renderiza dinámicamente el primer componente cuya función `condition(element)` devuelva `true`.

| Input | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` *(requerido)* | `DataConditionalTableCell<T>` | — | `{ element: T; items: readonly ConditionalTableItem<T>[] }` donde cada ítem tiene `{ condition, component }`. |

### `CoParallelCell<T>` (`co-parallel-cell`)
Combina en línea un componente inicial opcional, una etiqueta de texto y un componente final opcional.

| Input | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Texto central de la celda. |
| `element` | `T` | `undefined` | Objeto de fila pasado a `initComponent.inputs` y `lastComponent.inputs`. |
| `initComponent` | `ComponentTable<T> \| null` | `null` | Componente renderizado antes de `label`. |
| `lastComponent` | `ComponentTable<T> \| null` | `null` | Componente renderizado después de `label`. |

---

## 3. Filtros modales: `CoTableFilter<T>` y `CoModalFilter`

### `CoTableFilter<T>` (`co-table-filter`)
Botón `CoButton` con icono `filter_list` que abre `CoModalFilter` en un diálogo compacto de Angular Material, **recuerda automáticamente el estado de los últimos filtros aplicados por instancia**, muestra opcionalmente un `<co-badge>` con el número de filtros activos (solo cuando hay al menos 1 activo) y soporta persistencia opcional en `sessionStorage` / `localStorage` (SSR-safe).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `controls` *(input requerido)* | `readonly ModalFilterControl[]` | — | Definición declarativa de controles (`kind: 'input' \| 'select' \| 'checkbox' \| 'date'`, con `colSpan?: 1 \| 2` opcional). |
| `currentValues` *(input)* | `Readonly<Record<string, unknown>> \| undefined` | `undefined` | Valores iniciales o controlados externamente. Si se omite, cada instancia mantiene su propio estado en memoria de forma aislada. |
| `title` *(input)* | `string` | `'Filters'` | Título del diálogo de filtros. |
| `label` *(input)* | `string` | `'Filter'` | Texto del botón disparador. |
| `columns` *(input)* | `'auto' \| 1 \| 2` | `'auto'` | Columnas del grid del modal (`'auto'` usa 2 columnas con ≥ 3 controles y 1 columna con ≤ 2, colapsando a 1 en pantallas estrechas). |
| `clearLabel` / `cancelLabel` / `applyLabel` *(inputs)* | `string` | `'Clear'` / `'Cancel'` / `'Apply'` | Etiquetas localizables para los botones del pie del modal. |
| `showActiveCount` *(input)* | `boolean` | `true` | Muestra un badge con la cantidad de filtros activos dentro del botón (oculto cuando es `0`). |
| `storageKey` *(input)* | `string \| null` | `null` | Clave única opcional por tabla para persistir los últimos filtros entre recargas/rutas (con soporte para `Temporal.PlainDateTime`). |
| `storage` *(input)* | `'session' \| 'local'` | `'session'` | Backend de Web Storage usado cuando `storageKey` está definido. |
| `emitOnRestore` *(input)* | `boolean` | `false` | Si es `true`, emite `filterChange` automáticamente al inicializar cuando se restauran filtros persistidos. |
| `filterChange` *(output)* | `FilterTableEvent<T>` | — | Emite `{ filters: T; cleared: boolean }` cuando el usuario pulsa **Apply** o **Clear**. |
| `values` / `activeCount` *(señales públicas)* | `Signal<...>` | — | Estado recordado actual y conteo de filtros activos de esa instancia. |
| `open()` / `reset(emit?)` *(métodos públicos)* | `() => void` | — | Abre el modal o limpia el estado guardado (y su entrada en Storage). |

### `CoModalFilter` (`co-modal-filter`)
Diálogo modal compacto con cabecera (icono, título, badge de filtros activos en vivo y botón cerrar), grilla responsiva de 1 o 2 columnas con `subscriptSizing: 'dynamic'`, controles `CoInput`, `CoSelect`, `CoCheckbox` (en tarjeta compacta alineada) y `CoDatePicker` (`@co-company/angular/forms`), y pie con **Clear** a la izquierda y **Cancel / Apply** a la derecha.

#### Variantes de `ModalFilterControl`

| `kind` | Propiedades base | Propiedades específicas | Qué hace |
| --- | --- | --- | --- |
| `'input'` | `key`, `label`, `initialValue?`, `colSpan?` | `inputType?: HTMLInputTypeAttributeText`, `placeholder?: string` | Renderiza `<co-input>`. |
| `'select'` | `key`, `label`, `initialValue?`, `colSpan?` | `options: readonly SelectOptionsData[]`, `multiple?: boolean` | Renderiza `<co-select>`. |
| `'checkbox'` | `key`, `label`, `initialValue?`, `colSpan?` | — | Renderiza `<co-checkbox>` dentro de un contenedor compacto alineado al grid. |
| `'date'` | `key`, `label`, `initialValue?`, `colSpan?` | `dateType?: PickerTypes` (`'date:single' \| 'date:range' \| 'time'`) | Renderiza `<co-date-picker>` basado en Temporal API. |

---

## Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | Color CSS | `#ffffff` | Fondo del contenedor de la tabla. |
| `--co-border-subtle` | Color CSS | `#deded9` | Borde exterior de la tabla. |
| `--co-table-header-bg` | Color CSS | `light-dark(#e9e9e5, #1b1b19)` | Fondo de la fila de cabecera fija. |
| `--co-table-divider` | Color CSS | `light-dark(rgba(29,29,27,0.08), rgba(246,246,246,0.07))` | Separadores entre filas y sobre el paginador. |
| `--co-table-row-hover` | Color CSS | `light-dark(rgba(29,29,27,0.035), rgba(246,246,246,0.04))` | Fondo hover de filas clicables. |
| `--co-radius-lg` / `--co-radius-md` | Longitud CSS | `10px` / `6px` | Radios de borde del contenedor y cabeceras. |

---

## Ejemplo práctico completo

```ts
import { Component, computed, signal } from '@angular/core';
import {
  CoTable,
  CoTableToggle,
  CoTableFilter,
  type FilterTableEvent,
  type ModalFilterControl,
} from '@co-company/angular/components/table';
import type { TableConfig } from '@co-company/angular';

interface UserRow {
  readonly id: string;
  readonly name: string;
  readonly role: 'admin' | 'editor' | 'viewer';
  readonly active: boolean;
  readonly createdOn: Temporal.PlainDate;
}

@Component({
  selector: 'app-users-directory',
  standalone: true,
  imports: [CoTable, CoTableFilter],
  template: `
    <div style="display: flex; justify-content: flex-end; margin-bottom: 0.75rem;">
      <co-table-filter
        title="Filtrar usuarios"
        label="Filtros"
        [controls]="filterControls"
        [currentValues]="activeFilters()"
        (filterChange)="onFiltersChange($event)"
      />
    </div>

    <co-table
      [config]="tableConfig()"
      (rowClick)="onRowSelected($event)"
      (selectionChange)="selectedRows.set($event)"
    />
  `,
})
export class UsersDirectoryComponent {
  readonly activeFilters = signal<Record<string, unknown>>({});
  readonly selectedRows = signal<UserRow[]>([]);

  readonly users = signal<readonly UserRow[]>([
    {
      id: 'u-1',
      name: 'Valeria Soto',
      role: 'admin',
      active: true,
      createdOn: Temporal.PlainDate.from('2026-01-18'),
    },
    {
      id: 'u-2',
      name: 'Diego Paredes',
      role: 'editor',
      active: false,
      createdOn: Temporal.PlainDate.from('2026-03-04'),
    },
  ]);

  readonly filterControls: readonly ModalFilterControl[] = [
    { kind: 'input', key: 'query', label: 'Nombre', placeholder: 'Buscar por nombre…' },
    {
      kind: 'select',
      key: 'role',
      label: 'Rol',
      options: [
        { value: 'admin', label: 'Administrador' },
        { value: 'editor', label: 'Editor' },
        { value: 'viewer', label: 'Lector' },
      ],
    },
    { kind: 'checkbox', key: 'onlyActive', label: 'Solo activos' },
    { kind: 'date', key: 'since', label: 'Desde fecha', dateType: 'date:single' },
  ];

  readonly tableConfig = computed<TableConfig<UserRow>>(() => ({
    data: this.users(),
    selectable: true,
    rowClickable: true,
    sizeOptions: [5, 10, 25],
    tableMaxHeight: 420,
    ariaLabel: 'Directorio de usuarios',
    messageNoData: 'No se encontraron usuarios con esos criterios.',
    columns: {
      name: { header: 'Nombre', cell: (u) => u.name },
      role: { header: 'Rol', cell: (u) => u.role.toUpperCase() },
      createdOn: { header: 'Alta', cell: (u) => u.createdOn.toString() },
      active: {
        header: 'Activo',
        component: {
          type: CoTableToggle,
          inputs: (row) => ({
            data: {
              checked: row.active,
              ariaLabel: `Cambiar estado de ${row.name}`,
              element: row,
              onChange: (checked: boolean, user: UserRow) => this.toggleActive(user.id, checked),
            },
          }),
        },
      },
    },
    actions: [
      {
        name: 'Ver detalle',
        icon: 'visibility',
        action: (u) => console.info('Detalle:', u.id),
      },
      {
        name: 'Eliminar',
        icon: 'delete',
        disabled: (u) => u.role === 'admin',
        action: (u) => console.warn('Eliminar:', u.id),
      },
    ],
  }));

  toggleActive(id: string, checked: boolean): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id ? { ...u, active: checked } : u)),
    );
  }

  onFiltersChange(ev: FilterTableEvent): void {
    this.activeFilters.set(ev.cleared ? {} : ev.filters);
  }

  onRowSelected(user: UserRow): void {
    console.info('Fila pulsada:', user.name);
  }
}
```
