> **Language:** **English** | [Español](./chip-filter.es.md) · [Package README](../../README.md)

# CoChipFilter (`co-chip-filter`)

```ts
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';
```

## Overview

`CoChipFilter` renders a wrapped, accessible bar of selectable filter chips (`role="group"`, per-chip `aria-pressed`). It supports both multi-select and single-select modes, optional leading Material icons (replaced by a `check` icon when selected), numeric counters with `tabular-nums`, disabled options, an optional clear button, and per-component theming through `CoColorDirective` (`[color]`) and `--co-chip-*` CSS custom properties.

### When to use it

- Quick facet filtering above tables, galleries, activity feeds, or search results (e.g., status, category, or region).
- Compact single-select toggles where users should immediately see all options and be able to clear their selection.
- Multi-select tag bars where showing item counts helps users gauge result volume before clicking.

For full reactive/signal form validation with labels and error messages, use a `CoFormControlBase`-backed form control instead. `CoChipFilter` is a standalone selection bar driven by `[(selected)]` and `(selectionChange)`.

---

## API Reference

### Component Metadata (`CoChipFilter<T extends string | number = string>`)

| Property | Value |
| --- | --- |
| Selector | `co-chip-filter` |
| Standalone | `true` |
| Change detection | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (exposed input: `color`) |
| Imports | `CoIcon` |
| Projected `ng-content` slots | None |
| Form control binding | Not a `ControlValueAccessor` / `CoFormControlBase` control — bind via `[(selected)]` and `(selectionChange)` |

### `CoChipFilterOption<T extends string | number = string>` (interface)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `T` | Yes | Unique option value (`string \| number`), used as the `@for` track key and stored in `selected`. |
| `label` | `string` | Yes | Visible chip label text. |
| `icon` | `MaterialIcon` | No | Optional Material icon displayed when the chip is not selected. Replaced by `check` while selected. |
| `count` | `number` | No | Optional counter pill rendered when `count !== undefined` (including `0`). |
| `disabled` | `boolean` | No | Disables the chip button and prevents `toggle()` from updating selection. Defaults to `false`. |

### Inputs & Model

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoChipFilterOption<T>[]` | `[]` | Array of filter options to render. |
| `selected` | `model()` | `readonly T[]` | `[]` | Two-way bindable array of currently selected option values (`[(selected)]`). |
| `multiple` | `input()` | `boolean` | `true` | When `true`, clicking toggles chips independently. When `false`, clicking selects only that chip (or clears it if already selected). |
| `showClear` | `input()` | `boolean` | `true` | Displays the trailing clear button whenever `selected().length > 0`. |
| `clearLabel` | `input()` | `string` | `'Clear'` | Text label for the clear button. |
| `ariaLabel` | `input()` | `string` | `'Filter options'` | Accessible `aria-label` applied to the outer `role="group"` container. |
| `color` | `CoColorDirective` input | `string \| null` | `null` | Optional CSS color (`hex`, `rgb()`, `hsl()`, `oklch()`) applied locally to active chip and accent tokens. |

### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `selectionChange` | `readonly T[]` | Emitted whenever the user toggles a chip or when `clear()` is called. Not emitted when the parent mutates `selected` programmatically. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `clear` | `clear(): void` | Resets `selected` to `[]` and emits `[]` on `selectionChange`. |

### DI Tokens & Provider Functions

None specific to `CoChipFilter`. It relies on `CoColorDirective` (`@co-company/angular/directives`) and `CoIcon` (`./icon.component`).

### Thrown Errors

`CoChipFilter` does not throw custom errors.

### CSS Custom Properties

| Token | Fallback | Target |
| --- | --- | --- |
| `--co-space-2` | `0.5rem` | Gap between chips in `.co-chip-bar`. |
| `--co-chip-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family for the chip bar. |
| `--co-font-sans` | `system-ui, sans-serif` | Base sans-serif fallback font. |
| `--co-chip-radius` | `var(--co-radius-md, 6px)` | Border radius of each chip button. |
| `--co-radius-md` | `6px` | Base medium border radius fallback. |
| `--co-chip-border` | `var(--co-border-subtle, #deded9)` | Default border color of unselected chips. |
| `--co-border-subtle` | `#deded9` | Base subtle border fallback. |
| `--co-chip-bg` | `var(--co-surface-layer-1, #ffffff)` | Background color of unselected chips. |
| `--co-surface-layer-1` | `#ffffff` | Base surface layer 1 fallback. |
| `--co-chip-text` | `var(--co-text-primary, #1d1d1b)` | Text color of unselected chips (and clear button hover). |
| `--co-text-primary` | `#1d1d1b` | Base primary text fallback. |
| `--co-chip-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Hover background for unselected chips. |
| `--co-surface-layer-2` | `#ecece9` | Hover background fallback for chips and clear button. |
| `--co-chip-active-bg` | `var(--co-accent-subtle, #e8effc)` | Background color of selected chips. |
| `--co-accent-subtle` | `#e8effc` | Subtle accent fallback. |
| `--co-chip-active-border` | `var(--co-accent, #1652cc)` | Border color of selected chips. |
| `--co-accent` | `#1652cc` | Base accent fallback. |
| `--co-chip-active-text` | `var(--co-accent, #1652cc)` | Text and icon color of selected chips. |
| `--co-radius-pill` | `9999px` | Border radius for the count badge. |
| `--co-radius-sm` | `4px` | Border radius for the clear button. |
| `--co-text-secondary` | `#4a4a46` | Default text color of the clear button. |

