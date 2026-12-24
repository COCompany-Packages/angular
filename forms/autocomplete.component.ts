import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  input,
  model,
  type OnInit,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  NG_VALUE_ACCESSOR,
  type ControlValueAccessor,
  type FormControl,
} from '@angular/forms';
import {
  MatAutocompleteModule,
  type MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import type { ErrorMessages, MaterialIcon } from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';

export interface CoAutocompleteOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}

/**
 * Accessible Autocomplete form field (`co-autocomplete`) supporting local filtering,
 * async/remote search (`searchChange` + `loading`), option icons/descriptions, clear button,
 * `[control]`, `formControlName` (`ControlValueAccessor`), SSR-safe initial value seeding,
 * and full CSS token parameterization.
 */
@Component({
  selector: 'co-autocomplete',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatAutocompleteModule, CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CoAutocomplete),
      multi: true,
    },
  ],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      <mat-label>{{ name() }}</mat-label>

      @if (prefixIcon()) {
        <span matIconPrefix class="co-ac-prefix" aria-hidden="true">
          <co-icon [icon]="prefixIcon()!" size="1.15rem" />
        </span>
      }

      <input
        #inputEl
        type="text"
        matInput
        [value]="queryText()"
        [placeholder]="placeHolder()"
        [required]="required()"
        [disabled]="isDisabled()"
        [matAutocomplete]="auto"
        (input)="onQueryInput($event)"
        (focus)="onFocus()"
        (blur)="onBlur()"
      />

      <span matSuffix class="co-ac-suffix">
        @if (loading()) {
          <span class="co-ac-spinner" aria-hidden="true"></span>
        }
        @if (clearable() && queryText() && !isDisabled()) {
          <button
            type="button"
            class="co-ac-clear"
            [attr.aria-label]="clearAriaLabel()"
            (mousedown)="$event.preventDefault()"
            (click)="clear()"
          >
            <co-icon icon="close" size="1rem" />
          </button>
        }
      </span>

      <mat-autocomplete
        #auto="matAutocomplete"
        [autoActiveFirstOption]="true"
        [displayWith]="displayOption"
        (optionSelected)="onOptionSelected($event)"
      >
        @if (filteredOptions().length === 0) {
          <mat-option [disabled]="true" class="co-ac-empty">
            {{ noResultsLabel() }}
          </mat-option>
        } @else {
          @for (opt of filteredOptions(); track opt.value) {
            <mat-option [value]="opt" [disabled]="opt.disabled ?? false">
              <span class="co-ac-opt">
                @if (opt.icon) {
                  <co-icon class="co-ac-opt-icon" [icon]="opt.icon" size="1.1rem" />
                }
                <span class="co-ac-opt-text">
                  <span class="co-ac-opt-label">{{ opt.label }}</span>
                  @if (opt.description) {
                    <small class="co-ac-opt-desc">{{ opt.description }}</small>
                  }
                </span>
              </span>
            </mat-option>
          }
        }
      </mat-autocomplete>

      @if (hint() && !showError()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (showError()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-form-field {
        width: 100%;
      }
      .co-ac-prefix {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding-left: 0.75rem;
        padding-right: 0.35rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-ac-suffix {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding-right: 0.45rem;
      }
      .co-ac-clear {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
        cursor: pointer;
        transition: background-color 140ms ease, transform 140ms ease;
      }
      .co-ac-clear:hover {
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-ac-clear:active {
        transform: scale(0.9);
      }
      .co-ac-spinner {
        width: 16px;
        height: 16px;
        border-radius: 999px;
        border: 2px solid var(--co-border-strong, #8a8a84);
        border-top-color: var(--co-form-accent, var(--co-accent, #1652cc));
        animation: co-ac-spin 700ms linear infinite;
      }
      .co-ac-opt {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        line-height: 1.3;
      }
      .co-ac-opt-icon {
        color: var(--co-form-accent, var(--co-accent, #1652cc));
      }
      .co-ac-opt-text {
        display: flex;
        flex-direction: column;
      }
      .co-ac-opt-label {
        font-size: 0.875rem;
        font-weight: 500;
      }
      .co-ac-opt-desc {
        font-size: 0.74rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
      }
      @keyframes co-ac-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class CoAutocomplete<T = string> implements ControlValueAccessor, OnInit {
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  readonly name = input.required<string>();
  readonly options = input<readonly CoAutocompleteOption<T>[]>([]);
  readonly value = model<T | null>(null);
  readonly control = input<FormControl<T | null> | null>(null);
  readonly placeHolder = input<string>('');
  readonly prefixIcon = input<MaterialIcon | null>('search');
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly clearable = input<boolean>(true);
  readonly allowFreeText = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly hint = input<string>('');
  readonly noResultsLabel = input<string>('No matching options');
  readonly clearAriaLabel = input<string>('Clear selection');
  readonly errorMessages = input<ErrorMessages>({});
  readonly filterFn = input<((option: CoAutocompleteOption<T>, query: string) => boolean) | null>(
    null,
  );

  readonly searchChange = output<string>();
  readonly optionSelect = output<CoAutocompleteOption<T> | null>();

  protected readonly queryText = signal<string>('');
  private readonly cvaDisabled = signal<boolean>(false);
  private readonly controlStatusTick = signal<number>(0);

  private onChangeFn: (val: T | null) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;

  protected readonly displayOption = (val: CoAutocompleteOption<T> | string | null): string => {
    if (typeof val === 'string') return val;
    return val?.label ?? '';
  };

  protected readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || Boolean(this.control()?.disabled),
  );

  protected readonly filteredOptions = computed(() => {
    const q = this.queryText().trim().toLowerCase();
    const list = this.options();
    if (!q) return list;
    const customFilter = this.filterFn();
    if (customFilter) {
      return list.filter((opt) => customFilter(opt, q));
    }
    return list.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false) ||
        String(opt.value).toLowerCase().includes(q),
    );
  });

  protected readonly errorMessage = computed(() => {
    this.controlStatusTick();
    const ctrl = this.control();
    const errors = ctrl?.errors;
    if (!errors) return '';
    const custom = this.errorMessages();
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return '';
    if (custom[firstKey]) return custom[firstKey];
    if (firstKey === 'required') return 'This field is required';
    return 'Invalid selection';
  });

  protected readonly showError = computed(() => {
    this.controlStatusTick();
    const ctrl = this.control();
    return Boolean(ctrl && ctrl.touched && this.errorMessage());
  });

  constructor() {
    // Sync value model + options -> displayed query text
    effect(() => {
      const val = this.value();
      const opts = this.options();
      untracked(() => {
        if (val === null || val === undefined || val === '') {
          return;
        }
        const matched = opts.find((o) => o.value === val);
        this.setDisplayText(matched ? matched.label : String(val));
      });
    });

    // Optional FormControl synchronization
    effect((onCleanup) => {
      const ctrl = this.control();
      if (!ctrl) return;
      untracked(() => this.syncFromValue(ctrl.value));
      const subVal = ctrl.valueChanges.subscribe((next) => {
        this.controlStatusTick.update((n) => n + 1);
        this.syncFromValue(next);
      });
      const subStatus = ctrl.statusChanges.subscribe(() => {
        this.controlStatusTick.update((n) => n + 1);
      });
      onCleanup(() => {
        subVal.unsubscribe();
        subStatus.unsubscribe();
      });
    });
  }

  ngOnInit(): void {
    const ctrl = this.control();
    if (ctrl && ctrl.value !== null && ctrl.value !== undefined) {
      this.syncFromValue(ctrl.value);
    } else if (this.value() !== null && this.value() !== undefined) {
      this.syncFromValue(this.value());
    }
  }

  writeValue(val: T | null | undefined): void {
    this.syncFromValue(val ?? null);
  }

  registerOnChange(fn: (val: T | null) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  clear(): void {
    this.setDisplayText('');
    this.searchChange.emit('');
    this.optionSelect.emit(null);
    this.commitValue(null);
  }

  protected onFocus(): void {
    this.searchChange.emit(this.queryText());
  }

  protected onQueryInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.queryText.set(raw);
    this.searchChange.emit(raw);

    if (!raw.trim()) {
      this.commitValue(null);
    } else if (this.allowFreeText()) {
      this.commitValue(raw as unknown as T);
    }
  }

  protected onOptionSelected(event: MatAutocompleteSelectedEvent): void {
    const opt = event.option.value as CoAutocompleteOption<T>;
    if (!opt) return;
    this.setDisplayText(opt.label);
    this.optionSelect.emit(opt);
    this.commitValue(opt.value);
  }

  protected onBlur(): void {
    this.onTouchedFn();
    const ctrl = this.control();
    if (ctrl) {
      ctrl.markAsTouched();
      this.controlStatusTick.update((n) => n + 1);
    }
    if (!this.allowFreeText()) {
      const currentVal = this.value();
      const matched = this.options().find((o) => o.value === currentVal);
      if (matched) {
        this.setDisplayText(matched.label);
      } else {
        const exactByLabel = this.options().find(
          (o) => o.label.toLowerCase() === this.queryText().trim().toLowerCase(),
        );
        if (exactByLabel && !exactByLabel.disabled) {
          this.setDisplayText(exactByLabel.label);
          this.optionSelect.emit(exactByLabel);
          this.commitValue(exactByLabel.value);
        } else {
          this.setDisplayText('');
          if (currentVal !== null) this.commitValue(null);
        }
      }
    }
  }

  private setDisplayText(text: string): void {
    this.queryText.set(text);
    const el = this.inputEl()?.nativeElement;
    if (el && el.value !== text) {
      el.value = text;
    }
  }

  private syncFromValue(val: T | null): void {
    this.value.set(val);
    if (val === null || val === undefined || val === '') {
      this.setDisplayText('');
      return;
    }
    const matched = this.options().find((o) => o.value === val);
    this.setDisplayText(matched ? matched.label : String(val));
  }

  private commitValue(next: T | null): void {
    this.value.set(next);
    this.onChangeFn(next);
    this.onTouchedFn();
    const ctrl = this.control();
    if (ctrl && ctrl.value !== next) {
      ctrl.setValue(next);
      ctrl.markAsDirty();
      ctrl.markAsTouched();
      this.controlStatusTick.update((n) => n + 1);
    }
  }
}
