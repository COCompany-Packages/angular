> **Language:** **English** | [Español](./autocomplete.es.md) · [Package README](../../README.md)

# `CoAutocomplete<T>` (`co-autocomplete`)

```ts
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';
```

## Overview

`CoAutocomplete<T = string>` is a generic, standalone, `OnPush`, Signal-based autocomplete form field built on Angular Material's `mat-autocomplete` and `mat-form-field` (`appearance="outline"`). It extends `CoFormControlBase<T | null>`, supporting all 5 Angular form binding modes (including Signal Forms `[formField]`), local or custom filtering, async/remote search (`searchChange` + `loading` spinner), rich option rows with icons and descriptions, optional free-text entry, a clear button, CDK overlay `[color]` propagation, and SSR-safe initial value seeding.

### When to use it

- Large option lists where typing filters results locally (by label, description, or stringified value) or via a custom `filterFn`.
- Async/remote lookup fields (users, cities, channels, assets) driven by `(searchChange)` and `[loading]`.
- Forms where options benefit from leading Material icons and secondary helper descriptions.
- For compact static lists without text input filtering, use `CoSelect<T>` instead.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-autocomplete` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Generic Parameter | `T = string` |
| Base Class | `CoFormControlBase<T \| null>` (`ControlValueAccessor`, `FormValueControl<T \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `MatFormFieldModule`, `MatInputModule`, `MatAutocompleteModule`, `CoIcon` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `CoAutocomplete<T = string>` | `class` | Generic autocomplete form field supporting all 5 Angular binding modes, local/async filtering, clear button, and CDK overlay `[color]` propagation. |
| `CoAutocompleteOption<T = string>` | `interface` | Option item contract with `value`, `label`, and optional `description`, `icon`, and `disabled`. |

### `CoAutocompleteOption<T = string>`

```ts
export interface CoAutocompleteOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}
```

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `T` | Yes | Underlying option value emitted and stored in the bound form control/model (also used in `@for ... track opt.value`). |
| `label` | `string` | Yes | Primary visible text rendered in the dropdown and echoed in the input upon selection. |
| `description` | `string` | No | Optional secondary line rendered in a `<small class="co-ac-opt-desc">` below the label. |
| `icon` | `MaterialIcon` | No | Optional leading `<co-icon>` rendered at `1.1rem`. |
| `disabled` | `boolean` | No | When `true`, disables selection in the dropdown and skips exact-label auto-selection on blur (defaults to `false`). |

