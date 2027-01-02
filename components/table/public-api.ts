import { CoColorDirective } from '@co-company/angular/directives';
import { SelectionModel } from '@angular/cdk/collections';
import { isPlatformBrowser, NgComponentOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatPaginator, MatPaginatorModule, type PageEvent } from '@angular/material/paginator';
import { MatSlideToggleModule, type MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule, type Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  applyColorVarsToElement,
  CO_LABELS_CONFIG,
  CO_TABLE_CONFIG,
  CO_TABLE_PREFERENCES,
  type ActionTable,
  type ColumnTableCell,
  type ColumnTableComponent,
  type ComponentTable,
  type HTMLInputTypeAttributeText,
  type MaterialIcon,
  type PickerTypes,
  type SelectOptionsData,
  type TableConfig,
  type TemporalRangeValue,
} from '@co-company/angular';
import {
  CO_MODAL_DATA,
  CoModalRef,
  CoModalService,
} from '@co-company/angular/components/modals';
import {
  CoBadge,
  CoButton,
  CoIcon,
  CoMenu,
  CoProgressBar,
  type CoMenuItem,
} from '@co-company/angular/components/ui';
import { CoCheckbox, CoDatePicker, CoInput, CoSelect } from '@co-company/angular/forms';

function isComponentColumn<T>(
  col: ColumnTableCell<T> | ColumnTableComponent<T> | undefined,
): col is ColumnTableComponent<T> {
  return !!col && 'component' in col;
}

