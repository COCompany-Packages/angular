import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { TextFieldModule } from '@angular/cdk/text-field';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
  type Signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule, type MatCheckboxChange } from '@angular/material/checkbox';
import { MatChipsModule, MatChipGrid, type MatChipInputEvent } from '@angular/material/chips';
import { type ErrorStateMatcher } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput, MatInputModule } from '@angular/material/input';
import { MatRadioModule, type MatRadioChange } from '@angular/material/radio';
import { MatSelect, MatSelectModule, type MatSelectChange } from '@angular/material/select';
import { MatSlideToggleModule, type MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatTimepickerModule } from '@angular/material/timepicker';
import {
  applyColorVarsToElement,
  CO_FORM_ERROR_MESSAGES,
  CO_LABELS_CONFIG,
  type DateRangeText,
  type ErrorMessages,
  type HTMLInputTypeAttributeText,
  type MaterialIcon,
  type PickerTypes,
  type SelectOptionsData,
  type TemporalRangeValue,
} from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';
import {
  CO_DEFAULT_FORM_ERROR_MESSAGES,
  CoBooleanControlBase,
  CoColorDirective,
  CoFormControlBase,
} from '@co-company/angular/directives';
import { merge, startWith, switchMap } from 'rxjs';

export {
  CoColorPicker,
  CoProgressBar,
  CoSlider,
  type CoColorPickerShape,
  type CoColorPickerSize,
  type CoColorPickerVariant,
  type CoProgressMode,
  type CoProgressSize,
  type CoProgressVariant,
  type CoSliderLayout,
  type CoSliderSize,
} from '@co-company/angular/components/ui';
export {
  CO_DEFAULT_FORM_ERROR_MESSAGES,
  CoBooleanControlBase,
  CoFormControlBase,
} from '@co-company/angular/directives';
export {
  CoCheckboxGroup,
  type CoCheckboxGroupVariant,
  type CoCheckboxOption,
} from './checkbox-group.component';
export { CoAutocomplete, type CoAutocompleteOption } from './autocomplete.component';
import {
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  TemporalDateAdapter,
} from './temporal-date-adapter';

export { provideTemporalDateAdapter, TEMPORAL_DATE_FORMATS, TemporalDateAdapter };

export const DEFAULT_FORM_ERROR_MESSAGES: ErrorMessages = CO_DEFAULT_FORM_ERROR_MESSAGES;

export function createControlErrorSignal(
  controlSignal: Signal<AbstractControl | null | undefined>,
  customMessagesSignal: Signal<ErrorMessages>,
): Signal<string> {
  const globalMessages = inject(CO_FORM_ERROR_MESSAGES, { optional: true });

  const statusTick = toSignal(
    toObservable(controlSignal).pipe(
      switchMap((ctrl) =>
        ctrl ? merge(ctrl.statusChanges, ctrl.valueChanges).pipe(startWith(ctrl.status)) : [null],
      ),
    ),
    { initialValue: null },
  );

  return computed(() => {
    statusTick();
    const ctrl = controlSignal();
    if (!ctrl || !ctrl.errors) {
      return '';
    }
    const merged: ErrorMessages = {
      ...DEFAULT_FORM_ERROR_MESSAGES,
      ...(globalMessages ?? {}),
      ...customMessagesSignal(),
    };
    for (const [key, value] of Object.entries(ctrl.errors)) {
      const template = merged[key];
      if (typeof template === 'function') {
        return template(typeof value === 'object' && value !== null ? value : ctrl.errors);
      }
      if (typeof template === 'string') {
        return template;
      }
    }
    return 'Invalid value.';
  });
}

// ─── 1. CoInput ───────────────────────────────────────────────────────

