import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  type ControlValueAccessor,
  type FormControl,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { type ErrorMessages, type MaterialIcon } from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';

export interface CoCheckboxOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}

export type CoCheckboxGroupVariant = 'standard' | 'cards';

/**
 * Accessible Checkbox Group (`co-checkbox-group`) supporting `standard` animated checkboxes
 * and rich selectable `cards`, optional indeterminate "Select all" control, `maxSelected` guard,
 * `[control]` binding, `[(value)]` model, and `ControlValueAccessor` for Reactive Forms.
 */
@Component({
  selector: 'co-checkbox-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, CoIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CoCheckboxGroup),
      multi: true,
    },
  ],
  template: `
    <fieldset class="co-cbg-fieldset" [disabled]="isDisabled()">
      @if (name() || showSelectAll()) {
        <div class="co-cbg-header">
          @if (name()) {
            <legend class="co-cbg-legend">
              {{ name() }}
              @if (required()) {
                <span aria-hidden="true">*</span>
              }
            </legend>
          }
          @if (showSelectAll() && selectableOptions().length > 0) {
            <button
              type="button"
              role="checkbox"
              class="co-cbg-select-all"
              [attr.aria-checked]="selectAllAriaChecked()"
              [disabled]="isDisabled()"
              (click)="toggleSelectAll()"
            >
              <span
                class="co-cbg-box co-cbg-box--sm"
                [class.co-cbg-box--checked]="allSelected()"
                [class.co-cbg-box--indeterminate]="someSelected()"
                aria-hidden="true"
              >
                @if (someSelected()) {
                  <span class="co-cbg-dash"></span>
                } @else {
                  <svg class="co-cbg-check" viewBox="0 0 12 10" fill="none">
                    <path
                      d="M1.5 5.2L4.5 8.2L10.5 1.8"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                }
              </span>
              <span>{{ selectAllLabel() }}</span>
            </button>
          }
        </div>
      }

      <div
        class="co-cbg-list"
        [class.co-cbg-list--row]="orientation() === 'horizontal'"
        [class.co-cbg-list--cards]="variant() === 'cards'"
        role="group"
        [attr.aria-label]="name() || 'Checkbox group'"
      >
        @for (opt of options(); track opt.value) {
          <button
            type="button"
            role="checkbox"
            [class]="variant() === 'cards' ? 'co-cbg-card' : 'co-cbg-item'"
            [class.co-cbg-card--selected]="variant() === 'cards' && isChecked(opt.value)"
            [class.co-cbg-item--selected]="variant() === 'standard' && isChecked(opt.value)"
            [attr.aria-checked]="isChecked(opt.value)"
            [disabled]="isOptionDisabled(opt)"
            (click)="toggleOption(opt)"
          >
            @if (variant() === 'cards' && opt.icon) {
              <co-icon class="co-cbg-icon" [icon]="opt.icon" size="1.2rem" />
            }
            @if (variant() === 'standard') {
              <span
                class="co-cbg-box"
                [class.co-cbg-box--checked]="isChecked(opt.value)"
                aria-hidden="true"
              >
                <svg class="co-cbg-check" viewBox="0 0 12 10" fill="none">
                  <path
                    d="M1.5 5.2L4.5 8.2L10.5 1.8"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            }
            <span class="co-cbg-body">
              <span class="co-cbg-label">{{ opt.label }}</span>
              @if (opt.description) {
                <small class="co-cbg-desc">{{ opt.description }}</small>
              }
            </span>
            @if (variant() === 'cards') {
              <span
                class="co-cbg-box"
                [class.co-cbg-box--checked]="isChecked(opt.value)"
                aria-hidden="true"
              >
                <svg class="co-cbg-check" viewBox="0 0 12 10" fill="none">
                  <path
                    d="M1.5 5.2L4.5 8.2L10.5 1.8"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            }
          </button>
        }
      </div>

      @if (hint()) {
        <span class="co-cbg-hint">{{ hint() }}</span>
      }
      @if (controlError()) {
        <mat-error class="co-cbg-error">{{ controlError() }}</mat-error>
      }
    </fieldset>
  `,
  styles: [
    `
      :host {
        display: block;
        font-family: var(--co-form-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-cbg-fieldset {
        border: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-cbg-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-cbg-legend {
        padding: 0;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
      }
      .co-cbg-select-all {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.2rem 0.45rem;
        border: none;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 500;
        cursor: pointer;
        transition:
          background 150ms ease,
          color 150ms ease;
      }
      .co-cbg-select-all:hover:not(:disabled) {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
      }
      .co-cbg-select-all:focus-visible {
        outline: 2px solid var(--co-form-accent, var(--co-accent, #1652cc));
        outline-offset: 2px;
      }
      .co-cbg-list {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .co-cbg-list--row {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 0.65rem;
      }
      .co-cbg-list--cards {
        display: grid;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-cbg-list--cards.co-cbg-list--row {
        grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      }
      /* Standard item */
      .co-cbg-item {
        appearance: none;
        display: inline-flex;
        align-items: flex-start;
        gap: 0.6rem;
        padding: 0.35rem 0.5rem;
        border: none;
        border-radius: var(--co-radius-md, 6px);
        background: transparent;
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition:
          background 150ms ease,
          transform 110ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cbg-item:hover:not(:disabled) {
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-cbg-item:active:not(:disabled) {
        transform: scale(0.99);
      }
      .co-cbg-item:focus-visible {
        outline: 2px solid var(--co-form-accent, var(--co-accent, #1652cc));
        outline-offset: 2px;
      }
      .co-cbg-item:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      /* Card item */
      .co-cbg-card {
        appearance: none;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 0.9rem;
        border-radius: var(--co-form-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-form-border, var(--co-border-subtle, #deded9));
        background: var(--co-form-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition:
          border-color 180ms ease,
          background 180ms ease,
          transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cbg-card:hover:not(:disabled) {
        border-color: var(--co-form-accent, var(--co-accent, #1652cc));
        transform: translateY(-1px);
      }
      .co-cbg-card:active:not(:disabled) {
        transform: translateY(0);
      }
      .co-cbg-card--selected {
        border-color: var(--co-form-accent, var(--co-accent, #1652cc));
        background: color-mix(
          in srgb,
          var(--co-form-accent, var(--co-accent, #1652cc)) 10%,
          var(--co-form-bg, var(--co-surface-layer-1, #ffffff))
        );
      }
      .co-cbg-card:focus-visible {
        outline: 2px solid var(--co-form-accent, var(--co-accent, #1652cc));
        outline-offset: 2px;
      }
      .co-cbg-card:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .co-cbg-icon {
        color: var(--co-form-accent, var(--co-accent, #1652cc));
        flex-shrink: 0;
      }
      /* Animated checkbox box */
      .co-cbg-box {
        width: 18px;
        height: 18px;
        margin-top: 1px;
        border-radius: var(--co-radius-sm, 4px);
        border: 2px solid var(--co-border-strong, #8a8a84);
        background: transparent;
        color: var(--co-accent-contrast, #f6f6f6);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition:
          background 180ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 180ms ease,
          transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cbg-box--sm {
        width: 16px;
        height: 16px;
        margin-top: 0;
      }
      .co-cbg-box--checked,
      .co-cbg-box--indeterminate {
        background: var(--co-form-accent, var(--co-accent, #1652cc));
        border-color: var(--co-form-accent, var(--co-accent, #1652cc));
      }
      .co-cbg-check {
        width: 11px;
        height: 10px;
        opacity: 0;
        transform: scale(0.5);
        transition:
          opacity 140ms ease,
          transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cbg-box--checked .co-cbg-check {
        opacity: 1;
        transform: scale(1);
      }
      .co-cbg-dash {
        width: 8px;
        height: 2px;
        border-radius: 2px;
        background: currentColor;
      }
      .co-cbg-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }
      .co-cbg-label {
        font-size: 0.86rem;
        font-weight: 500;
        line-height: 1.3;
      }
      .co-cbg-desc {
        font-size: 0.75rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
        line-height: 1.35;
      }
      .co-cbg-hint {
        font-size: 0.75rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-cbg-error {
        font-size: 0.75rem;
      }
      @media (prefers-reduced-motion: reduce) {
        .co-cbg-item,
        .co-cbg-card,
        .co-cbg-box,
        .co-cbg-check {
          transition: none;
        }
      }
    `,
  ],
})
export class CoCheckboxGroup<T = string> implements ControlValueAccessor {
  readonly name = input<string>('');
  readonly options = input.required<readonly CoCheckboxOption<T>[]>();
  readonly control = input<FormControl<readonly T[] | null> | null>(null);
  readonly value = model<readonly T[]>([]);
  readonly variant = input<CoCheckboxGroupVariant>('standard');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly showSelectAll = input<boolean>(false);
  readonly selectAllLabel = input<string>('Select all');
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly maxSelected = input<number | null>(null);
  readonly hint = input<string>('');
  readonly errorMessages = input<ErrorMessages>({});

