> **Language:** **English** | [Español](./copy-button.es.md) · [Package README](../../README.md)

# CoCopyButton (`co-copy-button`)

```ts
import { CoCopyButton, type CoCopyVariant } from '@co-company/angular/components/ui';
```

## Overview

`CoCopyButton` copies text to the clipboard via `CoClipboardService` and displays temporary visual confirmation (swapping `content_copy` for `check` and switching label text and border/color to `--co-copy-success`). It renders either as a compact standalone button (`variant="button"`) or as an inline read-only monospace field with an integrated copy trigger (`variant="field"`), and supports `[color]` theming through `CoColorDirective`.

### When to use it

- Copying API keys, tokens, share URLs, CLI commands, invoice numbers, or referral codes.
- Pairing a masked/abbreviated display string (`displayText`) with a full raw value (`value`) copied behind the scenes.

---

## API Reference

### Exported Types

| Type | Definition | Description |
| --- | --- | --- |
| `CoCopyVariant` | `'button' \| 'field'` | Renders either a standalone button or a bordered inline `<code>` field with a copy trigger. |

### Component Metadata (`CoCopyButton`)

| Property | Value |
| --- | --- |
| Selector | `co-copy-button` |
| Standalone | `true` |
| Change detection | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (exposed input: `color`) |
| Imports | `CoIcon` |
| Projected `ng-content` slots | None |
| Form control binding | Not a form control — provide `[value]` and optionally listen to `(copiedChange)` |

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` (**required**) | — | Exact text written to the clipboard when copying. |
| `displayText` | `string` | `''` | Optional text rendered inside `<code>` in `variant="field"`. Falls back to `value()` when empty. |
| `variant` | `CoCopyVariant` | `'button'` | Visual layout: `'button'` or `'field'`. |
| `label` | `string` | `'Copy'` | Default button text and `aria-label`. |
| `copiedLabel` | `string` | `'Copied'` | Temporary confirmation text and `aria-label` shown after a successful copy. |
| `showLabel` | `boolean` | `true` | Controls text label visibility in `variant="button"` (icon-only when `false`). In `variant="field"`, the label is always shown. |
| `feedbackDurationMs` | `number` | `1600` | Duration (in milliseconds) before the button reverts from the copied state back to idle. |
| `notifyMessage` | `string \| undefined` | `undefined` | Optional custom success message forwarded as `{ successMessage }` to `CoClipboardService.copy()`. When omitted, the service uses `'Copied to clipboard'`. |
| `color` | `string \| null` | `null` | Per-component color override from `CoColorDirective` (updates `--co-accent` on hover). |

### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `copiedChange` | `boolean` | Emits `true` when `CoClipboardService.copy()` succeeds. Note: it does not emit `false` on copy failure or when the feedback timer resets. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `copy` | `copy(): Promise<boolean>` | Invokes `CoClipboardService.copy(this.value(), msg ? { successMessage: msg } : undefined)`. Returns `false` if copying fails (or during SSR). On success sets the copied state, emits `true`, clears any prior timer, and resets after `feedbackDurationMs()`. |

### DI Tokens & Provider Functions

| Service / Token / Provider | Source | Description |
| --- | --- | --- |
| `CoClipboardService` | `@co-company/angular/services` (`providedIn: 'root'`) | Uses `navigator.clipboard.writeText`, falls back to a hidden readonly `<textarea>` + `document.execCommand('copy')`, returns `false` on SSR, and triggers notifications if `CO_CLIPBOARD_NOTIFIER` is provided. Default messages: `'Copied to clipboard'` / `'Failed to copy to clipboard'`. |
| `CO_CLIPBOARD_NOTIFIER` | `@co-company/angular` | Optional `InjectionToken<CoClipboardNotifier>` (`{ notify(message: string, variant: ToastVariant): void }`) consumed by `CoClipboardService`. |
| `provideCoAngular({ clipboardNotifier })` | `@co-company/angular` | Bootstrap helper to register a global toast/snackbar notifier for `CoClipboardService`. |

### Thrown Errors

`CoCopyButton` does not throw custom errors. Both `navigator.clipboard.writeText` and `execCommand` failures are caught inside `CoClipboardService.copy()`, which notifies with `'Failed to copy to clipboard'` (if `CO_CLIPBOARD_NOTIFIER` is registered) and returns `false`.

### CSS Custom Properties

| Token | Fallback | Target |
| --- | --- | --- |
| `--co-copy-radius` | `var(--co-radius-md, 6px)` | Border radius for both field wrapper and button/trigger. |
| `--co-radius-md` | `6px` | Medium radius fallback. |
| `--co-copy-border` | `var(--co-border-subtle, #deded9)` | Border color of field wrapper and button/trigger. |
| `--co-border-subtle` | `#deded9` | Subtle border fallback. |
| `--co-copy-bg` | `var(--co-surface-layer-2, #ecece9)` | Background of the `field` container. |
| `--co-surface-layer-2` | `#ecece9` | Surface layer 2 fallback. |
| `--co-copy-text` | `var(--co-text-primary, #1d1d1b)` | Text color for `<code>` value and buttons. |
| `--co-text-primary` | `#1d1d1b` | Primary text fallback. |
| `--co-copy-font` | `var(--co-font-mono, monospace)` | Font family for `<code>` inside `variant="field"`. |
| `--co-font-mono` | `monospace` | Monospace fallback font. |
| `--co-surface-layer-1` | `#ffffff` | Background of the button / field trigger. |
| `--co-font-sans` | `system-ui, sans-serif` | Button text font family. |
| `--co-accent` | `#1652cc` | Hover border color. |
| `--co-copy-success` | `var(--co-status-success, #15803d)` | Border and text color during the temporary copied state. |
| `--co-status-success` | `#15803d` | Semantic success fallback color. |

---

## Examples

### 1. Quick Start (Compact Button & Icon-Only Trigger)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCopyButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-share-actions',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-copy-button
      [value]="shareUrl()"
      label="Copy link"
      copiedLabel="Link copied"
      notifyMessage="Share URL copied to clipboard"
      (copiedChange)="onCopied()"
    />

    <!-- Icon-only compact trigger -->
    <co-copy-button
      [value]="shareUrl()"
      [showLabel]="false"
      label="Copy share link"
      [feedbackDurationMs]="2200"
    />
  `,
})
export class ShareActionsComponent {
  readonly shareUrl = signal('https://app.example.com/reports/q4-2026');

  onCopied(): void {
    console.info('Share link copied successfully.');
  }
}
```

### 2. Masked Inline Field Variant (`displayText` vs. `value`)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCopyButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-api-key-row',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-copy-button
      variant="field"
      [value]="secretKey()"
      displayText="co_live_••••••••••••8f3a"
      label="Copy key"
      copiedLabel="Copied"
      notifyMessage="API key copied — keep it secret."
    />
  `,
})
export class ApiKeyRowComponent {
  readonly secretKey = signal('co_live_a91f02b4c8d1e7f38f3a');
}
```

### 3. Global Clipboard Notifier & Dark/Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { provideCoAngular, type ToastVariant } from '@co-company/angular';
import { CoCopyButton } from '@co-company/angular/components/ui';

// Register once in app.config.ts to receive toast notifications from CoCopyButton / CoClipboardService:
export const clipboardProviders = [
  provideCoAngular({
    clipboardNotifier: {
      notify(message: string, variant: ToastVariant) {
        console.log(`[${variant}] ${message}`);
      },
    },
  }),
];

@Component({
  selector: 'app-cli-snippet',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-snippet">
      <co-copy-button
        #cmdCopy
        variant="field"
        color="#38BDF8"
        value="pnpm --filter @co-company/angular build"
        label="Copy"
        copiedLabel="Copied"
      />
      <button type="button" (click)="runCopy()">Trigger copy programmatically</button>
    </div>
  `,
  styles: `
    .dark-snippet {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: 10px;
      background: #14161a;
      --co-copy-bg: #1e2228;
      --co-surface-layer-1: #272c35;
      --co-copy-border: #333a45;
      --co-copy-text: #f3f4f6;
      --co-copy-success: #4ade80;
    }
  `,
})
export class CliSnippetComponent {
  private readonly cmdCopy = viewChild<CoCopyButton>('cmdCopy');

  async runCopy(): Promise<void> {
    const ok = await this.cmdCopy()?.copy();
    if (!ok) {
      console.warn('Clipboard copy was unavailable or denied.');
    }
  }
}
```

### 4. SSR & Zoneless Notes

- Calling `copy()` on the server returns `Promise<false>` safely without touching `navigator` or `document.body`.
- The feedback reset timer is cleared automatically in `DestroyRef.onDestroy`.
- Because `copied` is a signal, `OnPush` and zoneless applications update both entering and exiting the copied state automatically.