@Component({
  selector: 'co-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatFormFieldModule, MatInputModule, MatButtonModule, CoIcon],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      @if (displayLabel()) {
        <mat-label>{{ displayLabel() }}</mat-label>
      }
      <input
        matInput
        [attr.name]="fieldName() || null"
        [type]="resolvedType()"
        [placeholder]="placeHolder()"
        [autocomplete]="autocomplete()"
        [attr.enterkeyhint]="enterkeyhint() || null"
        [attr.spellcheck]="disableSpellcheck() ? 'false' : null"
        [readonly]="isReadonly()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [min]="min()"
        [max]="max()"
        [attr.maxlength]="maxLength()"
        [value]="displayValue()"
        [errorStateMatcher]="errorStateMatcher"
        (keydown.enter)="onEnter($event)"
        (input)="onNativeInput($event)"
        (blur)="markTouched()"
      />
      @if (type() === 'password') {
        <button
          mat-icon-button
          matIconSuffix
          type="button"
          class="co-password-toggle"
          [disabled]="isDisabled()"
          [attr.aria-label]="hidePassword() ? 'Show password' : 'Hide password'"
          (click)="hidePassword.set(!hidePassword())"
        >
          <co-icon [icon]="hidePassword() ? 'visibility' : 'visibility_off'" />
        </button>
      }
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [
    `
      :host { display: block; width: 100%; }
      .co-form-field { width: 100%; }
      .co-password-toggle {
        color: var(--co-text-secondary, #4a4a46);
        --mat-icon-button-icon-color: currentColor;
        transition: color 160ms ease;
      }
      .co-form-field.mat-focused .co-password-toggle {
        color: var(--co-accent, #1652cc);
      }
      .co-form-field.mat-form-field-invalid .co-password-toggle {
        color: var(--co-status-error, #c91d26);
      }
      .co-form-field.mat-form-field-invalid:hover .co-password-toggle {
        color: var(--mat-sys-on-error-container, var(--co-status-error, #c91d26));
      }
    `,
  ],
})
export class CoInput extends CoFormControlBase<string | number | null> {
  readonly fieldName = input<string>('');
  readonly placeHolder = input<string>('');
  readonly type = input<HTMLInputTypeAttributeText>('text');
  readonly autocomplete = input<string>('off');
  readonly enterkeyhint = input<string>('');
  readonly hint = input<string>('');
  readonly submitOnEnter = input<boolean>(true);
  readonly min = input<string | number | null | undefined>(null);
  readonly max = input<string | number | null | undefined>(null);
  readonly maxLength = input<number | null | undefined>(null);

  protected readonly hidePassword = signal<boolean>(true);
  private readonly matInputRef = viewChild(MatInput);
  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  protected readonly resolvedType = computed(() =>
    this.type() === 'password' && !this.hidePassword() ? 'text' : this.type(),
  );
  protected readonly disableSpellcheck = computed(
    () => this.type() === 'email' || this.type() === 'url' || this.type() === 'password',
  );
  protected readonly displayValue = computed<string>(() => {
    const v = this.currentValue();
    return v === null || v === undefined ? '' : String(v);
  });

  constructor() {
    super();
    effect(() => {
      this.showError();
      this.matInputRef()?.updateErrorState();
    });
    effect((onCleanup) => {
      const ctrl = this.control();
      const minVal = this.min();
      const maxVal = this.max();
      if (!ctrl) return;
      const validators: ValidatorFn[] = [];
      if (typeof minVal === 'number') validators.push(Validators.min(minVal));
      if (typeof maxVal === 'number') validators.push(Validators.max(maxVal));
      if (validators.length > 0) {
        ctrl.addValidators(validators);
        ctrl.updateValueAndValidity({ emitEvent: false });
        onCleanup(() => ctrl.removeValidators(validators));
      }
    });
  }

  protected override getEmptyValue(): string | number | null {
    return null;
  }

  protected override markTouched(): void {
    super.markTouched();
    this.matInputRef()?.updateErrorState();
  }

  protected onNativeInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    if (this.type() === 'number') {
      if (raw === '') {
        this.commitUserValue(null);
      } else {
        const parsed = Number(raw);
        this.commitUserValue(Number.isNaN(parsed) ? null : parsed);
      }
      this.matInputRef()?.updateErrorState();
      return;
    }
    this.commitUserValue(raw);
    this.matInputRef()?.updateErrorState();
  }

  protected onEnter(event: Event): void {
    if (!this.submitOnEnter()) event.preventDefault();
  }
}

