> **Language:** **English** | [Español](./button.es.md) · [Package README](../../README.md)

# Buttons (`CoButton`, `CoButtonGroup`, `CoButtonToggle`)

```ts
import {
  CoButton,
  CoButtonGroup,
  CoButtonToggle,
  type CoButtonGroupOrientation,
  type CoButtonShape,
  type CoButtonSize,
  type CoButtonToggleOption,
  type CoButtonToggleSize,
  type CoButtonToggleVariant,
  type CoButtonVariant,
} from '@co-company/angular/components/ui';
```

This module provides three composable button primitives:

- **`CoButton` (`<co-button>`)** — Standalone action button with five variants (`solid`, `outline`, `soft`, `ghost`, `danger`), three sizes (`sm`, `md`, `lg`), shapes (`default`, `rounded`, `pill`, `circle`), leading/trailing icons, icon-only mode, inline loading spinner, trailing `CoBadge`, monospace keyboard shortcut chip, and `[color]` override.
- **`CoButtonGroup` (`<co-button-group>`)** — Accessible `role="group"` container that aligns and visually merges inner borders/corners of `<co-button>`, `<co-menu>`, or native `<button>` elements horizontally or vertically.
- **`CoButtonToggle` (`<co-button-toggle>`)** — Dual-mode toggle implementing `ControlValueAccessor`: pass `[options]` for a segmented (sliding pill) or outline toggle group (single or `multiple`), or omit `[options]` for a standalone toggleable button bound via `[(pressed)]`.

### When to use each
- Use **`CoButton`** for primary/secondary actions, form submits, toolbar icon buttons, or triggers showing a live counter/shortcut.
- Use **`CoButtonGroup`** for related actions sharing a single visual bar (e.g., split button + menu dropdown, or `Prev` / `Today` / `Next`).
- Use **`CoButtonToggle`** for view switchers (`List` / `Grid`), time-range selectors (`7d` / `30d` / `90d`), multi-select formatting bars (`B` / `I` / `U`), or stateful mute/pin buttons.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Source File | Description |
| --- | --- | --- | --- |
| `CoButton` | `class` (Component) | `button.component.ts` | Standalone button (`co-button`). |
| `CoButtonVariant` | `type` | `button.component.ts` | `'solid' \| 'outline' \| 'soft' \| 'ghost' \| 'danger'` |
| `CoButtonSize` | `type` | `button.component.ts` | `'sm' \| 'md' \| 'lg'` |
| `CoButtonShape` | `type` | `button.component.ts` | `'default' \| 'rounded' \| 'pill' \| 'circle'` |
| `CoButtonGroup` | `class` (Component) | `button-group.component.ts` | Grouping container (`co-button-group`). |
| `CoButtonGroupOrientation` | `type` | `button-group.component.ts` | `'horizontal' \| 'vertical'` |
| `CoButtonToggle<T = string>` | `class` (Component) | `button-toggle.component.ts` | Segmented/outline toggle group or single toggle button (`co-button-toggle`), implementing `ControlValueAccessor`. |
| `CoButtonToggleOption<T = string>` | `interface` | `button-toggle.component.ts` | Option descriptor for `CoButtonToggle.options`. |
| `CoButtonToggleSize` | `type` | `button-toggle.component.ts` | `'sm' \| 'md' \| 'lg'` |
| `CoButtonToggleVariant` | `type` | `button-toggle.component.ts` | `'segmented' \| 'outline'` |

---

### `CoButton`

