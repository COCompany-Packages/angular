# `@co-company/angular/components/table`

Suite completa de tabla de datos standalone sobre **Angular Material Table** con soporte para paginación cliente/servidor, ordenamiento, selección múltiple, columnas dinámicas con componentes inyectados (`NgComponentOutlet`), menú de acciones por fila, celdas auxiliares (`CoButtonTable`, `CoToggleTable`, `CoConditionalTableCell`, `CoParallelCell`), persistencia de tamaño de página vía `CO_TABLE_PREFERENCES` y filtros en diálogo modal (`CoFilterTable` + `CoModalFilter`).

```ts
import {
  CoTable,
  CoButtonTable,
  CoToggleTable,
  CoConditionalTableCell,
  CoParallelCell,
  CoModalFilter,
  CoFilterTable,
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

### `CoButtonTable<T>` (`co-button-table`)
Botón stroked pensado para inyectarse dentro de una columna de componente (`ColumnTableComponent`). Detiene la propagación del clic para no disparar `rowClick`.

| Input | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `data` *(requerido)* | `DataButtonTable<T>` | — | `{ label?: string; icon?: MaterialIcon; disabled?: boolean; element: T; onClick: (element: T) => void }`. |

### `CoToggleTable<T>` (`co-toggle-table`)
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

## 3. Filtros modales: `CoFilterTable<T>` y `CoModalFilter`

### `CoFilterTable<T>` (`co-filter-table`)
Botón con icono `filter_list` que abre `CoModalFilter` en un diálogo de Angular Material y emite el resultado al aplicar o limpiar filtros.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `controls` *(input requerido)* | `readonly ModalFilterControl[]` | — | Definición declarativa de controles (`kind: 'input' \| 'select' \| 'checkbox' \| 'date'`). |
| `currentValues` *(input)* | `Readonly<Record<string, unknown>>` | `{}` | Valores actualmente activos para precargar el formulario al abrir el diálogo. |
| `title` *(input)* | `string` | `'Filters'` | Título del diálogo de filtros. |
| `label` *(input)* | `string` | `'Filter'` | Texto del botón disparador. |
| `filterChange` *(output)* | `FilterTableEvent<T>` | — | Emite `{ filters: T; cleared: boolean }` cuando el usuario pulsa **Apply** o **Clear**. |

### `CoModalFilter` (`co-modal-filter`)
Diálogo modal generado dinámicamente con `CoInput`, `CoSelect`, `CoCheckbox` y `CoDatePicker` (`@co-company/angular/forms`). Recibe `ModalFilterData` (`{ title?, controls, currentValues? }`) vía `MAT_DIALOG_DATA` y cierra devolviendo `FilterTableEvent | undefined`.

#### Variantes de `ModalFilterControl`

| `kind` | Propiedades base | Propiedades específicas | Qué hace |
| --- | --- | --- | --- |
| `'input'` | `key`, `label`, `initialValue?` | `inputType?: HTMLInputTypeAttributeText`, `placeholder?: string` | Renderiza `<co-input>`. |
| `'select'` | `key`, `label`, `initialValue?` | `options: readonly SelectOptionsData[]`, `multiple?: boolean` | Renderiza `<co-select>`. |
| `'checkbox'` | `key`, `label`, `initialValue?` | — | Renderiza `<co-checkbox>`. |
| `'date'` | `key`, `label`, `initialValue?` | `dateType?: PickerTypes` (`'date:single' \| 'date:range' \| 'time'`) | Renderiza `<co-date-picker>` basado en Temporal API. |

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
  CoToggleTable,
  CoFilterTable,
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
  imports: [CoTable, CoFilterTable],
  template: `
    <div style="display: flex; justify-content: flex-end; margin-bottom: 0.75rem;">
      <co-filter-table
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
          type: CoToggleTable,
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