// ─── 2. CoSelect<T> ───────────────────────────────────────────────────

@Component({
  selector: 'co-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatFormFieldModule, MatSelectModule],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      @if (displayLabel()) {
        <mat-label>{{ displayLabel() }}</mat-label>
      }
      <mat-select
        [value]="currentValue()"
        [multiple]="isMultiple()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [compareWith]="compareValues"
        [panelClass]="overlayPanelClass"
        [errorStateMatcher]="errorStateMatcher"
        (openedChange)="syncOverlayColor($event)"
        (selectionChange)="onSelectChange($event)"
        (blur)="markTouched()"
      >
        @for (opt of options(); track opt.value) {
          <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
        }
      </mat-select>
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [
    `
      :host { display: block; width: 100%; }
      .co-form-field { width: 100%; }
      .co-password-toggle {
        color: var(--co-text-secondary, #4a4a46);
        --mat-icon-button-icon-color: currentColor;
        transition: color 160ms ease;
      }
      .co-form-field.mat-focused .co-password-toggle {
        color: var(--co-accent, #1652cc);
      }
      .co-form-field.mat-form-field-invalid .co-password-toggle {
        color: var(--co-status-error, #c91d26);
      }
      .co-form-field.mat-form-field-invalid:hover .co-password-toggle {
        color: var(--mat-sys-on-error-container, var(--co-status-error, #c91d26));
      }
    `,
  ],
})
export class CoSelect<T = string | number> extends CoFormControlBase<T | readonly T[] | null> {
  private readonly matSelectRef = viewChild(MatSelect);
  readonly options = input.required<readonly SelectOptionsData<T>[]>();
  readonly isMultiple = input<boolean>(false);
  readonly hint = input<string>('');
  readonly selectionChange = output<MatSelectChange>();

  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  constructor() {
    super();
    effect(() => {
      this.showError();
      this.matSelectRef()?.updateErrorState();
    });
  }

  protected override markTouched(): void {
    super.markTouched();
    this.matSelectRef()?.updateErrorState();
  }

  protected readonly compareValues = (a: unknown, b: unknown): boolean =>
    Object.is(a, b) ||
    (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b));

  protected override getEmptyValue(): T | readonly T[] | null {
    return null;
  }

  protected onSelectChange(event: MatSelectChange): void {
    const next = event.value as T | readonly T[] | null;
    this.commitUserValue(next);
    this.selectionChange.emit(event);
  }
}

// ─── 3. CoToggle ──────────────────────────────────────────────────────

@Component({
  selector: 'co-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatSlideToggleModule, MatFormFieldModule],
  template: `
    <div class="co-toggle-wrap">
      <div class="co-toggle">
        <mat-slide-toggle
          [checked]="currentChecked()"
          [disabled]="isDisabled()"
          [required]="isRequired()"
          [labelPosition]="labelPosition()"
          (change)="onMatToggle($event)"
          (blur)="markTouched()"
        >
          {{ displayLabel() }}
        </mat-slide-toggle>
      </div>
      @if (showError()) {
        <mat-error class="co-toggle-error">{{ errorMessage() }}</mat-error>
      }
    </div>
  `,
  styles: [
    `
      .co-toggle-wrap {
        display: inline-flex;
        flex-direction: column;
        gap: var(--co-space-1, 0.25rem);
      }
      .co-toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-toggle-error {
        font-size: 0.75rem;
      }
    `,
  ],
})
export class CoToggle extends CoBooleanControlBase {
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly toggleChange = output<MatSlideToggleChange>();

  protected onMatToggle(ev: MatSlideToggleChange): void {
    this.commitUserChecked(ev.checked);
    this.markTouched();
    this.toggleChange.emit(ev);
  }
}

// ─── 4. CoCheckbox ────────────────────────────────────────────────────

