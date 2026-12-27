import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  model,
  type OnInit,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import {
  type AbstractControl,
  type ControlValueAccessor,
  type FormControl,
  FormControlDirective,
  FormControlName,
  NgControl,
  NgModel,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  FORM_FIELD,
  type FormCheckboxControl,
  type FormValueControl,
  type ValidationError,
} from '@angular/forms/signals';
import {
  CO_FORM_ERROR_MESSAGES,
  propagateColorToOverlay,
  type ErrorMessages,
} from '@co-company/angular';
import { CoColorDirective } from './color.directive';

export const CO_DEFAULT_FORM_ERROR_MESSAGES: ErrorMessages = {
  required: 'This field is required.',
  email: 'Please enter a valid email address.',
  minlength: (e) => `Minimum length is ${e['requiredLength']} characters.`,
  maxlength: (e) => `Maximum length is ${e['requiredLength']} characters.`,
  min: (e) => `Minimum allowed value is ${e['min']}.`,
  max: (e) => `Maximum allowed value is ${e['max']}.`,
  pattern: 'The entered format is not valid.',
};

function resolveErrorMessageFromReactiveErrors(
  errors: ValidationErrors | null,
  globalMessages: ErrorMessages | null,
  customMessages: ErrorMessages,
): string {
  if (!errors) return '';
  const merged: ErrorMessages = {
    ...CO_DEFAULT_FORM_ERROR_MESSAGES,
    ...(globalMessages ?? {}),
    ...customMessages,
  };
  for (const [key, value] of Object.entries(errors)) {
    const template = merged[key] ?? merged[key.toLowerCase()];
    if (typeof template === 'function') {
      return template(typeof value === 'object' && value !== null ? (value as ValidationErrors) : errors);
    }
    if (typeof template === 'string') {
      return template;
    }
  }
  return 'Invalid value.';
}

function resolveErrorMessageFromSignalErrors(
  signalErrors: readonly ValidationError.WithOptionalFieldTree[],
  globalMessages: ErrorMessages | null,
  customMessages: ErrorMessages,
): string {
  if (signalErrors.length === 0) return '';
  const first = signalErrors[0]!;
  if (first.message && first.message.trim().length > 0) {
    return first.message;
  }
  const merged: ErrorMessages = {
    ...CO_DEFAULT_FORM_ERROR_MESSAGES,
    ...(globalMessages ?? {}),
    ...customMessages,
  };
  const key = first.kind;
  const template = merged[key] ?? merged[key.toLowerCase()];
  if (typeof template === 'function') {
    const record = first as unknown as Record<string, unknown>;
    return template({
      requiredLength: record['minLength'] ?? record['maxLength'],
      min: record['min'],
      max: record['max'],
      ...record,
    });
  }
  if (typeof template === 'string') {
    return template;
  }
  return 'Invalid value.';
}

function isEmptyStandaloneValue(val: unknown): boolean {
  if (val === null || val === undefined || val === '') return true;
  if (Array.isArray(val)) return val.length === 0;
  return false;
}

function areFormValuesEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, idx) => Object.is(item, b[idx]));
  }
  return false;
}

function isLegacyFormsNgControl(ctrl: NgControl | null): ctrl is NgControl {
  return (
    ctrl instanceof FormControlName ||
    ctrl instanceof FormControlDirective ||
    ctrl instanceof NgModel
  );
}

let overlayCounter = 0;

/**
 * Shared base class (`CoFormControlBase<T>`) unifying all 5 form binding modes in Angular 22+:
 * 1. `[control]="myControl"`
 * 2. `formControlName="field"` and `[formControl]="myControl"`
 * 3. `[(ngModel)]`
 * 4. Standalone `[(value)]` / `[value]` + `(valueChange)`
 * 5. Signal Forms `[formField]="myForm.field"` (`FormValueControl<T>`)
 *
 * Emits `valueChange` strictly on user interactions (never on programmatic `setValue`/`reset`/
 * `writeValue`), deduplicates identical emissions, synchronizes disabled/required/readonly/
 * touched/errors in zoneless mode, propagates `[color]` to Material overlays, and throws a clear
 * dev-mode error when incompatible binding modes are combined.
 */