### Component Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoAutocompleteOption<T>[]` | `[]` | Available option list rendered inside `<mat-autocomplete>`. |
| `placeHolder` | `input()` | `string` | `''` | Placeholder text passed to the native `<input matInput>`. |
| `prefixIcon` | `input()` | `MaterialIcon \| null` | `'search'` | Leading icon inside the field (`null` hides the prefix slot). |
| `clearable` | `input()` | `boolean` | `true` | Shows a trailing clear button when `queryText()` is non-empty and the control is not disabled. |
| `allowFreeText` | `input()` | `boolean` | `false` | When `true`, typing immediately commits the raw string (cast as `T`) and blur preserves unmatched text. When `false`, blur resolves an exact case-insensitive label match (if not disabled) or clears unmatched text and commits `null`. |
| `loading` | `input()` | `boolean` | `false` | Displays a spinning indicator (`.co-ac-spinner`) in the trailing slot for async searches. |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>` (hidden while `showError()` is `true`). |
| `noResultsLabel` | `input()` | `string` | `'No matching options'` | Disabled placeholder option shown when `filteredOptions()` is empty. |
| `clearAriaLabel` | `input()` | `string` | `'Clear selection'` | Accessible `aria-label` on the clear button. |
| `filterFn` | `input()` | `((option: CoAutocompleteOption<T>, query: string) => boolean) \| null` | `null` | Custom predicate receiving each option and the trimmed, lowercased query string. When `null`, matches `label`, `description`, or `String(opt.value)` case-insensitively. |

### Inherited Inputs & Models (`CoFormControlBase<T>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds `name`). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label fallback or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<T \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `T \| null` | `null` | Two-way standalone binding (`[(value)]`) and Signal Forms `FormValueControl` model. Emits `valueChange` strictly on user actions. |
| `disabled` | `input()` | `boolean` | `false` | Disables the input and hides the clear button (synced with `[control]`, `NgControl`, and `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Sets native `readonly` and blocks `clear()` and `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marks the field required (also inferred from `Validators.required` or Signal Forms state). |
| `invalid` | `input()` | `boolean` | `false` | External invalid flag combined with control/Signal Forms state. |
| `touched` | `input()` | `boolean` | `false` | External touched flag combined with blur/selection/clear, control, and Signal Forms state. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Explicit Signal Forms errors array (used when non-empty; otherwise reads `FORM_FIELD` state errors). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Component-level validation message overrides merged over `CO_FORM_ERROR_MESSAGES` and `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Validated CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied to the host element and propagated to the `<mat-autocomplete>` CDK overlay pane on open. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `searchChange` | `string` | Emitted on focus (with current `queryText()`), on every text input event, and with `''` when `clear()` runs. |
| `optionSelect` | `CoAutocompleteOption<T> \| null` | Emits the chosen option when selected from the dropdown or auto-matched on blur, or `null` when cleared. |
| `valueChange` | `T \| null` | Emitted by the `value` `model()` strictly on user edits/selections/clear (deduplicated). |
| `touch` | `void` | Inherited Signal Forms `FormUiControl.touch` output emitted on blur, option selection, and `clear()`. |

### Public Properties & Methods

| Member | Signature | Description |
| --- | --- | --- |
| `clear` | `clear(): void` | No-op when `isDisabled()` or `isReadonly()`. Clears display text, emits `searchChange('')` and `optionSelect(null)`, commits `null`, and marks the control touched. |

Inherited public readonly signals from `CoFormControlBase<T | null>`:
- `currentValue: Signal<T | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Public `ControlValueAccessor` methods:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: T | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Thrown Errors

In dev mode (`ngDevMode`), combining more than one binding mode on the same `<co-autocomplete>` throws:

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
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Accent color for clear button hover tint (`14%`) & icon, spinner top border, and option icons. |
| `--co-accent` | `#1652cc` | Fallback accent updated on host and overlay pane by `CoColorDirective`. |
| `--co-border-strong` | `#8a8a84` | Track border color of `.co-ac-spinner`. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | Color of option secondary descriptions (`.co-ac-opt-desc`). |
| `--co-text-secondary` | `#4a4a46` | Fallback muted description color. |
| `--mat-form-field-outlined-focus-outline-color` | Managed by `CoColorDirective` | Outlined border color on focus when `[color]` is set. |
| `--mat-form-field-outlined-focus-label-text-color` | Managed by `CoColorDirective` | Floating label color on focus when `[color]` is set. |
| `--mat-form-field-outlined-caret-color` | Managed by `CoColorDirective` | Text caret color when `[color]` is set. |
| `--mat-option-selected-state-label-text-color` | Managed by `CoColorDirective` | Selected option label color inside the CDK overlay pane. |

---

## Supported Binding Modes (All 5)

| # | Mode | Template Syntax | Notes |
| --- | --- | --- | --- |
| 1 | Direct control | `<co-autocomplete [control]="ownerCtrl" [options]="owners" />` | Subscribes to `ctrl.events` for zoneless reactivity. |
| 2 | Reactive Forms | `<co-autocomplete formControlName="owner" [options]="owners" />` or `<co-autocomplete [formControl]="ownerCtrl" [options]="owners" />` | Uses `ControlValueAccessor` with automatic `NgControl` wiring. |
| 3 | Template-driven | `<co-autocomplete [(ngModel)]="ownerModel" name="owner" [options]="owners" />` | Uses `ControlValueAccessor` with `FormsModule`. |
| 4 | Standalone Signal | `<co-autocomplete [(value)]="selectedOwner" [options]="owners" />` | Two-way `model()` binding; emits `valueChange` only on user action. |
| 5 | Signal Forms | `<co-autocomplete [formField]="taskForm.owner" [options]="owners" />` | Implements `FormValueControl<T \| null>`; syncs state and errors. |

---

## Examples

### 1. Quick Start — All 5 Binding Modes with Rich Options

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
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

type ChannelId = 'ch-news' | 'ch-sports' | 'ch-music';

@Component({
  selector: 'app-autocomplete-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] binding -->
    <co-autocomplete
      label="Primary channel"
      [options]="channels"
      [control]="directChannel"
      placeHolder="Search channels…"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="scheduleForm">
      <co-autocomplete
        label="Backup channel"
        [options]="channels"
        formControlName="backupChannel"
      />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-autocomplete
      label="Monitoring channel"
      name="monitoringChannel"
      [options]="channels"
      [(ngModel)]="monitoringChannelModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-autocomplete
      label="Preview channel"
      [options]="channels"
      [(value)]="previewChannel"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-autocomplete
      label="Alert channel"
      [options]="channels"
      [formField]="alertForm.channel"
    />
  `,
})
export class AutocompleteBindingModesComponent {
  readonly channels: readonly CoAutocompleteOption<ChannelId>[] = [
    {
      value: 'ch-news',
      label: 'CO News HD',
      description: '24/7 live newsroom feed',
      icon: 'live_tv',
    },
    {
      value: 'ch-sports',
      label: 'CO Sports',
      description: 'Regional tournament streams',
      icon: 'radio',
    },
    {
      value: 'ch-music',
      label: 'CO Music Lounge',
      description: 'Audio & visual playlists (maintenance)',
      icon: 'graphic_eq',
      disabled: true,
    },
  ];

  readonly directChannel = new FormControl<ChannelId | null>('ch-news', Validators.required);

  readonly scheduleForm = new FormGroup({
    backupChannel: new FormControl<ChannelId | null>(null, Validators.required),
  });

  monitoringChannelModel: ChannelId | null = 'ch-sports';
  readonly previewChannel = signal<ChannelId | null>('ch-news');

  private readonly alertModel = signal<{ channel: ChannelId | null }>({ channel: null });
  readonly alertForm = form(this.alertModel, (path) => {
    required(path.channel, { message: 'Select an alert channel.' });
  });
}
```

### 2. Async Remote Search with Loading Indicator & Error Handling

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-remote-asset-autocomplete',
  standalone: true,
  imports: [CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-autocomplete
      label="Media asset"
      placeHolder="Type asset title or ID…"
      [options]="options()"
      [loading]="isLoading()"
      [(value)]="selectedAssetId"
      noResultsLabel="No assets found"
      clearAriaLabel="Clear selected asset"
      [hint]="statusMessage()"
      (searchChange)="fetchAssets($event)"
      (optionSelect)="onOptionPicked($event)"
    />
  `,
})
export class RemoteAssetAutocompleteComponent {
  readonly options = signal<readonly CoAutocompleteOption<number>[]>([]);
  readonly isLoading = signal(false);
  readonly selectedAssetId = signal<number | null>(null);
  readonly statusMessage = signal('Type to query the catalog API');

  private activeRequest = 0;

  async fetchAssets(query: string): Promise<void> {
    const requestId = ++this.activeRequest;
    this.isLoading.set(true);

    try {
      const response = await fetch(`/api/assets?q=${encodeURIComponent(query.trim())}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rows = (await response.json()) as Array<{
        id: number;
        title: string;
        category: string;
      }>;
      if (requestId !== this.activeRequest) return;

      this.options.set(
        rows.map((row) => ({
          value: row.id,
          label: row.title,
          description: `${row.category} · #${row.id}`,
          icon: 'description',
        })),
      );
      this.statusMessage.set(`Updated at ${Temporal.Now.plainTimeISO().toString()}`);
    } catch (error) {
      if (requestId !== this.activeRequest) return;
      this.options.set([]);
      this.statusMessage.set(
        error instanceof Error ? `Search error: ${error.message}` : 'Unable to load options',
      );
    } finally {
      if (requestId === this.activeRequest) {
        this.isLoading.set(false);
      }
    }
  }

  onOptionPicked(opt: CoAutocompleteOption<number> | null): void {
    if (!opt) {
      this.statusMessage.set('Selection cleared');
    }
  }
}
```

### 3. Custom `filterFn`, Free-Text Mode & Programmatic `clear()`

```ts
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-tag-autocomplete',
  standalone: true,
  imports: [CoAutocomplete, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-autocomplete
      #tagField
      label="Broadcast tag"
      [options]="tagOptions"
      [allowFreeText]="true"
      [prefixIcon]="null"
      [filterFn]="startsWithFilter"
      [(value)]="tagValue"
      hint="Pick a preset or enter a custom tag"
    />
    <co-button variant="outline" size="sm" (clicked)="resetTag()">Clear tag</co-button>
  `,
})
export class TagAutocompleteComponent {
  private readonly tagField = viewChild.required<CoAutocomplete<string>>('tagField');

  readonly tagValue = signal<string | null>(null);
  readonly tagOptions: readonly CoAutocompleteOption<string>[] = [
    { value: 'breaking', label: 'Breaking News' },
    { value: 'live-event', label: 'Live Event' },
    { value: 'archive', label: 'Archive Replay' },
  ];

  readonly startsWithFilter = (opt: CoAutocompleteOption<string>, query: string): boolean =>
    opt.label.toLowerCase().startsWith(query) || opt.value.toLowerCase().startsWith(query);

  resetTag(): void {
    this.tagField().clear();
  }
}
```

### 4. Light/Dark & Custom `[color]` Overlay Propagation

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-autocomplete',
  standalone: true,
  imports: [CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- [color] styles the outline, clear hover, spinner, option icons, and CDK overlay -->
    <co-autocomplete
      label="Assignee"
      color="#0f766e"
      [options]="assignees"
      [(value)]="assignee"
      hint="Teal accent propagates to the autocomplete dropdown"
    />
  `,
})
export class ThemedAutocompleteComponent {
  readonly assignees: readonly CoAutocompleteOption<string>[] = [
    { value: 'ana', label: 'Ana Gómez', description: 'Broadcast Ops', icon: 'info' },
    { value: 'david', label: 'David Ruiz', description: 'SRE', icon: 'settings' },
  ];

  readonly assignee = signal<string | null>('ana');
}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR-safe value seeding:** An `effect()` watches `currentValue()` and `options()` (using `untracked`) to keep the displayed input label synchronized on initial render without emitting `valueChange`. If an option matching `val` is not yet loaded, it falls back to `String(val)`.
- **Overlay color propagation during SSR:** `syncOverlayColor()` is skipped on the server (`!this.isBrowser`) and runs on open + `requestAnimationFrame` in the browser.
- **Zoneless readiness:** Uses `ChangeDetectionStrategy.OnPush`, Signals, and `effect()`-driven `matInputRef()?.updateErrorState()`.
- **Accessibility:** Clear button exposes configurable `clearAriaLabel` (and uses `(mousedown)="$event.preventDefault()"` to avoid premature blur before clicking); leading prefix icon and spinner are marked `aria-hidden="true"`; `autoActiveFirstOption` is enabled on `<mat-autocomplete>` for quick `Enter` selection.
