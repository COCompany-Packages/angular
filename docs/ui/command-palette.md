> **Language:** **English** | [Español](./command-palette.es.md) · [Package README](../../README.md)

# CoCommandPalette (`co-command-palette`)

```ts
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';
```

## Overview

`CoCommandPalette` is a global modal command launcher (`role="dialog"`, `aria-modal="true"`) triggered by `Ctrl+K` / `Cmd+K` or two-way `[(open)]` binding. It provides instant case-insensitive filtering over labels, descriptions, groups, and keywords, full keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), blurred backdrop with spring enter/exit transitions (`190ms` exit timer), shortcut and group badges rendered with `CoBadge`, `prefers-reduced-motion` support, and per-component theming via `CoColorDirective` (`[color]`) and `--co-cmd-*` CSS custom properties.

### When to use it

- Application-wide quick navigation, actions, and search shortcuts in dashboards, admin consoles, or productivity apps.
- Power-user workflows triggered by `Ctrl+K` / `Cmd+K` alongside a clickable search button in the top bar.

---

## API Reference

### Component Metadata (`CoCommandPalette`)

| Property | Value |
| --- | --- |
| Selector | `co-command-palette` |
| Standalone | `true` |
| Change detection | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (exposed input: `color`) |
| Imports | `CoBadge`, `CoIcon` |
| Projected `ng-content` slots | None |
| Form control binding | Not a form control — drive visibility with `[(open)]` and listen to `(commandSelect)` |

### `CoCommandItem` (interface)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique command identifier, used as the `@for` track key. |
| `label` | `string` | Yes | Primary visible command label. Included in search matching. |
| `group` | `string` | No | Optional category label rendered as a neutral `CoBadge`. Included in search matching. |
| `description` | `string` | No | Optional secondary line below the label. Included in search matching. |
| `icon` | `MaterialIcon` | No | Optional leading Material icon colored with `--co-cmd-accent`. |
| `shortcut` | `string` | No | Optional keyboard shortcut badge (e.g., `'G D'`, `'⌘⇧P'`). Highlighted with `--co-cmd-accent` when active. Not included in search matching. |
| `keywords` | `readonly string[]` | No | Optional extra search aliases matched case-insensitively. |
| `disabled` | `boolean` | No | Disables the option button and prevents `execute()` from emitting `commandSelect` or closing. Defaults to `false`. |

### Inputs & Model

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | `model()` | `boolean` | `false` | Controls dialog visibility (`[(open)]`). Opening clears `query`, resets `highlightedIndex` to `0`, and focuses the search input. |
| `commands` | `input()` | `readonly CoCommandItem[]` | `[]` | Available command items to filter and display. |
| `placeholder` | `input()` | `string` | `'Type a command or search…'` | Placeholder and `aria-label` for the search `<input>`. |
| `emptyMessage` | `input()` | `string` | `'No matching commands found.'` | Empty-state text shown when filtering yields zero items. |
| `ariaLabel` | `input()` | `string` | `'Command palette'` | Accessible `aria-label` for the dialog `<section>`. |
| `enableGlobalShortcut` | `input()` | `boolean` | `true` | Enables the global `Ctrl+K` / `Cmd+K` toggle shortcut on `document`. Note: `Escape` closing is also gated by this same flag at the global document level, while `Escape` inside the search input always closes. |
| `color` | `CoColorDirective` input | `string \| null` | `null` | Per-component CSS color override updating `--co-cmd-accent` and `--co-accent`. |

### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `commandSelect` | `CoCommandItem` | Emitted when the user clicks an enabled item or presses `Enter` on the highlighted enabled item. The palette closes immediately afterward. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `close` | `close(): void` | Sets `open` to `false`, triggering the exit transition (or immediate unmount on SSR / reduced motion). |

### Keyboard Interactions

| Key | Scope | Behavior |
| --- | --- | --- |
| `Ctrl+K` / `Cmd+K` | Global (`document`) | Toggles `open` when `enableGlobalShortcut()` is `true`. Calls `preventDefault()`. |
| `Escape` | Global (`document`, when `enableGlobalShortcut()` is `true` and open) or search input | Closes the palette. Calls `preventDefault()`. |
| `ArrowDown` | Search input | Moves highlight to the next filtered item, wrapping around to index `0`. |
| `ArrowUp` | Search input | Moves highlight to the previous filtered item, wrapping around to the last index. |
| `Enter` | Search input | Executes the currently highlighted item (if present and not disabled). |

### DI Tokens & Provider Functions

None specific to `CoCommandPalette`. Injects `PLATFORM_ID`, `DOCUMENT`, and `DestroyRef`.

### Thrown Errors

`CoCommandPalette` does not throw custom errors.

### CSS Custom Properties

