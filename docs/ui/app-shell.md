> **Language:** **English** | [Español](./app-shell.es.md) · [Package README](../../README.md)

# `CoAppShell` (`co-app-shell`)

```ts
import {
  CoAppShell,
  type AppShellHoverMode,
} from '@co-company/angular/components/ui';
import type { AppShellNavItem } from '@co-company/angular';
```

## Overview

`CoAppShell` is a full-viewport (`100vh` / `100dvh`) application layout shell combining a collapsible sidebar navigation tree, an optional sticky or scrolling topbar, a responsive mobile drawer (activated below `960px`), and a main content container.

Use `CoAppShell` as the root frame for authenticated dashboards, admin consoles, and multi-section web applications that need:
- Hierarchical sidebar navigation with non-clickable section headers, badges, fragments, query parameters, and nested collapsible groups.
- Desktop collapse controls (in either the sidebar header or topbar) with optional hover-to-expand (`overlay` or `push`).
- Automatic active-route matching and ancestor group expansion via Angular `Router` (`optional: true`).
- SSR-safe `sessionStorage` persistence for the last visited route, expanded groups, and collapsed state.
- Full runtime theming through `--co-shell-*` CSS custom properties and per-instance `[color]` override via `CoColorDirective`.

> **Change detection & zoneless note:** `CoAppShell` uses Angular's default change detection strategy (not explicitly marked `OnPush`), while exposing a fully Signal-based public API (`input()`, `output()`, `signal()`, `computed()`, `linkedSignal()`). It works seamlessly in `OnPush` parents, zoneless applications, and SSR environments (all `window.sessionStorage` access is guarded by `isPlatformBrowser(PLATFORM_ID)`).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoAppShell` | Class (`@Component`) | `@co-company/angular/components/ui` | Standalone application layout shell (`co-app-shell`). |
| `AppShellHoverMode` | Type | `@co-company/angular/components/ui` | `'overlay' \| 'push'` — controls whether hover expansion floats above or pushes main content. |
| `AppShellNavItem` | Interface | `@co-company/angular` | Navigation node shape accepted by `[navItems]`. |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-app-shell` |
| Standalone | `true` |
| Change Detection | Default (Signal-based API) |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `MatButtonModule`, `NgTemplateOutlet`, `RouterLink`, `CoIcon` |
| DI Dependencies | `BreakpointObserver`, `DestroyRef`, `Router` (`optional: true`), `PLATFORM_ID` |
| Mobile Breakpoint | `(max-width: 960px)` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `navItems` | `readonly AppShellNavItem[]` | `[]` | Tree of navigation items, section headers, and collapsible child groups. |
| `collapsed` | `boolean` | `false` | Initial/bound collapsed state of the desktop sidebar (backed by `linkedSignal`). |
| `collapsible` | `boolean` | `true` | Shows or hides the desktop collapse toggle button. |
| `collapseButtonPosition` | `'sidebar' \| 'topbar'` | `'sidebar'` | Places the desktop collapse button in the sidebar brand header or in the topbar start area. |
| `expandOnHover` | `boolean` | `false` | Temporarily expands a collapsed desktop sidebar when hovered. |
| `hoverExpandMode` | `AppShellHoverMode` | `'overlay'` | `'overlay'` floats the sidebar above content (`z-index: 50`, shadow); `'push'` widens the sidebar slot and shifts content. |
| `hoverDelayMs` | `number` | `60` | Delay in milliseconds before expanding on hover (minimum `90ms` on leave when non-zero; `0` expands/collapses immediately). |
| `hideFooterWhenCollapsed` | `boolean` | `false` | When `true`, hides `.co-shell-sidebar-footer` completely while collapsed. By default the footer stays visible and adapts to the collapsed width. |
| `showTopbar` | `boolean` | `true` | Shows or hides the topbar header. On mobile with `showTopbar = false`, a floating menu button (`.co-shell-mobile-menu-fab`) renders at top-left. |
| `stickyTopbar` | `boolean` | `true` | Keeps the topbar fixed while only `<main class="co-shell-content">` scrolls. When `false`, the topbar scrolls together with the body. |
| `accordionNav` | `boolean` | `false` | When `true`, expanding a top-level group automatically collapses sibling top-level groups. |
| `persistNavState` | `boolean` | `true` | Persists `lastRoute`, `expanded` group keys, and `collapsed` state in `window.sessionStorage` (SSR-safe). |
| `navStorageKey` | `string` | `'co-app-shell-nav'` | `sessionStorage` key used when `persistNavState` is enabled. |
| `autoRestoreLastRoute` | `boolean` | `false` | When `true` and the current path is `'/'`, navigates to the persisted `lastRoute` (if different from `'/'`) using `Router.navigateByUrl`. |
| `navAriaLabel` | `string` | `'Main navigation'` | `aria-label` applied to `<aside class="co-shell-sidebar">`. |
| `menuAriaLabel` | `string` | `'Open menu'` | `aria-label` applied to the mobile menu button. |
| `expandLabel` | `string` | `'Expand sidebar'` | `aria-label` and `title` for the collapse button when collapsed. |
| `collapseLabel` | `string` | `'Collapse sidebar'` | `aria-label` and `title` for the collapse button when expanded. |
| `expandIcon` | `MaterialIcon` | `'chevron_right'` | Icon displayed on the collapse button while collapsed. |
| `collapseIcon` | `MaterialIcon` | `'chevron_left'` | Icon displayed on the collapse button while expanded. |
| `menuIcon` | `MaterialIcon` | `'menu'` | Icon displayed on the mobile drawer trigger button. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens on the host element. Invalid values are ignored. |

### Outputs

| Output | Payload | Description |
| --- | --- | --- |
| `collapsedChange` | `boolean` | Emitted when the user toggles the desktop collapse button (`true` when collapsed, `false` when expanded). |
| `activeRouteChange` | `string` | Emitted on each `Router` `NavigationEnd` with `ev.urlAfterRedirects \|\| ev.url \|\| '/'`. |

### Public Signals

| Property | Type | Initial Value | Description |
| --- | --- | --- | --- |
| `activeUrl` | `WritableSignal<string>` | `'/'` | Current normalized URL tracked by `CoAppShell` (initialized from `router.url` when `Router` is present). |
| `lastSavedRoute` | `WritableSignal<string \| null>` | `null` | Last route restored from or saved to `sessionStorage`. |

### Public Methods

`CoAppShell` exposes no public methods. All interaction handlers (`toggleCollapse`, `toggleGroup`, `closeMobileDrawer`, `onNavSelect`, etc.) are `protected` or `private`.

### Projected Content Slots (`ng-content`)

| Selector | Container | Notes |
| --- | --- | --- |
| `[coShellBrand]` | `.co-shell-brand-slot` | Brand mark or `<co-brand-badge>`. When collapsed, the shell sets `--co-brand-lockup-gap: 0px`, `--co-brand-divider-width: 0px`, `--co-brand-divider-opacity: 0`, `--co-brand-text-max-width: 0px`, and `--co-brand-text-opacity: 0`. |
| `[coShellSidebarFooter]` | `.co-shell-footer-expanded` | Expanded sidebar footer content. The entire footer auto-hides via `:has(...)` when neither footer slot has children. |
| `[coShellSidebarFooterCollapsed]` | `.co-shell-footer-collapsed` | Optional compact footer shown when the sidebar is collapsed. When non-empty, it smoothly replaces `[coShellSidebarFooter]`. |
| `[coShellTopbarStart]` | `.co-shell-topbar-start` | Start/left region of the topbar (renders after the mobile menu button or topbar collapse button). |
| `[coShellTopbarEnd]` | `.co-shell-topbar-end` | End/right region of the topbar (e.g., `<co-theme-toggle>`, user actions, status badges). |
| *(default)* | `<main class="co-shell-content">` | Primary page content or `<router-outlet />`. |

### `AppShellNavItem` Interface

```ts
export interface AppShellNavItem {
  readonly id?: string;
  readonly label: string;
  readonly isSection?: boolean;
  readonly route?: string;
  readonly fragment?: string;
  readonly queryParams?: Readonly<Record<string, string | number | boolean>>;
  readonly icon?: MaterialIcon;
  readonly exact?: boolean;
  readonly badge?: string | number | null;
  readonly children?: readonly AppShellNavItem[];
  readonly expanded?: boolean;
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | No | Stable key for submenu expansion persistence. Defaults to `route#fragment`, `route`, or `${parentKey}/${index}:${label}`. |
| `label` | `string` | Yes | Visible item or section label. |
| `isSection` | `boolean` | No | Renders a flat non-clickable section header (`role="presentation"`). Hidden when collapsed. |
| `route` | `string` | No | Router link target. Optional for parent items that only toggle `children`. |
| `fragment` | `string` | No | URL hash fragment for section-level active matching and navigation. |
| `queryParams` | `Readonly<Record<string, string \| number \| boolean>>` | No | Optional query parameters passed to `RouterLink`. |
| `icon` | `MaterialIcon` | No | Material icon name (`1.2rem` top-level, `1.05rem` nested). Ignored when `isSection` is `true`. |
| `exact` | `boolean` | No | Disables prefix matching for child routes when `true`. |
| `badge` | `string \| number \| null` | No | Optional trailing pill badge. Hidden while collapsed. |
| `children` | `readonly AppShellNavItem[]` | No | Nested child items rendered inside an animated grid-row collapse container. |
| `expanded` | `boolean` | No | Starts a parent group expanded on initial hydration. |

### Route Matching, Hover & Persistence Behavior

- **Active match scoring:**
  1. Path + fragment match: `1000 + path.length + fragment.length`
  2. Exact path match (when item has no fragment): `500 + path.length`
  3. Prefix match (when `!item.exact && target.path !== '/' && current.path.startsWith(target.path + '/')`): `100 + target.path.length`
- **Parent items with both `route` and `children`:** Render as a split row — the main link navigates and ensures the group expands, while the trailing chevron button toggles expansion independently.
- **Hover expansion guard:** Manually collapsing sets an internal flag that suppresses hover expansion until the pointer leaves the sidebar. Clicking a nav item while hover-expanded also collapses and suppresses re-expansion until pointer leave.
- **Storage resilience:** `readNavState` and `saveNavState` check `isPlatformBrowser(this.platformId)` and wrap `window.sessionStorage` access in `try`/`catch` so restricted browsing modes or quota errors never throw.
- **Thrown errors:** None. `CoAppShell` does not throw runtime errors when `Router` is absent (`{ optional: true }`) or storage is unavailable.

### CSS Custom Properties (`--co-shell-*`)

Values shown reflect `styles/tokens.css` (loaded via `@import '@co-company/angular/styles/tokens.css'`). Inline component fallbacks apply if `tokens.css` is omitted.

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-shell-bg` | `var(--co-bg)` | `var(--co-bg, #f8f9fa)` | Outer shell background. |
| `--co-shell-sidebar-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Sidebar surface background. |
| `--co-shell-sidebar-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Sidebar right border color. |
| `--co-shell-sidebar-width` | `256px` | `256px` | Expanded desktop sidebar width. |
| `--co-shell-sidebar-collapsed-width` | `76px` | `76px` | Collapsed desktop sidebar width. |
| `--co-shell-brand-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Bottom border below the brand header. |
| `--co-shell-topbar-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Topbar surface background. |
| `--co-shell-topbar-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Topbar bottom border color. |
| `--co-shell-topbar-height` | `60px` | `60px` | Height of the brand header and minimum height of the topbar. |
| `--co-shell-item-color` | `var(--co-text-secondary)` | `var(--co-text-secondary, #4a525a)` | Default nav item text/icon color. |
| `--co-shell-item-hover-bg` | `var(--co-surface-layer-2)` | `var(--co-surface-layer-2, #f1f3f5)` | Nav item hover/focus background. |
| `--co-shell-item-hover-color` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Nav item hover/focus foreground. |
| `--co-shell-item-active-bg` | `color-mix(in srgb, var(--co-accent) 13%, var(--co-surface-layer-2))` | Same with `#1652cc` / `#ecece9` fallbacks | Active nav item pill background. |
| `--co-shell-item-active-color` | `var(--co-accent)` | `var(--co-accent, #1652cc)` | Active nav item and active ancestor color. |
| `--co-shell-item-active-border` | `transparent` | `transparent` | Active nav item border color. |
| `--co-shell-item-active-shadow` | `none` | `none` | Active nav item box-shadow. |
| `--co-shell-item-radius` | `var(--co-radius-md)` | `var(--co-radius-md, 8px)` | Nav item corner radius (`6px` in `tokens.css`). |
| `--co-shell-item-height` | `40px` | `40px` | Top-level nav item height (nested items use `34px`). |
| `--co-shell-section-color` | `var(--co-text-helper)` | `var(--co-text-helper, #61615c)` | Section header label color. |
| `--co-shell-badge-bg` | `var(--co-status-neutral-bg)` | `var(--co-status-neutral-bg, #f3f4f6)` | Badge pill background. |
| `--co-shell-badge-color` | `inherit` | `inherit` | Badge pill text color. |
| `--co-shell-footer-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Top border above the sidebar footer. |

---

## Examples

### 1. Quick Start — Basic Application Layout

```ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import {
  CoAppShell,
  CoBrandBadge,
  CoThemeToggle,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge, CoThemeToggle],
  template: `
    <co-app-shell
      [navItems]="navItems"
      [collapsed]="sidebarCollapsed()"
      (collapsedChange)="onCollapsedChange($event)"
      (activeRouteChange)="onRouteChange($event)"
    >
      <co-brand-badge coShellBrand brandName="Studio Console" />

      <span coShellTopbarStart>
        Workspace synced {{ lastSynced() }}
      </span>

      <div coShellTopbarEnd>
        <co-theme-toggle />
      </div>

      <router-outlet />
    </co-app-shell>
  `,
})
export class AppLayoutComponent {
  readonly sidebarCollapsed = signal(false);

