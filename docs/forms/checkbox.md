> **Language:** **English** | [Español](./checkbox.es.md) · [Package README](../../README.md)

# `CoCheckbox` (`co-checkbox`)

```ts
import { CoCheckbox } from '@co-company/angular/forms';
```

## Overview

`CoCheckbox` is a standalone, `OnPush` single boolean checkbox built on Angular Material's `MatCheckbox`, extending `CoBooleanControlBase`. It implements both `ControlValueAccessor` and Angular Signal Forms `FormCheckboxControl` (`[(checked)]` / `(checkedChange)`), supports all 5 Angular 22+ form binding modes, integrates with `Validators.required` and `Validators.requiredTrue`, and accepts per-instance `[color]` theming.

### When to use it

- Terms-of-service acceptance, privacy consent, or binary opt-in/opt-out flags.
- Single boolean form controls needing inline validation messages and unified `ControlValueAccessor` + Signal Forms support.
- For selecting multiple options from a list or card grid, use `CoCheckboxGroup` instead.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-checkbox` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoBooleanControlBase` (implements `ControlValueAccessor`, `FormCheckboxControl`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatCheckboxModule`, `MatFormFieldModule` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoCheckbox` | `class` | Standalone single boolean checkbox extending `CoBooleanControlBase`. |

### Component-Specific Inputs & Outputs

`CoCheckbox` declares no component-specific `input()`, `model()`, or `output()` members beyond those inherited from `CoBooleanControlBase` and `CoColorDirective`.

### Inherited Inputs, Model & Outputs (`CoBooleanControlBase` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred checkbox label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<boolean \| null> \| FormControl<boolean> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `checked` | `model()` | `boolean` | `false` | Two-way standalone & Signal Forms `FormCheckboxControl` model signal (`[(checked)]`, `[checked]`, and `(checkedChange)`). |
| `disabled` | `input()` | `boolean` | `false` | Disables the checkbox (merged with CVA `setDisabledState`, `AbstractControl.disabled`, and Signal Forms state). |
| `readonly` | `input()` | `boolean` | `false` | Blocks `commitUserChecked()` from updating the value (merged with Signal Forms `readonly`). Note: `<mat-checkbox>` only binds `[disabled]="isDisabled()"`. |
| `required` | `input()` | `boolean` | `false` | Marks the checkbox as required (merged with `Validators.required`, `Validators.requiredTrue`, and Signal Forms `required`). |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the checkbox as touched so validation errors display. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance validation error overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) applied as local `--co-*` and `--mat-checkbox-*` tokens. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on blur or checkbox interaction. |

### Public Signals & Methods (Inherited from `CoBooleanControlBase`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentChecked` | `Signal` | `Signal<boolean>` | Canonical boolean state synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state (detects both `Validators.required` and `Validators.requiredTrue`). |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `checkedChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: boolean) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-checkbox [control]="agreeControl" (checkedChange)="onAgree($event)" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-checkbox formControlName="agree" />` or `<co-checkbox [formControl]="agreeControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-checkbox [(ngModel)]="agree" name="agree" />` |
| 4 | Standalone `[(checked)]` / `(checkedChange)` | `<co-checkbox [(checked)]="agree" />` or `<co-checkbox [checked]="agree()" (checkedChange)="agree.set($event)" />` |
| 5 | Signal Forms (`[formField]`) | `<co-checkbox [formField]="signupForm.accepted" />` (`FormCheckboxControl`) |

`checkedChange` emits strictly on user interactions (never on programmatic `setValue`, `reset`, or `writeValue`).

**Thrown dev-mode error:** Combining incompatible modes on the same element throws:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Provider Functions

`CoBooleanControlBase` optionally injects `CO_FORM_ERROR_MESSAGES` (typed `ErrorMessages`, configured via `provideCoAngular({ formErrorMessages })`). Messages resolve in order:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → global `CO_FORM_ERROR_MESSAGES` → instance `[errorMessages]`.

### CSS Custom Properties

| Token | Fallback / Source | Purpose |
| --- | --- | --- |
| `--co-space-1` | `0.25rem` | Vertical gap between `<mat-checkbox>` and `<mat-error>`. |
| `--mat-checkbox-selected-icon-color` | set by `[color]` | Checked box fill color. |
| `--mat-checkbox-selected-hover-icon-color` / `-focus-` | set by `[color]` | Interactive checked box fill states. |
| `--mat-checkbox-selected-checkmark-color` | set by `[color]` | Auto-contrasted checkmark color (`#1d1d1b` or `#f6f6f6`). |
| `--mat-checkbox-selected-focus-state-layer-color` / `-hover-` / `-pressed-` | set by `[color]` | State-layer and ripple colors. |

---

## Examples

### 1. Quick Start — Standalone `[(checked)]` & Required Consent

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCheckbox } from '@co-company/angular/forms';

@Component({
  selector: 'app-terms-consent',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCheckbox],
  template: `
    <co-checkbox
      label="I accept the Terms of Service and Privacy Policy"
      [required]="true"
      [errorMessages]="{ required: 'You must accept the terms to continue.' }"
      [(checked)]="accepted"
      (checkedChange)="onConsentChange($event)"
    />
  `,
})
export class TermsConsentComponent {
  readonly accepted = signal<boolean>(false);

  onConsentChange(isAccepted: boolean): void {
    if (isAccepted) {
      const acceptedAt = Temporal.Now.instant().toString();
      console.info('Consent recorded at', acceptedAt);
    }
  }
}
```

### 2. All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoCheckbox } from '@co-company/angular/forms';

@Component({
  selector: 'app-checkbox-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoCheckbox],
  template: `
    <!-- 1. Direct [control] -->
    <co-checkbox
      label="Accept SLA ([control])"
      [control]="slaControl"
      (checkedChange)="events.push($event)"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="onboardingForm">
      <co-checkbox label="Subscribe to changelog (formControlName)" formControlName="changelog" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-checkbox label="Remember device ([(ngModel)])" name="remember" [(ngModel)]="remember" />

    <!-- 4. Standalone [(checked)] -->
    <co-checkbox label="Send test webhook ([(checked)])" [(checked)]="sendTest" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-checkbox label="Confirm deletion ([formField])" [formField]="sf.confirmed" />
  `,
})
export class CheckboxModesComponent {
  readonly events: boolean[] = [];

  readonly slaControl = new FormControl<boolean>(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });

  readonly onboardingForm = new FormGroup({
    changelog: new FormControl<boolean>(true, { nonNullable: true }),
  });

  remember = true;
  readonly sendTest = signal<boolean>(false);

  readonly sfModel = signal({ confirmed: false });
  readonly sf = form(this.sfModel);
}
```

### 3. Custom `[color]` Theming in Light & Dark Modes

```html
<!-- Global theme accent -->
<co-checkbox label="Include source maps" [(checked)]="sourceMaps" />

<!-- Per-instance brand color -->
<co-checkbox label="Enable AI indexing" color="#7C3AED" [(checked)]="aiIndex" />

<!-- High-contrast light color auto-selects dark checkmark (#1d1d1b) -->
<co-checkbox label="Highlight warnings" color="#FACC15" [(checked)]="highlightWarnings" />
```

### 4. SSR & Zoneless Notes

- `CoCheckbox` uses `ChangeDetectionStrategy.OnPush` and reactive signals from `CoBooleanControlBase`, ensuring immediate UI sync on programmatic `setValue`, `reset`, and `disable` in zoneless apps.
- `CoColorDirective` safely no-ops during SSR.
