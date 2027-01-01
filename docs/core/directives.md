> **Language:** **English** | [Español](./directives.es.md) · [Package README](../../README.md)

# Core Directives & Form Control Base Classes

Standalone structural marker directives, the centralized per-component `[coColor]` theming directive, default validation error messages, and abstract base classes unifying all 5 Angular 22+ form binding modes.

## Import

```ts
import {
  CoCardHeader,
  CoCardFooter,
  CoColorDirective,
  CO_DEFAULT_FORM_ERROR_MESSAGES,
  CoFormControlBase,
  CoBooleanControlBase,
} from '@co-company/angular/directives';
```

## Overview & When to Use

Import from `@co-company/angular/directives` when you need to:

- **Mark projected card header and footer slots** using `[coCardHeader]` and `[coCardFooter]`.
- **Apply scoped per-component accent theming** via `[coColor]` directly in a template or composed via `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`.
- **Build custom form controls** extending `CoFormControlBase<T>` (value controls) or `CoBooleanControlBase` (checkbox/toggle controls) that automatically support all 5 Angular binding modes, zoneless reactivity, Signal Forms interoperability, validation error resolution, and (for `CoFormControlBase`) Material CDK overlay color propagation.
- **Reuse or extend** `CO_DEFAULT_FORM_ERROR_MESSAGES` when customizing validation text via `CO_FORM_ERROR_MESSAGES` or `[errorMessages]`.

---

## Exported Symbols Summary

| Symbol | Kind | Selector | Standalone / OnPush | Template / `ng-content` |
| --- | --- | --- | --- | --- |
| `CoCardHeader` | Directive | `[coCardHeader]` | `standalone: true` (no `changeDetection`) | No template; slot marker directive |
| `CoCardFooter` | Directive | `[coCardFooter]` | `standalone: true` (no `changeDetection`) | No template; slot marker directive |
| `CoColorDirective` | Directive | `[coColor]` | `standalone: true` (no `changeDetection`) | No template; applies CSS custom properties on host |
| `CoFormControlBase<T>` | Abstract Directive | None (`@Directive()`) | Abstract base class | No template; implements `ControlValueAccessor`, `FormValueControl<T>`, `OnInit` |
| `CoBooleanControlBase` | Abstract Directive | None (`@Directive()`) | Abstract base class | No template; implements `ControlValueAccessor`, `FormCheckboxControl`, `OnInit` |
| `CO_DEFAULT_FORM_ERROR_MESSAGES` | `const` (`ErrorMessages`) | — | — | Default validation error dictionary (7 keys) |

---

## API Reference

### `CoCardHeader` & `CoCardFooter`

Lightweight marker directives used to target projected header and footer elements inside card components.

- **`CoCardHeader`**: `@Directive({ selector: '[coCardHeader]', standalone: true })`. No inputs, models, outputs, methods, or DI tokens.
- **`CoCardFooter`**: `@Directive({ selector: '[coCardFooter]', standalone: true })`. No inputs, models, outputs, methods, or DI tokens.

---

### `CoColorDirective`

`@Directive({ selector: '[coColor]', standalone: true })`

Centralized per-component accent directive usable both directly in templates (`[coColor]`) and via `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`.

#### Injected Tokens

- `ElementRef<HTMLElement>`

#### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `InputSignal<string \| null>` | `null` | Explicit CSS color (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`). Invalid or empty values clear managed tokens so the element falls back to the global theme accent. |

#### Models, Outputs & Methods

- **Models:** None
- **Outputs:** None
- **Methods:** None

#### Computed Signals

| Name | Type | Description |
| --- | --- | --- |
| `resolvedColor` | `Signal<string \| null>` | Returns `normalizeCssColor(this.color())` (trimmed valid color string or `null`). |
| `contrastColor` | `Signal<'#1d1d1b' \| '#f6f6f6' \| null>` | Returns `computeContrastColor(c)` when `resolvedColor()` is non-null, otherwise `null`. |

#### Side Effects & CSS Custom Properties