> **Per-component `[color]`:** Passing `[color]` automatically updates `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-accent`, and `--co-accent-subtle` on the host element.

---

## Examples

### 1. Quick Start (Multi-select with Icons & Counts)

```ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Temporal } from '@js-polyfill/temporal';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'draft';

interface InvoiceRecord {
  readonly id: string;
  readonly status: InvoiceStatus;
  readonly issuedOn: Temporal.PlainDate;
}

@Component({
  selector: 'app-invoice-filters',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-chip-filter
      ariaLabel="Filter invoices by status"
      [options]="statusOptions()"
      [(selected)]="selectedStatuses"
      (selectionChange)="onFilterChange($event)"
    />
    <p>Showing {{ visibleInvoices().length }} of {{ invoices().length }} invoices</p>
  `,
})
export class InvoiceFiltersComponent {
  readonly invoices = signal<readonly InvoiceRecord[]>([
    { id: 'INV-101', status: 'paid', issuedOn: Temporal.PlainDate.from('2026-12-01') },
    { id: 'INV-102', status: 'pending', issuedOn: Temporal.PlainDate.from('2026-12-12') },
    { id: 'INV-103', status: 'overdue', issuedOn: Temporal.PlainDate.from('2026-11-18') },
  ]);

  readonly selectedStatuses = signal<readonly InvoiceStatus[]>([]);

  readonly statusOptions = computed<readonly CoChipFilterOption<InvoiceStatus>[]>(() => {
    const list = this.invoices();
    const count = (s: InvoiceStatus) => list.filter((i) => i.status === s).length;
    return [
      { value: 'paid', label: 'Paid', icon: 'check_circle', count: count('paid') },
      { value: 'pending', label: 'Pending', icon: 'schedule', count: count('pending') },
      { value: 'overdue', label: 'Overdue', icon: 'warning', count: count('overdue') },
      { value: 'draft', label: 'Draft', icon: 'edit_note', count: count('draft'), disabled: count('draft') === 0 },
    ];
  });

  readonly visibleInvoices = computed(() => {
    const active = this.selectedStatuses();
    return active.length === 0
      ? this.invoices()
      : this.invoices().filter((inv) => active.includes(inv.status));
  });

  onFilterChange(next: readonly InvoiceStatus[]): void {
    // Sync query params, analytics, or remote data fetch
    console.info('Active invoice statuses:', next);
  }
}
```

### 2. Single-Select Numeric Chips with Programmatic `clear()`

Using `T = number` works cleanly because `CoChipFilter` tracks options by `opt.value`. Call `clear()` via `viewChild` from an external "Reset all" control.

```ts
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-lookback-filter',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-chip-filter
      #windowFilter
      [options]="windowOptions"
      [(selected)]="selectedDays"
      [multiple]="false"
      [showClear]="false"
      ariaLabel="Select lookback window"
    />
    <button type="button" (click)="windowFilter.clear()">Reset window</button>
  `,
})
export class LookbackFilterComponent {
  private readonly windowFilter = viewChild<CoChipFilter<number>>('windowFilter');

  readonly windowOptions: readonly CoChipFilterOption<number>[] = [
    { value: 7, label: '7 days' },
    { value: 30, label: '30 days' },
    { value: 90, label: '90 days' },
    { value: 365, label: '1 year' },
  ];

  readonly selectedDays = signal<readonly number[]>([30]);
}
```

### 3. Per-Component `[color]` and Dark-Mode Custom Tokens

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-chips',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Brand-tinted active chips via CoColorDirective -->
    <co-chip-filter
      color="#7C3AED"
      clearLabel="Clear all"
      [options]="channels"
      [(selected)]="activeChannels"
    />

    <!-- Dark-surface overrides via CSS custom properties -->
    <div class="dark-panel">
      <co-chip-filter
        [options]="channels"
        [(selected)]="activeChannels"
        ariaLabel="Channels on dark surface"
      />
    </div>
  `,
  styles: `
    .dark-panel {
      padding: 1rem;
      border-radius: 10px;
      background: #14161a;
      --co-chip-bg: #1e2228;
      --co-chip-hover-bg: #2a2f38;
      --co-chip-border: #303640;
      --co-chip-text: #e5e7eb;
      --co-chip-active-bg: #1e2d4a;
      --co-chip-active-border: #5b93ff;
      --co-chip-active-text: #93b8ff;
      --co-chip-radius: 9999px;
      --co-text-secondary: #9ca3af;
    }
  `,
})
export class ThemedChipsComponent {
  readonly channels: readonly CoChipFilterOption[] = [
    { value: 'email', label: 'Email', icon: 'mail', count: 14 },
    { value: 'sms', label: 'SMS', icon: 'sms', count: 3 },
    { value: 'push', label: 'Push', icon: 'notifications', count: 9 },
  ];
  readonly activeChannels = signal<readonly string[]>(['email']);
}
```

### 4. SSR & Zoneless Notes

- `CoChipFilter` does not touch `window` or `document` directly, so it renders cleanly under Angular SSR and hydration.
- All state uses Angular signals (`input`, `model`, `output`), so `ChangeDetectionStrategy.OnPush` and zoneless applications (`provideZonelessChangeDetection()`) stay automatically synchronized.
