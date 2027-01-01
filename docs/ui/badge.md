> **Language:** **English** | [Español](./badge.es.md) · [Package README](../../README.md)

# Badge (`CoBadge`)

```ts
import {
  CoBadge,
  type CoBadgeShape,
  type CoBadgeSize,
} from '@co-company/angular/components/ui';
import type { BadgeVariant, MaterialIcon } from '@co-company/angular';
```

`CoBadge` (`<co-badge>`) is a compact semantic status, counter, or keyboard-shortcut chip with optional pulsing dot indicator, leading Material icon, bordered or monospace styles, interactive hover feedback, configurable shapes (`pill`, `rounded`, `square`), and custom `[color]` override.

### When to use it
- Status labels in cards, headers, and table cells (`Paid`, `Pending`, `Failed`, `LIVE`).
- Monospace keyboard shortcuts (`Ctrl+K`, `⌘S`) or compact numeric counters (used internally by `CoButton` for `[badge]` and `[shortcut]`).
- Non-blocking metadata tags where full filter chip toggle state is unnecessary (for selectable filter chips, use `CoChipFilter`).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoBadge` | `class` (Component) | `@co-company/angular/components/ui` | Compact status and shortcut badge component (`co-badge`). |
| `CoBadgeShape` | `type` | `@co-company/angular/components/ui` | `'pill' \| 'rounded' \| 'square'` |
| `CoBadgeSize` | `type` | `@co-company/angular/components/ui` | `'sm' \| 'md'` |
| `BadgeVariant` | `type` *(reused)* | `@co-company/angular` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'` |

### `CoBadge` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-badge` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `CoIcon` |
| Content Projection (`ng-content`) | None (label is rendered from required `text` input) |
| DI Tokens / Providers | None |

### `CoBadge` Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `text` | `input.required()` | `string` | *(required)* | Label text rendered inside `.co-badge-text`. |
| `variant` | `input()` | `BadgeVariant` | `'neutral'` | Semantic color scheme (`neutral`, `info`, `success`, `warning`, `error`, `live`). Setting `'live'` automatically enables the pulsing dot. |
| `shape` | `input()` | `CoBadgeShape` | `'pill'` | Border radius preset: `'pill'` (`--co-radius-pill`), `'rounded'` (`--co-radius-sm`), or `'square'` (`2px`). |
| `size` | `input()` | `CoBadgeSize` | `'md'` | `'sm'` (`min-height: 20px`, `0.68rem`, icon `0.8rem`) or `'md'` (`min-height: 24px`, `0.75rem`, icon `0.92rem`). |
| `bordered` | `input()` | `boolean` | `false` | Draws a `1px` border tinted from `--co-badge-border`, custom color (`34%` mix), or `currentColor`. |
| `monospace` | `input()` | `boolean` | `false` | Applies `--co-font-mono` and `0.01em` letter-spacing (ideal for shortcuts, IDs, or HTTP codes). |
| `interactive` | `input()` | `boolean` | `false` | Enables `cursor: pointer`, subtle hover brightness (`1.08`), and hover border emphasis. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Optional leading Material icon rendered before `text`. |
| `pulse` | `input()` | `boolean` | `false` | Renders an animated pulsing status dot (`co-badge-dot`) before the icon and text. Always active when `variant === 'live'`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Custom CSS color overriding foreground, background (`16%` mix), and border (`36%` mix). **Intentionally ignored when `variant === 'error'`** to keep error states semantically red. |

### Variant Color Tokens