Runs an `effect()` calling `applyColorVarsToElement(this.hostEl.nativeElement, this.color())`, which manages all `68` CSS custom properties listed in `CO_MANAGED_COLOR_VARS` (`26` `--co-*` tokens + `42` `--mat-*` tokens; see [tokens-and-providers.md](./tokens-and-providers.md#constant-co_managed_color_vars)):

- Core & component `--co-*` tokens: `--co-accent`, `--co-accent-hover`, `--co-accent-subtle`, `--co-accent-contrast`, `--co-color-primary`, `--co-focus-ring`, `--co-btn-accent`, `--co-form-accent`, `--co-slider-accent`, `--co-progress-fill`, `--co-progress-buffer`, `--co-tabs-active-text`, `--co-tabs-active-bg`, `--co-tabs-indicator`, `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-stepper-accent`, `--co-cmd-accent`, `--co-search-border-focus`, `--co-list-marker-color`, `--co-bt-active-text`, `--co-player-accent`, `--co-player-accent-contrast`, `--co-chart-color-1`, `--co-chart-color-2`.
- Semantic error tokens (`--co-status-error`, `--mat-sys-error`) are intentionally excluded.
- Sets `data-co-color="<normalized-color>"` when valid; removes all managed variables and the attribute when empty or invalid.

---

### `CO_DEFAULT_FORM_ERROR_MESSAGES`

- **Type:** `ErrorMessages`

Default fallback dictionary merged first (lowest priority) before `CO_FORM_ERROR_MESSAGES` (DI token) and per-instance `[errorMessages]`:

| Key | Default Value / Formatter |
| --- | --- |
| `required` | `'This field is required.'` |
| `email` | `'Please enter a valid email address.'` |
| `minlength` | `(e) => \`Minimum length is ${e['requiredLength']} characters.\`` |
| `maxlength` | `(e) => \`Maximum length is ${e['requiredLength']} characters.\`` |
| `min` | `(e) => \`Minimum allowed value is ${e['min']}.\`` |
| `max` | `(e) => \`Maximum allowed value is ${e['max']}.\`` |
| `pattern` | `'The entered format is not valid.'` |

If an error key is not found in the merged map, the fallback message returned is `'Invalid value.'`.

---

### Supported Binding Modes (All 5 + `[color]`)

Both `CoFormControlBase<T>` and `CoBooleanControlBase` unify all 5 Angular 22+ form binding modes alongside optional `[color]` theming:

| # | Binding Mode | Value Control (`CoFormControlBase<T>`) | Boolean Control (`CoBooleanControlBase`) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Direct Reactive Control | `[control]="myControl"` | `[control]="myControl"` | Subscribes to `ctrl.events` for zoneless updates; `commitUserValue`/`commitUserChecked` calls `setValue()` + `markAsDirty()`. |
| 2 | Reactive Forms (`NgControl`) | `formControlName="field"` / `[formControl]="myControl"` | `formControlName="flag"` / `[formControl]="myControl"` | Binds via `ControlValueAccessor` (`FormControlName` or `FormControlDirective`). |
| 3 | Template-driven Forms | `[(ngModel)]="modelValue"` | `[(ngModel)]="modelFlag"` | Binds via `ControlValueAccessor` (`NgModel`). |
| 4 | Standalone Two-Way / One-Way | `[(value)]="val"` or `[value]="val"` + `(valueChange)="..."` | `[(checked)]="flag"` or `[checked]="flag"` + `(checkedChange)="..."` | Uses Angular `model()` signal; emits strictly on user interaction. |
| 5 | Signal Forms (`@angular/forms/signals`) | `[formField]="myForm.field"` (`FormValueControl<T>`) | `[formField]="myForm.flag"` (`FormCheckboxControl`) | Reads `FORM_FIELD` state (`disabled`, `readonly`, `required`, `touched`, `invalid`, `errors`) and emits `touch` on blur. |
| + | Per-component `[color]` | Via `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]` + `syncOverlayColor()` | Via `hostDirectives` on subclass (not injected by base class) | Scopes accent tokens locally; `CoFormControlBase` also propagates to CDK overlays. |

#### Dev-Mode Conflict Error

Combining incompatible binding modes on the same component throws an `Error` in dev mode (`typeof ngDevMode === 'undefined' || ngDevMode`):

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

Mode labels reported in the error are `'[control]'`, `'formControlName/[formControl]/[(ngModel)]'`, and `'[formField]'`.

#### Key Behavioral Guarantees

- **`valueChange` / `checkedChange` only fire on user interactions** — never on programmatic `setValue()`, `reset()`, or `writeValue()`.
- **Deduplication:** Identical values (`Object.is`, plus element-wise `Object.is` for arrays in `CoFormControlBase`) do not re-emit or dirty the control.
- **Zoneless sync:** Subscribes to `ctrl.events` inside both an `effect()` (with cleanup) and `ngOnInit()` (cleaned up via `DestroyRef`) to tick computed signals without `zone.js`.
- **Error resolution priority:**
  1. Active `AbstractControl.errors` (Reactive / Template-driven Forms)
  2. Signal Forms errors (`errors()` input if non-empty, otherwise `signalFormField.state().errors()`) — prefers `first.message` if non-empty, else looks up `first.kind` in the merged message map
  3. Standalone `required` check when `isRequired()` and `isTouched()` and value is empty (`null`, `undefined`, `''`, or `[]` for value controls; `!currentChecked()` for boolean controls)

---

### `CoFormControlBase<T>`

`@Directive()` abstract class implementing `ControlValueAccessor`, `FormValueControl<T>`, and `OnInit`.

#### Injected Tokens

- `NgControl` (`optional: true, self: true`) — kept only if instance of `FormControlName`, `FormControlDirective`, or `NgModel`
- `FORM_FIELD` (`optional: true, self: true`, from `@angular/forms/signals`)
- `CoColorDirective` (`optional: true`)
- `DestroyRef`
- `DOCUMENT`
- `PLATFORM_ID`
- `CO_FORM_ERROR_MESSAGES` (`optional: true`)

#### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `InputSignal<string>` | `''` | Preferred field label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `InputSignal<string>` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `InputSignal<FormControl<T> \| FormControl<T \| null> \| null>` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `disabled` | `InputSignal<boolean>` | `false` | Disables the control (also synced from CVA, `AbstractControl`, and Signal Forms). |
| `readonly` | `InputSignal<boolean>` | `false` | Prevents user edits (also synced from Signal Forms). |
| `required` | `InputSignal<boolean>` | `false` | Marks the field required (also detects `Validators.required` and Signal Forms `required()`). |
| `invalid` | `InputSignal<boolean>` | `false` | Forces invalid state in standalone mode. |
| `touched` | `InputSignal<boolean>` | `false` | Forces touched state in standalone mode. |
| `errors` | `InputSignal<readonly ValidationError.WithOptionalFieldTree[]>` | `[]` | Explicit Signal Forms errors array. |
| `errorMessages` | `InputSignal<ErrorMessages>` | `{}` | Per-instance overrides merged over `CO_FORM_ERROR_MESSAGES` and `CO_DEFAULT_FORM_ERROR_MESSAGES`. |

#### Models & Outputs

| Kind | Name | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `model` | `value` | `ModelSignal<T>` | `this.getEmptyValue()` | Two-way standalone `[(value)]` and Signal Forms `FormValueControl<T>` binding. |
| `output` | `touch` | `OutputEmitterRef<void>` | — | Signal Forms `FormUiControl.touch` output emitted when `markTouched()` runs (e.g. on blur). |

#### Public Computed Signals

| Name | Type | Description |
| --- | --- | --- |
| `currentValue` | `Signal<T>` | Canonical synchronized value across all 5 binding modes. |
| `isDisabled` | `Signal<boolean>` | True if disabled by input, CVA `setDisabledState`, `AbstractControl`, or Signal Forms. |
| `isReadonly` | `Signal<boolean>` | True if readonly by input or Signal Forms. |
| `isRequired` | `Signal<boolean>` | True if required by input, `Validators.required`, or Signal Forms. |
| `isTouched` | `Signal<boolean>` | True if touched by input, internal interaction, `AbstractControl`, or Signal Forms. |
| `errorMessage` | `Signal<string>` | Resolved first validation error message (or `''`). |
| `isInvalid` | `Signal<boolean>` | True if invalid by input, `AbstractControl`, Signal Forms, or non-empty `errorMessage()`. |
| `showError` | `Signal<boolean>` | `this.isTouched() && Boolean(this.errorMessage())`. |

#### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `ngOnInit` | `() => void` | Checks for binding conflicts and subscribes to `ngControl.control.events` when applicable. |
| `writeValue` | `(obj: unknown) => void` | CVA method. Normalizes `obj`, updates internal programmatic value, ticks signals, and invokes `onExternalValueSync`. |
| `registerOnChange` | `(fn: (val: T) => void) => void` | CVA change callback registration. |
| `registerOnTouched` | `(fn: () => void) => void` | CVA touched callback registration. |
| `setDisabledState` | `(isDisabled: boolean) => void` | CVA disabled state callback. |

#### Protected Members & Extension Hooks

| Member | Type / Signature | Description |
| --- | --- | --- |
| `ngControl` | `readonly NgControl \| null` | Active legacy `NgControl` (`FormControlName`, `FormControlDirective`, or `NgModel`). |
| `signalFormField` | `readonly FormField \| null` | Optional injected `FORM_FIELD` token. |
| `colorDir` | `readonly CoColorDirective \| null` | Optional injected `CoColorDirective` for overlay propagation. |
| `destroyRef` | `readonly DestroyRef` | Angular `DestroyRef`. |
| `document` | `readonly Document` | Injected `DOCUMENT`. |
| `isBrowser` | `readonly boolean` | Result of `isPlatformBrowser(inject(PLATFORM_ID))`. |
| `overlayPanelClass` | `readonly string` | Auto-incremented unique class (`co-color-overlay-${n}`) for CDK overlays (`MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`). |
| `displayLabel` | `Signal<string>` | `this.label().trim() \|\| this.name().trim()`. |
| `activeAbstractControl` | `Signal<AbstractControl \| null>` | Explicit `[control]` or `ngControl?.control`, else `null`. |
| `commitUserValue` | `(next: T) => void` | Commits a user-initiated change (no-op if disabled, readonly, or equal to `currentValue()`). Updates active control/CVA and calls `this.value.set(next)`. |
| `markTouched` | `() => void` | Marks standalone touched, calls CVA `onTouchedFn`, calls `explicitCtrl.markAsTouched()`, ticks signals, and emits `touch`. |
| `syncOverlayColor` | `(open?: boolean) => void` | Default `open = true`. Propagates `colorDir?.resolvedColor()` to `overlayPanelClass` immediately and again on the next `requestAnimationFrame`. |
| `getEmptyValue` | `abstract () => T` | Returns the empty/initial value for type `T`. |
| `normalizeIncomingValue` | `(raw: unknown) => T` | Converts `undefined` to `getEmptyValue()` by default. |
| `onExternalValueSync` | `(_value: T) => void` | Hook called when external/programmatic value updates arrive. |

---

### `CoBooleanControlBase`

`@Directive()` abstract class implementing `ControlValueAccessor`, `FormCheckboxControl`, and `OnInit` (used by boolean controls such as `CoToggle` and `CoCheckbox`).

#### Differences from `CoFormControlBase<T>`

- Model signal is `checked = model<boolean>(false)` instead of `value`.
- Public value signal is `currentChecked = computed<boolean>(...)` instead of `currentValue`.
- `control` input type is `FormControl<boolean | null> | FormControl<boolean> | null`.
- `isRequired` checks **both** `Validators.required` and `Validators.requiredTrue` (plus input and Signal Forms `required()`).
- Standalone required check triggers when `this.isRequired() && this.isTouched() && !this.currentChecked()`.
- Does **not** inject `CoColorDirective`, `DOCUMENT`, or `PLATFORM_ID`, and does **not** define `overlayPanelClass`, `syncOverlayColor()`, `getEmptyValue()`, `normalizeIncomingValue()`, or `onExternalValueSync()`.
- Helper method is `commitUserChecked(next: boolean): void` (coercing incoming CVA/control values via `Boolean(...)`).

#### Injected Tokens

- `NgControl` (`optional: true, self: true`)
- `FORM_FIELD` (`optional: true, self: true`)
- `DestroyRef`
- `CO_FORM_ERROR_MESSAGES` (`optional: true`)

#### Inputs, Model & Output

| Kind | Name | Type | Default |
| --- | --- | --- | --- |
| `input` | `label` | `InputSignal<string>` | `''` |
| `input` | `name` | `InputSignal<string>` | `''` |
| `input` | `control` | `InputSignal<FormControl<boolean \| null> \| FormControl<boolean> \| null>` | `null` |
| `model` | `checked` | `ModelSignal<boolean>` | `false` |
| `input` | `disabled` | `InputSignal<boolean>` | `false` |
| `input` | `readonly` | `InputSignal<boolean>` | `false` |
| `input` | `required` | `InputSignal<boolean>` | `false` |
| `input` | `invalid` | `InputSignal<boolean>` | `false` |
| `input` | `touched` | `InputSignal<boolean>` | `false` |
| `input` | `errors` | `InputSignal<readonly ValidationError.WithOptionalFieldTree[]>` | `[]` |
| `input` | `errorMessages` | `InputSignal<ErrorMessages>` | `{}` |
| `output` | `touch` | `OutputEmitterRef<void>` | — |

#### Public Computed Signals & Methods

- **Signals:** `currentChecked`, `isDisabled`, `isReadonly`, `isRequired`, `isTouched`, `errorMessage`, `isInvalid`, `showError`.
- **Public methods:** `ngOnInit()`, `writeValue(obj: unknown)`, `registerOnChange(fn: (val: boolean) => void)`, `registerOnTouched(fn: () => void)`, `setDisabledState(isDisabled: boolean)`.
- **Protected members/methods:** `ngControl`, `signalFormField`, `destroyRef`, `displayLabel`, `activeAbstractControl`, `commitUserChecked(next: boolean)`, `markTouched()`.

---

## Examples

### 1. Quick Start: `[coColor]` Theming & Card Slot Directives

Use `[coColor]` to theme any subtree with automatic light/dark contrast, and `[coCardHeader]` / `[coCardFooter]` to mark projected card slots.

```html
<section [coColor]="'#0f766e'" class="themed-section">
  <h2 coCardHeader>Quarterly Operations</h2>
  <p>Everything inside inherits --co-accent, --co-accent-contrast, and M3 primary tokens.</p>
  <footer coCardFooter>
    <button type="button" class="primary-btn">Inspect metrics</button>
  </footer>
</section>

<!-- Dynamic tenant accent with fallback to global theme when null -->
<div [coColor]="selectedTenantAccent()">
  <app-status-widget />
</div>
```

### 2. Custom Temporal Date Field Extending `CoFormControlBase<T>`

Create a custom standalone date input backed by `Temporal.PlainDate` with full support for all 5 binding modes and `[color]`.

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoColorDirective, CoFormControlBase } from '@co-company/angular/directives';

@Component({
  selector: 'app-iso-date-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <label class="co-field" [class.invalid]="showError()">
      @if (displayLabel()) {
        <span>{{ displayLabel() }}{{ isRequired() ? ' *' : '' }}</span>
      }
      <input
        type="date"
        [value]="currentValue()?.toString() ?? ''"
        [disabled]="isDisabled()"
        [readOnly]="isReadonly()"
        (change)="onDateChange($event)"
        (blur)="markTouched()"
      />
      @if (showError()) {
        <small role="alert">{{ errorMessage() }}</small>
      }
    </label>
  `,
})
export class IsoDateInputComponent extends CoFormControlBase<Temporal.PlainDate | null> {
  protected override getEmptyValue(): Temporal.PlainDate | null {
    return null;
  }

  protected override normalizeIncomingValue(raw: unknown): Temporal.PlainDate | null {
    if (!raw) return null;
    if (raw instanceof Temporal.PlainDate) return raw;
    if (typeof raw === 'string') {
      try {
        return Temporal.PlainDate.from(raw);
      } catch {
        return null;
      }
    }
    return null;
  }

  onDateChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const next = raw ? Temporal.PlainDate.from(raw) : null;
    this.commitUserValue(next);
  }
}
```

### 3. Custom Boolean Consent Control Extending `CoBooleanControlBase`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoBooleanControlBase, CoColorDirective } from '@co-company/angular/directives';

@Component({
  selector: 'app-consent-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <label class="consent-row">
      <input
        type="checkbox"
        [checked]="currentChecked()"
        [disabled]="isDisabled()"
        (change)="onToggle($event)"
        (blur)="markTouched()"
      />
      <span>{{ displayLabel() }}</span>
    </label>
    @if (showError()) {
      <small role="alert">{{ errorMessage() }}</small>
    }
  `,
})
export class ConsentSwitchComponent extends CoBooleanControlBase {
  onToggle(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.commitUserChecked(checked);
  }
}
```

### 4. Using All 5 Binding Modes + `[color]` & Error Handling

```ts
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { IsoDateInputComponent } from './iso-date-input.component';
import { ConsentSwitchComponent } from './consent-switch.component';

@Component({
  selector: 'app-binding-modes-demo',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    FormField,
    IsoDateInputComponent,
    ConsentSwitchComponent,
  ],
  template: `
    <!-- 1. Direct [control] -->
    <app-iso-date-input label="Direct Control" [control]="directDate" color="#2563eb" />

    <!-- 2. Reactive formControlName / [formControl] -->
    <form [formGroup]="profileForm">
      <app-iso-date-input label="Start Date" formControlName="startDate" />
      <app-consent-switch label="Accept Terms" formControlName="accepted" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <app-iso-date-input label="NgModel Date" [(ngModel)]="ngModelDate" color="oklch(0.65 0.18 145)" />

    <!-- 4. Standalone [(value)] / [(checked)] -->
    <app-iso-date-input
      label="Standalone Date"
      [(value)]="standaloneDate"
      [required]="true"
      [errorMessages]="{ required: 'Pick a target date.' }"
    />
    <app-consent-switch label="Email Updates" [(checked)]="emailUpdates" />

    <!-- 5. Signal Forms [formField] -->
    <app-iso-date-input label="Signal Form Date" [formField]="signalForm.dueDate" />
    <app-consent-switch label="Signal Form Consent" [formField]="signalForm.approved" />
  `,
})
export class BindingModesDemoComponent {
  readonly today = Temporal.Now.plainDateISO();

  readonly directDate = new FormControl<Temporal.PlainDate | null>(this.today);

  readonly profileForm = new FormGroup({
    startDate: new FormControl<Temporal.PlainDate | null>(this.today, Validators.required),
    accepted: new FormControl<boolean>(false, Validators.requiredTrue),
  });

  ngModelDate: Temporal.PlainDate | null = this.today.add({ days: 7 });

  readonly standaloneDate = signal<Temporal.PlainDate | null>(null);
  readonly emailUpdates = signal<boolean>(true);

  private readonly signalModel = signal({
    dueDate: this.today.add({ days: 14 }) as Temporal.PlainDate | null,
    approved: false,
  });
  readonly signalForm = form(this.signalModel);
}
```

> **Binding conflict error:** Never combine modes on the same element (for example `[control]` + `formControlName`, or `[(ngModel)]` + `[formField]`). In dev mode Angular will throw `CoFormControl conflict: Cannot combine ... on the same component. Use a single form binding mode.`.

---

## SSR, Zoneless & Theming Notes

- **SSR safety:** `CoColorDirective` delegates to `applyColorVarsToElement()`, which no-ops safely when `style` is unavailable. `CoFormControlBase.syncOverlayColor()` checks `this.isBrowser` before touching `document` or `requestAnimationFrame`.
- **Zoneless change detection:** `CoFormControlBase` and `CoBooleanControlBase` subscribe to `AbstractControl.events` and increment an internal `controlEventTick` signal, ensuring disabled, touched, invalid, and error messages update reliably without `zone.js`.
- **Light / dark mode:** Because `CoColorDirective` writes `color-mix()` tokens built with `light-dark()`, custom `[color]` accents automatically adapt when `CoThemeService` switches between light and dark mode.