  // Format sync timestamp with TC39 Temporal (never legacy Date)
  readonly lastSynced = signal(
    Temporal.Now.zonedDateTimeISO().toPlainTime().toString({ smallestUnit: 'minute' }),
  );

  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Overview', route: '/dashboard', icon: 'home', exact: true },
    { label: 'Broadcasts', route: '/broadcasts', icon: 'live_tv', badge: 4 },
    { label: 'Settings', route: '/settings', icon: 'settings' },
  ];

  onCollapsedChange(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }

  onRouteChange(_url: string): void {
    this.lastSynced.set(
      Temporal.Now.zonedDateTimeISO().toPlainTime().toString({ smallestUnit: 'minute' }),
    );
  }
}
```

### 2. Hover-to-Expand Sidebar with Sections, Nested Groups & Compact Footer

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import {
  CoAppShell,
  CoBrandBadge,
  CoIcon,
  type AppShellHoverMode,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge, CoIcon],
  template: `
    <co-app-shell
      [navItems]="navItems"
      [collapsed]="true"
      [expandOnHover]="true"
      [hoverExpandMode]="hoverMode"
      [hoverDelayMs]="80"
      [accordionNav]="true"
      [autoRestoreLastRoute]="true"
      navStorageKey="admin-console-nav"
      collapseButtonPosition="topbar"
      navAriaLabel="Admin navigation"
      menuAriaLabel="Open admin menu"
    >
      <co-brand-badge coShellBrand brandName="Ops Platform" />

      <div coShellSidebarFooter>
        <small>Build {{ buildDate }}</small>
      </div>

      <co-icon coShellSidebarFooterCollapsed icon="info" size="1.1rem" ariaLabel="Build info" />

      <router-outlet />
    </co-app-shell>
  `,
})
export class AdminShellComponent {
  readonly hoverMode: AppShellHoverMode = 'overlay';

  // Use Temporal.PlainDate for release/build metadata
  readonly buildDate = Temporal.PlainDate.from('2026-12-31').toString();

  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Operations', isSection: true },
    {
      id: 'grp-analytics',
      label: 'Analytics',
      icon: 'graphic_eq',
      route: '/analytics',
      expanded: true,
      children: [
        { label: 'Traffic', route: '/analytics/traffic', fragment: 'overview' },
        { label: 'Errors', route: '/analytics/errors', badge: 2 },
      ],
    },
    { label: 'Administration', isSection: true },
    {
      id: 'grp-system',
      label: 'System',
      icon: 'tune',
      children: [
        { label: 'Users', route: '/admin/users', queryParams: { active: true } },
        { label: 'Audit Logs', route: '/admin/audit' },
      ],
    },
  ];
}
```