| Variant | Foreground Token (Fallback) | Background Token (Fallback) | Pulsing Dot |
| --- | --- | --- | --- |
| `'neutral'` | `--co-status-neutral` (`#4b5563`) | `--co-status-neutral-bg` (`#f3f4f6`) | Only if `pulse` is `true` |
| `'info'` | `--co-status-info` (`#0284c7`) | `--co-status-info-bg` (`#e0f2fe`) | Only if `pulse` is `true` |
| `'success'` | `--co-status-success` (`#15803d`) | `--co-status-success-bg` (`#dcfce7`) | Only if `pulse` is `true` |
| `'warning'` | `--co-status-warning` (`#b45309`) | `--co-status-warning-bg` (`#fef3c7`) | Only if `pulse` is `true` |
| `'error'` | `--co-status-error` (`#dc2626`) | `--co-status-error-bg` (`#fee2e2`) | Only if `pulse` is `true` |
| `'live'` | `--co-status-live` (`#e11d48`) | `--co-status-live-bg` (`#ffe4e6`) | **Always on** |

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-badge-color` | `var(--co-badge-custom-color, var(--_badge-fg))` | Overrides badge text, dot, and icon color. |
| `--co-badge-bg` | `var(--co-badge-custom-bg, var(--_badge-bg))` | Overrides badge background color. |
| `--co-badge-border` | `var(--co-badge-custom-border, color-mix(in srgb, currentColor 34%, transparent))` | Overrides badge border color when `bordered` or `interactive` is active. |
| `--co-radius-pill` | `9999px` | Radius for `shape="pill"`. |
| `--co-radius-sm` | `4px` | Radius for `shape="rounded"`. |
| `--co-font-mono` | `ui-monospace, SFMono-Regular, Menlo, monospace` | Font stack when `monospace` is `true`. |

---

## Examples

### 1. Semantic Status Badges & Live Pulse Indicator

```html
<div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
  <co-badge text="Draft" variant="neutral" />
  <co-badge text="Syncing" variant="info" icon="refresh" [pulse]="true" />
  <co-badge text="Healthy" variant="success" icon="check_circle" />
  <co-badge text="Degraded" variant="warning" icon="warning" [bordered]="true" />
  <co-badge text="Offline" variant="error" icon="error" />
  <co-badge text="LIVE" variant="live" size="sm" />
</div>
```

### 2. Monospace Shortcut & Release Stamp (`Temporal`)

```ts
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CoBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-command-hint',
  standalone: true,
  imports: [CoBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; align-items: center; gap: 0.5rem;">
      <co-badge
        text="Ctrl+K"
        variant="neutral"
        shape="rounded"
        size="sm"
        [bordered]="true"
        [monospace]="true"
        [interactive]="true"
        (click)="openPalette()"
      />
      <co-badge
        [text]="buildStamp()"
        variant="info"
        shape="square"
        size="sm"
        [monospace]="true"
      />
    </div>
  `,
})
export class CommandHintComponent {
  readonly buildStamp = computed(() => {
    const today = Temporal.Now.plainDateISO('UTC');
    return `BUILD-${today.toString().replaceAll('-', '')}`;
  });

  openPalette(): void {
    // Open CoCommandPalette
  }
}
```

### 3. Custom `[color]` & Explicit Token Overrides

```html
<!-- Valid CSS colors (hex, rgb, hsl, oklch) automatically compute soft bg and border -->
<co-badge text="Beta" color="#7c3aed" [bordered]="true" icon="auto_awesome" />

<!-- Error variant stays semantic even if [color] is passed -->
<co-badge text="Failed" variant="error" color="#7c3aed" />

<!-- Fine-grained token override (useful inside dark headers or overlaid on media) -->
<co-badge class="glass-badge" text="4K HDR" shape="rounded" size="sm" [bordered]="true" />
```

```css
.glass-badge {
  --co-badge-color: #ffffff;
  --co-badge-bg: rgba(15, 23, 42, 0.72);
  --co-badge-border: rgba(255, 255, 255, 0.28);
}
```

### SSR & Zoneless Notes
- **SSR safe:** Pure declarative template and CSS keyframe animation (`co-badge-pulse`).
- **Reduced motion:** Under `@media (prefers-reduced-motion: reduce)`, transitions and the pulse animation are automatically disabled.
- **Interactive semantics:** Setting `[interactive]="true"` only adds pointer cursor and hover styling; when triggering actions, wrap the badge in a native `<button>` or use `<co-button [badge]="...">` for keyboard and focus accessibility.
