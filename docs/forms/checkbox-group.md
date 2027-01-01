> **Language:** **English** | [Español](./checkbox-group.es.md) · [Package README](../../README.md)

# `CoCheckboxGroup<T>` (`co-checkbox-group`)

```ts
import {
  CoCheckboxGroup,
  type CoCheckboxGroupVariant,
  type CoCheckboxOption,
} from '@co-company/angular/forms';
```

## Overview

`CoCheckboxGroup<T = string>` is a standalone, `OnPush`, accessible multi-select checkbox group extending `CoFormControlBase<readonly T[]>`. It supports two visual variants: `standard` (animated checkbox items) and `cards` (selectable surface cards with optional `CoIcon` icons and descriptions). It also provides an optional indeterminate "Select all" toggle, a `maxSelected` selection cap, horizontal or vertical layouts, `prefers-reduced-motion` support, all 5 Angular 22+ form binding modes, and per-instance `[color]` theming.

### When to use it

- Selecting multiple permissions, notification channels, export formats, or feature modules from a known option set.
- Rich multi-select onboarding or plan-addon pickers using `variant="cards"` with icons and descriptions.
- Groups that benefit from an indeterminate "Select all" header control or a maximum selection limit (`maxSelected`).

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-checkbox-group` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<readonly T[]>` (implements `ControlValueAccessor`, `FormValueControl<readonly T[]>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatFormFieldModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoCheckboxOption<T = string>` | `interface` | Option descriptor: `{ readonly value: T; readonly label: string; readonly description?: string; readonly icon?: MaterialIcon; readonly disabled?: boolean; }` |
| `CoCheckboxGroupVariant` | `type` | `'standard' \| 'cards'` |
| `CoCheckboxGroup<T = string>` | `class` | Standalone multi-select checkbox group form control extending `CoFormControlBase<readonly T[]>`. |

### Component-Specific Inputs & Outputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly CoCheckboxOption<T>[]` | — | Required list of selectable options. Tracked by `opt.value`. |
| `variant` | `input()` | `CoCheckboxGroupVariant` | `'standard'` | `'standard'` renders compact animated checkboxes; `'cards'` renders bordered surface cards with optional leading `CoIcon`. |
| `orientation` | `input()` | `'vertical' \| 'horizontal'` | `'vertical'` | Layout flow. In `'cards'` + `'horizontal'`, uses CSS grid `repeat(auto-fit, minmax(190px, 1fr))`. |
| `showSelectAll` | `input()` | `boolean` | `false` | Displays an indeterminate "Select all" button (`role="checkbox"`, `aria-checked="true" \| "false" \| "mixed"`) when at least one option is not disabled. |
| `selectAllLabel` | `input()` | `string` | `'Select all'` | Label text for the "Select all" toggle. |
| `maxSelected` | `input()` | `number \| null` | `null` | Maximum number of simultaneous selections. When `> 0` and reached, remaining unchecked options become disabled and `toggleSelectAll()` stops adding at the limit. |
| `hint` | `input()` | `string` | `''` | Helper text rendered below the group when `!showError()`. |
| `selectionChange` | `output()` | `readonly T[]` | — | Emitted on user option toggle or "Select all" toggle after `commitUserValue(next)` and `markTouched()`. |

> **Behavior notes:**
> - `opt.icon` is only rendered when `variant() === 'cards'`. `opt.description` renders in both variants.
> - Incoming non-array values normalize to `[]` via `normalizeIncomingValue()`. `getEmptyValue()` returns `[]`.
> - Disabled options are excluded from `selectableOptions()`, so "Select all" toggles only enabled options while preserving already-selected disabled options when unchecking all.
> - The fieldset wraps options in `role="group"` with `aria-label` set to `displayLabel() || 'Checkbox group'`, and each option button exposes `role="checkbox"` and `[attr.aria-checked]`.
> - CSS transitions are automatically disabled under `@media (prefers-reduced-motion: reduce)`.

### Inherited Inputs, Model & Outputs (`CoFormControlBase<readonly T[]>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred fieldset `<legend>` label (takes precedence over `name` when `[formField]` binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<readonly T[]> \| FormControl<readonly T[] \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `readonly T[]` | `[]` | Two-way standalone & Signal Forms `FormValueControl<readonly T[]>` model signal. |
| `disabled` | `input()` | `boolean` | `false` | Disables the `<fieldset>`, "Select all" toggle, and every option button. |
| `readonly` | `input()` | `boolean` | `false` | Blocks `toggleOption()` and `toggleSelectAll()` from mutating state. |
| `required` | `input()` | `boolean` | `false` | Displays `*` in the legend and enforces standalone required validation when empty. |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched so errors render. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance error message overrides merged over `CO_DEFAULT_FORM_ERROR_MESSAGES` and `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Valid CSS color applied to `--co-form-accent`, `--co-accent`, and related host tokens. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on user toggle/select-all. |

### Public Signals & Methods (Inherited from `CoFormControlBase<readonly T[]>`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<readonly T[]>` | Canonical selected array synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `valueChange` or `selectionChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: readonly T[]) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

| # | Mode | Template Syntax |
| --- | --- | --- |
| 1 | Direct `[control]` | `<co-checkbox-group [options]="opts" [control]="permsControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-checkbox-group [options]="opts" formControlName="perms" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-checkbox-group [options]="opts" [(ngModel)]="perms" name="perms" />` |
| 4 | Standalone `[(value)]` | `<co-checkbox-group [options]="opts" [(value)]="perms" />` |
| 5 | Signal Forms (`[formField]`) | `<co-checkbox-group [options]="opts" [formField]="roleForm.perms" />` |

**Thrown dev-mode error:** Combining incompatible modes on the same element throws:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Provider Functions

`CoFormControlBase` optionally injects `CO_FORM_ERROR_MESSAGES` (typed `ErrorMessages`, configured via `provideCoAngular({ formErrorMessages })`). Messages resolve in order:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → global `CO_FORM_ERROR_MESSAGES` → instance `[errorMessages]`.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-form-font` | `var(--co-font-sans, system-ui, sans-serif)` | Fieldset font family. |
| `--co-form-text` | `var(--co-text-primary, #1d1d1b)` | Legend and option label text color. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | "Select all", description, and hint text color. |
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Checked box, selected card border, focus outline, and card icon color (overridden by `[color]`). |
| `--co-accent-contrast` | `#f6f6f6` | Checkmark and indeterminate dash color (auto-computed by `[color]`). |
| `--co-form-bg` | `var(--co-surface-layer-1, #ffffff)` | Card background (mixed with 10% accent when selected). |
| `--co-form-border` | `var(--co-border-subtle, #deded9)` | Unselected card border color. |
| `--co-border-strong` | `#8a8a84` | Unchecked checkbox box border color. |
| `--co-surface-layer-2` | `#ecece9` | Hover background for standard items and "Select all". |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Card border radius. |
| `--co-radius-sm` | `4px` | Checkbox box and "Select all" button radius. |
| `--co-radius-md` | `6px` | Standard item hover background radius. |
| `--co-space-2` | `0.5rem` | Gap between header, list, and cards. |

---

## Examples

### 1. Quick Start — Selectable Cards with Icons & "Select all"

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCheckboxGroup, type CoCheckboxOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-channel-selector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCheckboxGroup],
  template: `
    <co-checkbox-group
      label="Delivery channels"
      variant="cards"
      orientation="horizontal"
      hint="Choose where alerts should be dispatched."
      [options]="channels"
      [showSelectAll]="true"
      selectAllLabel="Enable all"
      [(value)]="selectedChannels"
      (selectionChange)="onSelectionChanged($event)"
    />
  `,
})
export class ChannelSelectorComponent {
  readonly channels: readonly CoCheckboxOption<'email' | 'sms' | 'webhook'>[] = [
    { value: 'email', label: 'Email', description: 'Digest and instant alerts', icon: 'inbox' },
    { value: 'sms', label: 'SMS', description: 'Critical outage paging', icon: 'warning' },
    { value: 'webhook', label: 'Webhook', description: 'Signed JSON payloads', icon: 'open_in_new' },
  ];