| Token | Fallback | Target |
| --- | --- | --- |
| `--co-z-command` | `1400` | Root overlay `z-index`. |
| `--co-cmd-backdrop` | `var(--co-backdrop, rgba(15, 15, 14, 0.52))` | Backdrop fill color behind the blurred overlay. |
| `--co-backdrop` | `rgba(15, 15, 14, 0.52)` | Base backdrop fallback. |
| `--co-cmd-radius` | `var(--co-radius-lg, 10px)` | Dialog corner radius. |
| `--co-radius-lg` | `10px` | Large radius fallback. |
| `--co-cmd-border` | `var(--co-border-subtle, #deded9)` | Dialog outer border and search header bottom divider. |
| `--co-border-subtle` | `#deded9` | Subtle border fallback. |
| `--co-cmd-bg` | `var(--co-surface-layer-1, #ffffff)` | Dialog background. |
| `--co-surface-layer-1` | `#ffffff` | Surface layer 1 fallback. |
| `--co-cmd-text` | `var(--co-text-primary, #1d1d1b)` | Dialog and input foreground text color. |
| `--co-text-primary` | `#1d1d1b` | Primary text fallback. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.3)` | Dialog drop shadow. |
| `--co-cmd-font` | `var(--co-font-sans, system-ui, sans-serif)` | Dialog font family. |
| `--co-font-sans` | `system-ui, sans-serif` | Sans-serif fallback font. |
| `--co-cmd-muted` | `var(--co-text-secondary, #4a4a46)` | Search icon, empty message, and item description text color. |
| `--co-text-secondary` | `#4a4a46` | Secondary text fallback. |
| `--co-radius-sm` | `4px` | Corner radius of each command row button. |
| `--co-cmd-surface` | `var(--co-surface-layer-2, #ecece9)` | Highlighted/hovered command row background. |
| `--co-surface-layer-2` | `#ecece9` | Surface layer 2 fallback. |
| `--co-cmd-accent` | `var(--co-accent, #1652cc)` | Item icon color and active shortcut badge tint. |
| `--co-accent` | `#1652cc` | Base accent fallback. |

> **Active shortcut badge overrides:** For `.co-cmd-item--active .co-cmd-shortcut`, the component sets `--co-badge-color`, `--co-badge-bg`, and `--co-badge-border` from `--co-cmd-accent`.

---

## Examples

### 1. Quick Start (Global `Ctrl+K` / `Cmd+K` Launcher)

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-shell-commands',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="paletteOpen.set(true)">Search (Ctrl+K)</button>

    <co-command-palette
      [(open)]="paletteOpen"
      [commands]="commands"
      (commandSelect)="runCommand($event)"
    />
  `,
})
export class ShellCommandsComponent {
  private readonly router = inject(Router);
  readonly paletteOpen = signal(false);

  readonly commands: readonly CoCommandItem[] = [
    {
      id: 'nav-dashboard',
      label: 'Go to Dashboard',
      group: 'Navigation',
      description: 'Overview metrics and recent activity',
      icon: 'dashboard',
      shortcut: 'G D',
      keywords: ['home', 'overview', 'kpi'],
    },
    {
      id: 'nav-invoices',
      label: 'Open Invoices',
      group: 'Navigation',
      icon: 'receipt_long',
      shortcut: 'G I',
      keywords: ['billing', 'payments'],
    },
    {
      id: 'act-export',
      label: 'Export CSV Report',
      group: 'Actions',
      icon: 'download',
      disabled: true,
    },
  ];

  runCommand(item: CoCommandItem): void {
    switch (item.id) {
      case 'nav-dashboard':
        void this.router.navigateByUrl('/dashboard');
        break;
      case 'nav-invoices':
        void this.router.navigateByUrl('/invoices');
        break;
    }
  }
}
```

### 2. Multiple Palettes (Disabling Global Shortcut on Secondary Instance)

When a page already mounts a global app-wide command palette, set `[enableGlobalShortcut]="false"` on a contextual palette so `Ctrl+K` / `Cmd+K` does not toggle both instances at once.

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-editor-actions',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="actionsOpen.set(true)">Document actions</button>

    <co-command-palette
      #docPalette
      [(open)]="actionsOpen"
      [enableGlobalShortcut]="false"
      ariaLabel="Document actions"
      placeholder="Filter document actions…"
      emptyMessage="No action matches your filter."
      [commands]="docCommands"
      (commandSelect)="handleDocAction($event)"
    />
  `,
})
export class EditorActionsComponent {
  readonly actionsOpen = signal(false);

  readonly docCommands: readonly CoCommandItem[] = [
    { id: 'duplicate', label: 'Duplicate document', icon: 'content_copy', shortcut: '⌘D' },
    { id: 'archive', label: 'Archive document', icon: 'archive', keywords: ['hide', 'close'] },
  ];

  handleDocAction(item: CoCommandItem): void {
    console.info('Executed document action:', item.id);
  }
}
```

### 3. Dark Mode & Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dark-palette',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-theme">
      <co-command-palette
        color="#0891B2"
        [(open)]="open"
        [commands]="commands"
        (commandSelect)="selectedId.set($event.id)"
      />
    </div>
  `,
  styles: `
    .dark-theme {
      --co-cmd-bg: #161a20;
      --co-cmd-surface: #222832;
      --co-cmd-border: #2f3744;
      --co-cmd-text: #f3f4f6;
      --co-cmd-muted: #9ca3af;
      --co-cmd-backdrop: rgba(4, 6, 10, 0.72);
      --co-cmd-radius: 14px;
    }
  `,
})
export class DarkPaletteComponent {
  readonly open = signal(false);
  readonly selectedId = signal<string | null>(null);
  readonly commands: readonly CoCommandItem[] = [
    { id: 'sync', label: 'Sync Workspace', icon: 'sync', group: 'System' },
    { id: 'theme', label: 'Toggle Theme', icon: 'contrast', group: 'Appearance' },
  ];
}
```

### 4. SSR & Zoneless Notes

- Global `keydown` listeners, input auto-focus (`setTimeout(..., 0)`), and `matchMedia('(prefers-reduced-motion: reduce)')` checks are guarded by `isPlatformBrowser`, so SSR renders cleanly without side effects.
- Exit transition (`190ms`) is automatically skipped during SSR and when the user prefers reduced motion.
- All timers and DOM event listeners are cleaned up automatically through `DestroyRef.onDestroy`.
