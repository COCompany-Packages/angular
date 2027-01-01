> **Language:** **English** | [Español](./alert.es.md) · [Package README](../../README.md)

# Alert (`CoAlert`)

```ts
import {
  CoAlert,
  type CoAlertMode,
  type CoAlertVariant,
} from '@co-company/angular/components/ui';
```

`CoAlert` (`<co-alert>`) is an inline semantic alert and banner component supporting two layouts—`simple` (compact single-line) and `detailed` (heading, description, smoothly collapsible details, primary/secondary action buttons, projected content, and dismiss button)—across six visual variants (`info`, `success`, `warning`, `error`, `neutral`, `accent`).

### When to use it
- Inline page or form feedback that must remain visible until resolved or dismissed (unlike ephemeral notifications from `CoToastService`).
- Actionable banners such as quota warnings, scheduled maintenance notices, or deployment error diagnostics with collapsible technical details.
- Responsive layouts where the alert lives inside a narrow sidebar or card (`@container co-alert` adapts spacing and button alignment automatically).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoAlert` | `class` (Component) | `@co-company/angular/components/ui` | Standalone semantic alert / banner component with selector `co-alert`. |
| `CoAlertVariant` | `type` | `@co-company/angular/components/ui` | `'info' \| 'success' \| 'warning' \| 'error' \| 'neutral' \| 'accent'` |
| `CoAlertMode` | `type` | `@co-company/angular/components/ui` | `'simple' \| 'detailed'` |

### `CoAlert` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-alert` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `'[attr.title]': 'null'` (prevents the `title` input from producing a native browser tooltip) |
| Internal Imports | `CoButton`, `CoIcon` |
| DI Tokens / Providers | None |

### `CoAlert` Inputs, Model & Outputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoAlertVariant` | `'info'` | Semantic visual style and default icon/ARIA role. |
| `mode` | `input()` | `CoAlertMode` | `'detailed'` | `'simple'` uses compact single-line spacing and hides `title` and `details`; `'detailed'` displays heading, body, and collapsible `details`. |
| `title` | `input()` | `string` | `''` | Optional bold heading rendered only when `mode === 'detailed'`. |
| `message` | `input()` | `string` | `''` | Main message paragraph rendered in both modes when non-empty. |
| `details` | `input()` | `string` | `''` | Optional expandable technical details block rendered only when `mode === 'detailed'`. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Overrides the default variant icon when provided. |
| `actionLabel` | `input()` | `string` | `''` | Text for the solid pill primary action button. Hidden when empty. |
| `secondaryActionLabel` | `input()` | `string` | `''` | Text for the outline pill secondary action button. Hidden when empty. |
| `dismissible` | `input()` | `boolean` | `false` | Shows the trailing close icon button (`co-alert-close`). |
| `dismissed` | `model()` | `boolean` | `false` | Two-way bindable (`[(dismissed)]`) visibility flag. When `true`, the alert renders nothing. |
| `showDetailsLabel` | `input()` | `string` | `'Show details'` | Toggle label shown when `details` is collapsed. |
| `hideDetailsLabel` | `input()` | `string` | `'Hide details'` | Toggle label shown when `details` is expanded. |
| `closeAriaLabel` | `input()` | `string` | `'Dismiss alert'` | Accessible label applied to the close button. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Custom CSS color overriding accent, background (`15%` mix), and border (`28%` mix). **Intentionally ignored when `variant === 'error'`** to preserve semantic error styling. |
| `actionClick` | `output()` | `OutputEmitterRef<void>` | — | Emitted when the primary action button is clicked. |
| `secondaryActionClick` | `output()` | `OutputEmitterRef<void>` | — | Emitted when the secondary action button is clicked. |
| `closed` | `output()` | `OutputEmitterRef<void>` | — | Emitted after the dismiss button sets `dismissed` to `true`. |

### Projected `ng-content` Slots

| Slot Selector | Location | Purpose |
| --- | --- | --- |
| Default (`<ng-content />`) | Inside `.co-alert-content`, right after `message` and before the collapsible `details` toggle. | Custom rich markup, links, or inline badges inside the alert body. |
| `[coAlertActions]` | Inside `.co-alert-actions`, after the built-in secondary/primary buttons and before the close button. | Custom action controls (e.g., `<co-copy-button>`, `<co-menu>`, or links). |

### Variant Defaults

| Variant | Default `MaterialIcon` | ARIA `role` | Base Accent Token |
| --- | --- | --- | --- |
| `'info'` | `'info'` | `'status'` | `--co-status-info` (`#1652cc`) |
| `'success'` | `'check_circle'` | `'status'` | `--co-status-success` (`#15803d`) |
| `'warning'` | `'warning'` | `'alert'` | `--co-status-warning` (`#b45309`) |
| `'error'` | `'error'` | `'alert'` | `--co-status-error` (`#c91d26`) |
| `'neutral'` | `'notifications'` | `'status'` | `--co-text-secondary` (`#4a4a46`) |
| `'accent'` | `'auto_awesome'` | `'status'` | `--co-accent` (`#1652cc`) |