  readonly selectedChannels = signal<readonly ('email' | 'sms' | 'webhook')[]>(['email']);
  readonly lastChanged = signal<string>('');

  onSelectionChanged(_next: readonly ('email' | 'sms' | 'webhook')[]): void {
    this.lastChanged.set(Temporal.Now.instant().toString());
  }
}
```

### 2. All 5 Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoCheckboxGroup, type CoCheckboxOption } from '@co-company/angular/forms';

const PERM_OPTIONS: readonly CoCheckboxOption<string>[] = [
  { value: 'read', label: 'Read', description: 'Inspect resources' },
  { value: 'write', label: 'Write', description: 'Create and edit records' },
  { value: 'admin', label: 'Admin', description: 'Manage policies', disabled: true },
];

@Component({
  selector: 'app-cbg-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoCheckboxGroup],
  template: `
    <!-- 1. Direct [control] -->
    <co-checkbox-group label="Scopes ([control])" [options]="opts" [control]="scopesControl" />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="roleForm">
      <co-checkbox-group label="Permissions (formControlName)" [options]="opts" formControlName="perms" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-checkbox-group label="Capabilities ([(ngModel)])" [options]="opts" name="caps" [(ngModel)]="caps" />

    <!-- 4. Standalone [(value)] -->
    <co-checkbox-group label="Standalone ([(value)])" [options]="opts" [(value)]="selected" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-checkbox-group label="Signal Forms ([formField])" [options]="opts" [formField]="sf.perms" />
  `,
})
export class CbgModesComponent {
  readonly opts = PERM_OPTIONS;

  readonly scopesControl = new FormControl<readonly string[]>(['read'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly roleForm = new FormGroup({
    perms: new FormControl<readonly string[]>(['read', 'write'], { nonNullable: true }),
  });

  caps: readonly string[] = ['read'];
  readonly selected = signal<readonly string[]>(['read']);

  readonly sfModel = signal({ perms: ['write'] as readonly string[] });
  readonly sf = form(this.sfModel);
}
```

### 3. Enforcing `maxSelected` & Custom `[color]` Theming

```html
<co-checkbox-group
  label="Pick up to 2 primary regions"
  variant="cards"
  orientation="horizontal"
  color="#0F766E"
  [options]="regionOptions"
  [maxSelected]="2"
  [showSelectAll]="true"
  [required]="true"
  [errorMessages]="{ required: 'Select at least one region.' }"
  [(value)]="regions"
/>
```

### 4. SSR, Accessibility & Zoneless Notes

- Uses semantic `<fieldset>`, `<legend>`, `role="group"`, `role="checkbox"`, and `aria-checked="true" | "false" | "mixed"` on the indeterminate "Select all" button.
- Honors `@media (prefers-reduced-motion: reduce)` by disabling checkbox and card transitions.
- Safe for SSR and zoneless Angular applications via `ChangeDetectionStrategy.OnPush` and `CoFormControlBase` signals.
