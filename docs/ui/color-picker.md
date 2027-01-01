> **Language:** **English** | [Español](./color-picker.es.md) · [Package README](../../README.md)

# CoColorPicker (`co-color-picker`)

```ts
import {
  CoColorPicker,
  type CoColorPickerShape,
  type CoColorPickerSize,
  type CoColorPickerVariant,
} from '@co-company/angular/components/ui';
```

## Overview

`CoColorPicker` is a custom HEX color picker built on `CoFormControlBase<string>`. It ships with two visual variants (`pill` trigger aligned with `CoButton` dimensions, and full-width `field` input with inline HEX editing, hint, and validation error slot), a 2D HSV saturation/value canvas, an interactive hue slider, curated preset swatches, optional browser `EyeDropper` support, smart fixed popover positioning that accounts for transformed/filtered ancestors, spring enter/exit animations with `prefers-reduced-motion` support, and full `[color]` theming via `CoColorDirective`.

### When to use it

- Theme builders, brand customization forms, or chart palette editors where users pick exact `#RRGGBB` colors.
- Compact toolbar triggers (`variant="pill"`) next to buttons or filters.
- Full-width form fields (`variant="field"`) integrated with Reactive Forms, Template-driven Forms, or Signal Forms.

---

## API Reference

### Exported Types

| Type | Definition | Description |
| --- | --- | --- |
| `CoColorPickerVariant` | `'pill' \| 'field'` | Trigger layout mode: compact pill button or full-width labeled form field. |
| `CoColorPickerSize` | `'sm' \| 'md' \| 'lg'` | Trigger height for `pill` mode (`sm`: `32px`, `md`: `38px`, `lg`: `44px`, matching `CoButton`). |
| `CoColorPickerShape` | `'default' \| 'rounded' \| 'pill'` | Corner radius preset for `pill` mode (`default` follows `--co-radius-md`). |

### Component Metadata (`CoColorPicker`)

| Property | Value |
| --- | --- |
| Selector | `co-color-picker` |
| Extends | `CoFormControlBase<string>` (implements `ControlValueAccessor`, `FormValueControl<string>`, `OnInit`) |
| Standalone | `true` |
| Change detection | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (exposed input: `color`) |
| Host bindings | `[attr.title]="null"`, `[class.co-color-host--field]="variant() === 'field'"` |
| Imports | `CoIcon` |
| Projected `ng-content` slots | None |

### Own Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `CoColorPickerVariant` | `'pill'` | Renders either the compact trigger button (`'pill'`) or full-width inline HEX field (`'field'`). |
| `size` | `CoColorPickerSize` | `'md'` | Compact button height (`'sm'`: 32px, `'md'`: 38px, `'lg'`: 44px). |
| `shape` | `CoColorPickerShape` | `'default'` | Corner shape for `'pill'` mode (`'default'`, `'rounded'`, `'pill'`). Also makes the swatch circular when `'pill'`. |
| `presets` | `readonly string[]` | 12 default swatches | Quick-select HEX swatches displayed in a 6-column grid. Default: `#1652CC`, `#5B93FF`, `#0891B2`, `#15803D`, `#22C55E`, `#D97706`, `#F59E0B`, `#E11D48`, `#FB7185`, `#7C3AED`, `#1D1D1B`, `#F6F6F6`. |
| `showHex` | `boolean` | `true` | Shows the uppercase `#RRGGBB` value inside the compact `pill` trigger. |
| `showPresets` | `boolean` | `true` | Shows the preset swatch grid when `presets().length > 0`. |
| `showEyedropper` | `boolean` | `true` | Shows the screen eyedropper button when running in a browser that exposes `globalThis.EyeDropper`. |
| `hint` | `string` | `''` | Helper text rendered below the field in `variant="field"` when no error is shown. |
| `ariaLabel` | `string` | `'Select color'` | Accessible label used on trigger buttons and as fallback dialog label. |
| `color` | `string \| null` | `null` | Per-component color override from `CoColorDirective`. |