@Component({
  selector: 'co-checkbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatCheckboxModule, MatFormFieldModule],
  template: `
    <div class="co-checkbox">
      <mat-checkbox
        [checked]="currentChecked()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        (change)="onMatCheckbox($event)"
        (blur)="markTouched()"
      >
        {{ displayLabel() }}
      </mat-checkbox>
      @if (showError()) {
        <mat-error class="co-checkbox-error">{{ errorMessage() }}</mat-error>
      }
    </div>
  `,
  styles: [
    `
      .co-checkbox {
        display: flex;
        flex-direction: column;
        gap: var(--co-space-1, 0.25rem);
      }
      .co-checkbox-error {
        font-size: 0.75rem;
      }
    `,
  ],
})
export class CoCheckbox extends CoBooleanControlBase {
  protected onMatCheckbox(ev: MatCheckboxChange): void {
    this.commitUserChecked(ev.checked);
    this.markTouched();
  }
}

// ─── 5. CoInputChips ──────────────────────────────────────────────────

@Component({
  selector: 'co-input-chips',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatFormFieldModule, MatInputModule, MatChipsModule, CoIcon],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      @if (displayLabel()) {
        <mat-label>{{ displayLabel() }}</mat-label>
      }
      <mat-chip-grid
        #chipGrid
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [errorStateMatcher]="errorStateMatcher"
      >
        @for (item of items(); track item + $index) {
          <mat-chip-row [removable]="!isReadonly() && !isDisabled()" (removed)="remove(item)">
            {{ item }}
            @if (!isReadonly() && !isDisabled()) {
              <button matChipRemove [attr.aria-label]="'Remove ' + item">
                <co-icon icon="close" size="1rem" />
              </button>
            }
          </mat-chip-row>
        }
        <input
          [placeholder]="placeHolder()"
          [readonly]="isReadonly() || isAtLimit()"
          [disabled]="isDisabled()"
          [matChipInputFor]="chipGrid"
          [matChipInputSeparatorKeyCodes]="separatorKeys()"
          [matChipInputAddOnBlur]="true"
          (matChipInputTokenEnd)="add($event)"
          (blur)="markTouched()"
        />
      </mat-chip-grid>
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [
    `
      :host { display: block; width: 100%; }
      .co-form-field { width: 100%; }
      .co-password-toggle {
        color: var(--co-text-secondary, #4a4a46);
        --mat-icon-button-icon-color: currentColor;
        transition: color 160ms ease;
      }
      .co-form-field.mat-focused .co-password-toggle {
        color: var(--co-accent, #1652cc);
      }
      .co-form-field.mat-form-field-invalid .co-password-toggle {
        color: var(--co-status-error, #c91d26);
      }
      .co-form-field.mat-form-field-invalid:hover .co-password-toggle {
        color: var(--mat-sys-on-error-container, var(--co-status-error, #c91d26));
      }
    `,
  ],
})
export class CoInputChips extends CoFormControlBase<readonly string[]> {
  private readonly chipGridRef = viewChild(MatChipGrid);
  readonly placeHolder = input<string>('');
  readonly hint = input<string>('');
  readonly allowDuplicates = input<boolean>(false);
  readonly maxItems = input<number | null>(null);
  readonly separatorKeys = input<readonly number[]>([ENTER, COMMA]);

  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  constructor() {
    super();
    effect(() => {
      this.showError();
      this.chipGridRef()?.updateErrorState();
    });
  }

  protected override markTouched(): void {
    super.markTouched();
    this.chipGridRef()?.updateErrorState();
  }

  protected readonly items = computed<readonly string[]>(() => {
    const val = this.currentValue();
    return Array.isArray(val) ? val : [];
  });

  protected readonly isAtLimit = computed(() => {
    const max = this.maxItems();
    return max !== null && this.items().length >= max;
  });

  protected override getEmptyValue(): readonly string[] {
    return [];
  }

  protected override normalizeIncomingValue(raw: unknown): readonly string[] {
    return Array.isArray(raw) ? [...(raw as string[])] : [];
  }

