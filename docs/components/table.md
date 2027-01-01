> **Language:** **English** | [Español](./table.es.md) · [Package README](../../README.md)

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

A standalone Angular Material Table suite providing client- and server-side pagination, sorting, multi-row selection, dynamic cell components (`NgComponentOutlet`), row action menus (`CoMenu`), helper cell components, page-size persistence via `CO_TABLE_PREFERENCES`, and declarative modal filtering (`CoTableFilter` + `CoModalFilter`) with `Temporal`-aware Web Storage persistence.

### When to use it
- Tabular datasets requiring sorting, pagination (client or server-driven), row selection, or contextual action menus (`more_vert`).
- Tables whose columns embed interactive controls such as action buttons (`CoTableButton`), slide toggles (`CoTableToggle`), conditional widgets (`CoConditionalTableCell`), or composite inline cells (`CoParallelCell`).
- Filterable views where filter criteria live in a compact modal dialog (`CoTableFilter` + `CoModalFilter`) with automatic per-instance state memory and optional `sessionStorage` / `localStorage` persistence.

> Related types (`TableConfig`, `ColumnTable`, `ColumnTableCell`, `ColumnTableComponent`, `ComponentTable`, `ActionTable`, `ServerSideConfig`, `MaterialIcon`, `SelectOptionsData`, `HTMLInputTypeAttributeText`, `PickerTypes`, `TemporalRangeValue`) and the `CO_TABLE_PREFERENCES` token are imported from `@co-company/angular`.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoTable` | `class` (Component) | `@co-company/angular/components/table` | Main standalone data table component (`co-table`). |
| `CoTableButton` | `class` (Component) | `@co-company/angular/components/table` | Outline action button cell component (`co-table-button`). |
| `CoTableToggle` | `class` (Component) | `@co-company/angular/components/table` | Slide toggle cell component (`co-table-toggle`). |
| `CoConditionalTableCell` | `class` (Component) | `@co-company/angular/components/table` | Conditional dynamic component cell (`co-conditional-table-cell`). |
| `CoParallelCell` | `class` (Component) | `@co-company/angular/components/table` | Inline composite cell combining optional leading/trailing components with a label (`co-parallel-cell`). |
| `CoModalFilter` | `class` (Component) | `@co-company/angular/components/table` | Material dialog filter form component (`co-modal-filter`). |
| `CoTableFilter` | `class` (Component) | `@co-company/angular/components/table` | Filter trigger button that opens `CoModalFilter` and remembers applied values (`co-table-filter`). |
| `DataButtonTable<T>` | `interface` | `@co-company/angular/components/table` | Data payload for `CoTableButton`. |
| `DataToggleTable<T>` | `interface` | `@co-company/angular/components/table` | Data payload for `CoTableToggle`. |
| `ConditionalTableItem<T>` | `interface` | `@co-company/angular/components/table` | Predicate + component mapping for `CoConditionalTableCell`. |
| `DataConditionalTableCell<T>` | `interface` | `@co-company/angular/components/table` | Data payload for `CoConditionalTableCell`. |
| `ModalFilterColumns` | `type` | `@co-company/angular/components/table` | `'auto' \| 1 \| 2` grid layout option for `CoModalFilter`. |
| `FilterStorageMode` | `type` | `@co-company/angular/components/table` | `'session' \| 'local'` Web Storage backend for `CoTableFilter`. |
| `ModalFilterControlBase` | `interface` | `@co-company/angular/components/table` | Shared fields for every modal filter control definition. |
| `ModalFilterControl` | `type` | `@co-company/angular/components/table` | Discriminated union of filter control definitions (`'input' \| 'select' \| 'checkbox' \| 'date'`). |
| `ModalFilterData` | `interface` | `@co-company/angular/components/table` | `MAT_DIALOG_DATA` payload passed to `CoModalFilter`. |
| `FilterTableEvent<T>` | `interface` | `@co-company/angular/components/table` | Event payload emitted on apply or clear in `CoTableFilter` / `CoModalFilter`. |

---

### `CoTable<T extends object = Record<string, unknown>>`

| Property | Value |
| --- | --- |
| Selector | `co-table` |
| Standalone | `true` |
| Change Detection | Default (not explicitly set to `OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected `ng-content` Slots | None |
| Optional DI Tokens | `CO_TABLE_PREFERENCES` (`@co-company/angular`) for page-size persistence |
| Internal Imports | `NgComponentOutlet`, `MatTableModule`, `MatPaginatorModule`, `MatSortModule`, `MatCheckboxModule`, `CoMenu`, `CoProgressBar` |

