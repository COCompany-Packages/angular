> **Language:** **English** | [Español](./input-chips.es.md) · [Package README](../../README.md)

# `CoInputChips` (`co-input-chips`)

```ts
import { CoInputChips } from '@co-company/angular/forms';
```

## Overview

`CoInputChips` is a standalone, `OnPush` multi-value chip input built on Angular Material's `MatChipGrid` and `MatFormField` (outline appearance), extending `CoFormControlBase<readonly string[]>`. Users can add string tokens by pressing a configured separator key (defaulting to `ENTER` or `COMMA`) or blurring the input (`matChipInputAddOnBlur` is always `true`), and remove tokens via the inline close icon button. It supports all 5 Angular 22+ form binding modes, duplicate control, item limits, and per-instance `[color]` theming.

### When to use it

- Entering free-form tag lists, keywords, email recipients, category slugs, or webhook event filters.
- Forms that need `readonly`, `disabled`, `maxItems`, or `allowDuplicates` guards with unified validation error display.
- Projects using Reactive Forms, Template-driven Forms, standalone signals, or Angular Signal Forms in zoneless or SSR applications.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-input-chips` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<readonly string[]>` (implements `ControlValueAccessor`, `FormValueControl<readonly string[]>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatFormFieldModule`, `MatInputModule`, `MatChipsModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoInputChips` | `class` | Standalone chip list form control extending `CoFormControlBase<readonly string[]>`. |

### Component-Specific Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeHolder` | `input()` | `string` | `''` | Placeholder text rendered on the inner `<input>` element. |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>`. |
| `allowDuplicates` | `input()` | `boolean` | `false` | When `false`, trimmed values already present in `items()` are ignored. |
| `maxItems` | `input()` | `number \| null` | `null` | Maximum number of chips allowed. Once reached, the inner input becomes `[readonly]` and additional tokens are cleared without being added. |
| `separatorKeys` | `input()` | `readonly number[]` | `[ENTER, COMMA]` | Key codes from `@angular/cdk/keycodes` that commit the current text as a chip (`matChipInputSeparatorKeyCodes`). |

> **Behavior notes:**
> - `matChipInputAddOnBlur` is fixed to `true`, so pending non-empty text is committed when the input loses focus (unless disabled, readonly, or at `maxItems`).
> - Input text is trimmed before validation/insertion; empty or whitespace-only tokens are ignored.
> - Incoming non-array values normalize to `[]` via `normalizeIncomingValue()`. `getEmptyValue()` returns `[]`.
> - Removing a chip calls `items().filter((v) => v !== item)`, which removes all entries equal to `item` (relevant if `allowDuplicates` is `true`).
> - Chips are rendered with `track item + $index` and remove buttons include `aria-label="Remove <item>"`.

### Inherited Inputs, Model & Outputs (`CoFormControlBase<readonly string[]>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<readonly string[]> \| FormControl<readonly string[] \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `readonly string[]` | `[]` | Two-way standalone & Signal Forms `FormValueControl<readonly string[]>` model signal. |
| `disabled` | `input()` | `boolean` | `false` | Disables the chip grid, input, and hides remove buttons (merged with CVA, `AbstractControl.disabled`, and Signal Forms state). |
| `readonly` | `input()` | `boolean` | `false` | Prevents adding or removing chips and hides remove buttons (merged with Signal Forms `readonly`). |
| `required` | `input()` | `boolean` | `false` | Marks the control as required (merged with `Validators.required` and Signal Forms `required`). |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched so validation errors display. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance validation error message overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) applied as local `--co-*` and `--mat-*` custom properties. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on input blur. |

### Public Signals & Methods (Inherited from `CoFormControlBase<readonly string[]>`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<readonly string[]>` | Canonical chip array synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state across input, CVA, Reactive control, and Signal Form field. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state across input and Signal Form field. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state across input, `Validators.required`, and Signal Form field. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state across input, blur interaction, Reactive control, and Signal Form field. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `valueChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: readonly string[]) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

`CoInputChips` inherits `CoFormControlBase<readonly string[]>` and supports all 5 Angular 22+ binding modes:

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-input-chips [control]="tagsControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-input-chips formControlName="tags" />` or `<co-input-chips [formControl]="tagsControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-input-chips [(ngModel)]="tags" name="tags" />` |
| 4 | Standalone `[(value)]` | `<co-input-chips [(value)]="tags" />` (or `[value]` + `(valueChange)`) |
| 5 | Signal Forms (`[formField]`) | `<co-input-chips [formField]="articleForm.tags" />` (`FormValueControl<readonly string[]>`) |

`valueChange` is emitted strictly on user interactions (never on programmatic `setValue`, `reset`, or `writeValue`) and deduplicates identical values.

**Thrown dev-mode error:** Combining incompatible binding modes on the same element (for example `[control]` + `formControlName`, or `[formField]` + `[(ngModel)]`) throws in dev mode:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Provider Functions

`CoFormControlBase` optionally injects `CO_FORM_ERROR_MESSAGES` (from `@co-company/angular`, typed `ErrorMessages`), which can be configured globally with `provideCoAngular({ formErrorMessages: ... })`. Error messages resolve in order:

1. `CO_DEFAULT_FORM_ERROR_MESSAGES`
2. Global `CO_FORM_ERROR_MESSAGES`
3. Instance `[errorMessages]`

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Focused accent color (overridden by `[color]`). |
| `--co-text-secondary` | `#4a4a46` | Secondary text/icon color token referenced in the form field stylesheet. |
| `--co-status-error` | `#c91d26` | Semantic error color (intentionally excluded from `[color]` overrides). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Material 3 error hover foreground token. |
| `--mat-icon-button-icon-color` | `currentColor` | Icon button color variable used on the shared form field stylesheet. |
| `--mat-form-field-outlined-focus-outline-color` | set by `[color]` | Outline color when focused. |
| `--mat-form-field-outlined-focus-label-text-color` | set by `[color]` | Floating label color when focused. |
| `--mat-form-field-outlined-caret-color` | set by `[color]` | Text caret color. |
| `--mat-sys-primary` / `--mat-sys-on-primary` / `--mat-sys-primary-container` / `--mat-sys-on-primary-container` | set by `[color]` | Material 3 primary surface tokens applied by `CoColorDirective`. |