### Inherited Inputs, Model, Outputs & Signals (`CoFormControlBase<string>`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds the field name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<string> \| FormControl<string \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `string` | `'#1652CC'` | Two-way standalone & Signal Forms `FormValueControl<string>` model signal. |
| `disabled` | `input()` | `boolean` | `false` | Disables interaction. Synced with `AbstractControl.disabled` and Signal Forms state. |
| `readonly` | `input()` | `boolean` | `false` | Prevents opening the popover and emitting user changes. |
| `required` | `input()` | `boolean` | `false` | Marks the field required and adds `*` in `variant="field"`. |
| `invalid` | `input()` | `boolean` | `false` | Explicitly marks the control invalid. |
| `touched` | `input()` | `boolean` | `false` | Explicitly marks the control touched. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-field custom validation error message overrides. |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` output emitted on blur/close. |
| `currentValue` | `computed` (readonly) | `string` | `'#1652CC'` | Canonical synchronized color value across all 5 binding modes. |
| `isDisabled` | `computed` (readonly) | `boolean` | `false` | Effective disabled state across inputs, CVA, `AbstractControl`, and Signal Forms. |
| `isReadonly` | `computed` (readonly) | `boolean` | `false` | Effective readonly state. |
| `isRequired` | `computed` (readonly) | `boolean` | `false` | Effective required state. |
| `isTouched` | `computed` (readonly) | `boolean` | `false` | Effective touched state. |
| `errorMessage` | `computed` (readonly) | `string` | `''` | Resolved error message from Reactive/Template-driven Forms, Signal Forms, or standalone `required`. |
| `isInvalid` | `computed` (readonly) | `boolean` | `false` | Effective invalid state. |
| `showError` | `computed` (readonly) | `boolean` | `false` | `true` when `isTouched() && Boolean(errorMessage())`. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `togglePopover` | `togglePopover(): void` | Opens or closes the picker popover (no-op when disabled or readonly). Calls `markTouched()` when closing. |
| `close` | `close(): void` | Closes the popover if currently open and calls `markTouched()`. |
| `selectHex` | `selectHex(hex: string): void` | Normalizes a 3- or 6-digit hex string (with or without `#`) to uppercase `#RRGGBB`, syncs HSV/draft, emits the value, and marks touched. Invalid strings are ignored. |
| `writeValue` | `writeValue(obj: unknown): void` | Inherited CVA method for programmatic value writes (does not emit `valueChange`). |
| `registerOnChange` | `registerOnChange(fn: (val: string) => void): void` | Inherited CVA change callback registration. |
| `registerOnTouched` | `registerOnTouched(fn: () => void): void` | Inherited CVA touched callback registration. |
| `setDisabledState` | `setDisabledState(isDisabled: boolean): void` | Inherited CVA disabled state setter. |
| `ngOnInit` | `ngOnInit(): void` | Validates binding modes and subscribes to `NgControl.control.events` for zoneless reactivity. |

### Supported Form Binding Modes (All 5) + `[color]`

`CoColorPicker` extends `CoFormControlBase<string>`, so it supports all 5 Angular 22+ binding modes. **Use exactly one form binding mode per instance.**

1. **Direct control (`[control]`)**: `<co-color-picker [control]="accentControl" />`
2. **Reactive Forms (`formControlName` / `[formControl]`)**: `<co-color-picker formControlName="accent" />` or `<co-color-picker [formControl]="accentControl" />`
3. **Template-driven Forms (`[(ngModel)]`)**: `<co-color-picker [(ngModel)]="accent" name="accent" />`
4. **Standalone two-way signal/property (`[(value)]`)**: `<co-color-picker [(value)]="accent" (valueChange)="onColor($event)" />`
5. **Signal Forms (`[formField]`)**: `<co-color-picker [formField]="themeForm.accent" label="Accent" />`
- **Per-component theming (`[color]`)**: Add `[color]="'#7C3AED'"` (or any valid hex, `rgb()`, `hsl()`, `oklch()`) alongside any binding mode above to override the control's focus ring, active border, and preset ring color locally.

### DI Tokens & Provider Functions

