> **Language:** **English** | [Español](./skeleton.es.md) · [Package README](../../README.md)

# `CoSkeleton` (`co-skeleton`)

```ts
import { CoSkeleton, type CoSkeletonVariant } from '@co-company/angular/components/ui';
```

## Overview

`CoSkeleton` is a standalone, `OnPush`, zero-CLS animated loading placeholder component supporting text line stacks, circles, rectangles, card shells, and table rows. It is parameterized with CSS custom properties and respects `prefers-reduced-motion: reduce`.

### When to use it

- Preserving layout geometry while fetching asynchronous data so content does not jump (zero Cumulative Layout Shift).
- Rendering placeholder avatars (`circle`), thumbnails/charts (`rect`), profile/feed cards (`card`), data table rows (`table-row`), or paragraphs (`text`).
- Use `CoStatePanel` (`mode="loading"`) or `CoLoadingScreen` instead when a centered spinner with a status message better matches the view.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-skeleton` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | None |
| Projected `ng-content` Slots | None |
| Root ARIA Semantics | `role="status"`, `[attr.aria-label]="ariaLabel()"`, `aria-busy="true"` |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoSkeletonVariant` | `type` | `'text' \| 'circle' \| 'rect' \| 'card' \| 'table-row'` |
| `CoSkeleton` | `class` | Standalone animated skeleton placeholder component. |

### Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoSkeletonVariant` | `'text'` | Layout preset to render. Any unrecognized value falls through to `@default` (`'text'`). |
| `lines` | `input()` | `number` | `3` | Number of text bars (`variant="text"`) or rows (`variant="table-row"`). Clamped to the range `[1, 20]`. |
| `width` | `input()` | `string \| null` | `null` | Explicit CSS width. Used by `'circle'` (default `'40px'`), `'rect'` (default `'100%'`), and the `'text'` container (default `'100%'`). Ignored by `'card'` and `'table-row'`. |
| `height` | `input()` | `string \| null` | `null` | Explicit CSS height. Used by `'circle'` (default `width() \|\| '40px'`), `'rect'` (default `'120px'`), and individual `'text'` lines (CSS default `12px`). Ignored by `'card'` and `'table-row'`. |
| `animated` | `input()` | `boolean` | `true` | Enables the horizontal shimmer gradient animation (`co-sk-shimmer`, `1.4s ease-in-out infinite`). |
| `ariaLabel` | `input()` | `string` | `'Loading content'` | Accessible status announcement text bound to `aria-label`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Attaches `CoColorDirective` managed `--co-*` color variables onto the host element. |

### Outputs

None.

### Public Methods

None.

### Variant Geometry Summary

| Variant | Rendered Structure | Dimensions & Notes |
| --- | --- | --- |
| `'text'` (default) | Stacked `.co-sk-line` bars | Container width `width() \|\| '100%'`, bar height `height()` or CSS `12px`. When `lines() > 1`, the final bar is `68%` wide. |
| `'circle'` | Single circular block (`border-radius: 999px`) | `width() \|\| '40px'` × `height() \|\| width() \|\| '40px'`. |
| `'rect'` | Single rectangular block | `width() \|\| '100%'` × `height() \|\| '120px'`. |
| `'card'` | Bordered card shell | `38px × 38px` circle avatar, 2 title lines (`55%` and `35%`, second `9px` tall), `84px` body block, and `82%` footer line. |
| `'table-row'` | Stacked bordered rows (`lines()` count, clamped `1..20`) | Each row renders 4 line blocks at widths `24%`, `28%`, `18%`, and `14%`. |

### DI Tokens & Provider Functions

