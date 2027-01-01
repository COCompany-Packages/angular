> **Language:** **English** | [Español](./icon.es.md) · [Package README](../../README.md)

# `CoIcon`

```ts
import { CoIcon } from '@co-company/angular/components/ui';
```

`CoIcon` (`co-icon`) is a lightweight standalone wrapper around Angular Material's `<mat-icon>` that standardizes sizing, coloring, font-set selection, and accessibility attributes across `@co-company/angular`.

Use `CoIcon` everywhere a Material icon is needed inside buttons, list markers, menus, status banners, or custom layouts so icon alignment, CSS custom properties, and `aria-hidden` / `role="img"` handling stay consistent.

---

## Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-icon` |
| Class | `CoIcon` |
| Standalone | `true` |
| Change Detection | Default (not explicitly set to `OnPush` in source) |
| Imports | `MatIconModule` |
| Host Directives | None |
| Projected Content (`ng-content`) | None |
| Public Methods | None |
| Outputs | None |
| Referenced Types | `MaterialIcon`, `IconFontSet` (from `@co-company/angular`) |
| Source File | [`icon.component.ts`](../../components/ui/icon.component.ts) |

---

## API Reference

### `CoIcon` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `MaterialIcon` | **Required** | Material icon ligature name (e.g. `'check_circle'`, `'settings'`, `'play_arrow'`). `MaterialIcon` provides autocomplete for common icons and allows any string via `(string & {})`. |
| `color` | `string` | `'currentColor'` | CSS color applied to `--co-icon-color` on `<mat-icon>`. Accepts hex values, named colors, or CSS custom properties (e.g. `'var(--co-accent)'`). |
| `size` | `string` | `'1.25rem'` | CSS dimension applied to `--co-icon-size`, controlling `width`, `height`, and `font-size` uniformly. |
| `fontSet` | `IconFontSet` | `'material-icons-outlined'` | Material Icons font set class passed to `<mat-icon [fontSet]>`. |
| `ariaLabel` | `string` | `''` | Optional accessible label. When empty, the wrapper sets `aria-hidden="true"` and omits `role`/`aria-label`. When non-empty, `aria-hidden` is removed and `<mat-icon>` gets `role="img"` and `[attr.aria-label]`. |

### Referenced Types (`@co-company/angular`)

```ts
export type IconFontSet =
  | 'material-icons'
  | 'material-icons-outlined'
  | 'material-icons-round'
  | 'material-icons-sharp'
  | 'material-icons-two-tone'
  | (string & {});
```

`MaterialIcon` is a union of common Material icon ligature names (`'add'`, `'arrow_back'`, `'check_circle'`, `'close'`, `'delete'`, `'download'`, `'edit'`, `'info'`, `'menu'`, `'more_vert'`, `'play_arrow'`, `'search'`, `'settings'`, `'warning'`, etc.) combined with `(string & {})` so any valid Material glyph name can be passed without type assertions.

**Thrown errors:** None.

---

## CSS Custom Properties

| Token | Default | Description |
| --- | --- | --- |
| `--co-icon-size` | `1.25rem` | Set from the `size` input; drives `width`, `height`, and `font-size` of `<mat-icon>`. |
| `--co-icon-color` | `currentColor` | Set from the `color` input; drives `color` of `<mat-icon>`. |

Because `CoIcon` defaults `color` to `'currentColor'`, it inherits text color automatically inside light and dark themes or parent elements styled with `CoColorDirective` (`[color]`).

---

## Usage Examples

### 1. Basic Decorative & Semantic Icons

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoIcon } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-status-indicators',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  template: `
    <!-- Decorative icon next to text (aria-hidden="true") -->
    <p class="row">
      <co-icon icon="check_circle" color="var(--co-status-success)" size="1.1rem" />
      <span>Deployment verified</span>
    </p>

    <!-- Standalone meaningful icon (role="img" with aria-label) -->
    <co-icon
      icon="warning"
      color="#b45309"
      size="1.5rem"
      ariaLabel="Action required"
    />
  `,
})
export class StatusIndicatorsComponent {}
```

### 2. Switching Material Icon Font Sets

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { IconFontSet } from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-font-set-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  template: `
    <div class="toolbar">
      @for (set of fontSets; track set) {
        <button type="button" (click)="activeSet.set(set)">
          <co-icon icon="settings" [fontSet]="set" size="1.35rem" />
          <span>{{ set }}</span>
        </button>
      }
    </div>
  `,
})
export class FontSetDemoComponent {
  readonly fontSets: readonly IconFontSet[] = [
    'material-icons-outlined',
    'material-icons-round',
    'material-icons-sharp',
    'material-icons',
  ];
  readonly activeSet = signal<IconFontSet>('material-icons-outlined');
}
```

### 3. Composing Inside Interactive Controls & Theme-Aware Containers

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoIcon } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';

@Component({
  selector: 'app-visibility-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon, CoColorDirective],
  template: `
    <button
      type="button"
      coColor
      color="#7c3aed"
      [attr.aria-label]="visible() ? 'Hide secret' : 'Show secret'"
      (click)="visible.set(!visible())"
    >
      <co-icon
        [icon]="visible() ? 'visibility_off' : 'visibility'"
        color="var(--co-accent)"
        size="1.2rem"
      />
      <span>Last checked {{ lastChecked.toString() }}</span>
    </button>
  `,
})
export class VisibilityToggleComponent {
  readonly visible = signal(false);
  readonly lastChecked = Temporal.Now.plainTimeISO();
}
```

### 4. SSR & Font Loading Notes

- **Font assets:** Make sure the Material Icons font family matching your `fontSet` (by default `Material Icons Outlined`) is loaded in `index.html` or your global stylesheet; otherwise ligature text renders literally.
- **SSR:** Renders `<mat-icon>` markup cleanly on the server with no browser-only API calls.