#### Inputs & Outputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `config` | `input.required()` | `TableConfig<T>` | — | Main table configuration (data, columns, actions, pagination, server mode, selection, and labels). |
| `displayedColumns` | `input()` | `readonly string[]` | `[]` | Explicit ordered list of data column keys. When empty, keys are inferred from `config().columns`, or from `Object.keys(config().data[0])` if `columns` is omitted. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Custom CSS color applied as `--co-*` variables on the host element. |
| `rowClick` | `output()` | `OutputEmitterRef<T>` | — | Emits the clicked row when `config().rowClickable` is `true`. |
| `pageChange` | `output()` | `OutputEmitterRef<PageEvent>` | — | Emits Angular Material `PageEvent` on page or page-size change and calls `CO_TABLE_PREFERENCES.setPageSize(event.pageSize)` when provided. |
| `sortChange` | `output()` | `OutputEmitterRef<Sort>` | — | Emits Angular Material `Sort` when a sortable column header is clicked. |
| `selectionChange` | `output()` | `OutputEmitterRef<T[]>` | — | Emits a shallow copy of selected rows whenever individual or master checkboxes change. |

#### Public Properties

| Name | Type | Initial Value | Description |
| --- | --- | --- | --- |
| `dataSource` | `MatTableDataSource<T>` | `new MatTableDataSource<T>([])` | Underlying Angular Material data source. |
| `selection` | `SelectionModel<T>` | `new SelectionModel<T>(true, [])` | CDK multi-selection model for reading or clearing selected rows (`selection.clear()`). |

#### Consumed `TableConfig<T>` Properties (from `@co-company/angular`)

| Property | Type | Default in `CoTable` | Behavior |
| --- | --- | --- | --- |
| `data` | `readonly T[]` | *(required)* | Rows rendered in the table (copied into `dataSource.data`). |
| `columns` | `ColumnTable<T>` | Inferred from `data[0]` | Map of column definitions: text (`ColumnTableCell<T>`) or dynamic component (`ColumnTableComponent<T>`). |
| `actions` | `readonly ActionTable<T>[]` | `undefined` | Row actions rendered inside a trailing `<co-menu>` (`more_vert`, `align="end"`). Each action supports `name` / `icon` (static or `(row) => ...`), `action(row)`, `disabled?(row)`, and `hidden?(row)`. |
| `selectable` | `boolean` | `false` | Prepends the `__select` checkbox column with select-all and per-row checkboxes. |
| `rowClickable` | `boolean` | `false` | Enables pointer cursor, hover styling, and `rowClick` emission. |
| `sizeOptions` | `readonly number[]` | `[10, 25, 50]` | Paginator page-size options. Paginator renders when `sizeOptions` is non-empty or `server` is set. |
| `pageSize` | `number` | `CO_TABLE_PREFERENCES?.getPageSize()` → `sizeOptions[0]` → `10` | Initial page size. |
| `server` | `ServerSideConfig` | `undefined` | `{ totalItems: number; pageIndex?: number; loading?: boolean }`. Disables client-side paginator binding on `dataSource`, uses `totalItems` as paginator length, binds `pageIndex ?? 0`, and displays an indeterminate `<co-progress-bar size="sm">` when `loading` is `true`. |
| `sortedServer` | `boolean` | `false` | When `true`, skips attaching `MatSort` to `dataSource` so sorting is handled via `(sortChange)`. |
| `tableMaxHeight` | `number` | `undefined` | Applies `max-height` in pixels to the scroll container with sticky header rows (`sticky: true`). |
| `tableLayout` | `boolean` | `false` | Sets `table-layout: fixed` when `true`, otherwise `auto`. |
| `messageNoData` | `string` | `'No data available'` | Empty-state text shown inside `*matNoDataRow`. |
| `ariaLabel` | `string` | `'Data table'` | `aria-label` on the `<table>` element. |
| `actionsAriaLabel` | `string` | `'Row actions'` | `triggerAriaLabel` on each row's `<co-menu>`. |
| `selectAllAriaLabel` | `string` | `'Select all rows'` | `aria-label` on the header select-all checkbox. |
| `selectRowAriaLabel` | `string` | `'Select row'` | `aria-label` on each row checkbox. |