  protected add(event: MatChipInputEvent): void {
    if (this.isReadonly() || this.isDisabled() || this.isAtLimit()) {
      event.chipInput.clear();
      return;
    }
    const raw = (event.value || '').trim();
    if (raw) {
      const current = [...this.items()];
      if (this.allowDuplicates() || !current.includes(raw)) {
        current.push(raw);
        this.commitUserValue(current);
      }
    }
    event.chipInput.clear();
  }

  protected remove(item: string): void {
    if (this.isReadonly() || this.isDisabled()) return;
    const next = this.items().filter((v) => v !== item);
    this.commitUserValue(next);
  }
}

// ─── 6. CoDatePicker (Temporal.PlainDateTime / TemporalRangeValue) ───

/**
 * Unified Temporal-native date, date-range, and time picker backed by `TemporalDateAdapter`
 * (`Temporal.PlainDateTime` / `TemporalRangeValue`, zero legacy `Date` usage), supporting
 * all 5 form binding modes and overlay `[color]` propagation.
 */
@Component({
  selector: 'co-date-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  providers: [provideTemporalDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatTimepickerModule,
    CoIcon,
  ],
  template: `
    @if (type() === 'date:single') {
      <mat-form-field appearance="outline" class="co-form-field">
        @if (displayLabel()) {
          <mat-label>{{ displayLabel() }}</mat-label>
        }
        <input
          matInput
          [matDatepicker]="picker"
          [formControl]="singleControl"
          [readonly]="isReadonly()"
          [required]="isRequired()"
          [min]="minDate()"
          [max]="maxDate()"
          [errorStateMatcher]="errorStateMatcher"
          (dateChange)="onSingleDateChange($event.value)"
          (blur)="markTouched()"
        />
        <mat-datepicker-toggle matIconSuffix [for]="picker" [disabled]="isDisabled()">
          <co-icon matDatepickerToggleIcon [icon]="icon()" />
        </mat-datepicker-toggle>
        <mat-datepicker
          #picker
          [panelClass]="overlayPanelClass"
          (opened)="syncOverlayColor(true)"
        />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    } @else if (type() === 'date:range') {
      <mat-form-field appearance="outline" class="co-form-field">
        @if (displayLabel()) {
          <mat-label>{{ displayLabel() }}</mat-label>
        }
        <mat-date-range-input
          [formGroup]="rangeGroup"
          [rangePicker]="rangePicker"
          [min]="minDate()"
          [max]="maxDate()"
          [required]="isRequired()"
        >
          <input
            matStartDate
            formControlName="start"
            [readonly]="isReadonly()"
            [placeholder]="resolvedNamesRange().start"
            (dateChange)="onRangeUserChange()"
            (blur)="markTouched()"
          />
          <input
            matEndDate
            formControlName="end"
            [readonly]="isReadonly()"
            [placeholder]="resolvedNamesRange().end"
            (dateChange)="onRangeUserChange()"
            (blur)="markTouched()"
          />
        </mat-date-range-input>
        <mat-datepicker-toggle matIconSuffix [for]="rangePicker" [disabled]="isDisabled()">
          <co-icon matDatepickerToggleIcon [icon]="icon()" />
        </mat-datepicker-toggle>
        <mat-date-range-picker
          #rangePicker
          [panelClass]="overlayPanelClass"
          (opened)="syncOverlayColor(true)"
        />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    } @else {
      <mat-form-field appearance="outline" class="co-form-field">
        @if (displayLabel()) {
          <mat-label>{{ displayLabel() }}</mat-label>
        }
        <input
          matInput
          [matTimepicker]="timePicker"
          [formControl]="singleControl"
          [readonly]="isReadonly()"
          [required]="isRequired()"
          [errorStateMatcher]="errorStateMatcher"
          (blur)="markTouched()"
        />
        <mat-timepicker-toggle matIconSuffix [for]="timePicker" [disabled]="isDisabled()" />
        <mat-timepicker
          #timePicker
          [interval]="interval()"
          (opened)="syncTimepickerOverlayColor()"
          (selected)="onSingleDateChange($event.value)"
        />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    }
  `,
  styles: [
    `
      :host { display: block; width: 100%; }
      .co-form-field { width: 100%; }
      .co-password-toggle {
        color: var(--co-text-secondary, #4a4a46);
        --mat-icon-button-icon-color: currentColor;
        transition: color 160ms ease;
      }
      .co-form-field.mat-focused .co-password-toggle {
        color: var(--co-accent, #1652cc);
      }
      .co-form-field.mat-form-field-invalid .co-password-toggle {
        color: var(--co-status-error, #c91d26);
      }
      .co-form-field.mat-form-field-invalid:hover .co-password-toggle {
        color: var(--mat-sys-on-error-container, var(--co-status-error, #c91d26));
      }
    `,
  ],
})
export class CoDatePicker extends CoFormControlBase<
  Temporal.PlainDateTime | TemporalRangeValue | null