| Property | Value |
| --- | --- |
| Selector | `co-button` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `'[class.co-btn-host--full]': 'fullWidth()'` |
| Internal Imports | `CoBadge`, `CoIcon` |
| `ng-content` Slot | Default slot rendered inside `<span class="co-btn-label">` (hidden when `iconOnly` or `shape="circle"`). |
| DI Tokens / Providers | None |

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoButtonVariant` | `'solid'` | Visual style preset. |
| `size` | `input()` | `CoButtonSize` | `'md'` | Height & padding (`sm`: `32px`, `md`: `38px`, `lg`: `44px`; icon sizes `1rem` / `1.1rem` / `1.25rem`). |
| `type` | `input()` | `'button' \| 'submit' \| 'reset'` | `'button'` | Native HTML button `type`. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Optional leading/trailing Material icon. |
| `iconPosition` | `input()` | `'start' \| 'end'` | `'start'` | Placement of `icon` relative to the label (when not icon-only). |
| `iconOnly` | `input()` | `boolean` | `false` | Renders a square icon-only button and hides projected label, badge, and shortcut. |
| `loading` | `input()` | `boolean` | `false` | Replaces leading icon with a CSS spinner, disables button, sets `aria-busy="true"`, and blocks `clicked`. |
| `disabled` | `input()` | `boolean` | `false` | Disables native button and blocks `clicked`. |
| `fullWidth` | `input()` | `boolean` | `false` | Expands host (`display: flex; width: 100%`) and inner button to `100%`. |
| `shape` | `input()` | `CoButtonShape` | `'default'` | Corner preset (`'circle'` forces icon-only 1:1 layout). |
| `rounded` | `input()` | `boolean` | `false` | Shorthand for `shape="pill"` (or `shape="circle"` when `iconOnly` is `true`) when `shape === 'default'`. |
| `ariaLabel` | `input()` | `string` | `''` | Sets `aria-label` (required for accessible icon-only buttons). |
| `badge` | `input()` | `string \| null` | `null` | Optional trailing `CoBadge` text (e.g., counter or status tag). |
| `badgeVariant` | `input()` | `BadgeVariant` | `'neutral'` | Variant forwarded to the trailing `CoBadge`. |
| `badgeColor` | `input()` | `string \| null` | `null` | Custom color forwarded to the trailing `CoBadge`. |
| `badgeShape` | `input()` | `CoBadgeShape` | `'pill'` | Shape forwarded to the trailing `CoBadge`. |
| `badgeBordered` | `input()` | `boolean` | `false` | Border toggle forwarded to the trailing `CoBadge`. |
| `shortcut` | `input()` | `string \| null` | `null` | Optional keyboard shortcut rendered as a rounded, bordered monospace `CoBadge` (e.g. `'Ctrl+K'`). |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Per-instance accent color overriding `--co-btn-accent` (and synchronized hover badge/shortcut styles). |
| `clicked` | `output()` | `OutputEmitterRef<MouseEvent>` | — | Emits the click event unless `disabled` or `loading` is `true` (in which case `preventDefault()` and `stopPropagation()` run). |

---

### `CoButtonGroup`

| Property | Value |
| --- | --- |
| Selector | `co-button-group` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `'[class.co-bg-host--full]': 'fullWidth()'` |
| `ng-content` Slot | Default slot accepting `<co-button>`, `<co-menu>`, or native `<button>` elements. |
| DI Tokens / Providers | None |

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | `input()` | `CoButtonGroupOrientation` | `'horizontal'` | Layout axis (`'horizontal'` or `'vertical'`). |
| `attached` | `input()` | `boolean` | `true` | When `true`, collapses borders (`-1px` margin) and flattens inner corners. When `false`, spaces children with `--co-btn-group-gap`. |
| `fullWidth` | `input()` | `boolean` | `false` | Stretches container to `100%` and sets `flex: 1` on direct projected children. |
| `ariaLabel` | `input()` | `string` | `'Button group'` | Accessible label applied to `role="group"`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Per-instance CSS color forwarded via `CoColorDirective`. |

---

### `CoButtonToggle<T = string>`

| Property | Value |
| --- | --- |
| Selector | `co-button-toggle` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `'[class.co-bt-host--full]': 'fullWidth()'` |
| Internal Imports | `CoIcon` |
| `ng-content` Slot | Default slot rendered inside the standalone button (when `options` is empty). |
| DI Tokens / Providers | `{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoButtonToggle), multi: true }` |

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoButtonToggleOption<T>[]` | `[]` | Group options. Non-empty → group mode; empty → standalone toggle button mode. |
| `value` | `model()` | `T \| null` | `null` | Selected value in single-select group mode (`[(value)]`). |
| `values` | `model()` | `readonly T[]` | `[]` | Selected values in multi-select group mode (`[(values)]`). |
| `multiple` | `input()` | `boolean` | `false` | Enables multi-selection in group mode (`role="group"` + `aria-pressed`). Disables the sliding indicator. |
| `allowDeselect` | `input()` | `boolean` | `false` | In single-select group mode, clicking the active option resets `value` to `null`. |
| `pressed` | `model()` | `boolean` | `false` | Pressed state in standalone toggle button mode (`[(pressed)]`). |
| `label` | `input()` | `string` | `''` | Default label in standalone mode. |
| `pressedLabel` | `input()` | `string` | `''` | Optional label shown when `pressed()` is `true` in standalone mode. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Default icon in standalone mode. |
| `pressedIcon` | `input()` | `MaterialIcon \| null` | `null` | Optional icon shown when `pressed()` is `true` in standalone mode. |
| `variant` | `input()` | `CoButtonToggleVariant` | `'segmented'` | `'segmented'` (track + sliding white pill in single mode) or `'outline'` (bordered divided buttons). |
| `size` | `input()` | `CoButtonToggleSize` | `'md'` | Group item height: `sm` `28px`, `md` `32px`, `lg` `38px`. Standalone height: `sm` `32px`, `md` `38px`, `lg` `44px`. |
| `fullWidth` | `input()` | `boolean` | `false` | Expands group/button to `100%` width and distributes group items with `flex: 1`. |
| `disabled` | `input()` | `boolean` | `false` | Disables the entire control (OR-combined with CVA `setDisabledState`). |
| `ariaLabel` | `input()` | `string` | `'Toggle options'` | Accessible label for the group container or standalone fallback label. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Per-instance accent color overriding `--co-accent` and `--co-bt-active-text`. |