> **Note:** `TableConfig<T>` in `@co-company/angular` also declares `messageLoading`, `footer`, `stickyLastRow`, `trackBy`, and `visibleRows`. The current `CoTable` template does not consume those five optional properties.

---

### Cell Helper Components

All four cell helpers are standalone, use default change detection, have no `ng-content` slots, and attach `CoColorDirective` (exposing `[color]`).

#### `CoTableButton<T = unknown>` (`co-table-button`)

Renders an outline, small `<co-button>` (`iconOnly` when `icon` is set without `label`). Calls `event.stopPropagation()` before invoking `onClick` so clicking the button never triggers `rowClick`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataButtonTable<T>` | — | Button configuration and row element. |
| `color` | `hostDirective` | `string \| null` | `null` | Per-button CSS color override. |

`DataButtonTable<T>`:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | No | Button text label and `ariaLabel` fallback. |
| `icon` | `MaterialIcon` | No | Optional Material icon. |
| `disabled` | `boolean` | No | Disables the button (`false` by default). |
| `element` | `T` | Yes | Row data passed to `onClick`. |
| `onClick` | `(element: T) => void` | Yes | Click callback. |

#### `CoTableToggle<T = unknown>` (`co-table-toggle`)

Renders a `<mat-slide-toggle>` that stops click propagation (`$event.stopPropagation()`) so toggling does not emit `rowClick`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataToggleTable<T>` | — | Toggle state, accessibility label, and change handler. |
| `color` | `hostDirective` | `string \| null` | `null` | Per-toggle CSS color override. |

`DataToggleTable<T>`:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | Yes | Current toggle state. |
| `disabled` | `boolean` | No | Disables the slide toggle (`false` by default). |
| `ariaLabel` | `string` | No | Accessible label (defaults to `'Toggle state'`). |
| `element` | `T` | Yes | Row data passed to `onChange`. |
| `onChange` | `(checked: boolean, element: T) => void` | Yes | Callback invoked on toggle change. |

#### `CoConditionalTableCell<T = unknown>` (`co-conditional-table-cell`)

Renders the first component in `items` whose `condition(element)` returns `true` using `*ngComponentOutlet`. Renders nothing if no predicate matches.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `input.required()` | `DataConditionalTableCell<T>` | — | Row element and ordered predicate-component pairs. |
| `color` | `hostDirective` | `string \| null` | `null` | Host CSS color override. |

`ConditionalTableItem<T>`:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `condition` | `(element: T) => boolean` | Yes | Predicate evaluated against `element`. |
| `component` | `ComponentTable<T>` | Yes | `{ type: Type<unknown>; inputs: (element: T) => Record<string, unknown> }`. |

`DataConditionalTableCell<T>`:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `element` | `T` | Yes | Row data passed to predicates and the matched component's `inputs`. |
| `items` | `readonly ConditionalTableItem<T>[]` | Yes | Ordered list of conditional component definitions. |

#### `CoParallelCell<T = unknown>` (`co-parallel-cell`)

Inline flex container (`gap: var(--co-space-2, 0.5rem)`) combining an optional leading component, a text label, and an optional trailing component.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Center text label. |
| `element` | `input()` | `T` | `undefined` | Row data passed to `initComponent.inputs` and `lastComponent.inputs`. |
| `initComponent` | `input()` | `ComponentTable<T> \| null` | `null` | Component rendered before `label`. |
| `lastComponent` | `input()` | `ComponentTable<T> \| null` | `null` | Component rendered after `label`. |
| `color` | `hostDirective` | `string \| null` | `null` | Host CSS color override. |

---

### Modal Filtering: `CoTableFilter<T>` & `CoModalFilter`

#### Types & Interfaces

`ModalFilterColumns`: `'auto' | 1 | 2` — `'auto'` selects 2 columns when `controls.length >= 3`, otherwise 1 (collapsing to 1 column at `@media (max-width: 560px)`).

`FilterStorageMode`: `'session' | 'local'` — selects `window.sessionStorage` or `window.localStorage`.

