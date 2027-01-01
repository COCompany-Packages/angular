> **Language:** **English** | [Español](./list.es.md) · [Package README](../../README.md)

# `CoList`

```ts
import {
  CoList,
  type CoListDensity,
  type CoListItem,
  type CoListMarker,
  type CoListVariant,
} from '@co-company/angular/components/ui';
```

`CoList<T = unknown>` (`co-list`) is a semantic, themeable list component backed by `<ol>` for ordered markers (`number`, `letter`, `letter-upper`, `roman`) and `<ul>` for unordered markers (`dot`, `icon`, `none`). It supports item descriptions, trailing metadata, badges via `CoBadge`, icons via `CoIcon`, keyboard-accessible interactive rows, smooth hover animations with `prefers-reduced-motion` support, per-component `[color]`, and `--co-list-*` CSS tokens.

Use `CoList` for onboarding checklists, release notes, audit logs, ordered procedures, or compact interactive item lists.

---

## Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-list` |
| Class | `CoList<T = unknown>` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoIcon`, `CoBadge` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected Content (`ng-content`) | None (data-driven via `items`) |
| Public Methods | None |
| Referenced Types | `BadgeVariant`, `MaterialIcon` (from `@co-company/angular`) |
| Source File | [`list.component.ts`](../../components/ui/list.component.ts) |

---

## API Reference

### `CoList` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly CoListItem<T>[]` | **Required** | List entries rendered with `track item.id ?? $index`. |
| `marker` | `CoListMarker` | `'dot'` | Marker style. `'number'`, `'letter'`, `'letter-upper'`, and `'roman'` render an `<ol>`; `'dot'`, `'icon'`, and `'none'` render a `<ul>`. |
| `icon` | `MaterialIcon` | `'check_circle'` | Default icon used when `marker="icon"` and an item does not define its own `item.icon`. |
| `markerColor` | `string \| null` | `null` | Custom CSS color overriding `--co-list-marker-color` and `--co-accent` for markers, focus outlines, and card hover borders. |
| `start` | `number` | `1` | Starting ordinal for ordered lists (`<ol [attr.start]="start()">`). Values below `1` are clamped to `1` when converted to letters or Roman numerals. |
| `variant` | `CoListVariant` | `'plain'` | Visual container style: `'plain'`, `'divided'`, `'bordered'`, or `'card'`. |
| `density` | `CoListDensity` | `'comfortable'` | Vertical padding and gap preset: `'compact'`, `'comfortable'`, or `'relaxed'`. |
| `interactive` | `boolean` | `false` | Enables clickable/focusable items (`role="button"`, `tabindex="0"`, Enter/Space activation, and hover transitions). |
| `ariaLabel` | `string` | `''` | Optional accessible label mapped to `[attr.aria-label]` on the `<ol>` or `<ul>`. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Applies `--co-accent` and related tokens to the host element, tinting markers, focus rings, and card hover borders. |

### `CoList` Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `itemClick` | `CoListItem<T>` | Emitted when a non-disabled item is clicked or activated via `Enter` / `Space` while `interactive` is `true`. (`Space` calls `event.preventDefault()`.) |

### `CoListItem<T = unknown>` Interface

