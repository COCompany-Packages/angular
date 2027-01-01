> **Language:** **English** | [Español](./drawer.es.md) · [Package README](../../README.md)

# CoDrawer (`co-drawer`)

```ts
import { CoDrawer, type CoDrawerPosition } from '@co-company/angular/components/ui';
```

## Overview

`CoDrawer` is an accessible slide-over side panel (`role="dialog"`, `aria-modal="true"`) that slides in from either the right or left edge over a blurred backdrop. It includes smooth enter/exit transitions (`230ms` exit timer, respecting `prefers-reduced-motion`), `Escape` key and backdrop dismissal toggles, automatic `document.body` scroll locking while open, three content projection slots (header, scrollable body, and auto-collapsing footer), and full CSS custom property parameterization plus `CoColorDirective` (`[color]`).

### When to use it

- Inspecting or editing record details without leaving a table or list view.
- Secondary filter panels, shopping carts, or contextual settings drawers.
- Left-edge mobile or workspace navigation sheets (`position="left"`).

---

## API Reference

### Exported Types

| Type | Definition | Description |
| --- | --- | --- |
| `CoDrawerPosition` | `'right' \| 'left'` | Edge from which the drawer slides in. |

### Component Metadata (`CoDrawer`)

| Property | Value |
| --- | --- |
| Selector | `co-drawer` |
| Standalone | `true` |
| Change detection | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (exposed input: `color`) |
| Host bindings | `[attr.title]="null"` |
| Imports | `CoIcon` |
| Form control binding | Not a form control — bind visibility via `[(open)]` and handle `(closed)` |

### Projected `ng-content` Slots

| Slot Selector | Placement | Notes |
| --- | --- | --- |
| `[coDrawerHeader]` | Inside `.co-drawer-headings`, beneath `title` and `subtitle` | Optional custom header markup (e.g., status badges, tabs, or avatars). |
| Default (no selector) | Inside `.co-drawer-body` | Main scrollable drawer content (`overflow-y: auto`). |
| `[coDrawerFooter]` | Inside `.co-drawer-footer` | Action bar aligned to the end (`justify-content: flex-end`). Automatically hidden via `:empty` when nothing is projected. |

### Inputs & Model

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | `model()` | `boolean` | `false` | Two-way visibility binding (`[(open)]`). While `true` in a browser, sets `document.body.style.overflow = 'hidden'`. |
| `title` | `input()` | `string` | `''` | Heading rendered as `<h2>` and used as the dialog `aria-label` (falls back to `'Side panel'`). |
| `subtitle` | `input()` | `string` | `''` | Optional secondary description below the title. |
| `position` | `input()` | `CoDrawerPosition` | `'right'` | Anchor edge (`'right'` or `'left'`). |
| `width` | `input()` | `string` | `'440px'` | CSS width applied to the panel (capped by `max-width: 94vw`). |
| `closeOnBackdrop` | `input()` | `boolean` | `true` | When `true`, clicking the blurred backdrop calls `close()`. |
| `closeOnEscape` | `input()` | `boolean` | `true` | When `true`, pressing `Escape` calls `close()`. |
| `closeAriaLabel` | `input()` | `string` | `'Close panel'` | Accessible `aria-label` for the close icon button. |
| `color` | `CoColorDirective` input | `string \| null` | `null` | Per-component color override applied locally via `CoColorDirective`. |

### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `closed` | `void` | Emitted when `close()` transitions the drawer from open to closed (close button, backdrop click, `Escape`, or programmatic `drawer.close()`). Updating `[(open)]` to `false` directly from the parent triggers the exit animation without emitting `closed`. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `close` | `close(): void` | No-op if `!this.open()`. Otherwise sets `open` to `false` and emits `closed`. |

### DI Tokens & Provider Functions

None specific to `CoDrawer`. Injects `PLATFORM_ID`, `DOCUMENT`, and `DestroyRef`.

### Thrown Errors

`CoDrawer` does not throw custom errors.

### CSS Custom Properties

