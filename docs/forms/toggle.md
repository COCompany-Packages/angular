> **Language:** **English** | [Español](./toggle.es.md) · [Package README](../../README.md)

# `CoToggle` (`co-toggle`)

```ts
import { CoToggle } from '@co-company/angular/forms';
```

## Overview

`CoToggle` is a standalone, `OnPush` boolean slide toggle built on Angular Material's `MatSlideToggle`, extending `CoBooleanControlBase`. It implements both `ControlValueAccessor` and Angular Signal Forms `FormCheckboxControl` (`[(checked)]` / `(checkedChange)`), supports all 5 Angular 22+ form binding modes, displays inline validation errors, and applies per-instance `[color]` theming to the toggle track, handle, icon, and state layers.

### When to use it

- On/off settings such as notifications, dark-mode preferences, feature flags, or live-streaming switches.
- Forms requiring `Validators.required` / `Validators.requiredTrue` validation, `[(checked)]` two-way binding, or Signal Forms `[formField]`.
- Toolbars and preference cards needing a custom brand `[color]` without affecting surrounding toggles.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-toggle` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoBooleanControlBase` (implements `ControlValueAccessor`, `FormCheckboxControl`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatSlideToggleModule`, `MatFormFieldModule` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoToggle` | `class` | Standalone boolean slide toggle extending `CoBooleanControlBase`. |

### Component-Specific Inputs & Outputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `labelPosition` | `input()` | `'before' \| 'after'` | `'after'` | Positions the label text before or after the slide toggle track. |
| `toggleChange` | `output()` | `MatSlideToggleChange` | — | Emitted on user interaction after `commitUserChecked(ev.checked)` and `markTouched()`. Provides `{ source, checked }`. |

### Inherited Inputs, Model & Outputs (`CoBooleanControlBase` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred label text (takes precedence over `name` when Signal Forms binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<boolean \| null> \| FormControl<boolean> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `checked` | `model()` | `boolean` | `false` | Two-way standalone & Signal Forms `FormCheckboxControl` model signal (`[(checked)]`, `[checked]`, and `(checkedChange)`). |
| `disabled` | `input()` | `boolean` | `false` | Disables the slide toggle (merged with CVA `setDisabledState`, `AbstractControl.disabled`, and Signal Forms state). |
| `readonly` | `input()` | `boolean` | `false` | Blocks `commitUserChecked()` from updating the value (merged with Signal Forms `readonly`). Note: `<mat-slide-toggle>` only binds `[disabled]="isDisabled()"`. |
| `required` | `input()` | `boolean` | `false` | Marks the control as required (merged with `Validators.required`, `Validators.requiredTrue`, and Signal Forms `required`). |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched so errors render. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance validation error overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) applied as local `--co-*` and `--mat-slide-toggle-*` tokens. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on blur or toggle interaction. |

### Public Signals & Methods (Inherited from `CoBooleanControlBase`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentChecked` | `Signal` | `Signal<boolean>` | Canonical boolean state synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state across input, CVA, Reactive control, and Signal Form field. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state across input and Signal Form field. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state across input, `Validators.required` / `Validators.requiredTrue`, and Signal Form field. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state across input, user interaction/blur, Reactive control, and Signal Form field. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `checkedChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: boolean) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

`CoToggle` extends `CoBooleanControlBase` (`FormCheckboxControl`) and supports all 5 Angular 22+ binding modes:

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-toggle [control]="notifyControl" (checkedChange)="onToggle($event)" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-toggle formControlName="notify" />` or `<co-toggle [formControl]="notifyControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-toggle [(ngModel)]="notify" name="notify" />` |
| 4 | Standalone `[(checked)]` / `(checkedChange)` | `<co-toggle [(checked)]="notify" />` or `<co-toggle [checked]="notify()" (checkedChange)="notify.set($event)" />` |
| 5 | Signal Forms (`[formField]`) | `<co-toggle [formField]="settingsForm.notify" />` (`FormCheckboxControl`) |

