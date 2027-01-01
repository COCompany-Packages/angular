> **Language:** **English** | [Español](./toast.es.md) · [Package README](../../README.md)

# Toast (`@co-company/angular/components/toast`)

```ts
import {
  CO_TOAST_CONFIG,
  provideCoToast,
  CoSimpleToast,
  CoDetailedToast,
  CoToastService,
  type CoToastConfig,
  type ToastAppearance,
} from '@co-company/angular/components/toast';
```

Standalone notification system built on Angular Material `MatSnackBar` with two layouts (`CoSimpleToast` and `CoDetailedToast`), four semantic variants (`info`, `success`, `warning`, `error`), four surface appearances (`accent-left`, `soft`, `minimal`, `solid`), expandable details, optional source attribution, up to 5 quick-action buttons, and global configuration via `provideCoToast` / `CO_TOAST_CONFIG`.

### When to use it
- Ephemeral, non-blocking feedback after mutations (saved changes, queued jobs, copied links) using `CoToastService.simple(...)`.
- Rich operational notifications with a heading, collapsible body, originating service label, persistence, or action buttons (retry, inspect logs, undo) using `CoToastService.detailed(...)`.
- Applications requiring unified defaults for position, duration, appearance, and localized labels via `provideCoToast(...)`.

> Additional consumed types (`ToastVariant`, `ToastPosition`, `ToastAction`, `SimpleToastData`, `DetailedToastData`, `ToastServiceDetail`) are imported from `@co-company/angular`.
> Include `@co-company/angular/styles/tokens.css` so `.co-toast-panel-reset` removes default MDC Snackbar surface padding, background, and shadow.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CO_TOAST_CONFIG` | `const` (`InjectionToken<CoToastConfig>`) | `@co-company/angular/components/toast` | Injection token supplying global defaults to `CoToastService`. |
| `provideCoToast` | `function` | `@co-company/angular/components/toast` | Environment provider helper registering `CO_TOAST_CONFIG`. |
| `CoToastConfig` | `interface` (re-exported type) | `@co-company/angular/components/toast` | Global configuration options accepted by `provideCoToast`. |
| `ToastAppearance` | `type` (re-exported type) | `@co-company/angular/components/toast` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` |
| `CoSimpleToast` | `class` (Component) | `@co-company/angular/components/toast` | Compact single-line toast component (`co-simple-toast`). |
| `CoDetailedToast` | `class` (Component) | `@co-company/angular/components/toast` | Multi-line expandable toast component with optional source and actions (`co-detailed-toast`). |
| `CoToastService` | `class` (Injectable) | `@co-company/angular/components/toast` | Root-provided service opening simple and detailed toasts via `MatSnackBar`. |

---

### DI Token & Provider Function

```ts
export const CO_TOAST_CONFIG = new InjectionToken<CoToastConfig>('CO_TOAST_CONFIG');

export function provideCoToast(config: CoToastConfig): EnvironmentProviders
```

`CoToastConfig` (re-exported from `@co-company/angular`):

| Property | Type | Required | Effective Default in `CoToastService` | Description |
| --- | --- | --- | --- | --- |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Default visual surface style for all toasts. |
| `position` | `ToastPosition` | No | `{ horizontal: 'end', vertical: 'top' }` | Default viewport placement (`MatSnackBarHorizontalPosition`, `MatSnackBarVerticalPosition`). |
| `durationMs` | `number` | No | `5000` | Default auto-dismiss duration (ms) for `simple(...)`. |
| `detailedDurationMs` | `number` | No | `6000` | Default auto-dismiss duration (ms) for non-persistent `detailed(...)`. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Default accessible label on the close icon button. |
| `sourcePrefix` | `string` | No | `'Source:'` | Default prefix rendered before `source` in `CoDetailedToast`. |

---

### `CoToastService` (`providedIn: 'root'`)

#### `simple(message, variant?, position?, durationMs?, appearance?)`

