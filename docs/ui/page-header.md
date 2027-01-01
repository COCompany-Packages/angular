> **Language:** **English** | [Español](./page-header.es.md) · [Package README](../../README.md)

# `CoPageHeader` (`co-page-header`)

```ts
import { CoPageHeader } from '@co-company/angular/components/ui';
import type { BreadcrumbItem } from '@co-company/angular';
```

## Overview

`CoPageHeader` renders a standardized, responsive page header containing an optional accessible breadcrumb navigation trail, a required `<h1>` page title, an optional subtitle, and a right-aligned projected action slot that wraps gracefully on narrow viewports.

Use `CoPageHeader` at the top of route views inside `CoAppShell` (or standalone layouts) to maintain consistent typography, spacing, breadcrumb hierarchy, and action alignment.

> **Change detection & zoneless note:** `CoPageHeader` uses Angular's default change detection strategy (not explicitly marked `OnPush` in `@Component`) with a Signal-based `input()` API. It is compatible with `OnPush` parents, zoneless apps, and SSR.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoPageHeader` | Class (`@Component`) | `@co-company/angular/components/ui` | Standalone page header component (`co-page-header`). |
| `BreadcrumbItem` | Interface | `@co-company/angular` | Breadcrumb entry type accepted by `[routes]`. |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-page-header` |
| Standalone | `true` |
| Change Detection | Default (Signal-based API) |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `RouterLink`, `CoIcon` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` *(required)* | — | Primary page title rendered inside `<h1 class="co-header-title">`. |
| `subtitle` | `string` | `''` | Optional descriptive line rendered inside `<p class="co-header-subtitle">` when non-empty. |
| `routes` | `readonly BreadcrumbItem[]` | `[]` | Breadcrumb trail entries. The `<nav class="co-breadcrumbs">` bar renders only when `routes().length > 0`. |
| `rootPath` | `string` | `'/'` | `routerLink` destination for the root breadcrumb and base prefix for resolving relative `crumb.path` values. |
| `rootLabel` | `string` | `'Home'` | Label text for the prepended root breadcrumb link. |
| `navAriaLabel` | `string` | `'Breadcrumb navigation'` | `aria-label` applied to `<nav class="co-breadcrumbs">`. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens for projected actions. Invalid values are ignored. |

### Outputs

`CoPageHeader` defines no outputs.

### Public Methods

`CoPageHeader` exposes no public methods. (`protected resolvePath(path: string): string` is used internally by the template: absolute paths starting with `'/'` are returned unchanged; relative paths are appended to `rootPath()` after stripping trailing slashes from `rootPath()`.)

### Projected Content Slots (`ng-content`)

| Selector | Container | Description |
| --- | --- | --- |
| *(default)* | `<div class="co-header-actions">` | Action buttons, filters, or badges aligned at the end of the header (`flex-wrap: wrap; gap: var(--co-space-2, 0.5rem)`). |

### `BreadcrumbItem` Interface