None.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-skeleton-radius` | `var(--co-radius-sm, 4px)` | Border radius of text, rectangle, and inner card/row blocks (circles stay `999px`). |
| `--co-skeleton-base` | `var(--co-surface-layer-2, #ecece9)` | Static fill color and shimmer base stop. |
| `--co-skeleton-highlight` | `var(--co-surface-layer-3, #e2e2dd)` | Midpoint shimmer highlight color (`50%` stop). |
| `--co-space-4` | `1rem` | Padding of the `'card'` shell. |
| `--co-border-subtle` | `#deded9` | Border color of `'card'` and `'table-row'` containers. |
| `--co-radius-md` | `6px` | Outer border radius of `'card'`. |
| `--co-radius-sm` | `4px` | Outer border radius of `'table-row'` rows and block radius fallback. |
| `--co-surface-layer-1` | `#ffffff` | Background color of `'card'` and `'table-row'` containers. |

---

## Examples

### 1. Quick Start — Text Block & Avatar Placeholder

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-author-bio',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
        <co-skeleton variant="circle" width="48px" ariaLabel="Loading author avatar" />
        <co-skeleton variant="text" [lines]="3" ariaLabel="Loading author biography" />
      </div>
    } @else {
      <ng-content />
    }
  `,
})
export class AuthorBioComponent {
  readonly loading = input(true);
}
```

### 2. Async Data Table & Error Fallback with `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSkeleton, type CoSkeletonVariant } from '@co-company/angular/components/ui';

interface InvoiceRow {
  readonly id: string;
  readonly client: string;
  readonly issuedOn: Temporal.PlainDate;
  readonly totalUsd: number;
}

@Component({
  selector: 'app-invoices-panel',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <co-skeleton
        [variant]="skeletonMode()"
        [lines]="5"
        ariaLabel="Loading recent invoices"
      />
    } @else if (error()) {
      <p role="alert">{{ error() }}</p>
    } @else {
      @for (invoice of invoices(); track invoice.id) {
        <div class="invoice-row">
          <span>{{ invoice.id }}</span>
          <span>{{ invoice.client }}</span>
          <span>{{ invoice.issuedOn.toString() }}</span>
          <span>\${{ invoice.totalUsd.toFixed(2) }}</span>
        </div>
      }
    }
  `,
})
export class InvoicesPanelComponent {
  readonly skeletonMode = signal<CoSkeletonVariant>('table-row');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly invoices = signal<readonly InvoiceRow[]>([]);

  async loadInvoices(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await fetch('/api/invoices');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as Array<{
        id: string;
        client: string;
        issuedOn: string;
        totalUsd: number;
      }>;
      this.invoices.set(
        data.map((item) => ({
          id: item.id,
          client: item.client,
          issuedOn: Temporal.PlainDate.from(item.issuedOn),
          totalUsd: item.totalUsd,
        })),
      );
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load invoices.');
    } finally {
      this.loading.set(false);
    }
  }
}
```

### 3. Responsive Card Grid Composition & Static (Non-Animated) Mode

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dashboard-skeleton-grid',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }
  `,
  template: `
    <div class="grid">
      <co-skeleton variant="card" [animated]="animate()" ariaLabel="Loading summary card 1" />
      <co-skeleton variant="card" [animated]="animate()" ariaLabel="Loading summary card 2" />
      <co-skeleton variant="rect" height="196px" [animated]="animate()" ariaLabel="Loading chart" />
    </div>
  `,
})
export class DashboardSkeletonGridComponent {
  readonly animate = input(true);
}
```

### 4. Light / Dark Custom Token Theming

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-skeleton',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .brand-skeleton {
      --co-skeleton-base: #e2e8f0;
      --co-skeleton-highlight: #f1f5f9;
      --co-skeleton-radius: 10px;
    }
    :host-context(.dark-theme) .brand-skeleton {
      --co-skeleton-base: #1e293b;
      --co-skeleton-highlight: #334155;
      --co-surface-layer-1: #0f172a;
      --co-border-subtle: #334155;
    }
  `,
  template: `
    <co-skeleton class="brand-skeleton" variant="card" />
    <co-skeleton class="brand-skeleton" variant="text" [lines]="2" height="16px" />
  `,
})
export class ThemedSkeletonComponent {}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR safety:** Pure HTML/CSS placeholder with no browser-only APIs (`window`, `document`, `ResizeObserver`, or timers), so it renders identically during server-side rendering and hydration.
- **Zoneless readiness:** Fully Signal-driven (`input`, `computed`) with `ChangeDetectionStrategy.OnPush`.
- **Reduced motion:** Automatically disables the shimmer keyframe under `@media (prefers-reduced-motion: reduce)`. You can also pass `[animated]="false"` explicitly.
- **Screen readers:** The root element carries `role="status"`, `aria-busy="true"`, and a descriptive `ariaLabel`. Customize `ariaLabel` when rendering multiple independent skeletons on the same page.