> {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly namesRange = input<DateRangeText | undefined>(undefined);
  readonly type = input<PickerTypes>('date:single');
  readonly interval = input<string>('15m');
  readonly hint = input<string>('');
  readonly icon = input<MaterialIcon>('calendar_today');
  readonly disablePast = input<boolean>(false);
  readonly disableFuture = input<boolean>(false);

  protected readonly resolvedNamesRange = computed<DateRangeText>(() => {
    const local = this.namesRange();
    if (local !== undefined) return local;
    return {
      start: this.labels?.forms?.rangeStart ?? 'Start',
      end: this.labels?.forms?.rangeEnd ?? 'End',
    };
  });

  protected readonly singleControl = new FormControl<Temporal.PlainDateTime | null>(null);
  protected readonly rangeGroup = new FormGroup({
    start: new FormControl<Temporal.PlainDateTime | null>(null),
    end: new FormControl<Temporal.PlainDateTime | null>(null),
  });

  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  protected readonly minDate = computed(() =>
    this.disablePast() ? Temporal.Now.plainDateTimeISO() : null,
  );
  protected readonly maxDate = computed(() =>
    this.disableFuture() ? Temporal.Now.plainDateTimeISO() : null,
  );

  constructor() {
    super();

    effect(() => {
      const disabled = this.isDisabled();
      if (disabled) {
        this.singleControl.disable({ emitEvent: false });
        this.rangeGroup.disable({ emitEvent: false });
      } else {
        this.singleControl.enable({ emitEvent: false });
        this.rangeGroup.enable({ emitEvent: false });
      }
    });

    effect(() => {
      if (this.type() === 'date:range') {
        if (this.showError()) {
          this.rangeGroup.markAllAsTouched();
          this.rangeGroup.setErrors({ invalid: true });
        } else if (this.rangeGroup.hasError('invalid')) {
          this.rangeGroup.setErrors(null);
        }
      }
    });

    // Forward manual typing on single/time inputs into commitUserValue
    this.singleControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      if (this.type() !== 'date:range') {
        this.commitUserValue(val ?? null);
      }
    });
  }

  protected override getEmptyValue(): Temporal.PlainDateTime | TemporalRangeValue | null {
    return null;
  }

  protected override onExternalValueSync(
    val: Temporal.PlainDateTime | TemporalRangeValue | null,
  ): void {
    if (this.type() === 'date:range') {
      const range = val && typeof val === 'object' && 'start' in val ? val : null;
      this.rangeGroup.patchValue(
        { start: range?.start ?? null, end: range?.end ?? null },
        { emitEvent: false },
      );
    } else {
      const dt = val instanceof Temporal.PlainDateTime ? val : null;
      this.singleControl.setValue(dt, { emitEvent: false });
    }
  }

  protected onSingleDateChange(val: Temporal.PlainDateTime | null): void {
    this.commitUserValue(val ?? null);
  }

  protected onRangeUserChange(): void {
    if (this.type() !== 'date:range') return;
    const raw = this.rangeGroup.getRawValue();
    this.commitUserValue({ start: raw.start ?? null, end: raw.end ?? null });
  }

  protected syncTimepickerOverlayColor(): void {
    if (!this.isBrowser) return;
    const color = this.colorDir?.resolvedColor() ?? null;
    const apply = (): void => {
      const panels = this.document.querySelectorAll<HTMLElement>('.mat-timepicker-panel');
      panels.forEach((panel) => applyColorVarsToElement(panel, color));
    };
    apply();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(apply);
    }
  }
}

