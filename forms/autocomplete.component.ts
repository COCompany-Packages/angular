import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  MatAutocompleteModule,
  type MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { type ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput, MatInputModule } from '@angular/material/input';
import { CO_LABELS_CONFIG, type MaterialIcon } from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';
import { CoColorDirective, CoFormControlBase } from '@co-company/angular/directives';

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
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatFormFieldModule, MatInputModule, MatAutocompleteModule, CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      @if (displayLabel()) {
        <mat-label>{{ displayLabel() }}</mat-label>
      }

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
        [readonly]="isReadonly()"
        [required]="isRequired()"
        [disabled]="isDisabled()"
        [matAutocomplete]="auto"
        [errorStateMatcher]="errorStateMatcher"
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
            [attr.aria-label]="resolvedClearAriaLabel()"
            (mousedown)="$event.preventDefault()"
            (click)="clear()"
          >
            <co-icon icon="close" size="1rem" />
          </button>
        }
      </span>

      <mat-autocomplete
        #auto="matAutocomplete"
        [class]="overlayPanelClass"
        [autoActiveFirstOption]="true"
        [displayWith]="displayOption"
        (opened)="syncOverlayColor(true)"
        (optionSelected)="onOptionSelected($event)"
      >
        @if (filteredOptions().length === 0) {
          <mat-option [disabled]="true" class="co-ac-empty">
            {{ resolvedNoResultsLabel() }}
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
        color: inherit;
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
        color: inherit;
        cursor: pointer;
        transition: background-color 140ms ease, color 140ms ease, transform 140ms ease;
      }
      .co-ac-clear:hover {
        background: color-mix(in srgb, var(--co-form-accent, var(--co-accent, #1652cc)) 14%, transparent);
        color: var(--co-form-accent, var(--co-accent, #1652cc));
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
export class CoAutocomplete<T = string> extends CoFormControlBase<T | null> {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly matInputRef = viewChild(MatInput);

  readonly options = input<readonly CoAutocompleteOption<T>[]>([]);
  readonly placeHolder = input<string>('');
  readonly prefixIcon = input<MaterialIcon | null>('search');
  readonly clearable = input<boolean>(true);
  readonly allowFreeText = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly hint = input<string>('');
  readonly noResultsLabel = input<string | undefined>(undefined);
  readonly clearAriaLabel = input<string | undefined>(undefined);

  protected readonly resolvedNoResultsLabel = computed(
    () =>
      this.noResultsLabel() ??
      this.labels?.forms?.noResults ??
      this.labels?.common?.noResults ??
      'No matching options',
  );
  protected readonly resolvedClearAriaLabel = computed(
    () =>
      this.clearAriaLabel() ??
      this.labels?.forms?.clearAriaLabel ??
      this.labels?.common?.clear ??
      'Clear selection',
  );
  readonly filterFn = input<((option: CoAutocompleteOption<T>, query: string) => boolean) | null>(
    null,
  );

  readonly searchChange = output<string>();
  readonly optionSelect = output<CoAutocompleteOption<T> | null>();

  protected readonly queryText = signal<string>('');
  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  protected readonly displayOption = (val: CoAutocompleteOption<T> | string | null): string => {
    if (typeof val === 'string') return val;
    return val?.label ?? '';
  };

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

  constructor() {
    super();
    effect(() => {
      this.showError();
      this.matInputRef()?.updateErrorState();
    });
    effect(() => {
      const val = this.currentValue();
      const opts = this.options();
      untracked(() => {
        this.syncDisplayFromValue(val, opts);
      });
    });
  }

  protected override getEmptyValue(): T | null {
    return null;
  }

  protected override onExternalValueSync(val: T | null): void {
    this.syncDisplayFromValue(val, this.options());
  }

  clear(): void {
    if (this.isDisabled() || this.isReadonly()) return;
    this.setDisplayText('');
    this.searchChange.emit('');
    this.optionSelect.emit(null);
    this.commitUserValue(null);
    this.markTouched();
  }

  protected onFocus(): void {
    this.searchChange.emit(this.queryText());
  }

  protected onQueryInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.queryText.set(raw);
    this.searchChange.emit(raw);

    if (!raw.trim()) {
      this.commitUserValue(null);
    } else if (this.allowFreeText()) {
      this.commitUserValue(raw as unknown as T);
    }
  }

  protected onOptionSelected(event: MatAutocompleteSelectedEvent): void {
    const opt = event.option.value as CoAutocompleteOption<T>;
    if (!opt) return;
    this.setDisplayText(opt.label);
    this.optionSelect.emit(opt);
    this.commitUserValue(opt.value);
    this.markTouched();
  }

  protected onBlur(): void {
    this.markTouched();
    this.matInputRef()?.updateErrorState();
    if (!this.allowFreeText()) {
      const currentVal = this.currentValue();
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
          this.commitUserValue(exactByLabel.value);
        } else {
          this.setDisplayText('');
          if (currentVal !== null) this.commitUserValue(null);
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

  private syncDisplayFromValue(val: T | null, opts: readonly CoAutocompleteOption<T>[]): void {
    if (val === null || val === undefined || val === '') {
      this.setDisplayText('');
      return;
    }
    const matched = opts.find((o) => o.value === val);
    this.setDisplayText(matched ? matched.label : String(val));
  }
}
