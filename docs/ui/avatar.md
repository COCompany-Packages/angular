> **Language:** **English** | [Español](./avatar.es.md) · [Package README](../../README.md)

# Avatar & Avatar Group (`CoAvatar`, `CoAvatarGroup`)

```ts
import {
  CoAvatar,
  CoAvatarGroup,
  type CoAvatarGroupItem,
  type CoAvatarPresence,
  type CoAvatarSize,
} from '@co-company/angular/components/ui';
```

`CoAvatar` (`<co-avatar>`) renders a user portrait image with automatic initials fallback when the image URL is empty or fails to load, configurable pixel size presets, and an optional presence status dot. `CoAvatarGroup` (`<co-avatar-group>`) stacks multiple `<co-avatar>` instances with overlap spacing, hover lift animation, and an automatic `+N` overflow badge.

### When to use it
- Profile headers, comment authors, audit rows, assignee pickers, or navigation account buttons (`CoAvatar`).
- Collaborator lists, project member stacks, or active viewers where showing up to `max` faces plus a `+N` counter saves horizontal space (`CoAvatarGroup`).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoAvatar` | `class` (Component) | `@co-company/angular/components/ui` | Single avatar component with image-to-initials fallback (`co-avatar`). |
| `CoAvatarGroup` | `class` (Component) | `@co-company/angular/components/ui` | Stacked avatar group with overflow indicator (`co-avatar-group`). |
| `CoAvatarGroupItem` | `interface` | `@co-company/angular/components/ui` | Entry shape for `CoAvatarGroup.items`. |
| `CoAvatarSize` | `type` | `@co-company/angular/components/ui` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` |
| `CoAvatarPresence` | `type` | `@co-company/angular/components/ui` | `'online' \| 'away' \| 'busy' \| 'offline' \| null` |

### `CoAvatar` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-avatar` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Content Projection (`ng-content`) | None |
| DI Tokens / Providers | None |

### `CoAvatar` Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `input()` | `string` | `''` | Full display name used for image `alt`, default `aria-label`, and fallback initials calculation. |
| `src` | `input()` | `string` | `''` | Image URL. Uses `loading="lazy"`. Changing `src` automatically clears a previous image load failure. |
| `size` | `input()` | `CoAvatarSize` | `'md'` | Size preset mapping to square dimensions (see size table below). |
| `presence` | `input()` | `CoAvatarPresence` | `null` | Optional status dot displayed at the bottom-right corner (`online`, `away`, `busy`, `offline`). |
| `ariaLabel` | `input()` | `string` | `''` | Overrides the host `role="img"` element's `aria-label` (falls back to `name()`). |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Optional per-component CSS color applied via `CoColorDirective` CSS variables. |

#### Size Presets (`CoAvatarSize`)

| Preset | Dimensions (`px`) | `CoAvatar` Font Size (`px`) | `CoAvatarGroup` Overflow Font Size (`px`) |
| --- | --- | --- | --- |
| `'xs'` | `24 × 24` | `10` | `10` |
| `'sm'` | `30 × 30` | `11` | `10` |
| `'md'` | `38 × 38` | `14` | `13` |
| `'lg'` | `48 × 48` | `17` | `16` |
| `'xl'` | `64 × 64` | `23` | `22` |

*(Formulas: `CoAvatar` uses `Math.max(10, Math.round(sizePx * 0.36))`; overflow badge uses `Math.max(10, Math.round(sizePx * 0.34))`.)*

#### Initials Fallback Rules
- Empty or whitespace-only `name` → `'?'`.
- Single word (e.g. `'Admin'`) → first 2 characters uppercase (`'AD'`).
- Multiple words (e.g. `'Elena María Torres'`) → first character of the first word + first character of the last word uppercase (`'ET'`).
- If `src` fails to load (`(error)` event), `imgFailed` flips to `true` and initials render immediately. Updating `src` resets `imgFailed` to `false` inside an `effect()`.

### `CoAvatarGroup` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-avatar-group` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `CoAvatar` |
| Content Projection (`ng-content`) | None |
| DI Tokens / Providers | None |

### `CoAvatarGroup` Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | `input()` | `readonly CoAvatarGroupItem[]` | `[]` | Ordered list of users to display. Tracked by `item.name + $index`. |
| `max` | `input()` | `number` | `4` | Maximum visible avatars (clamped to `Math.max(1, max())`). Remaining items collapse into a `+N` badge. |
| `size` | `input()` | `CoAvatarSize` | `'sm'` | Shared size preset forwarded to every rendered `<co-avatar>` and the overflow badge. |
| `ariaLabel` | `input()` | `string` | `'Users'` | Accessible label applied to the `role="group"` container. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Optional per-component CSS color applied via `CoColorDirective`. |

