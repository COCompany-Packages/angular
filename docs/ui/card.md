> **Language:** **English** | [Español](./card.es.md) · [Package README](../../README.md)

# `CoCard` (`co-card`)

```ts
import { CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';
```

## Overview

`CoCard` is a standalone surface container built on Angular Material's `MatCardModule` with C. O. Company runtime theming (`--co-card-*`), optional elevation, edge-to-edge (`flush`) content mode, and conditional header/footer projection.

Use `CoCard` whenever you need to group related content, metrics, settings panels, forms, or edge-to-edge media previews with consistent borders, radii, spacing, and light/dark contrast.

> **Important slot requirement:** `CoCard` detects header and footer slots via `contentChild(CoCardHeader)` and `contentChild(CoCardFooter)`. You **must** import `CoCardHeader` and/or `CoCardFooter` from `@co-company/angular/directives` in the consuming component's `imports` array; otherwise the `<mat-card-header>` and `<mat-card-footer>` wrappers will not render.

> **Change detection & zoneless note:** `CoCard` uses Angular's default change detection strategy (not explicitly marked `OnPush` in the `@Component` decorator) and relies purely on Signal APIs (`input()`, `contentChild()`). It is safe for SSR, `OnPush` parents, and zoneless apps.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoCard` | Class (`@Component`) | `@co-company/angular/components/ui` | Standalone card container (`co-card`). |
| `CoCardHeader` | Class (`@Directive`) | `@co-company/angular/directives` | Marker directive (`[coCardHeader]`) enabling the card header slot. |
| `CoCardFooter` | Class (`@Directive`) | `@co-company/angular/directives` | Marker directive (`[coCardFooter]`) enabling the card footer slot. |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-card` |
| Standalone | `true` |
| Change Detection | Default (Signal-based API) |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `MatCardModule` |
| Host Display | `display: block; width: 100%; min-width: 0;` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `elevated` | `boolean` | `false` | Switches `mat-card` `[appearance]` from `'outlined'` to `'raised'` and applies `.co-card--elevated` (`--co-card-shadow` falling back to `--co-shadow-sm`). |
| `flush` | `boolean` | `false` | Removes internal padding from `.co-card-content`, switches content to `display: flex; flex-direction: column;`, and applies `overflow: hidden` so composite cards (e.g., `CoMediaCard`) can render edge-to-edge media. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens for child components inside the card. Invalid values are ignored. |

### Outputs

`CoCard` defines no outputs.

### Public Methods

`CoCard` exposes no public methods.

### Projected Content Slots (`ng-content`)

| Selector | Required Directive Import | Wrapper Element | Rendering Condition |
| --- | --- | --- | --- |
| `[coCardHeader]` | `CoCardHeader` (`@co-company/angular/directives`) | `<mat-card-header class="co-card-header">` | Rendered only when `contentChild(CoCardHeader)` finds a match. |
| *(default)* | None | `<mat-card-content class="co-card-content">` | Always rendered. |
| `[coCardFooter]` | `CoCardFooter` (`@co-company/angular/directives`) | `<mat-card-footer class="co-card-footer">` | Rendered only when `contentChild(CoCardFooter)` finds a match. |

### CSS Custom Properties (`--co-card-*`)

Values shown reflect `styles/tokens.css` (loaded via `@import '@co-company/angular/styles/tokens.css'`). Inline component fallbacks apply when `tokens.css` is not imported.

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-card-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Card background color. |
| `--co-card-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Outer border color and header/footer divider color. |
| `--co-card-radius` | `var(--co-radius-md)` | `var(--co-radius-md, 8px)` | Outer corner radius (`6px` in `tokens.css`). Header and footer inner radii automatically compute `max(0px, calc(var(--co-card-radius) - 1px))`. |
| `--co-card-shadow` | `none` | `none` (outlined) / `var(--co-shadow-sm, 0 4px 16px rgba(0, 0, 0, 0.08))` (elevated) | Box shadow applied to `.co-card` (and `.co-card--elevated`). |
| `--co-card-text` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Default foreground text color inside the card. |
| `--co-card-padding` | `var(--co-space-5)` | `var(--co-space-5, 1.5rem)` | Padding inside `.co-card-content` (overridden to `0` when `[flush]="true"`). |
| `--co-card-header-padding` | `var(--co-space-4) var(--co-space-5)` | `var(--co-space-4, 1rem) var(--co-space-5, 1.5rem)` | Padding inside `.co-card-header`. |
| `--co-card-footer-bg` | `var(--co-surface-layer-2)` | `var(--co-surface-layer-2, #f1f3f5)` | Background color for `.co-card-footer`. |