| Token / Function | Source | Description |
| --- | --- | --- |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Optional global `ErrorMessages` map merged after `CO_DEFAULT_FORM_ERROR_MESSAGES` (`required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern`) and before the component's `[errorMessages]` input. |
| `provideCoAngular({ formErrorMessages })` | `@co-company/angular` | Bootstrap helper to configure `CO_FORM_ERROR_MESSAGES` globally. |
| `FORM_FIELD` | `@angular/forms/signals` | Optional self-injected token backing `[formField]` Signal Forms integration. |
| `NgControl` | `@angular/forms` | Optional self-injected token backing `formControlName`, `[formControl]`, and `[(ngModel)]`. |

### Thrown Errors

| Condition | Error Message |
| --- | --- |
| Combining more than one binding mode (dev mode only, skipped when `ngDevMode === false`) | `CoFormControl conflict: Cannot combine <modes> on the same component. Use a single form binding mode.` (e.g., `[control] and [formField]`) |

> **EyeDropper cancellation:** Cancelling the native browser `EyeDropper` dialog rejects its promise, which `CoColorPicker` catches and ignores silently without throwing.

### CSS Custom Properties

| Token | Fallback | Target |
| --- | --- | --- |
| `--co-color-picker-font` | `var(--co-font-sans, system-ui, sans-serif)` | Root font family. |
| `--co-font-sans` | `system-ui, sans-serif` | Sans-serif fallback font. |
| `--co-font-mono` | `monospace` | Inline HEX readout and HEX input font. |
| `--co-color-picker-bg` | `var(--co-surface-layer-1, #ffffff)` | Trigger and popover background. |
| `--co-surface-layer-1` | `#ffffff` | Surface layer 1 fallback. |
| `--co-surface-layer-2` | `#ecece9` | Pill hover, eyedropper button, and HEX input row background. |
| `--co-color-picker-border` | `var(--co-border-subtle, #deded9)` | Trigger, eyedropper, HEX row, and popover border color. |
| `--co-border-subtle` | `#deded9` | Subtle border fallback. |
| `--co-color-picker-text` | `var(--co-text-primary, #1d1d1b)` | Label, HEX text, and popover foreground color. |
| `--co-text-primary` | `#1d1d1b` | Primary text fallback. |
| `--co-color-picker-muted` | `var(--co-text-secondary, #4a4a46)` | HEX tag, pill hex label, chevron, and hint fallback. |
| `--co-text-secondary` | `#4a4a46` | Secondary text fallback. |
| `--co-color-picker-radius` | `var(--co-radius-lg, 10px)` | Popover corner radius. |
| `--co-color-picker-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28))` | Popover drop shadow. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.28)` | Large shadow fallback. |
| `--co-radius-sm` | `4px` (`6px` on SV canvas) | Swatch, eyedropper, and HEX row corner radius. |
| `--co-radius-md` | `6px` | Default pill and field corner radius. |
| `--co-radius-lg` | `12px` (`10px` on popover) | Rounded pill corner radius and popover radius fallback. |
| `--co-radius-pill` | `9999px` | Pill shape trigger radius. |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Field-mode container border radius. |
| `--co-form-border` | `var(--co-color-picker-border, var(--co-border-subtle, #deded9))` | Field-mode border color. |
| `--co-form-bg` | `var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff))` | Field-mode background color. |
| `--co-form-muted` | `var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46))` | Field-mode hint text color. |
| `--co-accent` | `#1652cc` | Hover/open border, focus ring, and active preset ring. |
| `--co-status-error` | `#c91d26` | Invalid border and error message color (never overridden by `[color]`). |
| `--co-z-popover` | `1350` | Popover `z-index`. |

---

## Examples

### 1. Quick Start (Standalone `[(value)]` Pill Trigger)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoColorPicker } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-accent-picker',
  standalone: true,
  imports: [CoColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-color-picker
      label="Brand accent"
      size="md"
      shape="pill"
      [(value)]="accentHex"
      (valueChange)="onAccentChange($event)"
    />
  `,
})
export class AccentPickerComponent {
  readonly accentHex = signal('#1652CC');

  onAccentChange(hex: string): void {
    console.info('User picked color:', hex);
  }
}
```

### 2. All 5 Form Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CoColorPicker } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-color-binding-modes',
  standalone: true,
  imports: [CoColorPicker, ReactiveFormsModule, FormsModule, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] binding -->
    <co-color-picker variant="field" label="Direct [control]" [control]="directControl" />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="paletteForm">
      <co-color-picker
        variant="field"
        label="Primary (formControlName)"
        formControlName="primary"
        hint="Used on primary CTAs and active navigation"
        [errorMessages]="{ pattern: 'Enter a valid 3- or 6-digit HEX code.' }"
      />
    </form>

    <!-- 3. Template-driven Forms [(ngModel)] -->
    <co-color-picker
      variant="field"
      label="Highlight (ngModel)"
      name="highlight"
      [(ngModel)]="ngModelColor"
    />

    <!-- 4. Standalone [(value)] -->
    <co-color-picker
      variant="field"
      label="Badge (standalone)"
      [(value)]="standaloneColor"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-color-picker
      variant="field"
      label="Chart series (Signal Forms)"
      [formField]="signalForm.seriesColor"
    />
  `,
})
export class ColorBindingModesComponent {
  readonly directControl = new FormControl('#0891B2', { nonNullable: true });

  readonly paletteForm = new FormGroup({
    primary: new FormControl('#1652CC', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)],
    }),
  });

  ngModelColor = '#15803D';
  readonly standaloneColor = signal('#D97706');

  private readonly signalModel = signal({ seriesColor: '#7C3AED' });
  readonly signalForm = form(this.signalModel, (schema) => {
    required(schema.seriesColor, { message: 'Pick a series color.' });
  });
}
```

### 3. Custom Presets, Error Messages Provider & Dark/Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
import { CoColorPicker } from '@co-company/angular/components/ui';

// In app.config.ts (global error messages for CoFormControlBase controls):
export const appProviders = [
  provideCoAngular({
    formErrorMessages: {
      required: 'Please select a brand color.',
    },
  }),
];

@Component({
  selector: 'app-dark-color-picker',
  standalone: true,
  imports: [CoColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-surface">
      <co-color-picker
        variant="field"
        label="Surface accent"
        color="#7C3AED"
        [presets]="brandSwatches"
        [showEyedropper]="false"
        [(value)]="color"
        hint="Preset palette restricted to approved brand colors"
      />
    </div>
  `,
  styles: `
    .dark-surface {
      padding: 1.25rem;
      border-radius: 10px;
      background: #14161a;
      --co-color-picker-bg: #1e2228;
      --co-surface-layer-2: #282e37;
      --co-color-picker-border: #333a45;
      --co-color-picker-text: #f3f4f6;
      --co-color-picker-muted: #9ca3af;
      --co-text-primary: #f3f4f6;
      --co-color-picker-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
    }
  `,
})
export class DarkColorPickerComponent {
  readonly brandSwatches = ['#7C3AED', '#6366F1', '#0891B2', '#10B981', '#F59E0B', '#E11D48'];
  readonly color = signal('#7C3AED');
}
```

### 4. Positioning, SSR & Zoneless Notes

- The popover automatically computes fixed viewport coordinates and adjusts when rendered inside an ancestor creating a `position: fixed` containing block (via `findFixedContainingBlock` for `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change`, or `contain`).
- It flips above or right-aligns automatically when near the viewport edge, and re-aligns on window resize and scroll (ignoring scrolls inside the popover itself).
- Browser APIs (`window`, `document`, `EyeDropper`, `matchMedia`) are guarded by `isPlatformBrowser`, so SSR renders the trigger safely without throwing.
- Exit animation (`160ms`) is skipped under `prefers-reduced-motion: reduce` and during SSR.
- Reactive `AbstractControl.events` subscriptions inside `CoFormControlBase` keep zoneless apps updated whenever `setValue`, `reset`, `disable`, or `markAsTouched` are called.