| Token | Fallback | Target |
| --- | --- | --- |
| `--co-z-drawer` | `1300` | Root overlay `z-index`. |
| `--co-drawer-backdrop` | `var(--co-backdrop, rgba(15, 15, 14, 0.52))` | Backdrop fill color behind the blur filter. |
| `--co-backdrop` | `rgba(15, 15, 14, 0.52)` | Base backdrop fallback. |
| `--co-drawer-bg` | `var(--co-surface-layer-1, #ffffff)` | Drawer panel background. |
| `--co-surface-layer-1` | `#ffffff` | Surface layer 1 fallback. |
| `--co-drawer-text` | `var(--co-text-primary, #1d1d1b)` | Panel foreground text and close button hover color. |
| `--co-text-primary` | `#1d1d1b` | Primary text fallback. |
| `--co-drawer-border` | `var(--co-border-subtle, #deded9)` | Panel edge border, header bottom border, and footer top border. |
| `--co-border-subtle` | `#deded9` | Subtle border fallback. |
| `--co-drawer-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28))` | Panel drop shadow. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.28)` | Large shadow fallback. |
| `--co-drawer-font` | `var(--co-font-sans, system-ui, sans-serif)` | Panel font family. |
| `--co-font-sans` | `system-ui, sans-serif` | Sans-serif fallback font. |
| `--co-drawer-muted` | `var(--co-text-secondary, #4a4a46)` | Subtitle and default close button color. |
| `--co-text-secondary` | `#4a4a46` | Secondary text fallback. |
| `--co-surface-layer-2` | `#ecece9` | Close button hover background. |
| `--co-space-2` | `0.5rem` | Gap between projected footer actions. |
| `--co-space-3` | `0.75rem` | Header gap and footer vertical padding. |
| `--co-space-4` | `1rem` | Header vertical padding. |
| `--co-space-5` | `1.5rem` | Horizontal padding (header, body, footer) and body vertical padding. |

---

## Examples

### 1. Quick Start (Header, Body & Footer Slots)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Temporal } from '@js-polyfill/temporal';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-order-inspector',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="drawerOpen.set(true)">Inspect order</button>

    <co-drawer
      #orderDrawer
      title="Order #ORD-4821"
      subtitle="Customer: Studio Norte"
      width="480px"
      [(open)]="drawerOpen"
      (closed)="onDrawerClosed()"
    >
      <div coDrawerHeader>
        <small>Updated {{ updatedAt.toString() }}</small>
      </div>

      <p>Order line items, shipment tracking, and billing summary go here.</p>

      <div coDrawerFooter>
        <button type="button" (click)="orderDrawer.close()">Close</button>
        <button type="button" (click)="markFulfilled(orderDrawer)">Mark fulfilled</button>
      </div>
    </co-drawer>
  `,
})
export class OrderInspectorComponent {
  readonly drawerOpen = signal(false);
  readonly updatedAt = Temporal.Now.instant();

  markFulfilled(drawer: CoDrawer): void {
    console.info('Order marked fulfilled');
    drawer.close();
  }

  onDrawerClosed(): void {
    console.info('Order drawer closed');
  }
}
```

### 2. Left Navigation Sheet with Locked Dismissal

Use `position="left"` for filter/navigation sheets, or set `[closeOnBackdrop]="false"` / `[closeOnEscape]="false"` when editing unsaved form state.

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dirty-edit-drawer',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="open.set(true)">Edit settings</button>

    <co-drawer
      title="Workspace settings"
      position="left"
      width="360px"
      [(open)]="open"
      [closeOnBackdrop]="!hasUnsavedChanges()"
      [closeOnEscape]="!hasUnsavedChanges()"
      closeAriaLabel="Close workspace settings"
    >
      <p>Make changes below. Unsaved changes block backdrop and Escape dismissal.</p>
      <label>
        <input
          type="checkbox"
          [checked]="hasUnsavedChanges()"
          (change)="hasUnsavedChanges.set(!hasUnsavedChanges())"
        />
        Simulate unsaved changes
      </label>
    </co-drawer>
  `,
})
export class DirtyEditDrawerComponent {
  readonly open = signal(false);
  readonly hasUnsavedChanges = signal(false);
}
```

### 3. Dark Mode & Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dark-drawer',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-drawer-theme">
      <co-drawer
        color="#10B981"
        title="Release notes"
        subtitle="December 2026"
        [(open)]="open"
      >
        <p>Customized dark surface, border, and backdrop tokens.</p>
      </co-drawer>
    </div>
  `,
  styles: `
    .dark-drawer-theme {
      --co-drawer-bg: #151921;
      --co-drawer-text: #f3f4f6;
      --co-drawer-muted: #9ca3af;
      --co-drawer-border: #2c3442;
      --co-drawer-backdrop: rgba(4, 6, 10, 0.7);
      --co-drawer-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
      --co-surface-layer-2: #242b37;
    }
  `,
})
export class DarkDrawerComponent {
  readonly open = signal(false);
}
```

### 4. SSR, Scroll Lock & Zoneless Notes

- `document.body.style.overflow` scroll locking, `keydown` listeners, and `matchMedia('(prefers-reduced-motion: reduce)')` are guarded by `isPlatformBrowser`.
- On destroy, `CoDrawer` clears any pending exit timer and resets `document.body.style.overflow = ''` so navigating away while a drawer is open never leaves the page unscrollable.
- The exit slide transition (`230ms` timer, `220ms` CSS animation) is bypassed in SSR and when `prefers-reduced-motion: reduce` is active.