`ModalFilterControlBase`:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Form control key in the emitted `filters` object. |
| `label` | `string` | Yes | Input / select / checkbox / date-picker label. |
| `initialValue` | `unknown` | No | Default value applied when neither `currentValues[key]` nor `ignoreInitialValues` overrides it. |
| `colSpan` | `1 \| 2` | No | Optional column span inside a 2-column modal grid. |

`ModalFilterControl` (discriminated union extending `ModalFilterControlBase`):

| `kind` | Additional Fields | Rendered Component |
| --- | --- | --- |
| `'input'` | `inputType?: HTMLInputTypeAttributeText`, `placeholder?: string` | `<co-input>` (`@co-company/angular/forms`) |
| `'select'` | `options: readonly SelectOptionsData[]`, `multiple?: boolean` | `<co-select>` (`@co-company/angular/forms`) |
| `'checkbox'` | — | `<co-checkbox>` inside a bordered tile aligned to the grid |
| `'date'` | `dateType?: PickerTypes` (`'date:single' \| 'date:range' \| 'time'`) | `<co-date-picker>` (TC39 `Temporal`-based) |

`ModalFilterData` (`MAT_DIALOG_DATA` for `CoModalFilter`):

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | `'Filters'` | Dialog header title. |
| `controls` | `readonly ModalFilterControl[]` | Yes | — | Declarative filter controls. |
| `currentValues` | `Readonly<Record<string, unknown>>` | No | `undefined` | Preloaded filter values. |
| `ignoreInitialValues` | `boolean` | No | `false` | Skips `ctrl.initialValue` fallbacks (set automatically after clicking Clear). |
| `columns` | `ModalFilterColumns` | No | `'auto'` | Modal grid column count. |
| `clearLabel` | `string` | No | `'Clear'` | Clear button label. |
| `cancelLabel` | `string` | No | `'Cancel'` | Cancel button label and close button `ariaLabel`. |
| `applyLabel` | `string` | No | `'Apply'` | Submit/apply button label. |
| `color` | `string \| null` | No | `null` | Accent color applied to the dialog host via `applyColorVarsToElement`. |

`FilterTableEvent<T = Record<string, unknown>>`:

| Field | Type | Description |
| --- | --- | --- |
| `filters` | `T` | Form values on apply, or `{}` on clear. |
| `cleared` | `boolean` | `true` when cleared via the Clear button or `reset()`, `false` when applied. |

#### `CoModalFilter` (`co-modal-filter`)

| Property | Value |
| --- | --- |
| Selector | `co-modal-filter` |
| Standalone | `true` |
| Change Detection | Default |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Providers | `{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } }` |
| Projected `ng-content` Slots | None |
| Public Properties | `dialogRef: MatDialogRef<CoModalFilter, FilterTableEvent \| undefined>`, `data: ModalFilterData` |

Clicking **Close** (`×`) or **Cancel** closes with `undefined`. **Clear** (disabled while `activeCount() === 0`) resets the form and closes with `{ filters: {}, cleared: true }`. **Apply** submits and closes with `{ filters: form.getRawValue(), cleared: false }`.

#### `CoTableFilter<T = Record<string, unknown>>` (`co-table-filter`)