#### `CoButtonToggleOption<T>` Interface

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `T` | Yes | Unique option value used for tracking and selection matching. |
| `label` | `string` | No | Visible text label. |
| `icon` | `MaterialIcon` | No | Optional leading Material icon. |
| `ariaLabel` | `string` | No | Accessible label (recommended for icon-only options). |
| `disabled` | `boolean` | No | Disables only this individual option. |

#### `ControlValueAccessor` Methods (`CoButtonToggle`)

| Method | Signature | Behavior |
| --- | --- | --- |
| `writeValue` | `writeValue(val: unknown): void` | Standalone mode sets `pressed(Boolean(val))`; multi mode sets `values(Array.isArray(val) ? val : [])`; single mode sets `value(val ?? null)`. |
| `registerOnChange` | `registerOnChange(fn: (val: unknown) => void): void` | Registers form change callback fired on toggle. |
| `registerOnTouched` | `registerOnTouched(fn: () => void): void` | Registers form touched callback fired on toggle. |
| `setDisabledState` | `setDisabledState(disabled: boolean): void` | Updates internal `formDisabled` signal combined with `[disabled]`. |

#### Form Binding Modes (`CoButtonToggle`)

| Binding Mode | Status | Usage Notes |
| --- | --- | --- |
| `[control]` | Not directly provided | Unlike `@co-company/angular/forms` field components, `CoButtonToggle` does not declare a `[control]` input. Use `[formControl]` or `formControlName`. |
| `formControlName` / `[formControl]` | **Supported** | Backed by `NG_VALUE_ACCESSOR` (`ControlValueAccessor`). Works seamlessly with `FormControl` / `FormGroup`. |
| `[(ngModel)]` | **Supported** | Backed by `NG_VALUE_ACCESSOR` with `FormsModule`. |
| Standalone `[(value)]` / `[(values)]` / `[(pressed)]` | **Supported** | Use `[(value)]` (single group), `[(values)]` (multiple group), or `[(pressed)]` (standalone button — note there is no `[(checked)]` input). |
| Signal Forms `[formField]` | **Supported (CVA interop)** | Angular Signal Forms can bind to `ControlValueAccessor` hosts; verify exact Angular version interoperability, or bind directly to the `[(value)]` / `[(values)]` / `[(pressed)]` model signals. |
| `[color]` | **Supported** | Provided via `CoColorDirective` host directive. |