  readonly selectionChange = output<readonly T[]>();

  private readonly formDisabled = signal(false);
  private readonly controlTick = signal(0);

  private onChange: (val: readonly T[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected readonly selectedValues = computed<readonly T[]>(() => {
    this.controlTick();
    const ctrl = this.control();
    if (ctrl) {
      return ctrl.value ?? [];
    }
    return this.value();
  });

  protected readonly selectableOptions = computed(() =>
    this.options().filter((opt) => !opt.disabled),
  );

  protected readonly allSelected = computed(() => {
    const selectable = this.selectableOptions();
    if (selectable.length === 0) return false;
    const selected = this.selectedValues();
    return selectable.every((opt) => selected.includes(opt.value));
  });

  protected readonly someSelected = computed(() => {
    const selectable = this.selectableOptions();
    if (selectable.length === 0) return false;
    const selected = this.selectedValues();
    const count = selectable.filter((opt) => selected.includes(opt.value)).length;
    return count > 0 && count < selectable.length;
  });

  protected readonly selectAllAriaChecked = computed<'true' | 'false' | 'mixed'>(() => {
    if (this.allSelected()) return 'true';
    if (this.someSelected()) return 'mixed';
    return 'false';
  });

  protected readonly controlError = computed<string | null>(() => {
    this.controlTick();
    const ctrl = this.control();
    if (!ctrl || !ctrl.touched || !ctrl.errors) return null;
    const custom = this.errorMessages();
    const [firstKey] = Object.keys(ctrl.errors);
    if (!firstKey) return null;
    const handler = custom[firstKey];
    if (typeof handler === 'function') return handler(ctrl.errors);
    if (typeof handler === 'string') return handler;
    return firstKey === 'required' ? 'This field is required' : 'Invalid selection';
  });

  constructor() {
    effect((onCleanup) => {
      const ctrl = this.control();
      if (!ctrl) return;
      const sub = ctrl.events.subscribe(() => this.controlTick.update((n) => n + 1));
      onCleanup(() => sub.unsubscribe());
    });
  }

  writeValue(val: readonly T[] | null | undefined): void {
    this.value.set(Array.isArray(val) ? [...val] : []);
  }

  registerOnChange(fn: (val: readonly T[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected isChecked(val: T): boolean {
    return this.selectedValues().includes(val);
  }

  protected isOptionDisabled(opt: CoCheckboxOption<T>): boolean {
    if (this.isDisabled() || opt.disabled) return true;
    const limit = this.maxSelected();
    if (limit !== null && limit > 0 && !this.isChecked(opt.value)) {
      return this.selectedValues().length >= limit;
    }
    return false;
  }

  protected toggleOption(opt: CoCheckboxOption<T>): void {
    if (this.isOptionDisabled(opt)) return;
    const current = this.selectedValues();
    const exists = current.includes(opt.value);
    const next = exists ? current.filter((v) => v !== opt.value) : [...current, opt.value];
    this.commitSelection(next);
  }

  protected toggleSelectAll(): void {
    if (this.isDisabled()) return;
    const selectable = this.selectableOptions();
    if (this.allSelected()) {
      const selectableSet = new Set(selectable.map((o) => o.value));
      const next = this.selectedValues().filter((v) => !selectableSet.has(v));
      this.commitSelection(next);
      return;
    }
    const limit = this.maxSelected();
    const current = this.selectedValues();
    const merged = [...current];
    for (const opt of selectable) {
      if (!merged.includes(opt.value)) {
        if (limit !== null && limit > 0 && merged.length >= limit) break;
        merged.push(opt.value);
      }
    }
    this.commitSelection(merged);
  }

  private commitSelection(next: readonly T[]): void {
    this.value.set(next);
    const ctrl = this.control();
    if (ctrl) {
      ctrl.setValue(next);
      ctrl.markAsDirty();
      ctrl.markAsTouched();
      this.controlTick.update((n) => n + 1);
    }
    this.onTouched();
    this.onChange(next);
    this.selectionChange.emit(next);
  }
}
