> **Language:** **English** | [Español](./radio-group.es.md) · [Package README](../../README.md)

# `CoRadioGroup<T>` (`co-radio-group`)

```ts
import {
  CoRadioGroup,
  type CoRadioOption,
  type CoRadioVariant,
} from '@co-company/angular/forms';
```

## Overview

`CoRadioGroup<T = string>` is a standalone, `OnPush`, single-select radio group extending `CoFormControlBase<T | null>`. It offers two variants: `standard` (backed by Angular Material `MatRadioGroup` / `MatRadioButton`) and `cards` (custom accessible `role="radio"` surface cards with optional `CoIcon` icons, descriptions, and an animated dot indicator). It supports vertical and horizontal layouts, all 5 Angular 22+ form binding modes, and per-instance `[color]` theming.

### When to use it

- Choosing exactly one option from a short, visible set (environment, billing cadence, deployment strategy, aspect ratio).
- Comparing rich choices side by side using `variant="cards"` with icons and descriptions.
- For larger option lists or dropdowns, prefer `CoSelect` or `CoAutocomplete`.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-radio-group` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<T \| null>` (implements `ControlValueAccessor`, `FormValueControl<T \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatRadioModule`, `MatFormFieldModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoRadioOption<T = string>` | `interface` | Option descriptor: `{ readonly value: T; readonly label: string; readonly description?: string; readonly icon?: MaterialIcon; readonly disabled?: boolean; }` |
| `CoRadioVariant` | `type` | `'standard' \| 'cards'` |
| `CoRadioGroup<T = string>` | `class` | Standalone single-select radio group form control extending `CoFormControlBase<T \| null>`. |

### Component-Specific Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly CoRadioOption<T>[]` | — | Required list of mutually exclusive options. Tracked by `opt.value`. |
| `variant` | `input()` | `CoRadioVariant` | `'standard'` | `'standard'` renders `<mat-radio-group>`; `'cards'` renders selectable card buttons with animated dot indicator. |
| `orientation` | `input()` | `'vertical' \| 'horizontal'` | `'vertical'` | Vertical stack or horizontal flow (`grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))` in `'cards'` mode). |
| `hint` | `input()` | `string` | `''` | Helper text rendered below the group when `!showError()`. |

> **Variant rendering note:** `opt.icon` and `opt.description` are only rendered in the `'cards'` variant. The `'standard'` variant displays `<mat-radio-button>{{ opt.label }}</mat-radio-button>`.
> `getEmptyValue()` returns `null`. Selecting an option in either variant commits the value and calls `markTouched()`.

### Inherited Inputs, Model & Outputs (`CoFormControlBase<T | null>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred `<legend>` label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<T \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `T \| null` | `null` | Two-way standalone & Signal Forms `FormValueControl<T \| null>` model signal. |
| `disabled` | `input()` | `boolean` | `false` | Disables the `<fieldset>` and every radio/card option. |
| `readonly` | `input()` | `boolean` | `false` | Prevents `selectCard()` and `commitUserValue()` from updating the value. |
| `required` | `input()` | `boolean` | `false` | Displays `*` in the legend and marks the control as required. |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched so validation errors display. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance validation error overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color applied to `--co-form-accent`, `--co-accent`, `--co-accent-subtle`, and `--mat-radio-*` tokens. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on blur or selection. |

### Public Signals & Methods (Inherited from `CoFormControlBase<T | null>`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<T \| null>` | Canonical selected option synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `valueChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: T \| null) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-radio-group [options]="opts" [control]="envControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-radio-group [options]="opts" formControlName="env" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-radio-group [options]="opts" [(ngModel)]="env" name="env" />` |
| 4 | Standalone `[(value)]` | `<co-radio-group [options]="opts" [(value)]="env" />` |
| 5 | Signal Forms (`[formField]`) | `<co-radio-group [options]="opts" [formField]="deployForm.env" />` |

**Thrown dev-mode error:** Combining incompatible modes on the same element throws:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Provider Functions

`CoFormControlBase` optionally injects `CO_FORM_ERROR_MESSAGES` (typed `ErrorMessages`, configured via `provideCoAngular({ formErrorMessages })`). Messages resolve in order:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → global `CO_FORM_ERROR_MESSAGES` → instance `[errorMessages]`.

### CSS Custom Properties

| Token | Fallback / Source | Purpose |
| --- | --- | --- |
| `--co-space-2` | `0.5rem` | Gap between legend, cards, and hint/error. |
| `--co-form-font` | `var(--co-font-sans, system-ui, sans-serif)` | Fieldset font family. |
| `--co-form-text` | `var(--co-text-primary, #1d1d1b)` | Legend and card label text color. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | Card description and hint text color. |
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Selected card border, icon, dot ring/fill, and focus ring (overridden by `[color]`). |
| `--co-accent-subtle` | `#e8effc` | Selected card background color (overridden by `[color]`). |
| `--co-form-bg` | `var(--co-surface-layer-1, #ffffff)` | Unselected card background. |
| `--co-form-border` | `var(--co-border-subtle, #deded9)` | Unselected card border color. |
| `--co-surface-layer-2` | `#ecece9` | Hover background for unselected cards. |
| `--co-border-strong` | `#8a8a84` | Unselected dot ring border color. |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Card border radius. |
| `--mat-radio-selected-icon-color` / `-hover-` / `-focus-` / `-pressed-` | set by `[color]` | Standard `MatRadioButton` selected ring/dot states. |
| `--mat-radio-checked-ripple-color` | set by `[color]` | Standard `MatRadioButton` ripple color. |

---

## Examples

### 1. Quick Start — Selectable Cards Variant

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoRadioGroup, type CoRadioOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-environment-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoRadioGroup],
  template: `
    <co-radio-group
      label="Target environment"
      variant="cards"
      orientation="horizontal"
      hint="Deployments run against the selected cluster."
      [options]="environments"
      [(value)]="selectedEnv"
      (valueChange)="onEnvChanged($event)"
    />
  `,
})
export class EnvironmentPickerComponent {
  readonly environments: readonly CoRadioOption<'dev' | 'staging' | 'prod'>[] = [
    { value: 'dev', label: 'Development', description: 'Rapid iteration cluster', icon: 'tune' },
    { value: 'staging', label: 'Staging', description: 'Pre-release QA mirror', icon: 'live_tv' },
    { value: 'prod', label: 'Production', description: 'Live customer traffic', icon: 'check_circle' },
  ];

