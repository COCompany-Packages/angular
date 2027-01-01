> **Language:** **English** | [Español](./brand-badge.es.md) · [Package README](../../README.md)

# `CoBrandBadge`

```ts
import { CoBrandBadge } from '@co-company/angular/components/ui';
import type { CoBrandLogoVariant } from '@co-company/angular';
```

`CoBrandBadge` (`<co-brand-badge>`) renders a flexible brand identity lockup combining an optional parent prefix, an image logo or projected custom SVG (with an automatic monogram initials fallback), an optional divider and wordmark, and an optional descriptive caption.

**When to use it**

- In sidebars (`CoAppShell` `[coShellBrand]`, `[coShellSidebarFooter]`, and `[coShellSidebarFooterCollapsed]` slots).
- In authentication screens, footers, or marketing headers requiring consistent light/dark monogram or lockup rendering.
- Because it reads `--co-brand-lockup-gap`, `--co-brand-divider-*`, and `--co-brand-text-*`, it collapses smoothly inside `CoAppShell` without extra JavaScript.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-brand-badge` |
| Standalone | Yes (`standalone: true`) |
| Change Detection | Default (does not explicitly set `ChangeDetectionStrategy.OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | None |
| Accessibility | `.co-lockup` carries `[attr.aria-label]="brandName()"`; includes a visually hidden `<span class="co-sr-only">{{ brandName() }}</span>`; fallback monogram SVG uses `aria-hidden="true" focusable="false"`. |

### Related Types

| Type | Source | Definition |
| --- | --- | --- |
| `CoBrandLogoVariant` | `@co-company/angular` | `'horizontal' \| 'lockup' \| 'isotype'` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `brandName` | `string` | `'Brand'` | Brand name used for the wordmark, `aria-label`, default image `alt`, and fallback initials calculation. |
| `logoUrl` | `string` | `''` | Primary logo URL. Used as a full lockup image when `variant="lockup"` and `isotypeUrl` is empty; otherwise falls back as the symbol URL. |
| `isotypeUrl` | `string` | `''` | Compact square symbol/isotype URL. Takes precedence over `logoUrl` when rendering the symbol in `'isotype'` or `'horizontal'` modes. |
| `logoAlt` | `string` | `''` | Custom `alt` attribute for rendered `<img>` elements. Falls back to `brandName()` when empty/whitespace. |
| `useCustomSlot` | `boolean` | `false` | Suppresses the default initials `<svg>` monogram when projecting custom markup via `[coBrandLogo]`. |
| `prefix` | `string` | `''` | Optional small label rendered above the lockup (e.g., `"A product by"`). |
| `variant` | `CoBrandLogoVariant` | `'horizontal'` | Controls layout: `'horizontal'` (symbol + vertical divider + wordmark), `'lockup'` (wide `logoUrl` image when no `isotypeUrl` is provided, otherwise symbol + wordmark without divider), or `'isotype'` (symbol only). |
| `showDescription` | `boolean` | `false` | Shows the `description` text below the lockup when `true` and `description` is non-empty. |
| `description` | `string` | `''` | Optional explanatory copy rendered beneath the lockup when `showDescription` is `true`. |
| `compact` | `boolean` | `false` | Reduces gaps, symbol height (`22px` vs `28px`), and wordmark font size (`0.82rem` vs `0.95rem`). |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Applies scoped `--co-*` variables to the host element. |

### Outputs

None.

### Content Projection (`ng-content`)

| Slot Selector | When Rendered | Notes |
| --- | --- | --- |
| `[coBrandLogo]` | Whenever `effectiveIsotypeUrl()` (`isotypeUrl().trim() \|\| logoUrl().trim()`) is empty and the template is not in the `'lockup'` image-only branch. | Pass `[useCustomSlot]="true"` to hide the built-in rounded-square initials SVG monogram. |

### Public Methods & Properties

None.

### Rendering & Fallback Rules

- **`brandInitials` computation:** Strips non-alphanumeric characters (preserving spaces), splits on whitespace:
  - 0 words → `'BR'`
  - 1 word → first 2 characters uppercased (e.g., `'Acme'` → `'AC'`)
  - 2+ words → first character of the first two words uppercased (e.g., `'Cloud Ops Studio'` → `'CO'`)
- **`variant === 'isotype'`:** Displays `<img>` if `effectiveIsotypeUrl()` is non-empty; otherwise projects `[coBrandLogo]` (and fallback monogram SVG unless `useCustomSlot` is `true`).
- **`variant === 'lockup'` with `logoUrl` and no `isotypeUrl`:** Displays `<img class="co-logo-img co-logo-img--lockup">` (max-width `192px`, height `28px`, or `22px` when `compact`).
- **All other cases (`'horizontal'`, or `'lockup'` with `isotypeUrl` or no `logoUrl`):** Displays the symbol (`<img>`, projected `[coBrandLogo]`, or fallback SVG), adds `.co-brand-divider` only when `variant === 'horizontal'`, and renders the wordmark text `{{ brandName() }}`.

