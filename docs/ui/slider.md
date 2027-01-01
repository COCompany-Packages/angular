> **Language:** **English** | [Español](./slider.es.md) · [Package README](../../README.md)

# `CoSlider` (`co-slider`)

```ts
import {
  CoSlider,
  type CoSliderLayout,
  type CoSliderSize,
} from '@co-company/angular/components/ui';
```

## Overview

`CoSlider` is a standalone, `OnPush` range slider extending `CoFormControlBase<number>`. It renders a custom C.O. Company track, active fill bar, animated circular thumb, and optional monospace value `CoBadge` over an accessible native `<input type="range">`. It supports both stacked form layout (`layout="stacked"`) and compact toolbar layout (`layout="inline"`), plus all 5 Angular form binding modes and per-instance `[color]` theming.

### When to use it

- Selecting numeric values inside a bounded range such as volume, zoom level, opacity, bitrate caps, or threshold tuning.
- Compact control bars (`layout="inline"`) aligned with `CoButton` and `CoColorPicker` heights (`32px`, `38px`, `44px`).
- Form fields (`layout="stacked"`) requiring hints, validation errors, and Reactive, Template-driven, standalone Signal, or Signal Forms integration.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-slider` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<number>` (implements `ControlValueAccessor`, `FormValueControl<number>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Host Classes | `.co-slider-host--inline` (`layout() === 'inline'`), `.co-slider-host--stacked` (`layout() === 'stacked'`) |
| Template Dependencies | `CoBadge` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoSliderSize` | `type` | `'sm' \| 'md' \| 'lg'` |
| `CoSliderLayout` | `type` | `'stacked' \| 'inline'` |
| `CoSlider` | `class` | Standalone range slider form control extending `CoFormControlBase<number>`. |

### Component-Specific Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `min` | `input()` | `number` (accepts `number \| undefined`) | `0` | Lower bound of the slider. `undefined` transforms to `0`. |
| `max` | `input()` | `number` (accepts `number \| undefined`) | `100` | Upper bound of the slider. `undefined` transforms to `100`. When `max <= min`, the active fill percentage resolves to `0`. |
| `step` | `input()` | `number` | `1` | Step increment passed to the native `<input type="range">`. |
| `unit` | `input()` | `string` | `''` | Optional suffix appended to the displayed value inside `CoBadge` and `aria-valuetext` (for example `'px'`, `'%'`, `'dB'`). |
| `showValue` | `input()` | `boolean` | `true` | Shows or hides the value `CoBadge`. |
| `size` | `input()` | `CoSliderSize` | `'md'` | Visual sizing preset. Sets track height (`4px` / `5px` / `6px`), thumb diameter (`13px` / `15px` / `18px`), and inline toolbar height (`32px` / `38px` / `44px`). |
| `layout` | `input()` | `CoSliderLayout` | `'stacked'` | `'stacked'` renders a full-width form control with header, hint, and error slots; `'inline'` renders a compact toolbar pill. |
| `trackWidth` | `input()` | `string` | `'96px'` | Explicit CSS width of the track when `layout === 'inline'`. Ignored in `'stacked'` layout. |
| `hint` | `input()` | `string` | `''` | Helper text displayed below the slider when `layout === 'stacked'` and `!showError()`. |
| `ariaLabel` | `input()` | `string` | `''` | Explicit `aria-label`. Falls back to `label() \|\| 'Range slider'`. |

### Inherited Inputs, Model & Outputs (`CoFormControlBase<number>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds the field path name). |
| `name` | `input()` | `string` | `''` | Backwards-compatible label or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<number> \| FormControl<number \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `number` | `0` | Two-way standalone & Signal Forms `FormValueControl<number>` value. Incoming non-numeric or `NaN` values normalize to `0`. Displayed value is clamped to `[min, max]`. |
| `disabled` | `input()` | `boolean` | `false` | Disables the slider (combined with CVA `setDisabledState`, `AbstractControl.disabled`, and Signal Forms state). |
| `readonly` | `input()` | `boolean` | `false` | Prevents `commitUserValue()` from modifying the value. Note: the native `<input type="range">` only binds `[disabled]="isDisabled()"`, not `readonly`. |
| `required` | `input()` | `boolean` | `false` | Marks the control as required for standalone validation. |
| `invalid` | `input()` | `boolean` | `false` | Forces invalid state (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marks the control as touched for showing validation errors. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Signal Forms validation error array. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Per-instance validation message overrides merged on top of `CO_DEFAULT_FORM_ERROR_MESSAGES` and optional `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Overrides the slider accent color (applied to `--co-slider-custom-accent` as well as host `--co-*` variables). |
| `touch` | `output()` | `void` | — | Signal Forms `FormUiControl.touch` event emitted on input blur. |

> **Inline layout note:** `hint` and `errorMessage` are only rendered when `layout === 'stacked'`.

### Public Signals & Methods (Inherited from `CoFormControlBase<number>`)

| Member | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<number>` | Canonical numeric value synchronized across all 5 binding modes. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Effective disabled state across input, CVA, Reactive control, and Signal Form field. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Effective readonly state across input and Signal Form field. |
| `isRequired` | `Signal` | `Signal<boolean>` | Effective required state across input, `Validators.required`, and Signal Form field. |
| `isTouched` | `Signal` | `Signal<boolean>` | Effective touched state across input, blur interaction, Reactive control, and Signal Form field. |
| `errorMessage` | `Signal` | `Signal<string>` | First resolved validation error message (`''` when none). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Effective invalid state. |
| `showError` | `Signal` | `Signal<boolean>` | `true` when `isTouched()` and `errorMessage()` is non-empty. |
| `writeValue` | method | `writeValue(obj: unknown): void` | `ControlValueAccessor` programmatic write (does **not** emit `valueChange`). |
| `registerOnChange` | method | `registerOnChange(fn: (val: number) => void): void` | `ControlValueAccessor` change callback registration. |
| `registerOnTouched` | method | `registerOnTouched(fn: () => void): void` | `ControlValueAccessor` touched callback registration. |
| `setDisabledState` | method | `setDisabledState(isDisabled: boolean): void` | `ControlValueAccessor` disabled state handler. |

### Supported Form Binding Modes (All 5)

`CoSlider` inherits `CoFormControlBase<number>` and supports all 5 Angular 22+ binding modes:

1. **Direct `[control]`:** `<co-slider [control]="volumeControl" />`
2. **Reactive Forms (`formControlName` / `[formControl]`):** `<co-slider formControlName="volume" />` or `<co-slider [formControl]="volumeControl" />`
3. **Template-driven Forms (`[(ngModel)]`):** `<co-slider [(ngModel)]="volume" name="volume" />`
4. **Standalone `[(value)]`:** `<co-slider [(value)]="volume" />` (or `[value]` + `(valueChange)`)
5. **Signal Forms (`[formField]`):** `<co-slider [formField]="settingsForm.volume" />` (`FormValueControl<number>`)

**Thrown dev-mode error:** Combining incompatible modes on the same element (for example `[control]` + `formControlName`, or `[formField]` + `[(ngModel)]`) throws in dev mode:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### DI Tokens & Validation Messages

`CoFormControlBase` optionally injects `CO_FORM_ERROR_MESSAGES` (typed `ErrorMessages`) and merges messages in order:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → global `CO_FORM_ERROR_MESSAGES` → instance `[errorMessages]`.

Built-in default error keys: `required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern` (fallback: `'Invalid value.'`).

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-slider-font` | `var(--co-font-sans, system-ui, sans-serif)` | Host font family. |
| `--co-slider-custom-accent` | *(set from `[color]`)* | Highest-priority accent override driven by `CoColorDirective.resolvedColor()`. |
| `--co-slider-accent` | `var(--co-accent, #1652cc)` | Active track fill, thumb border, focus/drag halo, and inline hover/focus border. |
| `--co-slider-height` | `5px` | Default track height (overridden to `4px` for `size="sm"` and `6px` for `size="lg"`). |
| `--co-slider-track` | `var(--co-surface-layer-3, #e2e2dd)` | Unfilled track background. |
| `--co-slider-thumb` | `var(--co-surface-layer-1, #ffffff)` | Circular thumb fill color. |
| `--co-radius-md` | `6px` | Inline toolbar container radius. |
| `--co-radius-pill` | `9999px` | Track and fill pill radius. |
| `--co-border-subtle` | `#deded9` | Inline container border color. |
| `--co-surface-layer-1` | `#ffffff` | Inline container background. |
| `--co-surface-layer-2` | `#ecece9` | Inline container hover/focus background. |
| `--co-text-primary` | `#1d1d1b` | Stacked label text color. |
| `--co-text-secondary` | `#4a4a46` | Inline label text color. |
| `--co-text-helper` | `#61615c` | Hint text color. |
| `--co-status-error` | `#c91d26` | Validation error text color (`role="alert"`). |

---

## Examples

### 1. Quick Start — Standalone `[(value)]` Stacked & Inline Toolbar Sliders

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-player-controls',
  standalone: true,
  imports: [CoSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Stacked form layout -->
    <co-slider
      label="Output gain"
      [(value)]="gain"
      [min]="-12"
      [max]="12"
      [step]="1"
      unit=" dB"
      hint="Keep at or below 6 dB to avoid clipping."
    />

    <!-- Compact inline toolbar layout matching CoButton heights -->
    <co-slider
      layout="inline"
      size="sm"
      label="Zoom"
      trackWidth="112px"
      [(value)]="zoom"
      [min]="50"
      [max]="200"
      [step]="10"
      unit="%"
    />
  `,
})
export class PlayerControlsComponent {
  readonly gain = signal(0);
  readonly zoom = signal(100);
}
```

### 2. All 5 Form Binding Modes Side by Side

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, max, min } from '@angular/forms/signals';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-slider-binding-modes',
  standalone: true,
  imports: [CoSlider, ReactiveFormsModule, FormsModule, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] -->
    <co-slider
      label="Direct [control]"
      [control]="directControl"
      [min]="0"
      [max]="100"
      unit="%"
      [errorMessages]="{ min: 'Retention must be at least 10%.' }"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="profileForm">
      <co-slider
        label="formControlName"
        formControlName="bitrateMbps"
        [min]="1"
        [max]="50"
        unit=" Mbps"
      />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-slider
      label="[(ngModel)]"
      [(ngModel)]="modelOpacity"
      name="modelOpacity"
      unit="%"
    />

    <!-- 4. Standalone [(value)] -->
    <co-slider
      label="Standalone [(value)]"
      [(value)]="standaloneThreshold"
      unit="%"
    />

    <!-- 5. Signal Forms ([formField]) -->
    <co-slider
      label="Signal Forms [formField]"
      [formField]="signalForm.quality"
      unit="%"
    />
  `,
})
export class SliderBindingModesComponent {
  readonly directControl = new FormControl<number>(40, {
    nonNullable: true,
    validators: [Validators.min(10)],
  });

  readonly profileForm = new FormGroup({
    bitrateMbps: new FormControl<number>(12, { nonNullable: true }),
  });

  modelOpacity = 85;
  readonly standaloneThreshold = signal(70);

  private readonly signalModel = signal({ quality: 80 });
  readonly signalForm = form(this.signalModel, (schema) => {
    min(schema.quality, 20);
    max(schema.quality, 100);
  });
}
```

### 3. Per-Instance `[color]`, Sizes, and Light/Dark CSS Tokens

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-sliders',
  standalone: true,
  imports: [CoSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .studio-slider {
      --co-slider-track: #cbd5e1;
      --co-slider-thumb: #ffffff;
    }
    :host-context(.dark-theme) .studio-slider {
      --co-slider-track: #334155;
      --co-slider-thumb: #0f172a;
      --co-text-primary: #f8fafc;
    }
  `,
  template: `
    <co-slider
      class="studio-slider"
      label="Warmth"
      size="lg"
      color="#ea580c"
      [(value)]="warmth"
      unit="%"
    />
    <co-slider
      class="studio-slider"
      label="Clarity"
      size="sm"
      color="#0284c7"
      [(value)]="clarity"
      unit="%"
    />
    <small>Last adjusted: {{ lastChangedAt().toString() }}</small>
  `,
})
export class ThemedSlidersComponent {
  readonly warmth = signal(55);
  readonly clarity = signal(72);
  readonly lastChangedAt = signal(Temporal.Now.instant());
}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR & Zoneless:** `CoFormControlBase` subscribes to `AbstractControl.events` inside `effect` / `ngOnInit` and updates an internal tick signal, keeping validation, touched, and disabled states synchronized in zoneless apps.
- **Value emissions:** `valueChange` fires strictly on user interactions (`commitUserValue`), never on programmatic `writeValue`, `setValue`, or `reset`, and identical values are deduplicated.
- **Reduced motion:** Track fill, thumb, and inline container transitions are disabled under `@media (prefers-reduced-motion: reduce)`.
- **ARIA:** The native `<input type="range">` provides full keyboard arrow/Home/End/PageUp/PageDown support alongside `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext`. Validation errors use `role="alert"`.