@Component({
  selector: 'co-table',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [
    NgComponentOutlet,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    CoMenu,
    CoProgressBar,
  ],
  template: `
    <div class="co-table-wrapper">
      @if (config().server?.loading) {
        <co-progress-bar
          class="co-table-progress"
          mode="indeterminate"
          size="sm"
          ariaLabel="Loading table data"
        />
      }
      <div class="co-table-scroll" [style.max-height.px]="config().tableMaxHeight ?? null">
        <table
          mat-table
          matSort
          [dataSource]="dataSource"
          [attr.aria-label]="config().ariaLabel || 'Data table'"
          [style.table-layout]="config().tableLayout ? 'fixed' : 'auto'"
          (matSortChange)="sortChange.emit($event)"
        >
          @if (config().selectable) {
            <ng-container matColumnDef="__select">
              <th mat-header-cell *matHeaderCellDef class="co-select-col">
                <mat-checkbox
                  [attr.aria-label]="config().selectAllAriaLabel || 'Select all rows'"
                  [checked]="selection.hasValue() && isAllSelected()"
                  [indeterminate]="selection.hasValue() && !isAllSelected()"
                  (change)="toggleAllRows()"
                />
              </th>
              <td mat-cell *matCellDef="let row" class="co-select-col">
                <mat-checkbox
                  [attr.aria-label]="config().selectRowAriaLabel || 'Select row'"
                  [checked]="selection.isSelected(row)"
                  (click)="$event.stopPropagation()"
                  (change)="toggleRow(row)"
                />
              </td>
            </ng-container>
          }

          @for (colKey of dataColumnKeys(); track colKey) {
            <ng-container [matColumnDef]="colKey">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ getColumnHeader(colKey) }}</th>
              <td mat-cell *matCellDef="let row">
                @let colDef = getColumnDef(colKey);
                @if (isComponentCol(colDef)) {
                  <ng-container *ngComponentOutlet="colDef.component.type; inputs: colDef.component.inputs(row)" />
                } @else if (colDef) {
                  {{ colDef.cell(row) }}
                } @else {
                  {{ row[colKey] }}
                }
              </td>
            </ng-container>
          }

          @if (hasActions()) {
            <ng-container matColumnDef="__actions">
              <th mat-header-cell *matHeaderCellDef class="co-actions-col"></th>
              <td mat-cell *matCellDef="let row" class="co-actions-col" (click)="$event.stopPropagation()">
                <co-menu
                  align="end"
                  triggerVariant="icon"
                  triggerIcon="more_vert"
                  [triggerAriaLabel]="resolvedActionsAriaLabel()"
                  [items]="buildRowMenuItems(row)"
                />
              </td>
            </ng-container>
          }

          <tr mat-header-row *matHeaderRowDef="renderedColumns(); sticky: true"></tr>
          <tr
            mat-row
            *matRowDef="let row; columns: renderedColumns()"
            [class.co-row-clickable]="config().rowClickable"
            (click)="onRowClick(row)"
          ></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="co-no-data" [attr.colspan]="renderedColumns().length">
              {{ resolvedMessageNoData() }}
            </td>
          </tr>
        </table>
      </div>
      @if (showPaginator()) {
        <mat-paginator
          [length]="totalLength()"
          [pageIndex]="config().server?.pageIndex ?? 0"
          [pageSize]="initialPageSize()"
          [pageSizeOptions]="pageSizeOptions()"
          showFirstLastButtons
          (page)="onPageChange($event)"
        />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-table-wrapper {
        width: 100%;
        box-sizing: border-box;
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem) var(--co-space-2, 0.5rem);
        background: var(--co-surface-layer-1, #ffffff);
        border: 1px solid var(--co-border-subtle, #deded9);
        border-radius: var(--co-radius-lg, 10px);
        overflow: visible;
        --mat-table-background-color: transparent;
        --mat-table-row-item-outline-width: 0px;
        --mat-table-row-item-outline-color: transparent;
        --mat-paginator-container-background-color: transparent;
      }
      .co-table-scroll {
        overflow-x: auto;
        overflow-y: auto;
      }
      .co-table-scroll table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
        background: transparent;
      }
      tr.mat-mdc-header-row {
        height: 44px;
        background: var(--co-table-header-bg, var(--co-surface-layer-2, #1b1b19));
      }
      th.mat-mdc-header-cell {
        vertical-align: middle;
        border-bottom: 0;
        background: var(--co-table-header-bg, var(--co-surface-layer-2, #1b1b19));
        color: var(--co-text-secondary, #ccccc7);
        font-size: 0.82rem;
        font-weight: 500;
        padding: 0 14px;
      }
      th.mat-mdc-header-cell:first-child {
        border-top-left-radius: var(--co-radius-md, 6px);
        border-bottom-left-radius: var(--co-radius-md, 6px);
      }
      th.mat-mdc-header-cell:last-child {
        border-top-right-radius: var(--co-radius-md, 6px);
        border-bottom-right-radius: var(--co-radius-md, 6px);
      }
      tr.mat-mdc-row {
        height: 54px;
        transition: background-color 140ms ease;
      }
      td.mat-mdc-cell {
        vertical-align: middle;
        padding: 8px 14px;
        border-bottom: 1px solid var(--co-table-divider, rgba(128, 128, 128, 0.14));
      }
      tr.mat-mdc-row:last-child td.mat-mdc-cell {
        border-bottom: 0;
      }
      .co-table-progress {
        margin-bottom: var(--co-space-2, 0.5rem);
      }
      .co-select-col {
        width: 48px;
      }
      .co-actions-col {
        width: 56px;
        text-align: center;
      }
      .co-row-clickable {
        cursor: pointer;
      }
      .co-row-clickable:hover td.mat-mdc-cell {
        background: var(--co-table-row-hover, rgba(128, 128, 128, 0.06));
      }
      .co-row-clickable:hover td.mat-mdc-cell:first-child {
        border-top-left-radius: var(--co-radius-sm, 4px);
        border-bottom-left-radius: var(--co-radius-sm, 4px);
      }
      .co-row-clickable:hover td.mat-mdc-cell:last-child {
        border-top-right-radius: var(--co-radius-sm, 4px);
        border-bottom-right-radius: var(--co-radius-sm, 4px);
      }
      .co-no-data {
        padding: var(--co-space-5, 1.5rem);
        text-align: center;
        color: var(--co-text-helper, #6b7280);
      }
      mat-paginator {
        margin-top: var(--co-space-1, 0.25rem);
        border-top: 1px solid var(--co-table-divider, rgba(128, 128, 128, 0.14));
      }
    `,
  ],
})
export class CoTable<T extends object = Record<string, unknown>> {
  private readonly prefs = inject(CO_TABLE_PREFERENCES, { optional: true });
  private readonly tableConfig = inject(CO_TABLE_CONFIG, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly config = input.required<TableConfig<T>>();
  readonly displayedColumns = input<readonly string[]>([]);
  readonly rowClick = output<T>();
  readonly pageChange = output<PageEvent>();
  readonly sortChange = output<Sort>();
  readonly selectionChange = output<T[]>();

  private readonly paginator = viewChild(MatPaginator);
  private readonly sort = viewChild(MatSort);

  readonly dataSource = new MatTableDataSource<T>([]);
  readonly selection = new SelectionModel<T>(true, []);

  protected readonly hasActions = computed(() => (this.config().actions?.length ?? 0) > 0);
  protected readonly showPaginator = computed(
    () =>
      (this.config().sizeOptions?.length ?? 0) > 0 ||
      Boolean(this.config().server) ||
      (this.tableConfig?.pageSizeOptions?.length ?? 0) > 0,
  );
  protected readonly pageSizeOptions = computed(() => [
    ...(this.config().sizeOptions ?? this.tableConfig?.pageSizeOptions ?? [10, 25, 50]),
  ]);
  protected readonly initialPageSize = computed(
    () =>
      this.config().pageSize ??
      this.prefs?.getPageSize() ??
      this.tableConfig?.defaultPageSize ??
      this.pageSizeOptions()[0] ??
      10,
  );
  protected readonly resolvedMessageNoData = computed(
    () =>
      this.config().messageNoData ??
      this.tableConfig?.messageNoData ??
      this.labels?.table?.noData ??
      this.labels?.common?.empty ??
      'No data available',
  );
  protected readonly resolvedActionsAriaLabel = computed(
    () =>
      this.config().actionsAriaLabel ??
      this.tableConfig?.actionsAriaLabel ??
      this.labels?.table?.actionsAriaLabel ??
      'Row actions',
  );
  protected readonly totalLength = computed(
    () => this.config().server?.totalItems ?? this.config().data.length,
  );
  protected readonly dataColumnKeys = computed<string[]>(() => {
    const explicit = this.displayedColumns();
    if (explicit.length > 0) return [...explicit];
    const cols = this.config().columns;
    if (cols) return Object.keys(cols);
    const first = this.config().data[0];
    return first ? Object.keys(first) : [];
  });
  protected readonly renderedColumns = computed<string[]>(() => {
    const cols: string[] = [];
    if (this.config().selectable) cols.push('__select');
    cols.push(...this.dataColumnKeys());
    if (this.hasActions()) cols.push('__actions');
    return cols;
  });

  constructor() {
    effect(() => {
      const cfg = this.config();
      this.dataSource.data = [...cfg.data];
      const p = this.paginator();
      if (p && !cfg.server) this.dataSource.paginator = p;
      const s = this.sort();
      if (s && !cfg.sortedServer) this.dataSource.sort = s;
    });
  }

  protected getColumnDef(key: string): ColumnTableCell<T> | ColumnTableComponent<T> | undefined {
    return this.config().columns?.[key];
  }
  protected getColumnHeader(key: string): string {
    return this.getColumnDef(key)?.header ?? key;
  }
  protected isComponentCol(
    col: ColumnTableCell<T> | ColumnTableComponent<T> | undefined,
  ): col is ColumnTableComponent<T> {
    return isComponentColumn(col);
  }
  protected resolveActionLabel(act: ActionTable<T>, row: T): string {
    return typeof act.name === 'function' ? act.name(row) : act.name;
  }
  protected resolveActionIcon(act: ActionTable<T>, row: T): MaterialIcon {
    return typeof act.icon === 'function' ? act.icon(row) : act.icon;
  }
  protected buildRowMenuItems(row: T): CoMenuItem[] {
    return (this.config().actions ?? []).map((act, idx) => ({
      id: `row-action-${idx}`,
      label: this.resolveActionLabel(act, row),
      icon: this.resolveActionIcon(act, row),
      hidden: act.hidden ? act.hidden(row) : false,
      disabled: act.disabled ? act.disabled(row) : false,
      danger: typeof act.danger === 'function' ? act.danger(row) : (act.danger ?? false),
      dividerBefore: act.dividerBefore ?? false,
      groupLabel: act.groupLabel,
      action: () => act.action(row),
    }));
  }
  protected isAllSelected(): boolean {
    return (
      this.selection.selected.length === this.dataSource.data.length &&
      this.dataSource.data.length > 0
    );
  }
  protected toggleAllRows(): void {
    if (this.isAllSelected()) this.selection.clear();
    else this.selection.select(...this.dataSource.data);
    this.selectionChange.emit([...this.selection.selected]);
  }
  protected toggleRow(row: T): void {
    this.selection.toggle(row);
    this.selectionChange.emit([...this.selection.selected]);
  }
  protected onRowClick(row: T): void {
    if (this.config().rowClickable) this.rowClick.emit(row);
  }
  protected onPageChange(event: PageEvent): void {
    this.prefs?.setPageSize(event.pageSize);
    this.pageChange.emit(event);
  }
}

export interface DataButtonTable<T> {
  readonly label?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
  readonly element: T;
  readonly onClick: (element: T) => void;
}

@Component({
  selector: 'co-table-button',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton],
  template: `
    <co-button
      class="co-table-action-btn"
      variant="outline"
      size="sm"
      [icon]="data().icon ?? null"
      [iconOnly]="!!data().icon && !data().label"
      [ariaLabel]="data().label || ''"
      [disabled]="data().disabled ?? false"
      (clicked)="onClick($event)"
    >
      @if (data().label) {
        {{ data().label }}
      }
    </co-button>
  `,
})
export class CoTableButton<T = unknown> {
  readonly data = input.required<DataButtonTable<T>>();