  readonly selectedEnv = signal<'dev' | 'staging' | 'prod' | null>('staging');
  readonly switchedAt = signal<string>('');

  onEnvChanged(_env: 'dev' | 'staging' | 'prod' | null): void {
    this.switchedAt.set(Temporal.Now.instant().toString());
  }
}
```

### 2. All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoRadioGroup, type CoRadioOption } from '@co-company/angular/forms';

const ENV_OPTIONS: readonly CoRadioOption<string>[] = [
  { value: 'dev', label: 'Dev' },
  { value: 'prod', label: 'Prod' },
];

@Component({
  selector: 'app-radio-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoRadioGroup],
  template: `
    <!-- 1. Direct [control] -->
    <co-radio-group label="Environment ([control])" [options]="opts" [control]="envControl" />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="deployForm">
      <co-radio-group label="Target (formControlName)" [options]="opts" formControlName="env" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-radio-group label="Cluster ([(ngModel)])" [options]="opts" name="cluster" [(ngModel)]="cluster" />

    <!-- 4. Standalone [(value)] -->
    <co-radio-group label="Standalone ([(value)])" variant="cards" [options]="opts" [(value)]="selected" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-radio-group label="Signal Forms ([formField])" variant="cards" [options]="opts" [formField]="sf.env" />
  `,
})
export class RadioModesComponent {
  readonly opts = ENV_OPTIONS;

  readonly envControl = new FormControl<string | null>(null, [Validators.required]);
  readonly deployForm = new FormGroup({
    env: new FormControl<string | null>('dev'),
  });

  cluster: string | null = 'prod';
  readonly selected = signal<string | null>('dev');

  readonly sfModel = signal({ env: 'prod' as string | null });
  readonly sf = form(this.sfModel);
}
```

### 3. Validation Error Handling & Custom `[color]` Theming

```html
<co-radio-group
  label="Retention policy"
  variant="standard"
  orientation="vertical"
  color="#7C3AED"
  [options]="retentionOptions"
  [required]="true"
  [errorMessages]="{ required: 'Select a retention window.' }"
  [(value)]="retention"
/>
```

### 4. SSR & Zoneless Notes

- Both variants use semantic `<fieldset>`, `<legend>`, `role="radiogroup"`, and `aria-label` attributes (`displayLabel() || 'Options'`).
- Uses `ChangeDetectionStrategy.OnPush` and `CoFormControlBase` signals so programmatic updates render immediately in zoneless Angular applications.
- `CoColorDirective` safely skips DOM style mutations on the server during SSR.
