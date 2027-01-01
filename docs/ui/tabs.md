> **Language:** **English** | [Español](./tabs.es.md) · [Package README](../../README.md)

# `CoTabs` (`co-tabs`)

```ts
import {
  CoTabs,
  type CoTabItem,
  type CoTabsVariant,
} from '@co-company/angular/components/ui';
```

## Overview

`CoTabs` is a standalone, `OnPush`, keyboard-navigable tabs component supporting `underline` and `pill` visual variants with a fluid sliding indicator (`co-tabs-glider`), directional panel slide animations, optional tab icons and badges, roving `tabindex`, and CSS custom property theming.

### When to use it

- Organizing sibling views (Overview, Logs, Metrics, Settings) under a single header without changing routes.
- Segmented pill switchers (`variant="pill"`) inside cards or inspector panels.
- Use `CoStepper` instead for sequential multi-step workflows with completion states and Back/Next/Finish navigation.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-tabs` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `CoIcon` |
| Projected `ng-content` Slots | Single unnamed default `<ng-content />` slot rendered inside the active `role="tabpanel"` below the optional `panel.content` paragraph. |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoTabsVariant` | `type` | `'underline' \| 'pill'` |
| `CoTabItem` | `interface` | Tab item descriptor for the `tabs` input array. |
| `CoTabs` | `class` | Standalone accessible tabs component with sliding indicator. |

### `CoTabItem` Interface

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique tab identifier used for tracking, `activeTabId`, `id="co-tab-<id>"`, `aria-controls="co-tabpanel-<id>"`, and `id="co-tabpanel-<id>"`. |
| `label` | `string` | Yes | Visible tab button text. |
| `icon` | `MaterialIcon` | No | Optional leading icon rendered at `1.05rem`. |
| `badge` | `string \| number` | No | Optional pill badge rendered after the label (for example unread counts). |
| `disabled` | `boolean` | No | Disables mouse click, keyboard navigation, and selection fallback for this tab. |
| `content` | `string` | No | Optional plain-text paragraph rendered inside the active tabpanel above projected `<ng-content />`. |

