> **Language:** **English** | [Español](./state-panel.es.md) · [Package README](../../README.md)

# `CoStatePanel` (`co-state-panel`)

```ts
import { CoStatePanel } from '@co-company/angular/components/ui';
import type { StatePanelMode } from '@co-company/angular';
```

## Overview

`CoStatePanel` displays centered, accessible feedback blocks for the three core asynchronous view states: **`'loading'`**, **`'empty'`**, and **`'error'`**.

- **`loading`**: Renders a `32px` Material progress spinner (`<mat-spinner [diameter]="32" />`) with a status message and optional description inside `role="status"`.
- **`empty`**: Renders a muted icon (defaults to `'inbox'`), heading, optional description, and an optional solid `<co-button>` CTA that emits `(action)`.
- **`error`**: Renders an error-colored icon (defaults to `'error_outline'`), heading, optional description, and an optional outline `<co-button>` CTA that emits `(action)` inside `role="alert"`.

> **Native tooltip suppression:** The host sets `[attr.title]="null"` so passing `[title]="..."` as an Angular input never triggers an unintended browser hover tooltip on the outer `<co-state-panel>` element.

> **Change detection & zoneless note:** `CoStatePanel` uses Angular's default change detection strategy (not explicitly marked `OnPush` in `@Component`) with a Signal-based `input()` / `output()` API. It is compatible with `OnPush` parents, zoneless apps, and SSR.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoStatePanel` | Class (`@Component`) | `@co-company/angular/components/ui` | Standalone state feedback panel (`co-state-panel`). |
| `StatePanelMode` | Type | `@co-company/angular` | `'loading' \| 'empty' \| 'error'`. |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-state-panel` |
| Standalone | `true` |
| Change Detection | Default (Signal-based API) |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Host Bindings | `'[attr.title]': 'null'` |
| Template Imports | `MatProgressSpinnerModule`, `CoButton`, `CoIcon` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `StatePanelMode` *(required)* | — | Visual and ARIA state: `'loading'`, `'empty'`, or `'error'`. |
| `title` | `string` | `''` | Custom heading text. When empty, falls back to `loadingLabel()`, `emptyLabel()`, or `errorLabel()` based on `mode()`. |
| `description` | `string` | `''` | Optional secondary paragraph (max width `44ch`). |
| `icon` | `MaterialIcon \| null` | `null` | Icon override for `'empty'` (default `'inbox'`) and `'error'` (default `'error_outline'`). Ignored in `'loading'` mode. |
| `actionLabel` | `string` | `''` | Button label shown in `'empty'` (`variant="solid"`) and `'error'` (`variant="outline"`). Ignored in `'loading'` mode. |
| `loadingLabel` | `string` | `'Loading data…'` | Fallback title when `mode === 'loading'` and `title` is empty. |
| `emptyLabel` | `string` | `'No items available'` | Fallback title when `mode === 'empty'` and `title` is empty. |
| `errorLabel` | `string` | `'Unable to load data'` | Fallback title when `mode === 'error'` and `title` is empty. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens (affects spinner and CTA button while preserving semantic `--co-status-error` for error icons). |

### Outputs

| Output | Payload | Description |
| --- | --- | --- |
| `action` | `void` | Emitted when the user clicks the CTA button in `'empty'` or `'error'` mode. |

### Public Methods

`CoStatePanel` exposes no public methods.

### Projected Content Slots (`ng-content`)

None. All content is configured via inputs.

### Mode Behavior Matrix

| `mode` | ARIA `role` | `aria-live` | Visual Indicator | Title Element | Action Button Variant |
| --- | --- | --- | --- | --- | --- |
| `'loading'` | `'status'` | `'polite'` | `<mat-spinner [diameter]="32" />` | `<p>` | Not rendered |
| `'empty'` | `'status'` | `'polite'` | `<co-icon [icon]="icon() \|\| 'inbox'" size="2.25rem" />` | `<h3>` | `solid` (`<co-button>`) |
| `'error'` | `'alert'` | `'polite'` | `<co-icon [icon]="icon() \|\| 'error_outline'" size="2.25rem" />` | `<h3>` | `outline` (`<co-button>`) |

### CSS Custom Properties Consumed

`CoStatePanel` does not define component-specific `--co-state-panel-*` tokens; it consumes these global runtime tokens from `styles/tokens.css`:

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Used For |
| --- | --- | --- | --- |
| `--co-space-3` | `0.75rem` | `0.75rem` | Vertical gap between icon/spinner, title, description, and button. |
| `--co-space-5` | `1.5rem` | `1.5rem` | Horizontal padding inside `.co-state-panel`. |
| `--co-space-7` | `2.5rem` | `2.5rem` | Vertical padding inside `.co-state-panel`. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Panel background color. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Panel 1px border color. |
| `--co-radius-md` | `6px` | `8px` | Panel corner radius. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Title text color. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Description text color. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Default icon color in `'empty'` mode. |
| `--co-status-error` | `light-dark(#c91d26, #ff8389)` | `#dc2626` | Icon color in `'error'` mode. |

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Switching Between `loading`, `empty`, and `error`

```ts
import { Component, signal } from '@angular/core';
import type { StatePanelMode } from '@co-company/angular';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-records-view',
  standalone: true,
  imports: [CoStatePanel],
  template: `
    @if (state() !== 'ready') {
      <co-state-panel
        [mode]="panelMode()"
        [description]="description()"
        [actionLabel]="state() === 'error' ? 'Retry' : state() === 'empty' ? 'Create record' : ''"
        (action)="handleAction()"
      />
    } @else {
      <p>Loaded {{ records().length }} records at {{ loadedAt() }}.</p>
    }
  `,
})
export class RecordsViewComponent {
  readonly state = signal<'loading' | 'empty' | 'error' | 'ready'>('loading');
  readonly records = signal<string[]>([]);
  readonly loadedAt = signal(Temporal.Now.instant().toString());

  panelMode(): StatePanelMode {
    const current = this.state();
    return current === 'ready' ? 'empty' : current;
  }

  description(): string {
    switch (this.state()) {
      case 'loading':
        return 'Fetching latest records from the API…';
      case 'empty':
        return 'No records matched your current filters.';
      case 'error':
        return 'The request timed out. Please try again.';
      default:
        return '';
    }
  }

  handleAction(): void {
    this.loadedAt.set(Temporal.Now.instant().toString());
    this.records.set(['rec_101', 'rec_102']);
    this.state.set('ready');
  }
}
```

### 2. Custom Icon, Localized Default Labels & Error Recovery

```ts
import { Component, signal } from '@angular/core';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [CoStatePanel],
  template: `
    <co-state-panel
      mode="empty"
      icon="search"
      title="No matching streams"
      description="Try clearing filters or searching with a different keyword."
      emptyLabel="Nothing found"
      actionLabel="Clear filters"
      (action)="resetFilters()"
    />
  `,
})
export class SearchResultsComponent {
  readonly lastReset = signal<string | null>(null);

  resetFilters(): void {
    this.lastReset.set(Temporal.Now.plainDateISO().toString());
  }
}
```

### 3. Error State with Custom `[color]` Accent & Dark/Light Surface Tokens

Even when `[color]` overrides the accent color on the retry button, the `'error'` icon preserves `--co-status-error` for accessible semantic clarity.

```ts
import { Component } from '@angular/core';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-sync-error',
  standalone: true,
  imports: [CoStatePanel],
  styles: `
    .error-frame {
      --co-surface-layer-1: light-dark(#fff7ed, #2a1d17);
      --co-border-subtle: light-dark(#fed7aa, #5c3a21);
      --co-radius-md: 12px;
    }
  `,
  template: `
    <co-state-panel
      class="error-frame"
      mode="error"
      color="#c2410c"
      icon="warning"
      title="Sync interrupted"
      description="Failed to sync workspace state on 2026-12-31. Reconnect to retry."
      actionLabel="Reconnect"
      (action)="reconnect()"
    />
  `,
})
export class SyncErrorComponent {
  reconnect(): void {
    const attemptAt = Temporal.Now.instant().toString();
    void attemptAt;
  }
}
```
