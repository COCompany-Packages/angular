> **Language:** **English** | [Español](./select.es.md) · [Package README](../../README.md)

# `CoSelect<T>` (`co-select`)

```ts
import { CoSelect } from '@co-company/angular/forms';
import type { SelectOptionsData } from '@co-company/angular';
```

## Overview

`CoSelect<T = string | number>` is a generic, standalone, `OnPush`, Signal-based dropdown select wrapping Angular Material's outline `mat-form-field` and `mat-select`. It extends `CoFormControlBase<T | readonly T[] | null>`, supporting all 5 Angular form binding modes (including Signal Forms `[formField]`), single and multi-select modes (`isMultiple`), string-tolerant value comparison, CDK overlay `[color]` propagation via `CoColorDirective`, and zoneless error synchronization.

### When to use it

- Short-to-medium option lists where users pick one value (`T | null`) or multiple values (`readonly T[]`).
- Forms needing strongly typed option values (`string`, `number`, union literals, or enum values) via generic `CoSelect<T>`.
- When you have large or async/remote option sets requiring live text filtering, option descriptions, or icons, use `CoAutocomplete<T>` instead.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-select` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Generic Parameter | `T = string \| number` |
| Base Class | `CoFormControlBase<T \| readonly T[] \| null>` (`ControlValueAccessor`, `FormValueControl<T \| readonly T[] \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatFormFieldModule`, `MatSelectModule` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `CoSelect<T = string \| number>` | `class` | Generic single/multi-select form control supporting all 5 Angular binding modes and CDK overlay `[color]` propagation. |

*(Referenced root interface from `@co-company/angular`: `SelectOptionsData<T = string | number> = { readonly value: T; readonly label: string }`.)*

### Component Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly SelectOptionsData<T>[]` | *(required)* | Array of `{ value: T; label: string }` entries rendered as `<mat-option>` elements (tracked by `opt.value`). |
| `isMultiple` | `input()` | `boolean` | `false` | Enables multi-selection (`readonly T[]` value). |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>`. |

### Inherited Inputs & Models (`CoFormControlBase<T>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds `name`). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label fallback or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<T \| readonly T[] \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `T \| readonly T[] \| null` | `null` | Two-way standalone binding (`[(value)]`) and Signal Forms `FormValueControl` model. Emits `valueChange` strictly on user selection changes. |
| `disabled` | `input()` | `boolean` | `false` | Disables the select (synced automatically from `[control]`, `NgControl`, and `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Blocks `commitUserValue()` when `true`. |
| `required` | `input()` | `boolean` | `false` | Marks the select required (also inferred from `Validators.required` or Signal Forms state). |
| `invalid` | `input()` | `boolean` | `false` | External invalid flag combined with control/Signal Forms state. |
| `touched` | `input()` | `boolean` | `false` | External touched flag combined with blur, control, and Signal Forms state. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Explicit Signal Forms errors array (used when non-empty; otherwise reads `FORM_FIELD` state errors). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Component-level validation message overrides merged over `CO_FORM_ERROR_MESSAGES` and `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Validated CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied to the host element and propagated to the `MatSelect` CDK overlay pane on open. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `selectionChange` | `MatSelectChange` | Emits Angular Material's `MatSelectChange` event right after `commitUserValue()` runs. |
| `valueChange` | `T \| readonly T[] \| null` | Emitted by the `value` `model()` strictly on user selection changes (deduplicated). |
| `touch` | `void` | Inherited Signal Forms `FormUiControl.touch` output emitted on blur. |

### Value Comparison Behavior

`CoSelect` passes a custom `compareWith` callback to `mat-select`:

```ts
Object.is(a, b) ||
  (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b))
```

This handles strict identity as well as numeric/string representations (for example, `42` matching `'42'`). Note that for object values whose `String(obj)` resolves to `'[object Object]'`, ensure you pass distinct primitive/union keys or stable references.

### Public Properties & Methods

Inherited public readonly signals from `CoFormControlBase<T | readonly T[] | null>`:
- `currentValue: Signal<T | readonly T[] | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Public `ControlValueAccessor` methods:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: T | readonly T[] | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Thrown Errors

In dev mode (`ngDevMode`), combining more than one binding mode on the same `<co-select>` throws:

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
| `--mat-form-field-outlined-focus-outline-color` | Managed by `CoColorDirective` | Outlined border color on focus when `[color]` is set. |
| `--mat-form-field-outlined-focus-label-text-color` | Managed by `CoColorDirective` | Floating label color on focus when `[color]` is set. |
| `--mat-form-field-focus-select-arrow-color` | Managed by `CoColorDirective` | Focused select chevron color when `[color]` is set. |
| `--mat-select-focused-arrow-color` | Managed by `CoColorDirective` | Focused `mat-select` arrow color when `[color]` is set. |
| `--mat-option-selected-state-label-text-color` | Managed by `CoColorDirective` | Selected option label color inside the CDK overlay pane. |
| `--co-accent` | `#1652cc` | Base accent token updated on host and overlay pane by `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Error color (intentionally preserved when `[color]` is set). |

---

## Supported Binding Modes (All 5)

| # | Mode | Template Syntax | Notes |
| --- | --- | --- | --- |
| 1 | Direct control | `<co-select [control]="roleCtrl" [options]="roles" />` | Subscribes to `ctrl.events` for zoneless reactivity. |
| 2 | Reactive Forms | `<co-select formControlName="role" [options]="roles" />` or `<co-select [formControl]="roleCtrl" [options]="roles" />` | Uses `ControlValueAccessor` with automatic `NgControl` wiring. |
| 3 | Template-driven | `<co-select [(ngModel)]="roleModel" name="role" [options]="roles" />` | Uses `ControlValueAccessor` with `FormsModule`. |
| 4 | Standalone Signal | `<co-select [(value)]="selectedRole" [options]="roles" />` | Two-way `model()` binding; emits `valueChange` only on user selection. |
| 5 | Signal Forms | `<co-select [formField]="memberForm.role" [options]="roles" />` | Implements `FormValueControl<T \| readonly T[] \| null>`; syncs state and errors. |

---

## Examples

### 1. Quick Start — All 5 Binding Modes with Generic Typing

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
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

type RegionCode = 'us-east' | 'eu-west' | 'sa-east';

@Component({
  selector: 'app-select-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] binding -->
    <co-select
      label="Primary region"
      [options]="regions"
      [control]="directRegion"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="deploymentForm">
      <co-select
        label="Failover region"
        [options]="regions"
        formControlName="failoverRegion"
      />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-select
      label="Analytics region"
      name="analyticsRegion"
      [options]="regions"
      [(ngModel)]="analyticsRegionModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-select
      label="Default ingest region"
      [options]="regions"
      [(value)]="ingestRegion"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-select
      label="Archive region"
      [options]="regions"
      [formField]="storageForm.archiveRegion"
    />
  `,
})
export class SelectBindingModesComponent {
  readonly regions: readonly SelectOptionsData<RegionCode>[] = [
    { value: 'us-east', label: 'US East (Virginia)' },
    { value: 'eu-west', label: 'EU West (Ireland)' },
    { value: 'sa-east', label: 'South America East (São Paulo)' },
  ];

  readonly directRegion = new FormControl<RegionCode | null>('us-east', Validators.required);

  readonly deploymentForm = new FormGroup({
    failoverRegion: new FormControl<RegionCode | null>('eu-west', Validators.required),
  });

  analyticsRegionModel: RegionCode | null = 'sa-east';
  readonly ingestRegion = signal<RegionCode | readonly RegionCode[] | null>('us-east');

  private readonly storageModel = signal<{ archiveRegion: RegionCode | null }>({
    archiveRegion: null,
  });
  readonly storageForm = form(this.storageModel, (path) => {
    required(path.archiveRegion, { message: 'Select an archive region.' });
  });
}
```

### 2. Multi-Select with Numeric Generics & `selectionChange`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MatSelectChange } from '@angular/material/select';
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

@Component({
  selector: 'app-bitrate-selector',
  standalone: true,
  imports: [CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-select
      label="Adaptive bitrate ladder"
      [options]="ladderOptions"
      [isMultiple]="true"
      [(value)]="selectedBitrates"
      [required]="true"
      hint="Select one or more output profiles"
      (selectionChange)="onLadderChange($event)"
    />
    <p>Last updated: {{ lastChangedAt().toString() }}</p>
  `,
})
export class BitrateSelectorComponent {
  readonly ladderOptions: readonly SelectOptionsData<number>[] = [
    { value: 720, label: '720p (2.5 Mbps)' },
    { value: 1080, label: '1080p (5.0 Mbps)' },
    { value: 2160, label: '4K (14.0 Mbps)' },
  ];

  readonly selectedBitrates = signal<number | readonly number[] | null>([720, 1080]);
  readonly lastChangedAt = signal<Temporal.Instant>(Temporal.Now.instant());

  onLadderChange(event: MatSelectChange): void {
    console.info('Selected profiles:', event.value);
    this.lastChangedAt.set(Temporal.Now.instant());
  }
}
```

### 3. Light/Dark & Custom `[color]` Overlay Propagation

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-select',
  standalone: true,
  imports: [CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- [color] styles both the field outline/arrow AND the opened CDK dropdown options -->
    <co-select
      label="Priority tier"
      color="#7c3aed"
      [options]="tiers"
      [(value)]="tier"
      hint="Purple accent propagates to the dropdown overlay"
    />
  `,
})
export class ThemedSelectComponent {
  readonly tiers: readonly SelectOptionsData<string>[] = [
    { value: 'standard', label: 'Standard' },
    { value: 'priority', label: 'Priority' },
    { value: 'critical', label: 'Critical (SLA 15m)' },
  ];

  readonly tier = signal<string | readonly string[] | null>('priority');
}
```

---

## SSR, Zoneless & Accessibility Notes

- **Overlay color propagation during SSR:** `syncOverlayColor()` exits early when `isPlatformBrowser` is `false`, so server-side rendering never attempts DOM queries. On the browser, it applies `CoColorDirective`'s color variables immediately and again inside `requestAnimationFrame`.
- **Zoneless readiness:** Uses `ChangeDetectionStrategy.OnPush`, Signals, and `effect()`-based `matSelectRef()?.updateErrorState()` calls.
- **Unique overlay class:** Each `CoSelect` instance generates a unique `co-color-overlay-<n>` class so multiple selects with different `[color]` values on the same page never overwrite each other's dropdown styles.
- **Keyboard & screen reader support:** Delegates keyboard navigation, typeahead, focus management, and ARIA attributes directly to Angular Material's `mat-select`.