> Note: `.co-card-footer` padding uses `var(--co-space-3, 0.75rem) var(--co-space-5, 1.5rem)` directly (there is no `--co-card-footer-padding` token).

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Card with Header, Content & Footer

```ts
import { Component } from '@angular/core';
import { CoButton, CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-release-summary-card',
  standalone: true,
  imports: [CoCard, CoCardHeader, CoCardFooter, CoButton],
  template: `
    <co-card [elevated]="true">
      <div coCardHeader>
        <strong>Release v1.6.0</strong>
      </div>

      <p>Published on {{ releaseDate }}. All integration checks passed.</p>

      <div coCardFooter>
        <co-button variant="outline" size="sm">View changelog</co-button>
      </div>
    </co-card>
  `,
})
export class ReleaseSummaryCardComponent {
  // Always use TC39 Temporal rather than legacy Date
  readonly releaseDate = Temporal.PlainDate.from('2026-12-31').toString();
}
```

### 2. Edge-to-Edge (`flush`) Card for Media Content

```ts
import { Component } from '@angular/core';
import { CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter } from '@co-company/angular/directives';

@Component({
  selector: 'app-preview-card',
  standalone: true,
  imports: [CoCard, CoCardFooter],
  template: `
    <!-- flush removes content padding and clips overflow to the card radius -->
    <co-card [flush]="true" [elevated]="true">
      <img
        src="/assets/studio-banner.webp"
        alt="Live studio control room"
        style="display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover;"
      />
      <div coCardFooter>
        <small>Last captured: {{ capturedAt }}</small>
      </div>
    </co-card>
  `,
})
export class PreviewCardComponent {
  readonly capturedAt = Temporal.Now.zonedDateTimeISO()
    .toPlainTime()
    .toString({ smallestUnit: 'second' });
}
```

### 3. Light/Dark Custom Tokens & Per-Instance `[color]` Accent

```ts
import { Component } from '@angular/core';
import { CoButton, CoCard, CoProgressBar } from '@co-company/angular/components/ui';
import { CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-quota-card',
  standalone: true,
  imports: [CoCard, CoCardHeader, CoProgressBar, CoButton],
  styles: `
    .quota-card {
      --co-card-bg: light-dark(#fefce8, #272214);
      --co-card-border: light-dark(#fde68a, #5c4b1f);
      --co-card-radius: 12px;
      --co-card-padding: 1.25rem;
      --co-card-header-padding: 0.875rem 1.25rem;
      --co-card-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
    }
  `,
  template: `
    <!-- [color] propagates local accent tokens to nested CoProgressBar and CoButton -->
    <co-card class="quota-card" color="#b45309">
      <div coCardHeader>Storage Quota</div>
      <co-progress-bar [value]="74" [showValue]="true" ariaLabel="Storage used" />
      <p>74 GB of 100 GB allocated.</p>
      <co-button variant="solid" size="sm">Upgrade plan</co-button>
    </co-card>
  `,
})
export class QuotaCardComponent {}
```

### 4. Grid Composition Without Header/Footer Wrappers

When neither `CoCardHeader` nor `CoCardFooter` is projected, `CoCard` renders only `<mat-card-content>` cleanly with uniform height (`height: 100%`) so sibling cards in a CSS Grid align seamlessly.

```ts
import { Component } from '@angular/core';
import { CoCard } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-metrics-grid',
  standalone: true,
  imports: [CoCard],
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }
  `,
  template: `
    <div class="grid">
      <co-card>
        <h3>Active Nodes</h3>
        <p>18 online</p>
      </co-card>
      <co-card>
        <h3>Latency (p95)</h3>
        <p>42 ms</p>
      </co-card>
    </div>
  `,
})
export class MetricsGridComponent {}
```
