import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { TextFieldModule } from '@angular/cdk/text-field';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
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
import { MatChipsModule, type MatChipInputEvent } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule, type MatRadioChange } from '@angular/material/radio';
import { MatSelectModule, type MatSelectChange } from '@angular/material/select';
import { MatSlideToggleModule, type MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatTimepickerModule } from '@angular/material/timepicker';
import {
  CO_FORM_ERROR_MESSAGES,
  type DateRangeText,
  type ErrorMessages,
  type HTMLInputTypeAttributeText,
  type MaterialIcon,
  type PickerTypes,
  type SelectOptionsData,
  type TemporalRangeValue,
} from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';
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

export const DEFAULT_FORM_ERROR_MESSAGES: ErrorMessages = {
  required: 'This field is required.',
  email: 'Please enter a valid email address.',
  minlength: (e) => `Minimum length is ${e['requiredLength']} characters.`,
  maxlength: (e) => `Maximum length is ${e['requiredLength']} characters.`,
  min: (e) => `Minimum allowed value is ${e['min']}.`,
  max: (e) => `Maximum allowed value is ${e['max']}.`,
  pattern: 'The entered format is not valid.',
};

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

@Component({
  selector: 'co-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, CoIcon],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      <mat-label>{{ name() }}</mat-label>
      <input
        matInput
        [attr.name]="fieldName() || null"
        [type]="resolvedType()"
        [placeholder]="placeHolder()"
        [autocomplete]="autocomplete()"
        [attr.enterkeyhint]="enterkeyhint() || null"
        [attr.spellcheck]="disableSpellcheck() ? 'false' : null"
        [readonly]="readonly()"
        [required]="required()"
        [min]="min()"
        [max]="max()"
        [formControl]="control()"
        (keydown.enter)="onEnter($event)"
        (input)="valueChange.emit(control().value)"
      />
      @if (type() === 'password') {
        <button
          mat-icon-button
          matSuffix
          type="button"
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
  styles: [`:host { display: block; width: 100%; } .co-form-field { width: 100%; }`],
})
export class CoInput {
  private readonly destroyRef = inject(DestroyRef);

  readonly name = input.required<string>();
  readonly control = input.required<FormControl>();
  readonly fieldName = input<string>('');
  readonly placeHolder = input<string>('');
  readonly type = input<HTMLInputTypeAttributeText>('text');
  readonly autocomplete = input<string>('off');
  readonly enterkeyhint = input<string>('');
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly hint = input<string>('');
  readonly submitOnEnter = input<boolean>(true);
  readonly min = input<number | null>(null);
  readonly max = input<number | null>(null);
  readonly errorMessages = input<ErrorMessages>({});
  readonly valueChange = output<unknown>();

  protected readonly hidePassword = signal<boolean>(true);
  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);
  protected readonly resolvedType = computed(() =>
    this.type() === 'password' && !this.hidePassword() ? 'text' : this.type(),
  );
  protected readonly disableSpellcheck = computed(
    () => this.type() === 'email' || this.type() === 'url' || this.type() === 'password',
  );

  constructor() {
    effect(() => {
      const ctrl = this.control();
      const minVal = this.min();
      const maxVal = this.max();
      const validators: ValidatorFn[] = [];
      if (minVal !== null) validators.push(Validators.min(minVal));
      if (maxVal !== null) validators.push(Validators.max(maxVal));
      if (validators.length > 0) {
        ctrl.addValidators(validators);
        ctrl.updateValueAndValidity({ emitEvent: false });
        this.destroyRef.onDestroy(() => ctrl.removeValidators(validators));
      }
    });
  }

  protected onEnter(event: Event): void {
    if (!this.submitOnEnter()) event.preventDefault();
  }
}

@Component({
  selector: 'co-select',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      <mat-label>{{ name() }}</mat-label>
      <mat-select
        [formControl]="activeControl()"
        [multiple]="isMultiple()"
        [required]="required()"
        [compareWith]="compareValues"
        (selectionChange)="selectionChange.emit($event)"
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
  styles: [`:host { display: block; width: 100%; } .co-form-field { width: 100%; }`],
})
export class CoSelect {
  readonly name = input.required<string>();
  readonly options = input.required<readonly SelectOptionsData[]>();
  readonly control = input<FormControl | null>(null);
  readonly required = input<boolean>(false);
  readonly isMultiple = input<boolean>(false);
  readonly hint = input<string>('');
  readonly errorMessages = input<ErrorMessages>({});
  readonly selectionChange = output<MatSelectChange>();

