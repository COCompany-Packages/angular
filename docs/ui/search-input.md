> **Language:** **English** | [Español](./search-input.es.md) · [Package README](../../README.md)

# `CoSearchInput` (`co-search-input`)

```ts
import { CoSearchInput } from '@co-company/angular/components/ui';
```

## Overview

`CoSearchInput` is a standalone, `OnPush`, Signal-based search field with built-in configurable debouncing, loading spinner state, animated clear button, optional keyboard shortcut hint badge (`CoBadge`), and optional global focus shortcut key (such as `'/'`).

### When to use it

- Filtering tables, catalogs, media libraries, or log streams with client-side or server-side debounced queries.
- Header or toolbar search bars where users expect a keyboard shortcut badge (`/`), clear button, and immediate `Enter` submission.
- Use `CoInput` from `@co-company/angular/forms` instead when you need Reactive Forms (`formControlName` / `[formControl]`), Signal Forms (`[formField]`), or validation error messages.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-search-input` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `CoBadge`, `CoIcon` |
| Projected `ng-content` Slots | None |
| Form Binding (`ControlValueAccessor` / `FormValueControl`) | Not implemented (use `[(value)]`, `(searchChange)`, and `(submitted)`) |

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `CoSearchInput` | `class` | Standalone search input component with debounce, clear button, loading indicator, and optional global focus shortcut. |

### Inputs & Models

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `model()` | `string` | `''` | Current search text. Supports two-way binding (`[(value)]`). Updated immediately on user typing and reset to `''` by `clear()`. |
| `placeholder` | `input()` | `string` | `'Search…'` | Native `<input type="search">` placeholder text. |
| `ariaLabel` | `input()` | `string` | `'Search'` | Accessible label applied via `aria-label` on the native search input. |
| `clearAriaLabel` | `input()` | `string` | `'Clear search'` | Accessible label applied via `aria-label` on the clear button. |
| `debounceMs` | `input()` | `number` | `250` | Delay in milliseconds before emitting `searchChange` after typing. Values `<= 0` are clamped to `0` and emit synchronously. |
| `loading` | `input()` | `boolean` | `false` | Displays a spinning status indicator (`role="status"`, `aria-label="Searching"`) in the trailing slot. |
| `disabled` | `input()` | `boolean` | `false` | Disables the native input, applies `.co-search--disabled` (`opacity: 0.55; pointer-events: none`), and suppresses `focusKey`. |
| `shortcutHint` | `input()` | `string` | `''` | Optional text rendered in a trailing neutral bordered monospace `CoBadge` (`size="sm"`, `shape="rounded"`) when not loading and `value()` is empty. |
| `focusKey` | `input()` | `string` | `''` | Optional keyboard key (for example `'/'`) that focuses the input when pressed globally outside `INPUT`, `TEXTAREA`, or `contentEditable` elements without `Ctrl`, `Meta`, or `Alt`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Per-instance accent color normalized via `normalizeCssColor()`, setting `--co-accent` and related managed color variables on the host element. |

> **Trailing slot precedence:** Only one trailing affordance renders at a time:
> 1. `loading()` spinner (when `true`)
> 2. Clear button (when `loading()` is `false` and `value()` is non-empty)
> 3. `shortcutHint()` badge (when `loading()` is `false`, `value()` is empty, and `shortcutHint()` is non-empty)

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `searchChange` | `string` | Emits the query after `debounceMs` milliseconds of inactivity (or immediately when `debounceMs <= 0`). Also emits `''` immediately when `clear()` is called. |
| `submitted` | `string` | Cancels any pending debounce timer and emits the current `value()` when the user presses `Enter`. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `focus` | `focus(): void` | Moves focus to the internal native `<input type="search">` element. |
| `clear` | `clear(): void` | Cancels any pending debounce timer, resets `value` to `''`, emits `searchChange` with `''`, and focuses the input. |

### DI Tokens & Provider Functions

None exported. Internally, `CoSearchInput` injects `PLATFORM_ID`, `DOCUMENT`, and `DestroyRef` to register and clean up the global `keydown` listener and debounce timer safely.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-search-radius` | `var(--co-radius-pill, 9999px)` | Border radius of the outer search container. |
| `--co-search-border` | `var(--co-border-subtle, #deded9)` | Default border color. |
| `--co-search-border-focus` | `var(--co-accent, #1652cc)` | Border and icon color on hover and `:focus-within`. |
| `--co-search-bg` | `var(--co-surface-layer-1, #ffffff)` | Container background color. |
| `--co-search-text` | `var(--co-text-primary, #1d1d1b)` | Typed text color. |
| `--co-search-placeholder` | `var(--co-text-helper, #61615c)` | Placeholder text and idle search icon color. |
| `--co-search-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family of the search container and input. |
| `--co-accent` | `#1652cc` | Focus ring glow (`color-mix` at `20%`), clear button hover tint (`14%`) and foreground, and spinner top border. |
| `--co-text-secondary` | `#4a4a46` | Default clear button icon color. |
| `--co-border-strong` | `#8a8a84` | Spinner track border color. |

---

## Examples