  protected onClick(event: MouseEvent): void {
    event.stopPropagation();
    this.data().onClick(this.data().element);
  }
}

export interface DataToggleTable<T> {
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly element: T;
  readonly onChange: (checked: boolean, element: T) => void;
}

@Component({
  selector: 'co-table-toggle',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatSlideToggleModule],
  template: `
    <mat-slide-toggle
      [checked]="data().checked"
      [disabled]="data().disabled ?? false"
      [attr.aria-label]="data().ariaLabel || 'Toggle state'"
      (click)="$event.stopPropagation()"
      (change)="onToggle($event)"
    />
  `,
})
export class CoTableToggle<T = unknown> {
  readonly data = input.required<DataToggleTable<T>>();
  protected onToggle(ev: MatSlideToggleChange): void {
    this.data().onChange(ev.checked, this.data().element);
  }
}

export interface ConditionalTableItem<T> {
  readonly condition: (element: T) => boolean;
  readonly component: ComponentTable<T>;
}

export interface DataConditionalTableCell<T> {
  readonly element: T;
  readonly items: readonly ConditionalTableItem<T>[];
}

@Component({
  selector: 'co-conditional-table-cell',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [NgComponentOutlet],
  template: `
    @if (matched()) {
      <ng-container *ngComponentOutlet="matched()!.component.type; inputs: matched()!.component.inputs(data().element)" />
    }
  `,
})
export class CoConditionalTableCell<T = unknown> {
  readonly data = input.required<DataConditionalTableCell<T>>();
  protected readonly matched = computed(
    () => this.data().items.find((item) => item.condition(this.data().element)) ?? null,
  );
}