### DI Tokens & Provider Functions

None.

### CSS Custom Properties (`--co-*`)

| Property | Fallback | Purpose |
| --- | --- | --- |
| `--co-brand-lockup-gap` | `0.55rem` | Gap between symbol, divider, and wordmark. Animated to `0px` by `CoAppShell` when collapsed. |
| `--co-brand-divider-width` | `1px` | Width of the vertical divider in `'horizontal'` mode. Animated to `0px` by `CoAppShell` when collapsed. |
| `--co-brand-divider-opacity` | `0.45` | Opacity of the divider. Animated to `0` by `CoAppShell` when collapsed. |
| `--co-brand-text-max-width` | `280px` | Max width of `.co-brand-wordmark`. Animated to `0px` by `CoAppShell` when collapsed. |
| `--co-brand-text-opacity` | `1` | Opacity of `.co-brand-wordmark`. Animated to `0` by `CoAppShell` when collapsed. |
| `--co-text-primary` | `currentColor` | Color for lockup, wordmark, monogram stroke, and monogram initials fill. |
| `--co-text-secondary` | `currentColor` | Base color on `.co-brand-badge`. |
| `--co-text-helper` | `#6b7280` | Color for `prefix` and `description` text. |
| `--co-border-strong` | `currentColor` | Background color of the vertical divider. |
| `--co-font-sans` | `system-ui, sans-serif` | Font family for wordmark and fallback SVG initials. |

---

## Examples

### 1. Quick Start (Automatic Initials Monogram)

```ts
import { Component } from '@angular/core';
import { CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-header-brand',
  standalone: true,
  imports: [CoBrandBadge],
  template: `<co-brand-badge brandName="Cloud Ops" />`,
})
export class HeaderBrandComponent {}
```

Renders a rounded-square monogram displaying `CO`, a subtle vertical divider, and the `Cloud Ops` wordmark.

### 2. Variants (`horizontal`, `lockup`, `isotype`), Prefix & Description

```html
<!-- Full horizontal identity with parent prefix and description -->
<co-brand-badge
  brandName="Northwind Media"
  prefix="Powered by"
  isotypeUrl="/assets/northwind-symbol.svg"
  logoAlt="Northwind Media symbol"
  variant="horizontal"
  [showDescription]="true"
  description="Real-time broadcast monitoring and analytics suite."
/>

<!-- Wide lockup image (omit isotypeUrl so logoUrl renders as full lockup) -->
<co-brand-badge
  brandName="Northwind Media"
  logoUrl="/assets/northwind-lockup.svg"
  variant="lockup"
/>

<!-- Compact isotype-only badge for tight headers or collapsed footers -->
<co-brand-badge
  brandName="Northwind Media"
  isotypeUrl="/assets/northwind-symbol.svg"
  variant="isotype"
  [compact]="true"
/>
```

### 3. Custom Projected SVG in `CoAppShell`

```ts
import { Component } from '@angular/core';
import { CoAppShell, CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-shell-demo',
  standalone: true,
  imports: [CoAppShell, CoBrandBadge],
  template: `
    <co-app-shell [navItems]="navItems" [collapsible]="true">
      <co-brand-badge
        coShellBrand
        brandName="Beacon Analytics"
        [useCustomSlot]="true"
      >
        <svg coBrandLogo width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <rect width="28" height="28" rx="6" fill="var(--co-accent)" />
          <circle cx="14" cy="14" r="6" fill="var(--co-accent-contrast)" />
        </svg>
      </co-brand-badge>

      <div coShellSidebarFooter>
        <co-brand-badge
          brandName="Beacon"
          [prefix]="'Edition ' + year"
          [compact]="true"
        />
      </div>

      <co-brand-badge
        coShellSidebarFooterCollapsed
        brandName="Beacon"
        variant="isotype"
        [compact]="true"
      />
    </co-app-shell>
  `,
})
export class ShellDemoComponent {
  readonly year = Temporal.Now.plainDateISO().year;
  readonly navItems = [{ label: 'Overview', route: '/overview', icon: 'home' }];
}
```

### 4. Custom `--co-brand-*` Tokens & Dark/Light Theming

```css
/* Narrow sidebar override without rebuilding */
.sidebar-brand {
  --co-brand-lockup-gap: 0.4rem;
  --co-brand-divider-opacity: 0.25;
  --co-brand-text-max-width: 180px;
}
```

```html
<co-brand-badge
  class="sidebar-brand"
  brandName="Apex Studio"
  color="#7c3aed"
/>
```

- **SSR & Zoneless:** `CoBrandBadge` uses only signal inputs and pure `computed()` signals with zero browser globals, making it fully SSR-safe and zoneless-ready.
- **Note on custom `[coBrandLogo]` size:** When projecting an inline `<svg>`, set explicit `width`/`height` (for example `28px`, or `22px` with `[compact]="true"`) so it aligns smoothly with the divider and wordmark.