| Property | Value |
| --- | --- |
| Selector | `co-table-filter` |
| Standalone | `true` |
| Change Detection | Default |
| Host Directives | `CoColorDirective` (exposes `[color]` input; forwarded to `CoModalFilter`) |
| Projected `ng-content` Slots | None |
| Dialog Panel Config | `maxWidth: '94vw'`, `panelClass: ['co-filter-dialog']` |

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `controls` | `input.required()` | `readonly ModalFilterControl[]` | — | Declarative filter definitions. |
| `currentValues` | `input()` | `Readonly<Record<string, unknown>> \| undefined` | `undefined` | Optional external values; updates internal memory whenever a new reference is passed. |
| `title` | `input()` | `string` | `'Filters'` | Dialog header title. |
| `label` | `input()` | `string` | `'Filter'` | Trigger button label. |
| `columns` | `input()` | `ModalFilterColumns` | `'auto'` | Modal grid column count. |
| `clearLabel` | `input()` | `string` | `'Clear'` | Clear button label inside the modal. |
| `cancelLabel` | `input()` | `string` | `'Cancel'` | Cancel button label inside the modal. |
| `applyLabel` | `input()` | `string` | `'Apply'` | Apply button label inside the modal. |
| `showActiveCount` | `input()` | `boolean` | `true` | Shows an info badge with active filter count on the trigger button when `activeCount() > 0`. |
| `storageKey` | `input()` | `string \| null` | `null` | Unique Web Storage key for SSR-safe persistence across reloads/routes (`Temporal.PlainDateTime` and `TemporalRangeValue` are serialized via `.toString()` and restored via `Temporal.PlainDateTime.from()`). |
| `storage` | `input()` | `FilterStorageMode` | `'session'` | Storage backend used when `storageKey` is set. |
| `emitOnRestore` | `input()` | `boolean` | `false` | When `true`, automatically emits `filterChange` once on browser initialization if active persisted filters are restored. |
| `color` | `hostDirective` | `string \| null` | `null` | Accent color for both the trigger button and the opened `CoModalFilter` dialog. |
| `filterChange` | `output()` | `OutputEmitterRef<FilterTableEvent<T>>` | — | Emitted when the user clicks Apply or Clear, on `reset(true)`, or on restore when `emitOnRestore()` is `true`. |

Public Signals & Methods on `CoTableFilter`:

| Member | Type / Signature | Description |
| --- | --- | --- |
| `values` | `Signal<Readonly<Record<string, unknown>>>` | Current remembered filter values (`savedValues() ?? currentValues() ?? {}`). |
| `activeCount` | `Signal<number>` | Number of active (non-empty) filters currently held by this instance. |
| `open()` | `() => void` | Opens `CoModalFilter` preloaded with this instance's remembered values. |
| `reset(emit?)` | `(emit?: boolean) => void` | Clears remembered filters and removes the persisted storage entry. Defaults to `emit = true`. |

---

### CSS Custom Properties (`--co-*`)

| Token | Fallback / `tokens.css` Default | Purpose |
| --- | --- | --- |
| `--co-surface-layer-1` | `#ffffff` | Table wrapper and filter modal surface background. |
| `--co-surface-layer-2` | `#f1f3f5` (table header fallback `#1b1b19`) | Filter modal footer, checkbox tile, and header fallback background. |
| `--co-border-subtle` | `#deded9` | Outer borders for the table wrapper, modal header/footer, and checkbox tiles. |
| `--co-table-header-bg` | `light-dark(#e9e9e5, #1b1b19)` | Sticky header row background. |
| `--co-table-divider` | `light-dark(rgba(29, 29, 27, 0.08), rgba(246, 246, 246, 0.07))` | Row dividers and paginator top border. |
| `--co-table-row-hover` | `light-dark(rgba(29, 29, 27, 0.035), rgba(246, 246, 246, 0.04))` | Hover background for clickable rows. |
| `--co-text-primary` | `#1d1d1b` | Primary text inside the filter modal. |
| `--co-text-secondary` | `#ccccc7` | Header cell text color. |
| `--co-text-helper` | `#6b7280` | Empty-state (`*matNoDataRow`) text color. |
| `--co-accent` | `#1652cc` | Filter modal title icon tint and checkbox tile hover border. |
| `--co-radius-sm` / `--co-radius-md` / `--co-radius-lg` | `4px` / `6px` / `10px` | Corner radii for hovered rows, header ends, and wrapper. |
| `--co-space-1` / `--co-space-2` / `--co-space-3` / `--co-space-4` / `--co-space-5` | `0.25rem` / `0.5rem` / `0.75rem` / `1rem` / `1.5rem` | Spacing scale used across table wrapper, progress bar, parallel cell, and modal sections. |
| `--co-font-sans` | `system-ui, sans-serif` | Filter modal font family. |

> Import `@co-company/angular/styles/tokens.css` so `.co-filter-dialog .mat-mdc-dialog-surface` removes default Material dialog padding and applies consistent border, radius, and shadow tokens.

---

## Examples