  private readonly fallbackControl = new FormControl<string | number | (string | number)[] | null>(
    null,
  );
  protected readonly activeControl = computed(() => this.control() ?? this.fallbackControl);
  protected readonly errorMessage = createControlErrorSignal(
    this.activeControl,
    this.errorMessages,
  );
  protected readonly compareValues = (a: unknown, b: unknown): boolean =>
    a === b ||
    (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b));

  constructor() {
    effect(() => {
      if (!this.control()) {
        this.fallbackControl.setValidators(this.required() ? [Validators.required] : []);
        this.fallbackControl.updateValueAndValidity({ emitEvent: false });
      }
    });
  }
}

@Component({
  selector: 'co-toggle',
  standalone: true,
  imports: [ReactiveFormsModule, MatSlideToggleModule],
  template: `
    <div class="co-toggle">
      <mat-slide-toggle
        [formControl]="activeControl()"
        [labelPosition]="labelPosition()"
        (change)="toggleChange.emit($event)"
      >
        {{ name() }}
      </mat-slide-toggle>
    </div>
  `,
  styles: [
    `
      .co-toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        color: var(--co-text-primary, #1d1d1b);
      }
    `,
  ],
})
export class CoToggle {
  readonly name = input.required<string>();
  readonly control = input<FormControl<boolean | null> | null>(null);
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly toggleChange = output<MatSlideToggleChange>();

  private readonly fallbackControl = new FormControl<boolean | null>(false);
  protected readonly activeControl = computed(() => this.control() ?? this.fallbackControl);
}

@Component({
  selector: 'co-checkbox',
  standalone: true,
  imports: [ReactiveFormsModule, MatCheckboxModule, MatFormFieldModule],
  template: `
    <div class="co-checkbox">
      <mat-checkbox [formControl]="control()" [required]="required()" (change)="onChange($event)">
        {{ name() }}
      </mat-checkbox>
      @if (control().touched && errorMessage()) {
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
export class CoCheckbox {
  readonly name = input.required<string>();
  readonly control = input.required<FormControl<boolean | null>>();
  readonly required = input<boolean>(false);
  readonly errorMessages = input<ErrorMessages>({});
  readonly checkedChange = output<boolean>();

  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);

  protected onChange(ev: MatCheckboxChange): void {
    this.checkedChange.emit(ev.checked);
  }
}

@Component({
  selector: 'co-input-chips',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatChipsModule, CoIcon],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      <mat-label>{{ name() }}</mat-label>
      <mat-chip-grid #chipGrid [formControl]="control()" [required]="required()">
        @for (item of items(); track item + $index) {
          <mat-chip-row [removable]="!readonly()" (removed)="remove(item)">
            {{ item }}
            @if (!readonly()) {
              <button matChipRemove [attr.aria-label]="'Remove ' + item">
                <co-icon icon="close" size="1rem" />
              </button>
            }
          </mat-chip-row>
        }
        <input
          [placeholder]="placeHolder()"
          [readonly]="readonly() || isAtLimit()"
          [matChipInputFor]="chipGrid"
          [matChipInputSeparatorKeyCodes]="separatorKeys()"
          [matChipInputAddOnBlur]="true"
          (matChipInputTokenEnd)="add($event)"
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
  styles: [`:host { display: block; width: 100%; } .co-form-field { width: 100%; }`],
})
export class CoInputChips {
  readonly name = input.required<string>();
  readonly control = input.required<FormControl<string[] | null>>();
  readonly placeHolder = input<string>('');
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly hint = input<string>('');
  readonly allowDuplicates = input<boolean>(false);
  readonly maxItems = input<number | null>(null);
  readonly separatorKeys = input<readonly number[]>([ENTER, COMMA]);
  readonly errorMessages = input<ErrorMessages>({});
  readonly valueChange = output<string[]>();

  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);
  protected readonly items = computed(() => this.control().value ?? []);
  protected readonly isAtLimit = computed(() => {
    const max = this.maxItems();
    return max !== null && this.items().length >= max;
  });

  protected add(event: MatChipInputEvent): void {
    if (this.readonly() || this.isAtLimit()) {
      event.chipInput.clear();
      return;
    }
    const value = (event.value || '').trim();
    if (value) {
      const current = [...this.items()];
      if (this.allowDuplicates() || !current.includes(value)) {
        current.push(value);
        this.control().setValue(current);
        this.control().markAsDirty();
        this.valueChange.emit(current);
      }
    }
    event.chipInput.clear();
  }

  protected remove(value: string): void {
    if (this.readonly()) return;
    const current = this.items().filter((item) => item !== value);
    this.control().setValue(current);
    this.control().markAsDirty();
    this.valueChange.emit(current);
  }
}

/**
 * Unified Temporal-native date, date-range, and time picker backed by `TemporalDateAdapter`
 * (`Temporal.PlainDateTime`, zero legacy `Date` usage).
 */
@Component({
  selector: 'co-date-picker',
  standalone: true,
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
        <mat-label>{{ name() }}</mat-label>
        <input
          matInput
          [matDatepicker]="picker"
          [formControl]="control()"
          [required]="required()"
          [min]="minDate()"
          [max]="maxDate()"
        />
        <mat-datepicker-toggle matIconSuffix [for]="picker">
          <co-icon matDatepickerToggleIcon [icon]="icon()" />
        </mat-datepicker-toggle>
        <mat-datepicker #picker />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    } @else if (type() === 'date:range') {
      <mat-form-field appearance="outline" class="co-form-field">
        <mat-label>{{ name() }}</mat-label>
        <mat-date-range-input
          [formGroup]="rangeGroup"
          [rangePicker]="rangePicker"
          [min]="minDate()"
          [max]="maxDate()"
        >
          <input matStartDate formControlName="start" [placeholder]="namesRange().start" />
          <input matEndDate formControlName="end" [placeholder]="namesRange().end" />
        </mat-date-range-input>
        <mat-datepicker-toggle matIconSuffix [for]="rangePicker">
          <co-icon matDatepickerToggleIcon [icon]="icon()" />
        </mat-datepicker-toggle>
        <mat-date-range-picker #rangePicker />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    } @else {
      <mat-form-field appearance="outline" class="co-form-field">
        <mat-label>{{ name() }}</mat-label>
        <input
          matInput
          [matTimepicker]="timePicker"
          [formControl]="control()"
          [required]="required()"
        />
        <mat-timepicker-toggle matIconSuffix [for]="timePicker" />
        <mat-timepicker #timePicker [interval]="interval()" />
        @if (hint()) {
          <mat-hint>{{ hint() }}</mat-hint>
        }
        @if (errorMessage()) {
          <mat-error>{{ errorMessage() }}</mat-error>
        }
      </mat-form-field>
    }
  `,
  styles: [`:host { display: block; width: 100%; } .co-form-field { width: 100%; }`],
})
export class CoDatePicker {
  private readonly destroyRef = inject(DestroyRef);