### `CoAvatarGroupItem` Interface

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Display name forwarded to `CoAvatar.name`. |
| `src` | `string` | No | Optional portrait URL forwarded to `CoAvatar.src`. |
| `presence` | `CoAvatarPresence` | No | Optional presence dot forwarded to `CoAvatar.presence`. |

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-avatar-radius` | `var(--co-radius-pill, 9999px)` | Corner radius of `CoAvatar` (set e.g. `10px` for squircle avatars). |
| `--co-avatar-bg` | `var(--co-surface-layer-2, #ecece9)` | Initials fallback background color. |
| `--co-avatar-text` | `var(--co-text-primary, #1d1d1b)` | Initials text color. |
| `--co-avatar-border` | `var(--co-surface-layer-1, #ffffff)` | Outer ring border on avatars, presence dot, and group overflow badge. |
| `--co-avatar-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family for initials and `+N` overflow badge. |
| `--co-status-success` | `#15803d` | `presence="online"` dot fill. |
| `--co-status-warning` | `#b45309` | `presence="away"` dot fill. |
| `--co-status-error` | `#c91d26` | `presence="busy"` dot fill. |
| `--co-border-strong` | `#8a8a84` | `presence="offline"` dot fill. |
| `--co-surface-layer-3` | `#e2e2dd` | `CoAvatarGroup` overflow badge (`+N`) background. |

---

## Examples

### 1. Basic Single Avatars & Presence States

```html
<div style="display: flex; align-items: center; gap: 0.75rem;">
  <co-avatar name="Clara Mendez" src="/assets/avatars/clara.jpg" size="lg" presence="online" />
  <co-avatar name="David Okafor" size="md" presence="away" />
  <co-avatar name="Admin" size="md" presence="busy" />
  <co-avatar name="" size="sm" presence="offline" ariaLabel="Unassigned user" />
</div>
```

### 2. Stacked Team Presence (`CoAvatarGroup`) with `Temporal` Activity Label

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CoAvatarGroup,
  type CoAvatarGroupItem,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-reviewers-bar',
  standalone: true,
  imports: [CoAvatarGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; align-items: center; gap: 0.75rem;">
      <co-avatar-group
        [items]="reviewers()"
        [max]="3"
        size="sm"
        ariaLabel="Assigned document reviewers"
      />
      <span>Updated {{ lastUpdated().toPlainDate().toString() }}</span>
    </div>
  `,
})
export class ReviewersBarComponent {
  readonly lastUpdated = signal(Temporal.Now.zonedDateTimeISO('UTC'));

  readonly reviewers = signal<readonly CoAvatarGroupItem[]>([
    { name: 'Sofia Herrera', src: '/assets/avatars/sofia.jpg', presence: 'online' },
    { name: 'Kenji Takahashi', presence: 'online' },
    { name: 'Nadia Benali', src: '/assets/avatars/broken-url.jpg', presence: 'away' },
    { name: 'Martin Lindqvist', presence: 'busy' },
    { name: 'Priya Nair', presence: 'offline' },
  ]);
}
```

### 3. Light/Dark Adaptation & Custom Token Overrides

Note that `CoAvatar` uses `--co-avatar-bg`, `--co-avatar-text`, and `--co-avatar-border` for its visual surface rather than `--co-accent`, so overriding those tokens customizes initials badges and squircle shapes cleanly in both light and dark themes:

```html
<co-avatar
  class="brand-squircle-avatar"
  name="Diego Castillo"
  size="xl"
  presence="online"
/>
```

```css
.brand-squircle-avatar {
  --co-avatar-radius: 14px;
  --co-avatar-bg: color-mix(in srgb, var(--co-accent, #1652cc) 18%, transparent);
  --co-avatar-text: var(--co-accent, #1652cc);
  --co-avatar-border: var(--co-surface-layer-1, #ffffff);
}
```

### SSR & Zoneless Notes
- **SSR safe:** Renders `<img>` or initials `<span>` immediately with no browser-only globals. If an image fails after hydration, `(error)` cleanly switches to initials.
- **Zoneless ready:** Reactive `computed()` signals and an `effect()` using `untracked()` ensure `imgFailed` resets whenever `src()` changes under `ChangeDetectionStrategy.OnPush`.
- **Presence accessibility:** Each presence dot carries `[attr.aria-label]="presence()"`. If `name` is empty, pass `ariaLabel` so screen readers never announce an empty `role="img"` label.