```ts
simple(
  message: string,
  variant: ToastVariant = 'info',
  position?: ToastPosition,
  durationMs?: number,
  appearance?: ToastAppearance,
): MatSnackBarRef<CoSimpleToast>
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | `string` | — | Notification message text (rendered inside `role="status"`). |
| `variant` | `ToastVariant` | `'info'` | `'info' \| 'success' \| 'warning' \| 'error'`. Sets icon and `--co-toast-accent`. |
| `position` | `ToastPosition` | `CO_TOAST_CONFIG.position` or `{ horizontal: 'end', vertical: 'top' }` | Viewport snackbar position. |
| `durationMs` | `number` | `CO_TOAST_CONFIG.durationMs` or `5000` | Auto-dismiss timeout in milliseconds. |
| `appearance` | `ToastAppearance` | `CO_TOAST_CONFIG.appearance` or `'accent-left'` | Surface appearance override. |

#### `detailed(config)`

```ts
detailed(config: ToastServiceDetail): MatSnackBarRef<CoDetailedToast>
```

| `ToastServiceDetail` Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Bold toast heading. |
| `message` | `string` | Yes | — | Notification body text. |
| `source` | `string` | No | `undefined` | Module, service, or workflow origin label. |
| `variant` | `ToastVariant` | No | `'info'` | Semantic variant controlling icon and accent color. |
| `appearance` | `ToastAppearance` | No | `CO_TOAST_CONFIG.appearance` or `'accent-left'` | Surface appearance override. |
| `position` | `ToastPosition` | No | `CO_TOAST_CONFIG.position` or `{ horizontal: 'end', vertical: 'top' }` | Viewport snackbar position. |
| `expandable` | `boolean` | No | `true` | Shows expand/collapse toggle (`expand_less` / `expand_more`). Starts expanded. |
| `actions` | `readonly ToastAction[]` | No | `undefined` | Action buttons (`{ label: string; callback: () => void }`). **Sliced to at most 5 items** (`actions?.slice(0, 5)`). |
| `persistent` | `boolean` | No | `false` | When `true`, sets `duration: undefined` so the toast stays open until dismissed or an action runs. |

Both methods pass `panelClass: ['co-toast-panel-reset']` to `MatSnackBar.openFromComponent`.

---

### `CoSimpleToast` & `CoDetailedToast`

#### Component Metadata

| Component | Selector | Standalone | Change Detection | Host Directives | `ng-content` | Public Properties |
| --- | --- | --- | --- | --- | --- | --- |
| `CoSimpleToast` | `co-simple-toast` | `true` | Default | `CoColorDirective` (`[color]`) | None | `data: SimpleToastData`, `snackBarRef: MatSnackBarRef<CoSimpleToast>` |
| `CoDetailedToast` | `co-detailed-toast` | `true` | Default | `CoColorDirective` (`[color]`) | None | `data: DetailedToastData`, `snackBarRef: MatSnackBarRef<CoDetailedToast>` |

Clicking an action button inside `CoDetailedToast` calls `action.callback()` and immediately dismisses the toast via `this.snackBarRef.dismiss()`.

#### Variant → Icon & Accent Mapping

| `ToastVariant` | `MaterialIcon` | Default `--co-toast-accent` Token |
| --- | --- | --- |
| `'info'` | `'info'` | `var(--co-status-info, #1652cc)` |
| `'success'` | `'check_circle'` | `var(--co-status-success, #15803d)` |
| `'warning'` | `'warning'` | `var(--co-status-warning, #b45309)` |
| `'error'` | `'error'` | `var(--co-status-error, #c91d26)` |

#### Appearances (`ToastAppearance`)

| Value | Visual Behavior |
| --- | --- |
| `'accent-left'` | Default surface with a thick colored left border (`--co-toast-border-left-width`, default `4px`). |
| `'soft'` | Tinted background (`13%` accent mix) and subtle tinted border (`30%` accent mix). |
| `'minimal'` | Neutral card surface and border; semantic accent appears on the leading icon. |
| `'solid'` | Filled accent background with adaptive `light-dark(#ffffff, #141413)` foreground text and button colors. |

#### `SimpleToastData` (`MAT_SNACK_BAR_DATA`)

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `string` | Yes | — | Toast message text. |
| `variant` | `ToastVariant` | Yes | — | Semantic variant. |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Surface appearance. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Accessible close button label. |

#### `DetailedToastData` (`MAT_SNACK_BAR_DATA`)

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Bold heading. |
| `message` | `string` | Yes | — | Body text shown when expanded (or when `expandable` is `false`). |
| `source` | `string` | No | `undefined` | Optional origin label. |
| `variant` | `ToastVariant` | Yes | — | Semantic variant. |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Surface appearance. |
| `expandable` | `boolean` | Yes | — | Controls collapse toggle visibility. |
| `actions` | `readonly ToastAction[]` | No | `undefined` | Quick-action buttons. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Accessible close button label. |
| `sourcePrefix` | `string` | No | `'Source:'` | Prefix displayed before `source`. |

---

### CSS Custom Properties (`--co-*`)

| Token | Default (`tokens.css` / Component Fallback) | Purpose |
| --- | --- | --- |
| `--co-toast-accent` | Derived from `--co-status-*` per variant | Accent color for icon, left border, soft tint, and solid background. |
| `--co-toast-bg` | `var(--co-surface-layer-1, #ffffff)` | Toast card background. |
| `--co-toast-border` | `var(--co-border-subtle, #deded9)` | Outer border color. |
| `--co-toast-border-left-width` | `4px` | Accent stripe width in `'accent-left'` appearance. |
| `--co-toast-text` | `var(--co-text-primary, #1d1d1b)` | Primary message and heading text color. |
| `--co-toast-muted` | `var(--co-text-secondary, #4a4a46)` | Body text color inside `CoDetailedToast`. |
| `--co-toast-helper` | `var(--co-text-helper, #61615c)` | Source attribution text color inside `CoDetailedToast`. |
| `--co-toast-radius` | `var(--co-radius-md, 6px)` | Outer border radius. |
| `--co-toast-shadow` | `var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.14))` | Elevation shadow. |
| `--co-toast-min-width` | `260px` | Minimum width of `CoSimpleToast`. |
| `--co-toast-max-width` | `440px` (`CoDetailedToast` fallback: `460px`) | Maximum width of toast cards. |
| `--co-toast-padding` | `0.625rem 0.75rem 0.625rem 1rem` | Padding of `CoSimpleToast`. |
| `--co-toast-font` | `var(--co-font-sans, system-ui, sans-serif)` | Toast font family. |

---

## Examples

### 1. Global Configuration with `provideCoToast`

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoToast } from '@co-company/angular/components/toast';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoToast({
      appearance: 'soft',
      position: { horizontal: 'end', vertical: 'bottom' },
      durationMs: 4000,
      detailedDurationMs: 8000,
      closeAriaLabel: 'Dismiss notification',
      sourcePrefix: 'Origin:',
    }),
  ],
};
```

### 2. Simple Notifications Across Variants & Appearances

```ts
import { Component, inject } from '@angular/core';
import { CoToastService } from '@co-company/angular/components/toast';