@Component({
  selector: 'co-parallel-cell',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [NgComponentOutlet],
  template: `
    <div class="co-parallel">
      @if (initComponent()) {
        <ng-container *ngComponentOutlet="initComponent()!.type; inputs: initComponent()!.inputs(element())" />
      }
      @if (label()) { <span>{{ label() }}</span> }
      @if (lastComponent()) {
        <ng-container *ngComponentOutlet="lastComponent()!.type; inputs: lastComponent()!.inputs(element())" />
      }
    </div>
  `,
  styles: [`.co-parallel { display: inline-flex; align-items: center; gap: var(--co-space-2, 0.5rem); line-height: 1.35; vertical-align: middle; }`],
})
export class CoParallelCell<T = unknown> {
  readonly label = input<string>('');
  readonly element = input<T>(undefined as unknown as T);
  readonly initComponent = input<ComponentTable<T> | null>(null);
  readonly lastComponent = input<ComponentTable<T> | null>(null);
}

export type ModalFilterColumns = 'auto' | 1 | 2;
export type FilterStorageMode = 'session' | 'local';

export interface ModalFilterControlBase {
  readonly key: string;
  readonly label: string;
  readonly initialValue?: unknown;
  /** Optional grid column span inside a 2-column filter modal (`1` or `2`). */
  readonly colSpan?: 1 | 2;
}

export type ModalFilterControl =
  | (ModalFilterControlBase & {
      readonly kind: 'input';
      readonly inputType?: HTMLInputTypeAttributeText;
      readonly placeholder?: string;
    })
  | (ModalFilterControlBase & {
      readonly kind: 'select';
      readonly options: readonly SelectOptionsData[];
      readonly multiple?: boolean;
    })
  | (ModalFilterControlBase & { readonly kind: 'checkbox' })
  | (ModalFilterControlBase & { readonly kind: 'date'; readonly dateType?: PickerTypes });

export interface ModalFilterData {
  readonly title?: string;
  readonly controls: readonly ModalFilterControl[];
  readonly currentValues?: Readonly<Record<string, unknown>>;
  /** When true, omits per-control `initialValue` fallback (used after explicit Clear). */
  readonly ignoreInitialValues?: boolean;
  /** Grid column layout: `'auto'` uses 2 columns for >= 3 controls, otherwise 1. */
  readonly columns?: ModalFilterColumns;
  readonly clearLabel?: string;
  readonly cancelLabel?: string;
  readonly applyLabel?: string;
  readonly color?: string | null;
}