// ─── 7. CoTextarea ────────────────────────────────────────────────────

@Component({
  selector: 'co-textarea',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [TextFieldModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      @if (displayLabel()) {
        <mat-label>{{ displayLabel() }}</mat-label>
      }
      <textarea
        matInput
        [cdkTextareaAutosize]="autoResize()"
        [cdkAutosizeMinRows]="rows()"
        [cdkAutosizeMaxRows]="maxRows()"
        [rows]="rows()"
        [placeholder]="placeHolder()"
        [readonly]="isReadonly()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [attr.maxlength]="maxLength()"
        [value]="displayValue()"
        [errorStateMatcher]="errorStateMatcher"
        (input)="onNativeInput($event)"
        (blur)="markTouched()"
      ></textarea>
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (maxLength() !== null && maxLength() !== undefined) {
        <mat-hint align="end">{{ currentLength() }} / {{ maxLength() }}</mat-hint>
      }
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [
    `
      :host { display: block; width: 100%; }
      .co-form-field { width: 100%; }
      .co-password-toggle {
        color: var(--co-text-secondary, #4a4a46);
        --mat-icon-button-icon-color: currentColor;
        transition: color 160ms ease;
      }
      .co-form-field.mat-focused .co-password-toggle {
        color: var(--co-accent, #1652cc);
      }
      .co-form-field.mat-form-field-invalid .co-password-toggle {
        color: var(--co-status-error, #c91d26);
      }
      .co-form-field.mat-form-field-invalid:hover .co-password-toggle {
        color: var(--mat-sys-on-error-container, var(--co-status-error, #c91d26));
      }
    `,
  ],
})
export class CoTextarea extends CoFormControlBase<string | null> {
  private readonly matInputRef = viewChild(MatInput);
  readonly placeHolder = input<string>('');
  readonly rows = input<number>(3);
  readonly maxRows = input<number>(8);
  readonly autoResize = input<boolean>(true);
  readonly maxLength = input<number | null | undefined>(null);
  readonly hint = input<string>('');

  protected readonly errorStateMatcher: ErrorStateMatcher = {
    isErrorState: () => this.showError(),
  };

  protected readonly displayValue = computed<string>(() => this.currentValue() ?? '');
  protected readonly currentLength = computed<number>(() => this.displayValue().length);

  constructor() {
    super();
    effect(() => {
      this.showError();
      this.matInputRef()?.updateErrorState();
    });
  }

  protected override getEmptyValue(): string | null {
    return null;
  }

  protected override markTouched(): void {
    super.markTouched();
    this.matInputRef()?.updateErrorState();
  }

  protected onNativeInput(event: Event): void {
    this.commitUserValue((event.target as HTMLTextAreaElement).value);
    this.matInputRef()?.updateErrorState();
  }
}

// ─── 8. CoRadioGroup<T> ───────────────────────────────────────────────

export interface CoRadioOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}

export type CoRadioVariant = 'standard' | 'cards';

