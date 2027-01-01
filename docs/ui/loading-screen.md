> **Language:** **English** | [Español](./loading-screen.es.md) · [Package README](../../README.md)

# `CoLoadingScreen`

```ts
import { CoLoadingScreen } from '@co-company/angular/components/ui';
```

`CoLoadingScreen` (`<co-loading-screen>`) renders a full-viewport loading overlay (`position: fixed; inset: 0; z-index: 9998`) containing a centered Angular Material circular progress spinner and an optional status label.

**When to use it**

- Application bootstrap or session hydration before initial routes are ready.
- Blocking full-screen transitions where user interaction should pause until a critical operation settles (e.g., workspace switching or initial permission resolution).
- Use `CoStatePanel` with `mode="loading"` instead when you only need an inline loading placeholder inside a card or page section.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-loading-screen` |
| Standalone | Yes (`standalone: true`) |
| Change Detection | Default (does not explicitly set `ChangeDetectionStrategy.OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `MatProgressSpinnerModule` |
| Accessibility | `<div class="co-loading-overlay" role="status" aria-live="polite">` |
| Overlay Positioning | `position: fixed; inset: 0; z-index: 9998;` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Loading…'` | Status text rendered below the spinner. When set to `''` (empty string), the `<p>` element is omitted from the DOM. |
| `diameter` | `number` | `40` | Diameter (in pixels) forwarded to Angular Material's `<mat-spinner [diameter]>`. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Validates `hex`, `rgb`, `rgba`, `hsl`, `hsla`, or `oklch` values and applies scoped `--co-*` and `--mat-sys-primary` custom properties on the host element. |

### Outputs

None.

### Content Projection (`ng-content`)

None.

### Public Methods & Properties

None.

### DI Tokens & Provider Functions

`CoLoadingScreen` does not define or inject component-specific DI tokens. Global theme tokens are configured via CSS custom properties (`@co-company/angular/styles/tokens.css`).

### CSS Custom Properties (`--co-*`)

| Property | Fallback | Purpose |
| --- | --- | --- |
| `--co-space-4` | `1rem` | Vertical gap between the spinner and the label. |
| `--co-bg` | `#f8f9fa` | Full-viewport overlay background color (switches automatically in dark mode via `light-dark()` in `tokens.css`). |
| `--co-text-secondary` | `#4a525a` | Text color of `.co-loading-label`. |

When `[color]` is supplied, `CoColorDirective` sets local color variables including `--co-accent`, `--co-color-primary`, and `--mat-sys-primary` on the `<co-loading-screen>` host element so the Material spinner reflects the requested accent color without mutating global theme tokens. Error tokens (`--co-status-error`, `--mat-sys-error`) are intentionally excluded.

> **Tip:** `@co-company/angular/styles/tokens.css` protects `.mdc-circular-progress svg` from global `svg { max-width: 100% }` resets. Ensure `tokens.css` is imported in your global stylesheet.

---

## Examples

### 1. Quick Start (Conditional Bootstrap Overlay)

```ts
import { Component, signal } from '@angular/core';
import { CoLoadingScreen } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CoLoadingScreen],
  template: `
    @if (isInitializing()) {
      <co-loading-screen />
    } @else {
      <main>Application ready</main>
    }
  `,
})
export class AppComponent {
  readonly isInitializing = signal(true);
}
```

### 2. Custom Label, Spinner Diameter, and Spinner-Only Mode

```html
<!-- Larger spinner with a contextual message -->
<co-loading-screen
  label="Restoring workspace session…"
  [diameter]="56"
/>

<!-- Spinner-only overlay (empty label omits the <p> element) -->
<co-loading-screen label="" [diameter]="36" />
```

### 3. Light/Dark Theming, Custom `[color]`, and Elapsed Tracking with `Temporal`

```ts
import { Component, computed, signal } from '@angular/core';
import { CoLoadingScreen } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-workspace-gate',
  standalone: true,
  imports: [CoLoadingScreen],
  styles: `
    .brand-overlay {
      --co-bg: color-mix(in srgb, var(--co-surface-layer-1) 92%, transparent);
      --co-text-secondary: var(--co-text-primary);
    }
  `,
  template: `
    @if (isSyncing()) {
      <co-loading-screen
        class="brand-overlay"
        color="#0f766e"
        [label]="statusLabel()"
        [diameter]="48"
      />
    }
  `,
})
export class WorkspaceGateComponent {
  readonly isSyncing = signal(true);
  private readonly startedAt = signal<Temporal.Instant>(Temporal.Now.instant());

  readonly statusLabel = computed(() => {
    const start = this.startedAt();
    return `Synchronizing workspace (started ${start.toString({ smallestUnit: 'second' })})…`;
  });

  finishSync(): void {
    this.isSyncing.set(false);
  }
}
```

### 4. SSR, Hydration, and Zoneless Notes

- **Server-Side Rendering (SSR):** If `isInitializing()` starts as `true` on the server, the fixed overlay will be rendered in the initial HTML at `z-index: 9998`, covering page content until client hydration sets the signal to `false`. For SEO-sensitive public pages, prefer inline `CoSkeleton` or `CoStatePanel` placeholders instead of blocking the entire viewport.
- **Zoneless Compatibility:** `label` and `diameter` are Angular signal inputs, so updates through signals trigger view refreshes cleanly without relying on Zone.js.
- **Accessibility:** Because the overlay uses `role="status"` and `aria-live="polite"`, keep `label` concise and informative (or change it sparingly) to avoid noisy screen-reader announcements. Note that `CoLoadingScreen` does not trap focus or apply `inert` to background DOM nodes; manage focus or hide underlying content with `@if` when blocking user input.