@Directive()
export abstract class CoFormControlBase<T>
  implements ControlValueAccessor, FormValueControl<T>, OnInit
{
  private readonly rawNgControl = inject(NgControl, { optional: true, self: true });
  protected readonly ngControl = isLegacyFormsNgControl(this.rawNgControl)
    ? this.rawNgControl
    : null;
  protected readonly signalFormField = inject(FORM_FIELD, { optional: true, self: true });
  protected readonly colorDir = inject(CoColorDirective, { optional: true });
  protected readonly destroyRef = inject(DestroyRef);
  protected readonly document = inject(DOCUMENT);
  protected readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly globalErrorMessages = inject(CO_FORM_ERROR_MESSAGES, { optional: true });

  /** Unique CSS class applied to CDK overlays (`MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`) for `[color]` propagation. */
  protected readonly overlayPanelClass = `co-color-overlay-${++overlayCounter}`;

  /** Preferred field label (takes precedence over `name` when `[formField]` binds the field path name). */
  readonly label = input<string>('');
  /** Backwards-compatible field label or Signal Forms `FormUiControl.name` binding. */
  readonly name = input<string>('');
  /** Direct Reactive Forms binding (`[control]="myControl"`). */
  readonly control = input<FormControl<T> | FormControl<T | null> | null>(null);
  /** Two-way standalone & Signal Forms `FormValueControl<T>` model signal. */
  readonly value = model<T>(this.getEmptyValue());
  /** Bound automatically by Signal Forms `[formField]` or set explicitly in standalone mode. */
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly touched = input<boolean>(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly errorMessages = input<ErrorMessages>({});

  /** Signal Forms `FormUiControl.touch` output emitted on blur. */
  readonly touch = output<void>();

  private readonly cvaDisabled = signal<boolean>(false);
  private readonly standaloneTouched = signal<boolean>(false);
  private readonly controlEventTick = signal<number>(0);
  private readonly programmaticValue = signal<T>(this.getEmptyValue());
  private readonly useProgrammaticValue = signal<boolean>(false);
  private writingFromUser = false;

  private onChangeFn: (val: T) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;

  protected readonly displayLabel = computed<string>(
    () => this.label().trim() || this.name().trim(),
  );

  /** Active Angular Reactive/Template-driven `AbstractControl`, if bound via `[control]` or `NgControl`. */
  protected readonly activeAbstractControl = computed<AbstractControl | null>(() => {
    this.controlEventTick();
    const explicit = this.control();
    if (explicit) return explicit;
    return this.ngControl?.control ?? null;
  });

  /** Canonical current value synchronized across all 5 binding modes. */
  readonly currentValue = computed<T>(() => {
    this.controlEventTick();
    if (this.useProgrammaticValue()) {
      return this.programmaticValue();
    }
    return this.value();
  });

  readonly isDisabled = computed<boolean>(() => {
    this.controlEventTick();
    if (this.disabled() || this.cvaDisabled()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl?.disabled) return true;
    if (this.signalFormField?.state().disabled()) return true;
    return false;
  });

  readonly isReadonly = computed<boolean>(() => {
    if (this.readonly()) return true;
    if (this.signalFormField?.state().readonly()) return true;
    return false;
  });

  readonly isRequired = computed<boolean>(() => {
    this.controlEventTick();
    if (this.required()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl?.hasValidator?.(Validators.required)) return true;
    if (this.signalFormField?.state().required()) return true;
    return false;
  });

  readonly isTouched = computed<boolean>(() => {
    this.controlEventTick();
    if (this.touched() || this.standaloneTouched()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl?.touched) return true;
    if (this.signalFormField?.state().touched()) return true;
    return false;
  });

  readonly errorMessage = computed<string>(() => {
    this.controlEventTick();
    const custom = this.errorMessages();

    // 1. Reactive / Template-driven Forms errors
    const ctrl = this.activeAbstractControl();
    if (ctrl) {
      return resolveErrorMessageFromReactiveErrors(ctrl.errors, this.globalErrorMessages, custom);
    }

    // 2. Signal Forms errors (via input or FORM_FIELD state)
    const sigErrors =
      this.errors().length > 0
        ? this.errors()
        : (this.signalFormField?.state().errors() ?? []);
    if (sigErrors.length > 0) {
      return resolveErrorMessageFromSignalErrors(sigErrors, this.globalErrorMessages, custom);
    }

    // 3. Standalone required validation
    if (this.isRequired() && this.isTouched() && isEmptyStandaloneValue(this.currentValue())) {
      return resolveErrorMessageFromReactiveErrors(
        { required: true },
        this.globalErrorMessages,
        custom,
      );
    }
    return '';
  });

  readonly isInvalid = computed<boolean>(() => {
    this.controlEventTick();
    if (this.invalid()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl) return ctrl.invalid;
    if (this.signalFormField) return this.signalFormField.state().invalid();
    return Boolean(this.errorMessage());
  });

  readonly showError = computed<boolean>(() => this.isTouched() && Boolean(this.errorMessage()));

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    // Sync external `[value]` / `[formField]` changes into programmatic display state without emitting `valueChange`
    effect(() => {
      const extVal = this.value();
      untracked(() => {
        if (!this.writingFromUser && !this.activeAbstractControl()) {
          this.programmaticValue.set(extVal);
          this.useProgrammaticValue.set(false);
          this.onExternalValueSync(extVal);
        }
      });
    });

    // Subscribe to `[control]` or `NgControl` events (value, status, touched, reset) for zoneless reactivity
    effect((onCleanup) => {
      const ctrl = this.activeAbstractControl();
      this.assertNoConflictingBindingModes();
      if (!ctrl) return;

      untracked(() => {
        const initial = this.normalizeIncomingValue(ctrl.value);
        this.programmaticValue.set(initial);
        this.useProgrammaticValue.set(true);
        this.controlEventTick.update((n) => n + 1);
        this.onExternalValueSync(initial);
      });

      const sub = ctrl.events.subscribe(() => {
        if (this.writingFromUser) return;
        const next = this.normalizeIncomingValue(ctrl.value);
        this.programmaticValue.set(next);
        this.useProgrammaticValue.set(true);
        this.controlEventTick.update((n) => n + 1);
        this.onExternalValueSync(next);
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  ngOnInit(): void {
    this.assertNoConflictingBindingModes();
    // Ensure NgControl's initial control reference is subscribed once directives have initialized
    if (this.ngControl?.control && !this.control()) {
      const ctrl = this.ngControl.control;
      const initial = this.normalizeIncomingValue(ctrl.value);
      this.programmaticValue.set(initial);
      this.useProgrammaticValue.set(true);
      this.controlEventTick.update((n) => n + 1);
      this.onExternalValueSync(initial);

      const sub = ctrl.events.subscribe(() => {
        if (this.writingFromUser) return;
        const next = this.normalizeIncomingValue(ctrl.value);
        this.programmaticValue.set(next);
        this.useProgrammaticValue.set(true);
        this.controlEventTick.update((n) => n + 1);
        this.onExternalValueSync(next);
      });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }
  }

  // ─── ControlValueAccessor ──────────────────────────────────────────

  writeValue(obj: unknown): void {
    const next = this.normalizeIncomingValue(obj);
    this.programmaticValue.set(next);
    this.useProgrammaticValue.set(true);
    this.controlEventTick.update((n) => n + 1);
    this.onExternalValueSync(next);
  }

  registerOnChange(fn: (val: T) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
    this.controlEventTick.update((n) => n + 1);
  }

  // ─── User interaction helpers ──────────────────────────────────────

  protected commitUserValue(next: T): void {
    if (this.isDisabled() || this.isReadonly()) return;
    if (areFormValuesEqual(next, this.currentValue())) return;

    this.writingFromUser = true;
    try {
      this.programmaticValue.set(next);
      if (this.ngControl) {
        this.useProgrammaticValue.set(true);
        this.onChangeFn(next);
      } else {
        const explicitCtrl = this.control();
        if (explicitCtrl) {
          this.useProgrammaticValue.set(true);
          (explicitCtrl as FormControl<unknown>).setValue(next);
          explicitCtrl.markAsDirty();
        } else {
          this.useProgrammaticValue.set(false);
        }
      }
      this.controlEventTick.update((n) => n + 1);
      // Emits `valueChange` & updates Signal Forms `[formField]` / `[(value)]`
      this.value.set(next);
    } finally {
      this.writingFromUser = false;
    }
  }

  protected markTouched(): void {
    this.standaloneTouched.set(true);
    this.onTouchedFn();
    const explicitCtrl = this.control();
    if (explicitCtrl) {
      explicitCtrl.markAsTouched();
    }
    this.controlEventTick.update((n) => n + 1);
    this.touch.emit();
  }

  protected syncOverlayColor(open = true): void {
    if (!open || !this.isBrowser) return;
    const color = this.colorDir?.resolvedColor() ?? null;
    const apply = (): void => {
      propagateColorToOverlay(this.document, this.overlayPanelClass, color);
    };
    apply();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(apply);
    }
  }

  protected abstract getEmptyValue(): T;

  protected normalizeIncomingValue(raw: unknown): T {
    return (raw === undefined ? this.getEmptyValue() : raw) as T;
  }

  protected onExternalValueSync(_value: T): void {
    // Subclasses may override to sync internal Material FormControl or text display
  }

  private assertNoConflictingBindingModes(): void {
    if (typeof ngDevMode !== 'undefined' && !ngDevMode) return;
    const modes: string[] = [];
    if (this.control()) modes.push('[control]');
    if (this.ngControl) modes.push('formControlName/[formControl]/[(ngModel)]');
    if (this.signalFormField) modes.push('[formField]');
    if (modes.length > 1) {
      throw new Error(
        `CoFormControl conflict: Cannot combine ${modes.join(' and ')} on the same component. Use a single form binding mode.`,
      );
    }
  }
}

/**
 * Shared boolean form control base (`CoBooleanControlBase`) for `CoToggle` and `CoCheckbox`,
 * implementing both `ControlValueAccessor` and Signal Forms `FormCheckboxControl` (`[(checked)]`).
 */
@Directive()
export abstract class CoBooleanControlBase
  implements ControlValueAccessor, FormCheckboxControl, OnInit
{
  private readonly rawNgControl = inject(NgControl, { optional: true, self: true });
  protected readonly ngControl = isLegacyFormsNgControl(this.rawNgControl)
    ? this.rawNgControl
    : null;
  protected readonly signalFormField = inject(FORM_FIELD, { optional: true, self: true });
  protected readonly destroyRef = inject(DestroyRef);
  private readonly globalErrorMessages = inject(CO_FORM_ERROR_MESSAGES, { optional: true });

  readonly label = input<string>('');
  readonly name = input<string>('');
  readonly control = input<FormControl<boolean | null> | FormControl<boolean> | null>(null);
  /** Two-way standalone & Signal Forms `FormCheckboxControl` model signal (`[(checked)]`). */
  readonly checked = model<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly touched = input<boolean>(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly errorMessages = input<ErrorMessages>({});

  /** Signal Forms `FormUiControl.touch` output emitted on blur/interaction. */
  readonly touch = output<void>();

  private readonly cvaDisabled = signal<boolean>(false);
  private readonly standaloneTouched = signal<boolean>(false);
  private readonly controlEventTick = signal<number>(0);
  private readonly programmaticChecked = signal<boolean>(false);
  private readonly useProgrammaticChecked = signal<boolean>(false);
  private writingFromUser = false;

  private onChangeFn: (val: boolean) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;

  protected readonly displayLabel = computed<string>(
    () => this.label().trim() || this.name().trim(),
  );

  protected readonly activeAbstractControl = computed<AbstractControl | null>(() => {
    this.controlEventTick();
    const explicit = this.control();
    if (explicit) return explicit;
    return this.ngControl?.control ?? null;
  });

  readonly currentChecked = computed<boolean>(() => {
    this.controlEventTick();
    if (this.useProgrammaticChecked()) {
      return this.programmaticChecked();
    }
    return this.checked();
  });

  readonly isDisabled = computed<boolean>(() => {
    this.controlEventTick();
    if (this.disabled() || this.cvaDisabled()) return true;
    if (this.activeAbstractControl()?.disabled) return true;
    if (this.signalFormField?.state().disabled()) return true;
    return false;
  });

  readonly isReadonly = computed<boolean>(() => {
    if (this.readonly()) return true;
    if (this.signalFormField?.state().readonly()) return true;
    return false;
  });

  readonly isRequired = computed<boolean>(() => {
    this.controlEventTick();
    if (this.required()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl?.hasValidator?.(Validators.required) || ctrl?.hasValidator?.(Validators.requiredTrue)) {
      return true;
    }
    if (this.signalFormField?.state().required()) return true;
    return false;
  });

  readonly isTouched = computed<boolean>(() => {
    this.controlEventTick();
    if (this.touched() || this.standaloneTouched()) return true;
    if (this.activeAbstractControl()?.touched) return true;
    if (this.signalFormField?.state().touched()) return true;
    return false;
  });

  readonly errorMessage = computed<string>(() => {
    this.controlEventTick();
    const custom = this.errorMessages();
    const ctrl = this.activeAbstractControl();
    if (ctrl) {
      return resolveErrorMessageFromReactiveErrors(ctrl.errors, this.globalErrorMessages, custom);
    }
    const sigErrors =
      this.errors().length > 0
        ? this.errors()
        : (this.signalFormField?.state().errors() ?? []);
    if (sigErrors.length > 0) {
      return resolveErrorMessageFromSignalErrors(sigErrors, this.globalErrorMessages, custom);
    }
    if (this.isRequired() && this.isTouched() && !this.currentChecked()) {
      return resolveErrorMessageFromReactiveErrors(
        { required: true },
        this.globalErrorMessages,
        custom,
      );
    }
    return '';
  });

  readonly isInvalid = computed<boolean>(() => {
    this.controlEventTick();
    if (this.invalid()) return true;
    const ctrl = this.activeAbstractControl();
    if (ctrl) return ctrl.invalid;
    if (this.signalFormField) return this.signalFormField.state().invalid();
    return Boolean(this.errorMessage());
  });

  readonly showError = computed<boolean>(() => this.isTouched() && Boolean(this.errorMessage()));

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    effect(() => {
      const extChecked = this.checked();
      untracked(() => {
        if (!this.writingFromUser && !this.activeAbstractControl()) {
          this.programmaticChecked.set(extChecked);
          this.useProgrammaticChecked.set(false);
        }
      });
    });

    effect((onCleanup) => {
      const ctrl = this.activeAbstractControl();
      this.assertNoConflictingBindingModes();
      if (!ctrl) return;

      untracked(() => {
        this.programmaticChecked.set(Boolean(ctrl.value));
        this.useProgrammaticChecked.set(true);
        this.controlEventTick.update((n) => n + 1);
      });

      const sub = ctrl.events.subscribe(() => {
        if (this.writingFromUser) return;
        this.programmaticChecked.set(Boolean(ctrl.value));
        this.useProgrammaticChecked.set(true);
        this.controlEventTick.update((n) => n + 1);
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  ngOnInit(): void {
    this.assertNoConflictingBindingModes();
    if (this.ngControl?.control && !this.control()) {
      const ctrl = this.ngControl.control;
      this.programmaticChecked.set(Boolean(ctrl.value));
      this.useProgrammaticChecked.set(true);
      this.controlEventTick.update((n) => n + 1);

      const sub = ctrl.events.subscribe(() => {
        if (this.writingFromUser) return;
        this.programmaticChecked.set(Boolean(ctrl.value));
        this.useProgrammaticChecked.set(true);
        this.controlEventTick.update((n) => n + 1);
      });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }
  }

  writeValue(obj: unknown): void {
    this.programmaticChecked.set(Boolean(obj));
    this.useProgrammaticChecked.set(true);
    this.controlEventTick.update((n) => n + 1);
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
    this.controlEventTick.update((n) => n + 1);
  }

  protected commitUserChecked(next: boolean): void {
    if (this.isDisabled() || this.isReadonly()) return;
    if (next === this.currentChecked()) return;

    this.writingFromUser = true;
    try {
      this.programmaticChecked.set(next);
      if (this.ngControl) {
        this.useProgrammaticChecked.set(true);
        this.onChangeFn(next);
      } else {
        const explicitCtrl = this.control();
        if (explicitCtrl) {
          this.useProgrammaticChecked.set(true);
          (explicitCtrl as FormControl<boolean | null>).setValue(next);
          explicitCtrl.markAsDirty();
        } else {
          this.useProgrammaticChecked.set(false);
        }
      }
      this.controlEventTick.update((n) => n + 1);
      this.checked.set(next);
    } finally {
      this.writingFromUser = false;
    }
  }

  protected markTouched(): void {
    this.standaloneTouched.set(true);
    this.onTouchedFn();
    const explicitCtrl = this.control();
    if (explicitCtrl) {
      explicitCtrl.markAsTouched();
    }
    this.controlEventTick.update((n) => n + 1);
    this.touch.emit();
  }

  private assertNoConflictingBindingModes(): void {
    if (typeof ngDevMode !== 'undefined' && !ngDevMode) return;
    const modes: string[] = [];
    if (this.control()) modes.push('[control]');
    if (this.ngControl) modes.push('formControlName/[formControl]/[(ngModel)]');
    if (this.signalFormField) modes.push('[formField]');
    if (modes.length > 1) {
      throw new Error(
        `CoFormControl conflict: Cannot combine ${modes.join(' and ')} on the same component. Use a single form binding mode.`,
      );
    }
  }
}