export interface FilterTableEvent<T = Record<string, unknown>> {
  readonly filters: T;
  readonly cleared: boolean;
}

function isActiveFilterValue(value: unknown): boolean {
  if (value === null || value === undefined || value === false) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return !Number.isNaN(value);
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') {
    if ('start' in value && 'end' in value) {
      const range = value as TemporalRangeValue;
      return Boolean(range.start || range.end);
    }
    return true;
  }
  return false;
}

function countActiveFilters(
  values: Readonly<Record<string, unknown>>,
  controls: readonly ModalFilterControl[],
): number {
  let count = 0;
  for (const ctrl of controls) {
    if (isActiveFilterValue(values[ctrl.key])) {
      count += 1;
    }
  }
  return count;
}

function parseStoredPlainDateTime(raw: unknown): Temporal.PlainDateTime | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (raw instanceof Temporal.PlainDateTime) return raw;
  if (typeof raw === 'string') {
    try {
      return Temporal.PlainDateTime.from(raw);
    } catch {
      return null;
    }
  }
  return null;
}

function serializeFilterValues(
  values: Readonly<Record<string, unknown>>,
  controls: readonly ModalFilterControl[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const ctrl of controls) {
    const val = values[ctrl.key];
    if (val === undefined) continue;
    if (ctrl.kind === 'date') {
      if (ctrl.dateType === 'date:range' && val && typeof val === 'object') {
        const range = val as TemporalRangeValue;
        out[ctrl.key] = {
          start: range.start ? range.start.toString() : null,
          end: range.end ? range.end.toString() : null,
        };
      } else if (val instanceof Temporal.PlainDateTime) {
        out[ctrl.key] = val.toString();
      } else {
        out[ctrl.key] = val;
      }
    } else {
      out[ctrl.key] = val;
    }
  }
  return out;
}

function deserializeFilterValues(
  raw: unknown,
  controls: readonly ModalFilterControl[],
): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const record = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const ctrl of controls) {
    if (!(ctrl.key in record)) continue;
    const val = record[ctrl.key];
    if (ctrl.kind === 'date') {
      if (ctrl.dateType === 'date:range' && val && typeof val === 'object') {
        const r = val as { start?: unknown; end?: unknown };
        out[ctrl.key] = {
          start: parseStoredPlainDateTime(r.start),
          end: parseStoredPlainDateTime(r.end),
        } satisfies TemporalRangeValue;
      } else {
        out[ctrl.key] = parseStoredPlainDateTime(val);
      }
    } else {
      out[ctrl.key] = val;
    }
  }
  return out;
}