  readonly name = input.required<string>();
  readonly control = input.required<FormControl>();
  readonly namesRange = input<DateRangeText>({ start: 'Start', end: 'End' });
  readonly type = input<PickerTypes>('date:single');
  readonly interval = input<string>('15m');
  readonly required = input<boolean>(false);
  readonly hint = input<string>('');
  readonly icon = input<MaterialIcon>('calendar_today');
  readonly disablePast = input<boolean>(false);
  readonly disableFuture = input<boolean>(false);
  readonly errorMessages = input<ErrorMessages>({});

  protected readonly rangeGroup = new FormGroup({
    start: new FormControl<Temporal.PlainDateTime | null>(null),
    end: new FormControl<Temporal.PlainDateTime | null>(null),
  });

  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);
  protected readonly minDate = computed(() =>
    this.disablePast() ? Temporal.Now.plainDateTimeISO() : null,
  );
  protected readonly maxDate = computed(() =>
    this.disableFuture() ? Temporal.Now.plainDateTimeISO() : null,
  );

  constructor() {
    this.rangeGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        if (this.type() === 'date:range') {
          const next: TemporalRangeValue = { start: val.start ?? null, end: val.end ?? null };
          this.control().setValue(next, { emitEvent: true });
        }
      });

    effect(() => {
      if (this.type() === 'date:range') {
        const current = this.control().value as TemporalRangeValue | null;
        if (current) {
          this.rangeGroup.patchValue(
            { start: current.start ?? null, end: current.end ?? null },
            { emitEvent: false },
          );
        }
      }
    });
  }
}

/**
 * Multi-line Textarea form control (`co-textarea`) with optional CDK autosize,
 * character counter (`maxLength`), hints, and reactive error display.
 */