#### Keyboard Navigation (`CoButtonToggle`)
In single-select group mode (`!multiple()`): `ArrowRight`/`ArrowDown` moves to the next enabled option (wrapping), `ArrowLeft`/`ArrowUp` moves to the previous enabled option (wrapping), `Home` jumps to the first enabled option, and `End` jumps to the last enabled option—each updating selection and moving DOM focus.

---

### CSS Custom Properties

| Component | Token | Fallback | Purpose |
| --- | --- | --- | --- |
| `CoButton` | `--co-btn-font` | `var(--co-font-sans, system-ui, sans-serif)` | Button font family. |
| `CoButton` | `--co-btn-radius` | `var(--co-radius-md, 6px)` | Default shape corner radius. |
| `CoButton` | `--co-btn-accent` | `var(--co-accent, #1652cc)` | Accent color driving solid, outline hover, soft, and focus ring. |
| `CoButton` | `--co-btn-bg` | Variant default | Background override. |
| `CoButton` | `--co-btn-border` | Variant default | Border override. |
| `CoButton` | `--co-btn-text` | Variant default | Text/icon color override. |
| `CoButton` | `--co-btn-hover-bg` | Variant hover default | Hover background override. |
| `CoButtonGroup` | `--co-btn-group-gap` | `var(--co-space-2, 0.5rem)` | Gap between children when `attached="false"`. |
| `CoButtonToggle` | `--co-bt-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family. |
| `CoButtonToggle` | `--co-bt-radius` | `var(--co-radius-md, 6px)` | Group/button corner radius (indicator derives `radius - 2px`). |
| `CoButtonToggle` | `--co-bt-bg` | `var(--co-surface-layer-2, #ecece9)` | Segmented track background. |
| `CoButtonToggle` | `--co-bt-border` | `var(--co-border-subtle, #deded9)` | Track, outline divider, and standalone border. |
| `CoButtonToggle` | `--co-bt-text` | `var(--co-text-secondary, #4a4a46)` | Inactive item text/icon color. |
| `CoButtonToggle` | `--co-bt-active-bg` | `var(--co-surface-layer-1, #ffffff)` | Sliding pill background (and active chip in segmented multi mode). |
| `CoButtonToggle` | `--co-bt-active-text` | `var(--co-accent, #1652cc)` | Active item text/icon color. |

---

## Examples

### 1. Buttons with Variants, Icons, Loading State, Badge & Shortcut

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-toolbar-actions',
  standalone: true,
  imports: [CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
      <co-button
        variant="solid"
        icon="cloud_upload"
        [loading]="isSaving()"
        (clicked)="save()"
      >
        Save changes
      </co-button>

      <co-button
        variant="outline"
        icon="search"
        shortcut="Ctrl+K"
        (clicked)="openSearch()"
      >
        Search
      </co-button>

      <co-button
        variant="soft"
        icon="inbox"
        badge="12"
        badgeVariant="info"
        [rounded]="true"
      >
        Inbox
      </co-button>

      <co-button
        variant="ghost"
        shape="circle"
        icon="settings"
        ariaLabel="Open settings"
      />

      <co-button variant="danger" icon="delete" size="sm">Delete</co-button>
    </div>
  `,
})
export class ToolbarActionsComponent {
  readonly isSaving = signal(false);

  save(): void {
    this.isSaving.set(true);
    // Simulate completion and record Temporal timestamp
    const completedAt = Temporal.Now.instant().toString();
    void completedAt;
  }

  openSearch(): void {
    // Open command palette
  }
}
```

### 2. Attached & Vertical `CoButtonGroup`

```html
<!-- Attached horizontal pagination/navigation group -->
<co-button-group ariaLabel="Date navigation">
  <co-button variant="outline" size="sm" icon="chevron_left" ariaLabel="Previous day" [iconOnly]="true" />
  <co-button variant="outline" size="sm">Today</co-button>
  <co-button variant="outline" size="sm" icon="chevron_right" ariaLabel="Next day" [iconOnly]="true" />
</co-button-group>

<!-- Spaced vertical action stack -->
<co-button-group orientation="vertical" [attached]="false" [fullWidth]="true" ariaLabel="Document actions">
  <co-button variant="solid" icon="download">Download PDF</co-button>
  <co-button variant="outline" icon="content_copy">Copy share link</co-button>
</co-button-group>
```

### 3. `CoButtonToggle` with Reactive Forms, Multi-Select, and Standalone Modes

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  CoButtonToggle,
  type CoButtonToggleOption,
} from '@co-company/angular/components/ui';

type RangeKey = '7d' | '30d' | '90d';

@Component({
  selector: 'app-report-controls',
  standalone: true,
  imports: [CoButtonToggle, ReactiveFormsModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Reactive Forms: formControlName (single-select segmented pill) -->
    <form [formGroup]="filtersForm">
      <co-button-toggle
        formControlName="range"
        [options]="rangeOptions"
        ariaLabel="Report time range"
        color="#0f766e"
      />
    </form>

    <!-- Multi-select outline group via [(values)] -->
    <co-button-toggle
      [options]="formatOptions"
      [multiple]="true"
      variant="outline"
      [(values)]="selectedFormats"
      ariaLabel="Text formatting"
    />

    <!-- Standalone toggle button via [(pressed)] -->
    <co-button-toggle
      label="Pin report"
      pressedLabel="Pinned"
      icon="push_pin"
      pressedIcon="check"
      [(pressed)]="isPinned"
    />

    <!-- Template-driven [(ngModel)] -->
    <co-button-toggle
      [options]="rangeOptions"
      [(ngModel)]="quickRange"
      [allowDeselect]="true"
      size="sm"
    />
  `,
})
export class ReportControlsComponent {
  readonly referenceDate = Temporal.Now.plainDateISO('UTC');

  readonly rangeOptions: readonly CoButtonToggleOption<RangeKey>[] = [
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: '90d', label: '90 days' },
  ];

  readonly formatOptions: readonly CoButtonToggleOption[] = [
    { value: 'bold', icon: 'format_bold', ariaLabel: 'Bold' },
    { value: 'italic', icon: 'format_italic', ariaLabel: 'Italic' },
    { value: 'underline', icon: 'format_underlined', ariaLabel: 'Underline' },
  ];

  readonly filtersForm = new FormGroup({
    range: new FormControl<RangeKey>('30d', { nonNullable: true }),
  });

  readonly selectedFormats = signal<readonly string[]>(['bold']);
  readonly isPinned = signal(false);
  quickRange: RangeKey | null = '7d';
}
```

### SSR & Zoneless Notes
- **SSR safe:** `CoButton` and `CoButtonGroup` use pure declarative templates/CSS. `CoButtonToggle` guards sliding indicator measurement and `ResizeObserver` strictly with `isPlatformBrowser(this.platformId) && typeof ResizeObserver !== 'undefined'`, and cleans up via `DestroyRef.onDestroy`.
- **Zoneless ready:** All three components use `ChangeDetectionStrategy.OnPush`, Angular Signals, and `afterRenderEffect` (no `Zone.js` dependency).
- **Reduced motion:** Press scale animations, sliding indicator transitions, and spinner speed automatically respect `@media (prefers-reduced-motion: reduce)`.
