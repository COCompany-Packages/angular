> **Language:** **English** | [Español](./input.es.md) · [Package README](../../README.md)

# `CoInput` (`co-input`)

```ts
import { CoInput } from '@co-company/angular/forms';
```

## Overview

`CoInput` is a standalone, `OnPush`, Signal-based text and numeric input wrapping Angular Material's outline `mat-form-field`. It extends `CoFormControlBase<string | number | null>`, so it supports all 5 Angular form binding modes seamlessly (including Signal Forms `[formField]`), zoneless reactivity, password visibility toggling, automatic spellcheck suppression for `email`/`url`/`password` fields, numeric parsing, and per-instance `[color]` theming via `CoColorDirective`.

### When to use it

- Any single-line text, email, password, number, telephone, or URL field inside Reactive Forms, Template-driven forms, standalone Signal state, or Signal Forms.
- When you want built-in validation error resolution (`CO_DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` → `[errorMessages]`) and consistent Material outline styling.
- For debounced search bars with keyboard shortcut badges, use `CoSearchInput` from `@co-company/angular/components/ui`. For multi-line text, use `CoTextarea`.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-input` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<string \| number \| null>` (`ControlValueAccessor`, `FormValueControl<string \| number \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `CoInput` | `class` | Single-line form input control supporting all 5 Angular binding modes, password toggle, numeric coercion, and `[color]` theming. |

*(Referenced root type from `@co-company/angular`: `HTMLInputTypeAttributeText = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url'`, `ErrorMessages = Record<string, string | ErrorMessagesFunction>`.)*

### Component Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `fieldName` | `input()` | `string` | `''` | Bound to the native input's `name` attribute (`null` when empty). |
| `placeHolder` | `input()` | `string` | `''` | Placeholder text passed to the native `<input matInput>`. |
| `type` | `input()` | `HTMLInputTypeAttributeText` | `'text'` | Input type (`'text'`, `'email'`, `'password'`, `'number'`, `'tel'`, `'url'`). When `'password'`, renders a visibility toggle button (`visibility` / `visibility_off`). When `'number'`, parses non-empty values with `Number(...)` and emits `null` for `''` or `NaN`. When `'email'`, `'url'`, or `'password'`, sets `spellcheck="false"`. |
| `autocomplete` | `input()` | `string` | `'off'` | Native `autocomplete` attribute value. |
| `enterkeyhint` | `input()` | `string` | `''` | Optional native `enterkeyhint` attribute (`null` when empty). |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>`. |
| `submitOnEnter` | `input()` | `boolean` | `true` | When `false`, calls `event.preventDefault()` on `keydown.enter`. |
| `min` | `input()` | `string \| number \| null \| undefined` | `null` | Native `[min]` attribute. When a `number` and `[control]` is bound, also attaches `Validators.min(min)` via `addValidators()` and removes it on cleanup. |
| `max` | `input()` | `string \| number \| null \| undefined` | `null` | Native `[max]` attribute. When a `number` and `[control]` is bound, also attaches `Validators.max(max)` via `addValidators()` and removes it on cleanup. |
| `maxLength` | `input()` | `number \| null \| undefined` | `null` | Bound to the native `maxlength` attribute. |

### Inherited Inputs & Models (`CoFormControlBase<T>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds `name`). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label fallback or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<string \| number \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `string \| number \| null` | `null` | Two-way standalone binding (`[(value)]`) and Signal Forms `FormValueControl` model. Emits `valueChange` strictly on user input (never on programmatic updates). |
| `disabled` | `input()` | `boolean` | `false` | Disables the field (also synced automatically from `NgControl`, `[control]`, or `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Sets native `readonly` and blocks `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marks the field required (also inferred from `Validators.required` on `[control]`/`NgControl` or Signal Forms state). |
| `invalid` | `input()` | `boolean` | `false` | External invalid flag (combined with control/Signal Forms invalid state). |
| `touched` | `input()` | `boolean` | `false` | External touched flag (combined with internal blur, control, and Signal Forms state). |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Explicit Signal Forms errors array (used when non-empty; otherwise reads `FORM_FIELD` state errors). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Component-level validation message overrides merged over `CO_FORM_ERROR_MESSAGES` and `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Validated CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-*` and Material M3 CSS custom properties on the host element. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `valueChange` | `string \| number \| null` | Emitted by the `value` `model()` strictly on user edits (deduplicated against the previous value). |
| `touch` | `void` | Inherited Signal Forms `FormUiControl.touch` output emitted on blur. |

### Public Properties & Methods

Inherited public readonly signals from `CoFormControlBase<string | number | null>`:
- `currentValue: Signal<string | number | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Public `ControlValueAccessor` methods:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: string | number | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Thrown Errors

In dev mode (`ngDevMode`), combining more than one binding mode on the same `<co-input>` throws:

```text
Error: CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

where modes are `'[control]'`, `'formControlName/[formControl]/[(ngModel)]'`, and `'[formField]'`.

### DI Tokens & Provider Functions

| Token | Source | Purpose |
| --- | --- | --- |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Optional global `ErrorMessages` map merged between defaults and `[errorMessages]`. |
| `NgControl` | `@angular/forms` | Optional self-injected control (`FormControlName`, `FormControlDirective`, or `NgModel`). |
| `FORM_FIELD` | `@angular/forms/signals` | Optional self-injected Signal Forms binding token. |

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-text-secondary` | `#4a4a46` | Idle color of the password visibility toggle button (`.co-password-toggle`). |
| `--co-accent` | `#1652cc` | Focused password toggle color and base accent managed by `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Invalid password toggle color (preserved when `[color]` is set). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Invalid password toggle hover color. |
| `--mat-form-field-outlined-focus-outline-color` | Managed by `CoColorDirective` | Outlined field border color on focus when `[color]` is set. |
| `--mat-form-field-outlined-focus-label-text-color` | Managed by `CoColorDirective` | Floating label color on focus when `[color]` is set. |
| `--mat-form-field-outlined-caret-color` | Managed by `CoColorDirective` | Text caret color when `[color]` is set. |

---

## Supported Binding Modes (All 5)

| # | Mode | Template Syntax | Notes |
| --- | --- | --- | --- |
| 1 | Direct control | `<co-input [control]="emailCtrl" />` | Subscribes to `ctrl.events`; auto-adds numeric `Validators.min` / `Validators.max` when `min`/`max` are numbers. |
| 2 | Reactive Forms | `<co-input formControlName="email" />` or `<co-input [formControl]="emailCtrl" />` | Uses `ControlValueAccessor` with automatic `NgControl` wiring. |
| 3 | Template-driven | `<co-input [(ngModel)]="userEmail" name="email" />` | Uses `ControlValueAccessor` with `FormsModule`. |
| 4 | Standalone Signal | `<co-input [(value)]="userEmail" />` | Two-way `model()` binding; emits `valueChange` only on user edits. |
| 5 | Signal Forms | `<co-input [formField]="loginForm.email" />` | Implements `FormValueControl<string \| number \| null>`; syncs `disabled`, `readonly`, `required`, `touched`, `invalid`, and `errors`. |

---

## Examples

### 1. Quick Start — All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-input-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] binding -->
    <co-input
      label="Direct control"
      type="email"
      [control]="directEmail"
      placeHolder="ops@co-company.example"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="profileForm">
      <co-input label="Full name" formControlName="fullName" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-input
      label="Department"
      name="department"
      [(ngModel)]="departmentModel"
      [required]="true"
    />

    <!-- 4. Standalone [(value)] -->
    <co-input
      label="Workspace slug"
      [(value)]="workspaceSlug"
      hint="Lowercase letters and hyphens"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-input label="API endpoint" type="url" [formField]="endpointForm.url" />
  `,
})
export class InputBindingModesComponent {
  readonly directEmail = new FormControl<string | null>('', [Validators.required, Validators.email]);