---

## Examples

### 1. Quick Start — Standalone `[(value)]` with Tags

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoInputChips } from '@co-company/angular/forms';

@Component({
  selector: 'app-release-tags',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoInputChips],
  template: `
    <co-input-chips
      label="Release tags"
      placeHolder="Add a tag and press Enter"
      hint="Press Enter or comma to add tags."
      [(value)]="tags"
    />
  `,
})
export class ReleaseTagsComponent {
  readonly tags = signal<readonly string[]>(['angular-22', 'temporal']);
}
```

### 2. All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoInputChips } from '@co-company/angular/forms';

@Component({
  selector: 'app-chips-binding-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoInputChips],
  template: `
    <!-- 1. Direct [control] -->
    <co-input-chips label="Keywords ([control])" [control]="keywordsControl" />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="metadataForm">
      <co-input-chips label="Categories (formControlName)" formControlName="categories" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-input-chips label="Owners ([(ngModel)])" name="owners" [(ngModel)]="owners" />

    <!-- 4. Standalone [(value)] -->
    <co-input-chips label="Regions ([(value)])" [(value)]="regions" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-input-chips label="Scopes ([formField])" [formField]="signalForm.scopes" />
  `,
})
export class ChipsBindingModesComponent {
  readonly keywordsControl = new FormControl<readonly string[]>(['design-system'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly metadataForm = new FormGroup({
    categories: new FormControl<readonly string[]>(['docs'], { nonNullable: true }),
  });

  owners: readonly string[] = ['platform-team'];
  readonly regions = signal<readonly string[]>(['us-east', 'sa-east']);

  readonly signalModel = signal({ scopes: ['read:assets'] as readonly string[] });
  readonly signalForm = form(this.signalModel);
}
```

### 3. Custom Separators, Item Limit, Validation Errors & `Temporal` Audit Timestamp

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { COMMA, ENTER, SEMICOLON, SPACE } from '@angular/cdk/keycodes';
import { FormControl, Validators } from '@angular/forms';
import { CoInputChips } from '@co-company/angular/forms';
import type { ErrorMessages } from '@co-company/angular';

@Component({
  selector: 'app-alert-recipients',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoInputChips],
  template: `
    <co-input-chips
      label="On-call aliases"
      placeHolder="Type alias and press Enter, comma, semicolon, or space"
      hint="Maximum 4 unique aliases."
      [control]="aliasesControl"
      [maxItems]="4"
      [allowDuplicates]="false"
      [separatorKeys]="separatorKeys"
      [errorMessages]="customErrors"
      (valueChange)="onAliasesChanged($event)"
    />
    <p>Last updated: {{ lastUpdated() }}</p>
  `,
})
export class AlertRecipientsComponent {
  readonly separatorKeys = [ENTER, COMMA, SEMICOLON, SPACE] as const;

  readonly aliasesControl = new FormControl<readonly string[]>(['sre-primary'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly customErrors: ErrorMessages = {
    required: 'Add at least one on-call alias.',
  };

  readonly lastUpdated = signal<string>('Never');

  onAliasesChanged(_next: readonly string[]): void {
    // Use TC39 Temporal instead of legacy Date
    this.lastUpdated.set(Temporal.Now.instant().toString());
  }
}
```

### 4. Custom `[color]` Theming in Light & Dark Modes

```html
<!-- Inherits global theme accent -->
<co-input-chips label="Default accent" [(value)]="defaultTags" />

<!-- Per-instance brand color (auto-computes hover/subtle/contrast M3 tokens) -->
<co-input-chips label="Brand purple" color="#7C3AED" [(value)]="brandTags" />

<!-- OKLCH color works seamlessly in both light and dark themes -->
<co-input-chips label="Emerald OKLCH" color="oklch(0.62 0.16 155)" [(value)]="envTags" />
```

### 5. SSR & Zoneless Notes

- `CoInputChips` uses `ChangeDetectionStrategy.OnPush` and subscribes to `AbstractControl.events` via signals (`controlEventTick`), so programmatic `setValue`, `reset`, `disable`, and validation status updates render immediately in zoneless Angular applications.
- `CoColorDirective` uses `applyColorVarsToElement()`, which safely no-ops during SSR when style objects are unavailable and validates color strings via `isValidCssColor()` without unsafe CSS injection.
- Note that `allowDuplicates="true"` combined with removing a chip removes **all** chips matching that exact string value.
