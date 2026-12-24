import { SelectionModel } from '@angular/cdk/collections';
import { NgComponentOutlet } from '@angular/common';
import { Component, computed, effect, inject, input, output, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule, type PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule, type MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule, type Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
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
} from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';
import { CoCheckbox, CoDatePicker, CoInput, CoSelect } from '@co-company/angular/forms';

function isComponentColumn<T>(
  col: ColumnTableCell<T> | ColumnTableComponent<T> | undefined,
): col is ColumnTableComponent<T> {
  return !!col && 'component' in col;
}

@Component({
  selector: 'co-table',
  standalone: true,
  imports: [
    NgComponentOutlet,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    MatButtonModule,
    MatMenuModule,
    MatProgressBarModule,
    CoIcon,
  ],
  template: `
    <div class="co-table-wrapper">
      @if (config().server?.loading) {
        <mat-progress-bar mode="indeterminate" />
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
              <td mat-cell *matCellDef="let row" class="co-actions-col">
                <button
                  mat-icon-button
                  type="button"
                  [matMenuTriggerFor]="rowMenu"
                  [attr.aria-label]="config().actionsAriaLabel || 'Row actions'"
                  (click)="$event.stopPropagation()"
                >
                  <co-icon icon="more_vert" />
                </button>
                <mat-menu #rowMenu="matMenu">
                  @for (act of config().actions ?? []; track $index) {
                    @if (!act.hidden || !act.hidden(row)) {
                      <button
                        mat-menu-item
                        type="button"
                        [disabled]="act.disabled ? act.disabled(row) : false"
                        (click)="act.action(row)"
                      >
                        <co-icon [icon]="resolveActionIcon(act, row)" size="1.1rem" />
                        <span>{{ resolveActionLabel(act, row) }}</span>
                      </button>
                    }
                  }
                </mat-menu>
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
              {{ config().messageNoData || 'No data available' }}
            </td>
          </tr>
        </table>
      </div>
      @if (showPaginator()) {
        <mat-paginator
          [length]="totalLength()"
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
        overflow: hidden;
        --mat-table-background-color: transparent;
        --mat-table-row-item-outline-width: 0px;
        --mat-table-row-item-outline-color: transparent;
        --mat-paginator-container-background-color: transparent;
      }
      .co-table-scroll {
        overflow-x: auto;
        overflow-y: auto;
      }
      table {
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
      .co-select-col {
        width: 48px;
      }
      .co-actions-col {
        width: 56px;
        text-align: center;
      }
      .co-actions-col button[mat-icon-button] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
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
    () => (this.config().sizeOptions?.length ?? 0) > 0 || Boolean(this.config().server),
  );
  protected readonly pageSizeOptions = computed(() => [...(this.config().sizeOptions ?? [10, 25, 50])]);
  protected readonly initialPageSize = computed(
    () => this.config().pageSize ?? this.prefs?.getPageSize() ?? this.pageSizeOptions()[0] ?? 10,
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
  selector: 'co-button-table',
  standalone: true,
  imports: [MatButtonModule, CoIcon],
  template: `
    <button
      mat-stroked-button
      type="button"
      class="co-table-action-btn"
      [disabled]="data().disabled ?? false"
      (click)="$event.stopPropagation(); data().onClick(data().element)"
    >
      <span class="co-btn-inner">
        @if (data().icon) { <co-icon [icon]="data().icon!" size="1.05rem" /> }
        @if (data().label) { <span>{{ data().label }}</span> }
      </span>
    </button>
  `,
  styles: [
    `
      .co-btn-inner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        line-height: 1.25;
      }
    `,
  ],
})
export class CoButtonTable<T = unknown> {
  readonly data = input.required<DataButtonTable<T>>();
}

export interface DataToggleTable<T> {
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly element: T;
  readonly onChange: (checked: boolean, element: T) => void;
}

@Component({
  selector: 'co-toggle-table',
  standalone: true,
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
export class CoToggleTable<T = unknown> {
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

export interface ModalFilterControlBase {
  readonly key: string;
  readonly label: string;
  readonly initialValue?: unknown;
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
}

export interface FilterTableEvent<T = Record<string, unknown>> {
  readonly filters: T;
  readonly cleared: boolean;
}

@Component({
  selector: 'co-modal-filter',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    CoInput,
    CoSelect,
    CoCheckbox,
    CoDatePicker,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Filters' }}</h2>
    <mat-divider />
    <mat-dialog-content>
      <form [formGroup]="form" class="co-filter-grid">
        @for (ctrl of data.controls; track ctrl.key) {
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
              <co-checkbox [name]="ctrl.label" [control]="getControl(ctrl.key)" />
            }
            @case ('date') {
              <co-date-picker
                [name]="ctrl.label"
                [type]="ctrl.dateType ?? 'date:single'"
                [control]="getControl(ctrl.key)"
              />
            }
          }
        }
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="clear()">Clear</button>
      <button mat-button type="button" (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button type="button" (click)="apply()">Apply</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .co-filter-grid { display: flex; flex-direction: column; gap: var(--co-space-3, 0.75rem); padding-top: var(--co-space-3, 0.75rem); min-width: min(440px, 86vw); }
      mat-dialog-actions { gap: var(--co-space-2, 0.5rem); }
    `,
  ],
})
export class CoModalFilter {
  readonly dialogRef = inject(MatDialogRef<CoModalFilter, FilterTableEvent | undefined>);
  readonly data = inject<ModalFilterData>(MAT_DIALOG_DATA);
  protected readonly form: FormGroup;

  constructor() {
    const group: Record<string, FormControl> = {};
    for (const ctrl of this.data.controls) {
      const value =
        this.data.currentValues?.[ctrl.key] !== undefined
          ? this.data.currentValues[ctrl.key]
          : (ctrl.initialValue ?? null);
      group[ctrl.key] = new FormControl(value);
    }
    this.form = new FormGroup(group);
  }

  protected getControl(key: string): FormControl {
    return this.form.get(key) as FormControl;
  }
  protected clear(): void {
    this.form.reset();
    this.dialogRef.close({ filters: {}, cleared: true });
  }
  protected apply(): void {
    this.dialogRef.close({ filters: this.form.getRawValue(), cleared: false });
  }
}

@Component({
  selector: 'co-filter-table',
  standalone: true,
  imports: [MatButtonModule, CoIcon],
  template: `
    <button mat-stroked-button type="button" (click)="open()">
      <span class="co-btn-inner">
        <co-icon icon="filter_list" size="1.1rem" />
        <span>{{ label() }}</span>
      </span>
    </button>
  `,
  styles: [
    `
      .co-btn-inner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        line-height: 1.25;
      }
    `,
  ],
})
export class CoFilterTable<T = Record<string, unknown>> {
  private readonly dialog = inject(MatDialog);
  readonly controls = input.required<readonly ModalFilterControl[]>();
  readonly currentValues = input<Readonly<Record<string, unknown>>>({});
  readonly title = input<string>('Filters');
  readonly label = input<string>('Filter');
  readonly filterChange = output<FilterTableEvent<T>>();

  protected open(): void {
    const ref = this.dialog.open<CoModalFilter, ModalFilterData, FilterTableEvent<T> | undefined>(
      CoModalFilter,
      {
        data: {
          title: this.title(),
          controls: this.controls(),
          currentValues: this.currentValues(),
        },
      },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) this.filterChange.emit(result);
    });
  }
}