@Component({
  selector: 'co-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatRadioModule, MatFormFieldModule, CoIcon],
  template: `
    <fieldset class="co-radio-fieldset" [disabled]="isDisabled()">
      @if (displayLabel()) {
        <legend class="co-radio-legend">
          {{ displayLabel() }}
          @if (isRequired()) {
            <span aria-hidden="true">*</span>
          }
        </legend>
      }

      @if (variant() === 'cards') {
        <div
          class="co-radio-cards"
          [class.co-radio-cards--row]="orientation() === 'horizontal'"
          role="radiogroup"
          [attr.aria-label]="displayLabel() || 'Options'"
        >
          @for (opt of options(); track opt.value) {
            <button
              type="button"
              role="radio"
              class="co-radio-card"
              [class.co-radio-card--selected]="currentValue() === opt.value"
              [disabled]="isDisabled() || (opt.disabled ?? false)"
              [attr.aria-checked]="currentValue() === opt.value"
              (click)="selectCard(opt)"
              (blur)="markTouched()"
            >
              @if (opt.icon) {
                <co-icon class="co-radio-card-icon" [icon]="opt.icon" size="1.25rem" />
              }
              <span class="co-radio-card-body">
                <span class="co-radio-card-label">{{ opt.label }}</span>
                @if (opt.description) {
                  <small class="co-radio-card-desc">{{ opt.description }}</small>
                }
              </span>
              <span class="co-radio-dot" aria-hidden="true"></span>
            </button>
          }
        </div>
      } @else {
        <mat-radio-group
          class="co-radio-group"
          [class.co-radio-group--row]="orientation() === 'horizontal'"
          [value]="currentValue()"
          [disabled]="isDisabled()"
          [required]="isRequired()"
          [attr.aria-label]="displayLabel() || 'Options'"
          (change)="onMatChange($event)"
        >
          @for (opt of options(); track opt.value) {
            <mat-radio-button
              [value]="opt.value"
              [disabled]="isDisabled() || (opt.disabled ?? false)"
              (blur)="markTouched()"
            >
              {{ opt.label }}
            </mat-radio-button>
          }
        </mat-radio-group>
      }

      @if (hint() && !showError()) {
        <small class="co-radio-hint">{{ hint() }}</small>
      }
      @if (showError()) {
        <mat-error class="co-radio-error">{{ errorMessage() }}</mat-error>
      }
    </fieldset>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-radio-fieldset {
        border: 0;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
        font-family: var(--co-form-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-radio-legend {
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
        padding: 0;
      }
      .co-radio-group {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .co-radio-group--row {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .co-radio-cards {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-radio-cards--row {
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      }
      .co-radio-card {
        display: flex;
        align-items: center;
        gap: 0.7rem;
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
          background-color 180ms ease,
          box-shadow 180ms ease,
          transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-radio-card:active:not(:disabled) {
        transform: scale(0.985);
      }
      .co-radio-card:hover:not(:disabled) {
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-radio-card--selected {
        border-color: var(--co-form-accent, var(--co-accent, #1652cc));
        background: var(--co-accent-subtle, #e8effc);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--co-form-accent, var(--co-accent, #1652cc)) 18%, transparent);
      }
      .co-radio-card:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-radio-card-icon {
        color: var(--co-form-accent, var(--co-accent, #1652cc));
      }
      .co-radio-card-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }
      .co-radio-card-label {
        font-size: 0.85rem;
        font-weight: 500;
      }
      .co-radio-card-desc {
        font-size: 0.75rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-radio-dot {
        width: 16px;
        height: 16px;
        border-radius: 999px;
        border: 2px solid var(--co-border-strong, #8a8a84);
        flex-shrink: 0;
        position: relative;
        transition: border-color 180ms ease;
      }
      .co-radio-dot::after {
        content: '';
        position: absolute;
        inset: 3px;
        border-radius: 999px;
        background: var(--co-form-accent, var(--co-accent, #1652cc));
        transform: scale(0);
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .co-radio-card--selected .co-radio-dot {
        border-color: var(--co-form-accent, var(--co-accent, #1652cc));
      }
      .co-radio-card--selected .co-radio-dot::after {
        transform: scale(1);
      }
      .co-radio-hint {
        font-size: 0.75rem;
        color: var(--co-form-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-radio-error {
        font-size: 0.75rem;
      }
    `,
  ],
})
export class CoRadioGroup<T = string> extends CoFormControlBase<T | null> {
  readonly options = input.required<readonly CoRadioOption<T>[]>();
  readonly variant = input<CoRadioVariant>('standard');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly hint = input<string>('');

  protected override getEmptyValue(): T | null {
    return null;
  }

  protected selectCard(opt: CoRadioOption<T>): void {
    if (opt.disabled || this.isDisabled() || this.isReadonly()) return;
    this.commitUserValue(opt.value);
    this.markTouched();
  }

  protected onMatChange(ev: MatRadioChange): void {
    this.commitUserValue(ev.value as T);
    this.markTouched();
  }
}