### Inputs & Models

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tabs` | `input()` | `readonly CoTabItem[]` | `[]` | Array of tab definitions. |
| `activeTabId` | `model()` | `string \| null` | `null` | Currently selected tab ID. Supports two-way binding (`[(activeTabId)]`). When `tabs()` is non-empty and `activeTabId()` is `null` or not found, an effect automatically sets it to the first enabled tab (or `tabs()[0]`). |
| `variant` | `input()` | `CoTabsVariant` | `'underline'` | Visual style: bottom sliding underline (`'underline'`) or floating pill container (`'pill'`). |
| `ariaLabel` | `input()` | `string` | `'Tabs'` | Accessible label applied to the `role="tablist"` container. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Per-instance accent color applied to host `--co-*` variables. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `tabChange` | `CoTabItem` | Emitted when a non-disabled tab is selected via click, keyboard navigation, or `selectTab()`. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `selectTab` | `selectTab(tab: CoTabItem): void` | No-ops if `tab.disabled`. Sets directional slide (`'right'` or `'left'`) relative to the previous tab index, updates `activeTabId`, and emits `tabChange`. |

### Keyboard Navigation

Handled inside the `role="tablist"` element (when at least 2 enabled tabs exist):

| Key | Action |
| --- | --- |
| `ArrowRight` | Selects the next enabled tab (wraps to the first enabled tab). |
| `ArrowLeft` | Selects the previous enabled tab (wraps to the last enabled tab). |
| `Home` | Selects the first enabled tab. |
| `End` | Selects the last enabled tab. |

### DI Tokens & Provider Functions

None exported. Internally injects `PLATFORM_ID` and `DestroyRef` to guard and disconnect `ResizeObserver` when running in the browser.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-tabs-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family of the tablist and panels. |
| `--co-tabs-border` | `var(--co-border-subtle, #deded9)` | Bottom border color of the `'underline'` tablist. |
| `--co-tabs-bg` | `transparent` | Background of the `'underline'` tablist. |
| `--co-tabs-radius` | `var(--co-radius-md, 6px)` | Outer border radius of the `'pill'` tablist container. |
| `--co-tabs-indicator` | `var(--co-accent, #1652cc)` | Sliding underline glider color (and SSR static fallback underline). |
| `--co-tabs-text` | `var(--co-text-secondary, #4a4a46)` | Idle tab button text color. |
| `--co-tabs-active-text` | `var(--co-accent, #1652cc)` | Active tab label and badge text color. |
| `--co-tabs-active-bg` | `var(--co-accent-subtle, #e8effc)` | Tab badge pill background color. |
| `--co-surface-layer-1` | `#ffffff` | Active pill glider background (and SSR static pill fallback). |
| `--co-surface-layer-2` | `#ecece9` | `'pill'` tablist container background. |
| `--co-shadow-sm` | `0 1px 4px rgba(0, 0, 0, 0.1)` | Active pill glider elevation shadow (`0.08` alpha in SSR fallback). |
| `--co-text-primary` | `#1d1d1b` | Hovered enabled tab label color. |
| `--co-text-secondary` | `#4a4a46` | Default `panel.content` paragraph color. |
| `--co-radius-sm` | `4px` | Tab button and pill glider border radius. |
| `--co-radius-pill` | `9999px` | Badge pill border radius. |
| `--co-space-3` / `--co-space-2` | `0.75rem` / `0.5rem` | Gap between tablist and panel, and vertical panel padding. |

---

## Examples

### 1. Quick Start — Underline Tabs with Icons, Badges & Inline Content

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-project-tabs',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-tabs
      [tabs]="tabs"
      [(activeTabId)]="selectedTab"
      ariaLabel="Project sections"
      (tabChange)="onTabChange($event)"
    />
  `,
})
export class ProjectTabsComponent {
  readonly selectedTab = signal<string | null>('overview');

  readonly tabs: readonly CoTabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: 'dashboard',
      content: 'Summary metrics and recent deployment activity.',
    },
    {
      id: 'alerts',
      label: 'Alerts',
      icon: 'notifications',
      badge: 4,
      content: 'Active operational warnings requiring acknowledgement.',
    },
    {
      id: 'audit',
      label: 'Audit',
      icon: 'history',
      disabled: true,
      content: 'Requires administrator privileges.',
    },
  ];

  onTabChange(tab: CoTabItem): void {
    console.info(`Switched to ${tab.id} at ${Temporal.Now.instant().toString()}`);
  }
}
```

### 2. Pill Variant with Rich Projected Panel Content

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-analytics-timeframe',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-tabs
      variant="pill"
      [tabs]="ranges"
      [(activeTabId)]="rangeId"
      ariaLabel="Time range"
    >
      @switch (rangeId()) {
        @case ('today') {
          <p>Window starting {{ today.toString() }}.</p>
        }
        @case ('week') {
          <p>Window from {{ weekStart.toString() }} to {{ today.toString() }}.</p>
        }
        @case ('month') {
          <p>Window from {{ monthStart.toString() }} to {{ today.toString() }}.</p>
        }
      }
    </co-tabs>
  `,
})
export class AnalyticsTimeframeComponent {
  readonly today = Temporal.Now.plainDateISO();
  readonly weekStart = this.today.subtract({ days: 6 });
  readonly monthStart = this.today.subtract({ days: 29 });

  readonly rangeId = signal<string | null>('week');
  readonly ranges: readonly CoTabItem[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: '7 days' },
    { id: 'month', label: '30 days' },
  ];
}
```

### 3. Per-Instance `[color]` & Light/Dark Custom Token Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-tabs',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .custom-tabs {
      --co-tabs-indicator: #0f766e;
      --co-tabs-active-text: #0f766e;
      --co-tabs-active-bg: #ccfbf1;
    }
    :host-context(.dark-theme) .custom-tabs {
      --co-tabs-border: #334155;
      --co-tabs-text: #94a3b8;
      --co-tabs-active-text: #5eead4;
      --co-tabs-active-bg: rgba(94, 234, 212, 0.16);
      --co-surface-layer-2: #1e293b;
      --co-surface-layer-1: #0f172a;
    }
  `,
  template: `
    <co-tabs
      class="custom-tabs"
      color="#0f766e"
      [tabs]="tabs"
      [(activeTabId)]="activeId"
    />
  `,
})
export class ThemedTabsComponent {
  readonly activeId = signal<string | null>('streams');
  readonly tabs: readonly CoTabItem[] = [
    { id: 'streams', label: 'Streams', badge: 12 },
    { id: 'storage', label: 'Storage', badge: '2.4 TB' },
  ];
}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR fallback indicator:** Indicator measurement runs only in the browser (`isPlatformBrowser`) via `requestAnimationFrame` and `ResizeObserver`. During SSR or before first measurement, pure CSS renders a static underline or pill highlight on `.co-tab--active` so there is no unstyled flash.
- **Zoneless readiness:** Uses `ChangeDetectionStrategy.OnPush`, Signals (`input`, `model`, `output`, `computed`, `signal`, `viewChild`, `viewChildren`), and `DestroyRef` cleanup for `ResizeObserver`.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables glider transitions and directional panel slide animations.
- **ARIA & roving focus:** Implements `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby`, and roving `tabindex` (`0` on the active tab, `-1` on others).
