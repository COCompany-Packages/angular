import { COMMA, ENTER } from '@angular/cdk/keycodes';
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