@Component({
  selector: 'app-save-toolbar',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.5rem;">
      <button type="button" (click)="notifySaved()">Save</button>
      <button type="button" (click)="notifyWarning()">Warn</button>
    </div>
  `,
})
export class SaveToolbarComponent {
  private readonly toast = inject(CoToastService);

  notifySaved(): void {
    this.toast.simple(
      'Settings saved successfully.',
      'success',
      { horizontal: 'end', vertical: 'top' },
      3500,
      'solid',
    );
  }

  notifyWarning(): void {
    this.toast.simple('API rate limit is above 85%.', 'warning', undefined, 5000, 'accent-left');
  }
}
```

### 3. Persistent Detailed Error Toast with Actions & `Temporal` Timestamp

```ts
import { Component, inject } from '@angular/core';
import { CoToastService } from '@co-company/angular/components/toast';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  template: `<button type="button" (click)="simulateFailure()">Trigger sync error</button>`,
})
export class SyncStatusComponent {
  private readonly toast = inject(CoToastService);

  simulateFailure(): void {
    const time = Temporal.Now.plainTimeISO().toString({ smallestUnit: 'second' });

    const ref = this.toast.detailed({
      title: 'Catalog sync failed',
      message: `Could not reach the inventory endpoint at ${time}.`,
      source: 'CatalogSyncService',
      variant: 'error',
      appearance: 'soft',
      expandable: true,
      persistent: true, // Stays open until closed or an action is clicked
      position: { horizontal: 'end', vertical: 'bottom' },
      actions: [
        { label: 'Retry now', callback: () => this.retrySync() },
        { label: 'View logs', callback: () => console.info('Opening sync logs…') },
      ],
    });

    ref.afterDismissed().subscribe(() => {
      console.info('Error toast dismissed.');
    });
  }

  private retrySync(): void {
    this.toast.simple('Retry queued.', 'info', undefined, 3000, 'minimal');
  }
}
```

### 4. Integration with `CO_CLIPBOARD_NOTIFIER`

Wire `CoToastService` into `provideCoAngular` so `<co-copy-button>` automatically surfaces copy confirmations and errors as toasts:

```ts
import { inject } from '@angular/core';
import { CO_CLIPBOARD_NOTIFIER } from '@co-company/angular';
import { CoToastService } from '@co-company/angular/components/toast';

export const clipboardToastProvider = {
  provide: CO_CLIPBOARD_NOTIFIER,
  useFactory: () => {
    const toast = inject(CoToastService);
    return {
      notify: (message: string, variant: 'info' | 'success' | 'warning' | 'error') => {
        toast.simple(message, variant, undefined, 2500);
      },
    };
  },
};
```

### Theming & Light/Dark Notes
- `'solid'` appearance uses CSS `light-dark(#ffffff, #141413)` and `color-mix(...)` for contrast-safe text and hover states in both light and dark modes.
- Make sure `@co-company/angular/styles/tokens.css` is loaded so `.co-toast-panel-reset` removes Angular Material's default snackbar background, shadow, and inner padding.
- Note that Angular Material displays one snackbar at a time per `MatSnackBar` overlay container; opening a new toast replaces the currently visible one.