### 1. Quick Start — Debounced Search with Clear & Shortcut Hint

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-asset-toolbar',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-search-input
      [(value)]="draftQuery"
      placeholder="Search media assets…"
      ariaLabel="Search media assets"
      clearAriaLabel="Clear asset search"
      shortcutHint="/"
      focusKey="/"
      [debounceMs]="300"
      (searchChange)="appliedQuery.set($event)"
      (submitted)="onImmediateSubmit($event)"
    />
    <p>Active query: {{ appliedQuery() || 'All assets' }}</p>
  `,
})
export class AssetToolbarComponent {
  readonly draftQuery = signal('');
  readonly appliedQuery = signal('');

  onImmediateSubmit(query: string): void {
    // Enter cancels any pending debounce timer and runs right away.
    this.appliedQuery.set(query.trim());
  }
}
```

### 2. Async Fetching with Loading State, Error Handling, and `Temporal` Metadata

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

interface AuditRecord {
  readonly id: string;
  readonly summary: string;
  readonly recordedAt: Temporal.Instant;
}

@Component({
  selector: 'app-audit-search',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-search-input
      placeholder="Filter audit events…"
      [loading]="isSearching()"
      [debounceMs]="250"
      (searchChange)="runSearch($event)"
      (submitted)="runSearch($event)"
    />

    @if (errorMessage()) {
      <p role="alert">{{ errorMessage() }}</p>
    } @else if (lastUpdatedAt()) {
      <small>Updated at {{ lastUpdatedAt()!.toString() }} ({{ results().length }} matches)</small>
    }
  `,
})
export class AuditSearchComponent {
  readonly isSearching = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly lastUpdatedAt = signal<Temporal.Instant | null>(null);
  readonly results = signal<readonly AuditRecord[]>([]);

  async runSearch(query: string): Promise<void> {
    this.isSearching.set(true);
    this.errorMessage.set(null);

    try {
      const response = await fetch(`/api/audit?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error(`Search failed with HTTP ${response.status}`);
      }
      const rows = (await response.json()) as Array<{ id: string; summary: string; recordedAt: string }>;
      this.results.set(
        rows.map((row) => ({
          id: row.id,
          summary: row.summary,
          recordedAt: Temporal.Instant.from(row.recordedAt),
        })),
      );
      this.lastUpdatedAt.set(Temporal.Now.instant());
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Unable to complete search.');
      this.results.set([]);
    } finally {
      this.isSearching.set(false);
    }
  }
}
```

### 3. Programmatic Control via `viewChild` & Zero-Debounce Client Filtering

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoButton, CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-command-filter',
  standalone: true,
  imports: [CoSearchInput, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toolbar">
      <co-search-input
        #searchBox
        [(value)]="filterText"
        placeholder="Filter presets instantly…"
        [debounceMs]="0"
      />
      <co-button variant="outline" size="sm" (clicked)="resetAndFocus()">Reset</co-button>
    </div>

    <ul>
      @for (preset of filteredPresets(); track preset) {
        <li>{{ preset }}</li>
      }
    </ul>
  `,
})
export class CommandFilterComponent {
  private readonly searchBox = viewChild.required<CoSearchInput>('searchBox');

  readonly filterText = signal('');
  private readonly presets = ['HLS Live', 'DASH Low-Latency', 'MP4 Archive', 'Audio Podcast'];

  readonly filteredPresets = computed(() => {
    const term = this.filterText().trim().toLowerCase();
    return term ? this.presets.filter((p) => p.toLowerCase().includes(term)) : this.presets;
  });

  resetAndFocus(): void {
    // clear() cancels timers, emits '', sets value to '', and restores focus.
    this.searchBox().clear();
  }
}
```

### 4. Custom `[color]` & Light/Dark CSS Token Theming

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-search',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .compact-square {
      --co-search-radius: 6px;
      --co-search-bg: var(--co-surface-layer-2, #f4f4f2);
      --co-search-border: transparent;
    }
    :host-context(.dark-theme) .compact-square {
      --co-search-bg: #1e2430;
      --co-search-text: #f1f5f9;
      --co-search-placeholder: #94a3b8;
    }
  `,
  template: `
    <!-- Per-instance accent color via CoColorDirective -->
    <co-search-input color="#0f766e" placeholder="Search clinical records…" shortcutHint="/" />

    <!-- Token-driven compact squared search bar -->
    <co-search-input
      class="compact-square"
      color="#7c3aed"
      placeholder="Search internal docs…"
    />
  `,
})
export class ThemedSearchComponent {}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR safety:** The global `keydown` listener for `focusKey` is only attached when `isPlatformBrowser(inject(PLATFORM_ID))` is `true`, and both the listener and pending debounce timer are removed via `DestroyRef.onDestroy`.
- **Zoneless readiness:** Uses `ChangeDetectionStrategy.OnPush` and Angular Signals (`model`, `input`, `output`, `viewChild`).
- **Keyboard behavior:** Pressing `Enter` cancels the pending debounce timer and emits `submitted`. The global `focusKey` ignores keystrokes inside `INPUT`, `TEXTAREA`, and `contentEditable` targets as well as chords with `Ctrl`, `Meta`, or `Alt`.
- **Accessibility:** Native `<input type="search">` has a configurable `ariaLabel`; the spinner exposes `role="status"` and `aria-label="Searching"`; the clear button exposes `clearAriaLabel`.