### Responsive Container Queries & Motion
- `:host` declares `container-type: inline-size; container-name: co-alert;`.
- At `max-width: 640px`, actions wrap beneath the content, aligned with the message column, and the dismiss button pins to the top-right corner (`top: 0.55rem; right: 0.55rem`).
- At `max-width: 420px`, the action row left padding resets to `0`.
- Entry animation (`co-alert-in`, `240ms`), collapsible details transition (`240ms`), and chevron rotation (`220ms`) are disabled under `@media (prefers-reduced-motion: reduce)`.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-alert-radius` | `var(--co-radius-lg, 10px)` | Outer border radius. |
| `--co-alert-border` | `transparent` (variant sets mixed color) | Outer border color. |
| `--co-alert-bg` | `var(--co-status-info-bg, #e8effc)` | Alert background color. |
| `--co-alert-text` | `var(--co-text-primary, #1d1d1b)` | Title color and simple-mode message color. |
| `--co-alert-muted` | `var(--co-text-secondary, #4a4a46)` | Detailed-mode message and details body color. |
| `--co-alert-accent` | `var(--co-accent, #1652cc)` | Icon, toggle link, close button, and action button accent color. |
| `--co-alert-font` | `var(--co-font-sans, system-ui, sans-serif)` | Alert font family. |

---

## Examples

### 1. Basic Simple Banner & Detailed Alert

```html
<!-- Compact single-line status banner -->
<co-alert
  variant="success"
  mode="simple"
  message="Your profile changes were saved."
  [dismissible]="true"
/>

<!-- Detailed warning with localized labels -->
<co-alert
  variant="warning"
  mode="detailed"
  title="Scheduled maintenance window"
  [message]="maintenanceSummary()"
  [details]="maintenanceDetails()"
  showDetailsLabel="View impact"
  hideDetailsLabel="Hide impact"
  actionLabel="Subscribe"
  secondaryActionLabel="Dismiss"
  (actionClick)="subscribeToStatus()"
  (secondaryActionClick)="snoozeNotice()"
/>
```

### 2. Error Handling with Collapsible Diagnostics & `Temporal` Timestamp

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAlert, CoButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  imports: [CoAlert, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-alert
      variant="error"
      mode="detailed"
      title="Webhook delivery failed"
      message="Three consecutive attempts timed out against the configured endpoint."
      [details]="diagnosticLog()"
      [dismissible]="true"
      [(dismissed)]="alertDismissed"
      actionLabel="Retry now"
      secondaryActionLabel="Open logs"
      (actionClick)="retryDelivery()"
      (secondaryActionClick)="openLogs()"
      (closed)="onAlertClosed()"
    >
      <small>Last attempt recorded at {{ lastAttemptIso() }}</small>
      <co-button coAlertActions variant="ghost" size="sm" icon="content_copy" (clicked)="copyTraceId()">
        Copy ID
      </co-button>
    </co-alert>

    @if (alertDismissed()) {
      <co-button variant="outline" size="sm" (clicked)="alertDismissed.set(false)">
        Restore alert
      </co-button>
    }
  `,
})
export class SyncStatusComponent {
  readonly alertDismissed = signal(false);
  readonly lastAttemptIso = signal(Temporal.Now.instant().toString());
  readonly diagnosticLog = signal(
    `POST /hooks/events -> HTTP 504 Gateway Timeout (trace=tr_98a2f) at ${this.lastAttemptIso()}`,
  );

  retryDelivery(): void {
    this.lastAttemptIso.set(Temporal.Now.instant().toString());
  }

  openLogs(): void {
    // Navigate to logs view
  }

  copyTraceId(): void {
    // Copy tr_98a2f via CoClipboardService
  }

  onAlertClosed(): void {
    // Persist dismissed state
  }
}
```

### 3. Custom `[color]` Theming & Error-Safety Behavior

```html
<!-- Custom violet accent applies to info/success/warning/neutral/accent variants -->
<co-alert
  variant="accent"
  mode="detailed"
  title="New AI summary ready"
  message="Review the generated executive brief before sharing."
  color="#7c3aed"
  actionLabel="Preview"
/>

<!-- Error variant intentionally ignores [color] to preserve semantic error contrast -->
<co-alert
  variant="error"
  mode="simple"
  message="Invalid API key. Rotate credentials immediately."
  color="#7c3aed"
/>
```

### SSR & Zoneless Notes
- **SSR safe:** Zero browser-only global APIs (`window`, `document`). Container queries, animations, and ARIA roles are pure HTML/CSS.
- **Zoneless ready:** Uses Angular Signals (`input`, `model`, `output`, `computed`, `signal`) with `ChangeDetectionStrategy.OnPush`.
- **Details DOM behavior:** Collapsed `details` text is conditionally omitted with `@if (detailsExpanded())` while the grid container animates smoothly, keeping screen readers synchronized via `[attr.aria-hidden]="!detailsExpanded()"`.