```ts
export interface BreadcrumbItem {
  readonly label: string;
  readonly path?: string;
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Visible breadcrumb text. Also used as the `@for` `track` key, so keep labels unique within a trail. |
| `path` | `string` | No | Optional route path. When provided, renders an `<a class="co-crumb-link">`; when omitted, renders `<span class="co-crumb-current" aria-current="page">`. |

### CSS Custom Properties Consumed

`CoPageHeader` does not define component-specific `--co-page-header-*` tokens; it consumes the following global runtime tokens from `styles/tokens.css`:

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Used For |
| --- | --- | --- | --- |
| `--co-space-1` | `0.25rem` | `0.25rem` | Vertical gap between breadcrumbs, title, and subtitle. |
| `--co-space-2` | `0.5rem` | `0.5rem` | Gap between projected items in `.co-header-actions`. |
| `--co-space-4` | `1rem` | `1rem` | Gap between header main block and action block. |
| `--co-space-5` | `1.5rem` | `1.5rem` | Bottom margin below the header. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Breadcrumb container text and `chevron_right` separator color. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Breadcrumb link color and subtitle text color. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Current breadcrumb label and `<h1>` title color. |

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Title, Subtitle, Breadcrumbs & Action Buttons

```ts
import { Component } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import { CoButton, CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-streams-page',
  standalone: true,
  imports: [CoPageHeader, CoButton],
  template: `
    <co-page-header
      name="Live Streams"
      subtitle="Monitor ingest endpoints and active broadcast health."
      [routes]="breadcrumbs"
      rootPath="/dashboard"
      rootLabel="Dashboard"
    >
      <co-button variant="outline" icon="refresh">Refresh</co-button>
      <co-button variant="solid" icon="add">New stream</co-button>
    </co-page-header>
  `,
})
export class StreamsPageComponent {
  readonly breadcrumbs: readonly BreadcrumbItem[] = [
    // Relative path resolves to /dashboard/broadcasts
    { label: 'Broadcasts', path: 'broadcasts' },
    // Absolute path is used as-is
    { label: 'Production', path: '/dashboard/broadcasts/prod' },
    // No path -> renders aria-current="page"
    { label: 'Live Streams' },
  ];
}
```

### 2. Minimal Header Without Breadcrumbs

When `[routes]` is empty (default), the breadcrumb `<nav>` is omitted completely.

```ts
import { Component } from '@angular/core';
import { CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [CoPageHeader],
  template: `
    <co-page-header
      name="System Overview"
      [subtitle]="'Snapshot taken ' + snapshotDate"
    />
  `,
})
export class OverviewPageComponent {
  readonly snapshotDate = Temporal.Now.plainDateISO().toString();
}
```

### 3. Localized Breadcrumb Accessibility & `[color]` Accent Override

```ts
import { Component } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import { CoButton, CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-billing-header',
  standalone: true,
  imports: [CoPageHeader, CoButton],
  template: `
    <!-- [color] tints projected action controls via CoColorDirective -->
    <co-page-header
      color="#7c3aed"
      name="Invoices"
      subtitle="Review monthly billing statements."
      [routes]="routes"
      rootPath="/"
      rootLabel="Home"
      navAriaLabel="Billing breadcrumb navigation"
    >
      <co-button variant="solid" icon="download">Export PDF</co-button>
    </co-page-header>
  `,
})
export class BillingHeaderComponent {
  readonly routes: readonly BreadcrumbItem[] = [
    { label: 'Account', path: '/account' },
    { label: 'Invoices' },
  ];
}
```

### 4. Composing `CoPageHeader` with `CoCard` and `CoStatePanel`

```ts
import { Component, signal } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import {
  CoButton,
  CoCard,
  CoPageHeader,
  CoStatePanel,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-schedules-page',
  standalone: true,
  imports: [CoPageHeader, CoCard, CoStatePanel, CoButton],
  template: `
    <co-page-header
      name="Schedules"
      [routes]="routes"
      subtitle="Automated broadcast jobs"
    >
      <co-button variant="solid" icon="add" (clicked)="createSchedule()">
        Create schedule
      </co-button>
    </co-page-header>

    @if (items().length === 0) {
      <co-state-panel
        mode="empty"
        title="No schedules configured"
        description="Add your first automation job to start recording."
        actionLabel="Create schedule"
        (action)="createSchedule()"
      />
    } @else {
      <co-card>
        <p>{{ items().length }} active schedule(s) loaded.</p>
      </co-card>
    }
  `,
})
export class SchedulesPageComponent {
  readonly routes: readonly BreadcrumbItem[] = [{ label: 'Schedules' }];
  readonly items = signal<string[]>([]);

  createSchedule(): void {
    const start = Temporal.Now.zonedDateTimeISO().toString({ smallestUnit: 'minute' });
    this.items.update((list) => [...list, `Job created at ${start}`]);
  }
}
```