| Property | Type | Optional | Description |
| --- | --- | --- | --- |
| `id` | `string \| number` | Yes | Stable track identifier (`track item.id ?? $index`). |
| `label` | `string` | No | Primary row text. |
| `description` | `string` | Yes | Secondary paragraph displayed beneath `label`. |
| `meta` | `string` | Yes | Trailing right-aligned metadata text with `tabular-nums`. |
| `icon` | `MaterialIcon` | Yes | Per-item icon override. On unordered lists, setting `item.icon` renders an icon marker even when `marker` is `'dot'` (ignored when `marker="none"` or ordered). |
| `iconColor` | `string` | Yes | Optional inline CSS color applied to that item's icon marker wrapper. |
| `badge` | `string` | Yes | Optional badge text rendered beside `label` via `<co-badge>`. |
| `badgeVariant` | `BadgeVariant` | Yes | Badge semantic variant (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'`). Defaults to `'neutral'`. |
| `disabled` | `boolean` | Yes | Renders the row at `0.48` opacity with `cursor: not-allowed`, sets `aria-disabled="true"`, omits `tabindex`, and suppresses `itemClick`. |
| `data` | `T` | Yes | Arbitrary strongly typed payload carried with the item and emitted in `itemClick`. |

### Exported Union Types

```ts
export type CoListMarker =
  | 'dot'
  | 'number'
  | 'letter'
  | 'letter-upper'
  | 'roman'
  | 'icon'
  | 'none';

export type CoListVariant = 'plain' | 'divided' | 'bordered' | 'card';

export type CoListDensity = 'compact' | 'comfortable' | 'relaxed';
```

**Ordinal formatting notes:**
- `letter` / `letter-upper`: bijective base-26 (`a`..`z`, `aa`.. / `A`..`Z`, `AA`..).
- `roman`: lowercase Roman numerals (`i`, `ii`, `iii`, `iv`, `v`, …).
- `number`: decimal strings (`1`, `2`, `3`, …).

**Thrown errors:** None.

---

## CSS Custom Properties

| Token | Default | Usage |
| --- | --- | --- |
| `--co-list-font` | `var(--co-font-sans, system-ui, sans-serif)` | Host font family. |
| `--co-list-gap` | `0.35rem` | Vertical gap between items (overridden by `compact`, `relaxed`, `divided`, `bordered`, `card`). |
| `--co-list-marker-color` | `var(--co-accent, #1652cc)` | Default marker, focus outline, and card hover border color (overridden by `[markerColor]`). |
| `--co-list-bg` | `var(--co-surface-layer-1, #ffffff)` | Background for `bordered` lists and `card` items. |
| `--co-list-border` | `var(--co-border-subtle, #deded9)` | Border/divider color for `divided`, `bordered`, and `card` variants. |
| `--co-list-radius` | `var(--co-radius-lg, 10px)` (`bordered`) / `var(--co-radius-md, 6px)` (`card`) | Border radius for `bordered` container and `card` items. |
| `--co-list-text` | `var(--co-text-primary, #1d1d1b)` | Primary item text color. |
| `--co-list-muted` | `var(--co-text-secondary, #4a4a46)` | Color for `description` and `meta`. |
| `--co-list-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Hover background for interactive rows. |
| `--co-accent` | `#1652cc` | Fallback accent color (updated automatically by `[color]`). |

---

## Usage Examples

### 1. Basic Ordered Checklist

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-onboarding-steps',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <co-list
      [items]="steps"
      marker="number"
      variant="bordered"
      ariaLabel="Onboarding steps"
    />
  `,
})
export class OnboardingStepsComponent {
  readonly steps: readonly CoListItem[] = [
    {
      id: 'org',
      label: 'Create organization workspace',
      description: 'Configure your domain and default locale.',
      badge: 'Done',
      badgeVariant: 'success',
    },
    {
      id: 'sso',
      label: 'Connect identity provider',
      description: 'Enable SAML 2.0 or OIDC single sign-on.',
      badge: 'Next',
      badgeVariant: 'info',
    },
    {
      id: 'invite',
      label: 'Invite team members',
      meta: '~2 min',
    },
  ];
}
```

### 2. Interactive Card List with Typed Payloads

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

interface ReleaseMeta {
  readonly version: string;
  readonly releasedOn: Temporal.PlainDate;
}

@Component({
  selector: 'app-release-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <co-list
      [items]="releases()"
      marker="icon"
      icon="description"
      variant="card"
      density="relaxed"
      [interactive]="true"
      ariaLabel="Recent releases"
      (itemClick)="openRelease($event)"
    />
    @if (selected(); as current) {
      <p>Selected {{ current.version }} ({{ current.releasedOn.toString() }})</p>
    }
  `,
})
export class ReleaseListComponent {
  readonly selected = signal<ReleaseMeta | null>(null);

  readonly releases = signal<readonly CoListItem<ReleaseMeta>[]>([
    {
      id: 'r-24',
      label: 'v2.4.0 — Streaming controls',
      description: 'Added buffer progress mode and submenu keyboard navigation.',
      badge: 'Latest',
      badgeVariant: 'success',
      meta: '2026-12-18',
      data: { version: '2.4.0', releasedOn: Temporal.PlainDate.from('2026-12-18') },
    },
    {
      id: 'r-23',
      label: 'v2.3.1 — Accessibility patch',
      description: 'Disabled items omit tabindex and expose aria-disabled.',
      icon: 'verified',
      iconColor: '#15803d',
      meta: '2026-11-30',
      disabled: false,
      data: { version: '2.3.1', releasedOn: Temporal.PlainDate.from('2026-11-30') },
    },
    {
      id: 'r-22',
      label: 'v2.2.0 — Archived release',
      disabled: true,
      meta: '2026-10-05',
      data: { version: '2.2.0', releasedOn: Temporal.PlainDate.from('2026-10-05') },
    },
  ]);

  openRelease(item: CoListItem<ReleaseMeta>): void {
    this.selected.set(item.data ?? null);
  }
}
```

### 3. Custom `[color]` & `[markerColor]` Theming

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-lists',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <!-- Brand accent applied via CoColorDirective -->
    <co-list
      color="#7c3aed"
      marker="letter-upper"
      variant="divided"
      density="compact"
      [start]="2"
      [items]="sections"
    />

    <!-- Explicit markerColor overrides --co-list-marker-color and --co-accent -->
    <co-list
      marker="roman"
      markerColor="#0f766e"
      [items]="sections"
    />
  `,
})
export class ThemedListsComponent {
  readonly sections: readonly CoListItem[] = [
    { label: 'Scope and objectives' },
    { label: 'Architecture overview' },
    { label: 'Rollout plan' },
  ];
}
```

### 4. Motion, SSR & Zoneless Notes

- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables hover translate/scale transitions on `.co-list-item` and `.co-list-marker`.
- **SSR & Zoneless:** Uses `OnPush`, signal `input()`/`output()`, and zero browser globals, making it safe for SSR and zoneless Angular applications.