  readonly profileForm = new FormGroup({
    fullName: new FormControl<string | null>('', Validators.required),
  });

  departmentModel: string | null = 'Platform';
  readonly workspaceSlug = signal<string | null>('co-media');

  private readonly endpointModel = signal({ url: 'https://api.co-company.example' });
  readonly endpointForm = form(this.endpointModel, (path) => {
    required(path.url, { message: 'Endpoint URL is required.' });
  });
}
```

### 2. Password Toggle, Numeric Constraints & Custom Error Messages

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-stream-credentials',
  standalone: true,
  imports: [CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-input
      label="Stream key"
      type="password"
      autocomplete="new-password"
      [control]="streamKeyControl"
      [submitOnEnter]="false"
      [errorMessages]="{
        required: 'A stream key is required before going live.',
        minlength: 'Stream key must contain at least 12 characters.'
      }"
    />

    <co-input
      label="Bitrate (kbps)"
      type="number"
      [control]="bitrateControl"
      [min]="500"
      [max]="12000"
      hint="Allowed range: 500–12,000 kbps"
    />

    <small>Configured at {{ updatedAt().toString() }}</small>
  `,
})
export class StreamCredentialsComponent {
  readonly streamKeyControl = new FormControl<string | null>('', [
    Validators.required,
    Validators.minLength(12),
  ]);

  // CoInput attaches Validators.min(500) and Validators.max(12000) automatically via [control].
  readonly bitrateControl = new FormControl<number | null>(4500);

  readonly updatedAt = signal<Temporal.Instant>(Temporal.Now.instant());
}
```

### 3. Light/Dark & Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-inputs',
  standalone: true,
  imports: [CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Custom brand accent (updates focus border, floating label, caret, and password toggle) -->
    <co-input
      label="Tenant ID"
      color="#0f766e"
      [(value)]="tenantId"
      hint="Teal accent in both light and dark themes"
    />

    <!-- Invalid state always preserves --co-status-error even when [color] is set -->
    <co-input
      label="Recovery passphrase"
      type="password"
      color="#7c3aed"
      [required]="true"
      [touched]="true"
      [(value)]="passphrase"
    />
  `,
})
export class ThemedInputsComponent {
  readonly tenantId = signal<string | null>('co-latam-01');
  readonly passphrase = signal<string | null>('');
}
```

---

## SSR, Zoneless & Accessibility Notes

- **Zoneless reactivity:** Subscribes to `ctrl.events` on `[control]` and `NgControl`, updates Material's error state via `matInputRef()?.updateErrorState()` inside an `effect()`, and uses `ChangeDetectionStrategy.OnPush` throughout.
- **No accidental `valueChange` loops:** `CoFormControlBase` suppresses `valueChange` during programmatic `setValue()`, `reset()`, and `writeValue()` calls and deduplicates identical values with `Object.is`.
- **Accessibility:** Password toggle button exposes dynamic `aria-label` (`'Show password'` / `'Hide password'`). Spellcheck is automatically disabled for `email`, `url`, and `password` inputs.
- **SSR safety:** `CoColorDirective` guards style mutations safely and never touches `window` directly.