### 1. Basic Table with Helper Cells and Row Actions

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
    ariaLabel: 'Customer invoices',
    messageNoData: 'No invoices found.',
    columns: {
      id: { header: 'ID', cell: (r) => r.id },
      customer: { header: 'Customer', cell: (r) => r.customer },
      issuedOn: { header: 'Issued', cell: (r) => r.issuedOn.toString() },
      amountUsd: { header: 'Amount', cell: (r) => `$${r.amountUsd.toFixed(2)}` },
      paid: {
        header: 'Paid',
        component: {
          type: CoTableToggle,
          inputs: (row) => ({
            data: {
              checked: row.paid,
              ariaLabel: `Mark ${row.id} as paid`,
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
              label: 'Download',
              element: row,
              onClick: (item: InvoiceRow) => console.info('Download PDF:', item.id),
            },
          }),
        },
      },
    },
    actions: [
      { name: 'Inspect', icon: 'visibility', action: (r) => this.openInvoice(r) },
      {
        name: 'Void',
        icon: 'delete',
        disabled: (r) => r.paid,
        action: (r) => console.warn('Void invoice:', r.id),
      },
    ],
  }));

  setPaid(id: string, paid: boolean): void {
    this.rows.update((list) => list.map((r) => (r.id === id ? { ...r, paid } : r)));
  }

  openInvoice(row: InvoiceRow): void {
    console.info('Opening invoice:', row.id);
  }
}
```

### 2. Server-Side Pagination, Sorting & `CO_TABLE_PREFERENCES` Persistence

Configure `CO_TABLE_PREFERENCES` once at application bootstrap so every `CoTable` remembers the user's preferred page size, and wire `server` + `sortedServer` for API-backed datasets.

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
      at: { header: 'Timestamp', cell: (e) => e.at.toString() },
      actor: { header: 'Actor', cell: (e) => e.actor },
      event: { header: 'Event', cell: (e) => e.event },
    },
  }));

  async onPageChange(event: PageEvent): Promise<void> {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    await this.fetchPage();
  }

  async onSortChange(sort: Sort): Promise<void> {
    this.pageIndex.set(0);
    console.info('Server sort requested:', sort.active, sort.direction);
    await this.fetchPage();
  }

  private async fetchPage(): Promise<void> {
    this.loading.set(true);
    try {
      // Replace with your HttpClient call returning { items, total }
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

### 3. Persisted Modal Filtering (`CoTableFilter`) + Conditional / Parallel Cells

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
      <h2 style="margin: 0;">Deployments</h2>
      <co-table-filter
        #filterBtn
        title="Filter deployments"
        label="Filters"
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
    { kind: 'input', key: 'service', label: 'Service name', placeholder: 'e.g. billing-api', colSpan: 2 },
    {
      kind: 'select',
      key: 'region',
      label: 'Region',
      multiple: true,
      options: [
        { value: 'us-east-1', label: 'US East' },
        { value: 'eu-west-1', label: 'EU West' },
      ],
    },
    { kind: 'checkbox', key: 'onlyHealthy', label: 'Healthy only', initialValue: false },
    { kind: 'date', key: 'window', label: 'Deployed between', dateType: 'date:range', colSpan: 2 },
  ];

  readonly config = signal<TableConfig<DeploymentRow>>({
    data: [
      { service: 'billing-api', status: 'healthy', region: 'us-east-1' },
      { service: 'media-worker', status: 'degraded', region: 'eu-west-1' },
    ],
    columns: {
      service: {
        header: 'Service',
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
        header: 'Health',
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
                    inputs: () => ({ text: 'Healthy', variant: 'success' }),
                  },
                },
                {
                  condition: (r: DeploymentRow) => r.status === 'degraded',
                  component: {
                    type: CoBadge,
                    inputs: () => ({ text: 'Degraded', variant: 'warning' }),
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

### SSR & Storage Notes
- `CoTableFilter` guards every Web Storage read/write/remove call with `isPlatformBrowser(this.platformId)` and wraps storage access in `try/catch`, so it safely renders during server-side rendering (SSR) and in restricted browser privacy modes.
- When `storageKey` is configured, `Temporal.PlainDateTime` values and `date:range` (`TemporalRangeValue`) objects are serialized with `.toString()` and restored via `Temporal.PlainDateTime.from()`. Invalid persisted timestamps safely deserialize to `null`.
- Both `CoTable` and `CoTableFilter` adapt to light/dark themes automatically via `--co-table-*`, `--co-surface-*`, and `--co-border-*` CSS tokens, and support per-instance accent overrides via `[color]`.