`checkedChange` fires strictly on user interactions (never on programmatic `setValue`, `reset`, or `writeValue`) and skips duplicate values.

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
| `--co-space-1` | `0.25rem` | Vertical gap between the toggle and `<mat-error>`. |
| `--co-space-2` | `0.5rem` | Inner horizontal gap inside `.co-toggle`. |
| `--co-text-primary` | `#1d1d1b` | Default label text color. |
| `--mat-slide-toggle-selected-track-color` | set by `[color]` | Selected track background. |
| `--mat-slide-toggle-selected-hover-track-color` / `-focus-` / `-pressed-` | set by `[color]` | Interactive selected track states. |
| `--mat-slide-toggle-selected-handle-color` (and hover/focus/pressed) | set by `[color]` | Auto-contrasted handle color (`#1d1d1b` or `#f6f6f6`). |
| `--mat-slide-toggle-selected-icon-color` | set by `[color]` | Checkmark icon color inside the handle. |
| `--mat-slide-toggle-selected-hover-state-layer-color` / `-focus-` / `-pressed-` | set by `[color]` | Ripple/state-layer colors. |

---

## Examples

### 1. Quick Start — Standalone `[(checked)]` and `(checkedChange)`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoToggle } from '@co-company/angular/forms';

@Component({
  selector: 'app-notification-prefs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoToggle],
  template: `
    <co-toggle
      label="Enable live alerts"
      labelPosition="before"
      [(checked)]="alertsEnabled"
      (checkedChange)="onAlertStateChanged($event)"
    />
    <p>Status: {{ alertsEnabled() ? 'Active' : 'Muted' }} ({{ updatedAt() }})</p>
  `,
})
export class NotificationPrefsComponent {
  readonly alertsEnabled = signal<boolean>(true);
  readonly updatedAt = signal<string>('initial');

  onAlertStateChanged(_enabled: boolean): void {
    this.updatedAt.set(Temporal.Now.plainTimeISO().toString({ smallestUnit: 'second' }));
  }
}
```

### 2. All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoToggle } from '@co-company/angular/forms';

@Component({
  selector: 'app-toggle-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoToggle],
  template: `
    <!-- 1. Direct [control] -->
    <co-toggle
      label="Auto-save ([control])"
      [control]="autoSaveControl"
      (checkedChange)="events.push($event)"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="prefsForm">
      <co-toggle label="Email digest (formControlName)" formControlName="emailDigest" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-toggle label="Compact mode ([(ngModel)])" name="compact" [(ngModel)]="compact" />

    <!-- 4. Standalone [(checked)] -->
    <co-toggle label="Sound effects ([(checked)])" [(checked)]="soundEffects" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-toggle label="Public profile ([formField])" [formField]="sf.publicProfile" />
  `,
})
export class ToggleModesComponent {
  readonly events: boolean[] = [];

  readonly autoSaveControl = new FormControl<boolean>(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });

  readonly prefsForm = new FormGroup({
    emailDigest: new FormControl<boolean>(true, { nonNullable: true }),
  });

  compact = false;
  readonly soundEffects = signal<boolean>(true);

  readonly sfModel = signal({ publicProfile: true });
  readonly sf = form(this.sfModel);
}
```

### 3. Using `(toggleChange)` & Custom `[color]` Theming

```html
<co-toggle
  label="Production deployment gate"
  color="#0F766E"
  [(checked)]="gateEnabled"
  (toggleChange)="onMaterialToggle($event)"
/>

<co-toggle
  label="Maintenance mode"
  color="#C91D26"
  [required]="true"
  [errorMessages]="{ required: 'Confirm maintenance mode before proceeding.' }"
  [(checked)]="maintenance"
/>
```

### 4. SSR & Zoneless Notes

- `CoToggle` uses `ChangeDetectionStrategy.OnPush` and reactive signals from `CoBooleanControlBase` (`controlEventTick`) so programmatic `setValue`, `reset`, and `disable` updates reflect immediately without Zone.js.
- `CoColorDirective` safely skips style mutation when running on the server.