### 3. Custom Brand Theme, Dark/Light Tokens & `[color]` Override

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import { CoAppShell, CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-branded-shell',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge],
  styles: `
    .brand-shell {
      /* Adapts automatically to light/dark via light-dark() */
      --co-shell-sidebar-bg: light-dark(#fafaf9, #1c1917);
      --co-shell-topbar-bg: light-dark(#fafaf9, #1c1917);
      --co-shell-sidebar-width: 240px;
      --co-shell-sidebar-collapsed-width: 72px;
      --co-shell-item-radius: 10px;
      --co-shell-item-active-border: color-mix(in srgb, var(--co-accent) 30%, transparent);
    }
  `,
  template: `
    <co-app-shell
      class="brand-shell"
      color="#0f766e"
      [navItems]="navItems"
      [showTopbar]="false"
      [hideFooterWhenCollapsed]="true"
    >
      <co-brand-badge coShellBrand brandName="Media Hub" />
      <router-outlet />
    </co-app-shell>
  `,
})
export class BrandedShellComponent {
  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Library', route: '/library', icon: 'description' },
    { label: 'Uploads', route: '/uploads', icon: 'cloud_upload' },
  ];
}
```

### 4. SSR & Non-Router Usage

When rendering inside a standalone prototype or test without `provideRouter(...)`, `CoAppShell` injects `Router` with `{ optional: true }` and gracefully skips router subscriptions while still rendering the sidebar, mobile drawer, and content projection.

```ts
import { Component } from '@angular/core';
import { CoAppShell } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-minimal-shell',
  standalone: true,
  imports: [CoAppShell],
  template: `
    <!-- persistNavState="false" keeps sessionStorage untouched during previews -->
    <co-app-shell [persistNavState]="false" [stickyTopbar]="false">
      <div coShellTopbarStart><strong>Status Report</strong></div>
      <p>Generated at {{ generatedAt }}</p>
    </co-app-shell>
  `,
})
export class MinimalShellComponent {
  readonly generatedAt = Temporal.Now.instant().toString();
}
```