@Component({
  selector: 'co-textarea',
  standalone: true,
  imports: [ReactiveFormsModule, TextFieldModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" class="co-form-field">
      <mat-label>{{ name() }}</mat-label>
      <textarea
        matInput
        [cdkTextareaAutosize]="autoResize()"
        [cdkAutosizeMinRows]="rows()"
        [cdkAutosizeMaxRows]="maxRows()"
        [rows]="rows()"
        [placeholder]="placeHolder()"
        [readonly]="readonly()"
        [required]="required()"
        [attr.maxlength]="maxLength()"
        [formControl]="control()"
        (input)="valueChange.emit(control().value)"
      ></textarea>
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (maxLength() !== null) {
        <mat-hint align="end">{{ currentLength() }} / {{ maxLength() }}</mat-hint>
      }
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`:host { display: block; width: 100%; } .co-form-field { width: 100%; }`],
})
export class CoTextarea {
  readonly name = input.required<string>();
  readonly control = input.required<FormControl<string | null>>();
  readonly placeHolder = input<string>('');
  readonly rows = input<number>(3);
  readonly maxRows = input<number>(8);
  readonly autoResize = input<boolean>(true);
  readonly maxLength = input<number | null>(null);
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly hint = input<string>('');
  readonly errorMessages = input<ErrorMessages>({});
  readonly valueChange = output<string | null>();

  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);
  private readonly valueTick = toSignal(
    toObservable(this.control).pipe(
      switchMap((ctrl) => ctrl.valueChanges.pipe(startWith(ctrl.value))),
    ),
    { initialValue: '' as string | null },
  );
  protected readonly currentLength = computed(() => String(this.valueTick() ?? '').length);
}

export interface CoRadioOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}

export type CoRadioVariant = 'standard' | 'cards';

/**
 * Accessible Radio Group (`co-radio-group`) supporting classic Material radios (`standard`)
 * and selectable option cards (`cards`) with descriptions, icons, and reactive validation.
 */
@Component({
  selector: 'co-radio-group',
  standalone: true,
  imports: [ReactiveFormsModule, MatRadioModule, MatFormFieldModule, CoIcon],
  template: `
    <fieldset class="co-radio-fieldset">
      @if (name()) {
        <legend class="co-radio-legend">
          {{ name() }}
          @if (required()) {
            <span aria-hidden="true">*</span>
          }
        </legend>
      }

      @if (variant() === 'cards') {
        <div
          class="co-radio-cards"
          [class.co-radio-cards--row]="orientation() === 'horizontal'"
          role="radiogroup"
          [attr.aria-label]="name() || 'Options'"
        >
          @for (opt of options(); track opt.value) {
            <button
              type="button"
              role="radio"
              class="co-radio-card"
              [class.co-radio-card--selected]="control().value === opt.value"
              [disabled]="opt.disabled ?? false"
              [attr.aria-checked]="control().value === opt.value"
              (click)="selectCard(opt)"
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
          [formControl]="control()"
          [attr.aria-label]="name() || 'Options'"
          (change)="onMatChange($event)"
        >
          @for (opt of options(); track opt.value) {
            <mat-radio-button [value]="opt.value" [disabled]="opt.disabled ?? false">
              {{ opt.label }}
            </mat-radio-button>
          }
        </mat-radio-group>
      }

      @if (hint() && !(control().touched && errorMessage())) {
        <small class="co-radio-hint">{{ hint() }}</small>
      }
      @if (control().touched && errorMessage()) {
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
export class CoRadioGroup<T = string> {
  readonly name = input<string>('');
  readonly options = input.required<readonly CoRadioOption<T>[]>();
  readonly control = input.required<FormControl<T | null>>();
  readonly variant = input<CoRadioVariant>('standard');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly required = input<boolean>(false);
  readonly hint = input<string>('');
  readonly errorMessages = input<ErrorMessages>({});
  readonly valueChange = output<T>();

  protected readonly errorMessage = createControlErrorSignal(this.control, this.errorMessages);

  protected selectCard(opt: CoRadioOption<T>): void {
    if (opt.disabled) return;
    this.control().setValue(opt.value);
    this.control().markAsDirty();
    this.control().markAsTouched();
    this.valueChange.emit(opt.value);
  }

  protected onMatChange(ev: MatRadioChange): void {
    this.valueChange.emit(ev.value as T);
  }
}