@Component({
  selector: 'co-modal-filter',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  providers: [
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline', subscriptSizing: 'dynamic' },
    },
  ],
  imports: [
    ReactiveFormsModule,
    CoBadge,
    CoButton,
    CoIcon,
    CoInput,
    CoSelect,
    CoCheckbox,
    CoDatePicker,
  ],
  template: `
    <div class="co-filter-modal" [class.co-filter-modal--wide]="twoColumns">
      <header class="co-filter-header">
        <div class="co-filter-title-wrap">
          <span class="co-filter-title-icon" aria-hidden="true">
            <co-icon icon="filter_list" size="1.1rem" />
          </span>
          <h2 class="co-filter-title">{{ data.title || 'Filters' }}</h2>
          @if (activeCount() > 0) {
            <co-badge [text]="'' + activeCount()" variant="info" />
          }
        </div>
        <co-button
          variant="ghost"
          size="sm"
          icon="close"
          [iconOnly]="true"
          [rounded]="true"
          [ariaLabel]="data.cancelLabel || 'Close'"
          (clicked)="closeModal()"
        />
      </header>

      <form [formGroup]="form" class="co-filter-form" (ngSubmit)="apply()">
        <div class="co-filter-body">
          <div class="co-filter-grid" [class.co-filter-grid--two]="twoColumns">
            @for (ctrl of data.controls; track ctrl.key) {
              <div
                class="co-filter-field"
                [class.co-filter-field--full]="ctrl.colSpan === 2"
                [class.co-filter-field--checkbox]="ctrl.kind === 'checkbox'"
              >
                @switch (ctrl.kind) {
                  @case ('input') {
                    <co-input
                      [name]="ctrl.label"
                      [type]="ctrl.inputType ?? 'text'"
                      [placeHolder]="ctrl.placeholder ?? ''"
                      [control]="getControl(ctrl.key)"
                    />
                  }
                  @case ('select') {
                    <co-select
                      [name]="ctrl.label"
                      [options]="ctrl.options"
                      [isMultiple]="ctrl.multiple ?? false"
                      [control]="getControl(ctrl.key)"
                    />
                  }
                  @case ('checkbox') {
                    <div class="co-filter-check-tile">
                      <co-checkbox [name]="ctrl.label" [control]="getControl(ctrl.key)" />
                    </div>
                  }
                  @case ('date') {
                    <co-date-picker
                      [name]="ctrl.label"
                      [type]="ctrl.dateType ?? 'date:single'"
                      [control]="getControl(ctrl.key)"
                    />
                  }
                }
              </div>
            }
          </div>
        </div>

        <footer class="co-filter-footer">
          <co-button
            class="co-filter-clear-btn"
            variant="ghost"
            size="sm"
            icon="restart_alt"
            [disabled]="activeCount() === 0"
            (clicked)="clear()"
          >
            {{ data.clearLabel || 'Clear' }}
          </co-button>
          <div class="co-filter-footer-actions">
            <co-button variant="ghost" size="sm" (clicked)="closeModal()">
              {{ data.cancelLabel || 'Cancel' }}
            </co-button>
            <co-button variant="solid" size="sm" type="submit" icon="check">
              {{ data.applyLabel || 'Apply' }}
            </co-button>
          </div>
        </footer>
      </form>
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: var(--co-modal-max-height, 92dvh);
        overflow: hidden;
      }
      .co-filter-modal {
        display: flex;
        flex-direction: column;
        width: min(440px, 94vw);
        max-width: 100%;
        max-height: min(86dvh, 660px);
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        background: var(--co-modal-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-modal-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-modal-font, var(--co-font-sans, system-ui, sans-serif));
        --mat-form-field-container-height: 44px;
        --mat-form-field-container-vertical-padding: 10px;
      }
      .co-filter-modal--wide {
        width: min(580px, 94vw);
      }
      .co-filter-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
        padding: 0.8rem 1.1rem;
        border-bottom: 1px solid var(--co-border-subtle, #deded9);
      }
      .co-filter-title-wrap {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        min-width: 0;
      }
      .co-filter-title-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: var(--co-radius-md, 6px);
        background: color-mix(in srgb, var(--co-accent, #1652cc) 14%, transparent);
        color: var(--co-accent, #1652cc);
        flex-shrink: 0;
      }
      .co-filter-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        line-height: 1.3;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .co-filter-form {
        display: flex;
        flex-direction: column;
        min-height: 0;
        flex: 1;
      }
      .co-filter-body {
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        padding: 0.95rem 1.1rem;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
      }
      .co-filter-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 0.7rem 0.85rem;
        align-items: start;
      }
      .co-filter-grid--two {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .co-filter-field {
        min-width: 0;
      }
      .co-filter-field--full {
        grid-column: 1 / -1;
      }
      .co-filter-check-tile {
        display: flex;
        align-items: center;
        min-height: 44px;
        box-sizing: border-box;
        padding: 0 0.75rem;
        border: 1px solid var(--co-border-subtle, #deded9);
        border-radius: var(--co-radius-md, 6px);
        background: var(--co-surface-layer-2, #f1f3f5);
        transition: border-color 150ms ease, background-color 150ms ease;
      }
      .co-filter-check-tile:hover {
        border-color: var(--co-accent, #1652cc);
      }
      .co-filter-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
        padding: 0.75rem 1.1rem;
        border-top: 1px solid var(--co-border-subtle, #deded9);
        background: var(--co-surface-layer-2, #f1f3f5);
      }
      .co-filter-footer-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
      @media (max-width: 560px) {
        .co-filter-grid--two {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class CoModalFilter {
  readonly modalRef = inject<CoModalRef<FilterTableEvent | undefined, CoModalFilter>>(CoModalRef, {
    optional: true,
  });
  readonly dialogRef = inject(MatDialogRef<CoModalFilter, FilterTableEvent | undefined>);
  readonly data = (inject(CO_MODAL_DATA, { optional: true }) ??
    inject(MAT_DIALOG_DATA)) as ModalFilterData;
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form: FormGroup;
  protected readonly twoColumns: boolean;
  protected readonly activeCount = signal<number>(0);

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
    const cols = this.data.columns ?? 'auto';
    this.twoColumns = cols === 2 || (cols === 'auto' && this.data.controls.length >= 3);

    const group: Record<string, FormControl> = {};
    for (const ctrl of this.data.controls) {
      const hasCurrent = this.data.currentValues?.[ctrl.key] !== undefined;
      const value = hasCurrent
        ? this.data.currentValues![ctrl.key]
        : this.data.ignoreInitialValues
          ? null
          : (ctrl.initialValue ?? null);
      group[ctrl.key] = new FormControl(value);
    }
    this.form = new FormGroup(group);
    this.activeCount.set(countActiveFilters(this.form.getRawValue(), this.data.controls));

    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.activeCount.set(countActiveFilters(this.form.getRawValue(), this.data.controls));
    });
  }

  protected getControl(key: string): FormControl {
    return this.form.get(key) as FormControl;
  }
  protected clear(): void {
    this.form.reset();
    this.closeModal({ filters: {}, cleared: true });
  }
  protected apply(): void {
    this.closeModal({ filters: this.form.getRawValue(), cleared: false });
  }
  protected closeModal(result?: FilterTableEvent): void {
    if (this.modalRef) {
      this.modalRef.close(result);
    } else {
      this.dialogRef.close(result);
    }
  }
}

@Component({
  selector: 'co-table-filter',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton],
  template: `
    <co-button
      class="co-table-filter-btn"
      [variant]="activeCount() > 0 ? 'soft' : 'outline'"
      icon="filter_list"
      [badge]="showActiveCount() && activeCount() > 0 ? '' + activeCount() : null"
      badgeVariant="info"
      (clicked)="open()"
    >
      {{ resolvedLabel() }}
    </co-button>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }
    `,
  ],
})
export class CoTableFilter<T = Record<string, unknown>> {
  private readonly modals = inject(CoModalService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly colorDir = inject(CoColorDirective);
  private readonly tableConfig = inject(CO_TABLE_CONFIG, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly controls = input.required<readonly ModalFilterControl[]>();
  /** Optional external filter values; each instance also remembers its own last applied values automatically. */
  readonly currentValues = input<Readonly<Record<string, unknown>> | undefined>(undefined);
  readonly title = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  /** Modal grid columns: `'auto'` uses 2 columns for >= 3 controls, or explicitly `1` | `2`. */
  readonly columns = input<ModalFilterColumns | undefined>(undefined);
  readonly clearLabel = input<string | undefined>(undefined);
  readonly cancelLabel = input<string | undefined>(undefined);
  readonly applyLabel = input<string | undefined>(undefined);
  /** Displays a compact active-filter count badge inside the button whenever at least 1 filter is active. */
  readonly showActiveCount = input<boolean>(true);
  /** Optional unique key per table to persist last applied filters across reloads/routes (SSR-safe). */
  readonly storageKey = input<string | null>(null);
  /** Web Storage backend used when `storageKey` is set. */
  readonly storage = input<FilterStorageMode | undefined>(undefined);
  /** Emits `filterChange` automatically on initialization when persisted filters are restored from `storageKey`. */
  readonly emitOnRestore = input<boolean>(false);

  protected readonly resolvedTitle = computed(
    () => this.title() ?? this.labels?.table?.filtersTitle ?? 'Filters',
  );
  protected readonly resolvedLabel = computed(
    () => this.label() ?? this.labels?.table?.filterButton ?? 'Filter',
  );
  protected readonly resolvedColumns = computed<ModalFilterColumns>(
    () => this.columns() ?? this.tableConfig?.filterColumns ?? 'auto',
  );
  protected readonly resolvedClearLabel = computed(
    () => this.clearLabel() ?? this.labels?.table?.clear ?? this.labels?.common?.clear ?? 'Clear',
  );
  protected readonly resolvedCancelLabel = computed(
    () =>
      this.cancelLabel() ?? this.labels?.table?.cancel ?? this.labels?.common?.cancel ?? 'Cancel',
  );
  protected readonly resolvedApplyLabel = computed(
    () => this.applyLabel() ?? this.labels?.table?.apply ?? this.labels?.common?.apply ?? 'Apply',
  );
  protected readonly resolvedStorage = computed<FilterStorageMode>(
    () => this.storage() ?? this.tableConfig?.filterStorage ?? 'session',
  );

  readonly filterChange = output<FilterTableEvent<T>>();

  private readonly savedValues = signal<Readonly<Record<string, unknown>> | null>(null);
  private readonly wasCleared = signal<boolean>(false);
  private lastExternalRef: Readonly<Record<string, unknown>> | undefined = undefined;
  private restoredStorageKey: string | null = null;

  /** Current remembered filter values for this specific `CoTableFilter` instance. */
  readonly values = computed<Readonly<Record<string, unknown>>>(
    () => this.savedValues() ?? this.currentValues() ?? {},
  );

  /** Number of active (non-empty) filters currently held by this instance. */
  readonly activeCount = computed<number>(() =>
    countActiveFilters(this.values(), this.controls()),
  );

  constructor() {
    effect(() => {
      const ext = this.currentValues();
      if (ext !== undefined && ext !== this.lastExternalRef) {
        this.lastExternalRef = ext;
        this.savedValues.set(ext);
        if (countActiveFilters(ext, this.controls()) > 0) {
          this.wasCleared.set(false);
        }
      }
    });

    effect(() => {
      const key = this.storageKey()?.trim() || null;
      const mode = this.resolvedStorage();
      const ctrls = this.controls();
      if (!key || key === this.restoredStorageKey || !isPlatformBrowser(this.platformId)) {
        return;
      }
      this.restoredStorageKey = key;
      const restored = this.readFromStorage(key, mode, ctrls);
      if (restored && countActiveFilters(restored, ctrls) > 0) {
        this.savedValues.set(restored);
        this.wasCleared.set(false);
        if (untracked(() => this.emitOnRestore())) {
          this.filterChange.emit({ filters: restored as T, cleared: false });
        }
      }
    });
  }

  /** Opens the filter modal preloaded with this instance's last applied values. */
  open(): void {
    const ref = this.modals.open<CoModalFilter, ModalFilterData, FilterTableEvent<T> | undefined>(
      CoModalFilter,
      {
        data: {
          title: this.resolvedTitle(),
          controls: this.controls(),
          currentValues: this.values(),
          ignoreInitialValues: this.wasCleared(),
          columns: this.resolvedColumns(),
          clearLabel: this.resolvedClearLabel(),
          cancelLabel: this.resolvedCancelLabel(),
          applyLabel: this.resolvedApplyLabel(),
          color: this.colorDir.resolvedColor(),
        },
        size: 'auto',
        padding: 'none',
        scrollable: 'never',
        color: this.colorDir.resolvedColor(),
        panelClass: 'co-filter-dialog',
      },
    );
    ref.afterClosed$.subscribe((result) => {
      if (!result) return;
      if (result.cleared) {
        this.savedValues.set({});
        this.wasCleared.set(true);
        this.removeFromStorage();
      } else {
        const next = { ...(result.filters as Record<string, unknown>) };
        this.savedValues.set(next);
        this.wasCleared.set(false);
        this.writeToStorage(next);
      }
      this.filterChange.emit(result);
    });
  }

  /** Clears this instance's remembered filters (and removes its persisted storage entry if set). */
  reset(emit = true): void {
    this.savedValues.set({});
    this.wasCleared.set(true);
    this.removeFromStorage();
    if (emit) {
      this.filterChange.emit({ filters: {} as T, cleared: true });
    }
  }

  private getStorage(mode: FilterStorageMode): Storage | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      return mode === 'local' ? window.localStorage : window.sessionStorage;
    } catch {
      return null;
    }
  }

  private readFromStorage(
    key: string,
    mode: FilterStorageMode,
    controls: readonly ModalFilterControl[],
  ): Record<string, unknown> | null {
    const store = this.getStorage(mode);
    if (!store) return null;
    try {
      const raw = store.getItem(key);
      if (!raw) return null;
      return deserializeFilterValues(JSON.parse(raw), controls);
    } catch {
      return null;
    }
  }

  private writeToStorage(values: Readonly<Record<string, unknown>>): void {
    const key = this.storageKey()?.trim();
    if (!key) return;
    const store = this.getStorage(this.resolvedStorage());
    if (!store) return;
    try {
      const serialized = serializeFilterValues(values, this.controls());
      store.setItem(key, JSON.stringify(serialized));
    } catch {
      // Ignore quota or restricted storage errors.
    }
  }

  private removeFromStorage(): void {
    const key = this.storageKey()?.trim();
    if (!key) return;
    const store = this.getStorage(this.resolvedStorage());
    if (!store) return;
    try {
      store.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
  }
}
