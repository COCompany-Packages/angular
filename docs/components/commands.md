> **Language:** **English** | [Español](./commands.es.md) · [Package README](../../README.md)

# Commands (`@co-company/angular/components/commands`)

```ts
import {
  BROWSER_RESERVED_SHORTCUTS,
  CO_COMMANDS_CONFIG,
  CO_COMMANDS_INITIAL,
  CoCommandPaletteDialog,
  CoCommandService,
  CoCommandTrigger,
  detectMacPlatform,
  formatShortcutForOs,
  isEditableEventTarget,
  isReservedBrowserShortcut,
  matchesKeyboardEvent,
  parseShortcut,
  provideCommands,
  type CoCommand,
  type CoCommandAction,
  type CoCommandCallbackAction,
  type CoCommandCancelAction,
  type CoCommandConflict,
  type CoCommandExecutionContext,
  type CoCommandExecutionResult,
  type CoCommandModalAction,
  type CoCommandNavigateAction,
  type CoCommandPaletteDialogContext,
  type CoCommandPaletteDialogData,
  type CoCommandRegisterOptions,
  type CoCommandScope,
  type CoCommandsConfig,
  type CoCommandTriggerSource,
  type NormalizedShortcut,
} from '@co-company/angular/components/commands';
```

## Overview & When to Use

`@co-company/angular/components/commands` provides a centralized command registry, cross-platform keyboard shortcut dispatcher, OS-aware trigger button, and accessible `MatDialog`-backed Command Palette.

Use it when your application needs:
- A single registry for global and modal-scoped actions executable from shortcuts, the Command Palette, or programmatic calls.
- Cross-platform shortcuts using the `mod` modifier (`⌘` on macOS/iOS, `Ctrl` on Windows/Linux) with built-in rejection of browser-reserved combinations (`mod+w`, `mod+t`, `mod+n`, etc.).
- Automatic `DestroyRef` cleanup for component-scoped commands and automatic `'modal'` scope detection when registered inside a `MatDialog`.
- Protection against firing shortcuts inside editable inputs (unless `allowInInputs: true`), during IME composition (`event.isComposing` / `keyCode === 229`), and on key repeats (`event.repeat`).
- Discriminated command actions supporting eager/lazy `MatDialog` modals, Angular `Router` navigation, `AbortSignal` cancellation, and async callbacks.

---

## API Reference

### Providers & DI Tokens

| Symbol | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `CO_COMMANDS_INITIAL` | `InjectionToken` | `InjectionToken<readonly CoCommand[]>` | Multi-provider token storing initial commands supplied via `provideCommands()`. Read internally as `readonly (readonly CoCommand[])[]` and registered with `{ autoCleanup: false }`. |
| `CO_COMMANDS_CONFIG` | `InjectionToken` | `InjectionToken<CoCommandsConfig>` | Optional configuration token for the palette shortcut, labels, width, and color override. |
| `provideCommands` | `function` | `(commands: readonly CoCommand[], config?: CoCommandsConfig) => EnvironmentProviders` | Registers initial commands (multi-provided, so it can be called in root and feature routes without overwriting prior registrations) and optional config, then eagerly instantiates `CoCommandService` via `provideEnvironmentInitializer()` so keyboard listeners are active immediately. |

#### `CoCommandsConfig` Defaults

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `paletteShortcut` | `string \| null` | `'mod+k'` | Global shortcut that toggles the command palette. Pass `null` to disable. Reserved browser shortcuts are ignored with a warning. |
| `palettePlaceholder` | `string` | `'Type a command or search…'` | Placeholder and `aria-label` for the palette search input. |
| `paletteEmptyMessage` | `string` | `'No matching commands found.'` | Status text shown when no commands match the query. |
| `paletteAriaLabel` | `string` | `'Command palette'` | Accessible label for the dialog region, listbox, and `MatDialogConfig.ariaLabel`. |
| `paletteWidth` | `string` | `'min(580px, 94vw)'` | Width passed to `MatDialog.open()`. |
| `color` | `string \| null` | `null` | Optional CSS color override passed to `CoCommandPaletteDialog` and applied via `applyColorVarsToElement()`. |

---

### `CoCommandService`

Singleton service (`@Injectable({ providedIn: 'root' })`) managing command registration, conflict detection, OS detection, shortcut dispatching, `AbortController` tracking, and the Command Palette dialog.

**Optional injected dependencies:** `Router`, `CO_LOGGER` (`@co-company/angular/services`).  
**Required injected dependencies:** `PLATFORM_ID`, `DOCUMENT`, `MatDialog`, `DestroyRef`.

#### Reactive Signals & Properties

| Property | Type | Description |
| --- | --- | --- |
| `commands` | `Signal<readonly CoCommand[]>` | Computed reactive list of all currently registered commands. |
| `activeOperationIds` | `Signal<readonly string[]>` | Read-only signal listing IDs of in-flight commands tracked by an `AbortController`. |
| `conflicts` | `Signal<readonly CoCommandConflict[]>` | Computed list of shortcut collisions detected within the same `scope` (grouped by `scope::canonical`). |
| `paletteShortcut` | `string \| null` | Canonical resolved shortcut for toggling the palette (e.g. `'mod+k'`), or `null` if disabled or browser-reserved. |

#### Public Methods

| Method | Parameters | Return Type | Behavior |
| --- | --- | --- | --- |
| `isMac()` | — | `boolean` | Returns `true` in a browser running on macOS/iOS; `false` on SSR or Windows/Linux. |
| `formatShortcut(shortcut)` | `shortcut: string \| undefined \| null` | `string` | Formats a shortcut string for the current OS (e.g. `⌘K` on macOS, `Ctrl+K` on Windows/Linux). Returns `''` for invalid/empty values. |
| `register(command, options?)` | `command: CoCommand`, `options?: CoCommandRegisterOptions` | `() => void` | Registers a command (replacing any prior command with the same `id`) and returns an idempotent teardown function. Inside an injection context (when `autoCleanup !== false`), automatically looks up `DestroyRef` for teardown and `MatDialogRef` to default `scope` to `'modal'`. Logs warnings via `CO_LOGGER` for browser-reserved shortcuts, invalid shortcuts, and same-scope shortcut collisions. |
| `registerMany(commands, options?)` | `commands: readonly CoCommand[]`, `options?: CoCommandRegisterOptions` | `() => void` | Registers multiple commands with the same options and returns a single teardown function that unregisters all of them. |
| `unregister(id)` | `id: string` | `void` | Removes the command matching `id` from the registry. |
| `isEnabled(command)` | `command: CoCommand` | `boolean` | Evaluates `command.enabled`: defaults to `true`; invokes getter/signal if it is a function. |
| `isRunning(id)` | `id: string` | `boolean` | Returns `true` if `id` currently has an active `AbortController` tracked in memory. |
| `cancelOperation(id, reason?)` | `id: string`, `reason?: unknown` | `boolean` | Aborts the active operation for `id` with optional `reason`. Returns `false` if no active controller exists. |
| `execute(id, triggeredBy?)` | `id: string`, `triggeredBy: CoCommandTriggerSource = 'api'` | `Promise<CoCommandExecutionResult>` | Runs the command action with a fresh `AbortController` (superseding any previous in-flight run of the same `id` with reason `'superseded'`). Returns `{ id, executed: false, reason }` for `'not-found'`, `'disabled'`, `'aborted'`, or `'error'`. |
| `openPalette(options?)` | `options?: Partial<CoCommandsConfig>` | `MatDialogRef<CoCommandPaletteDialog>` | Opens the Command Palette `MatDialog` (or focuses the search input if already open). Uses `width: options?.paletteWidth ?? config.paletteWidth`, `maxWidth: '94vw'`, `position: { top: 'min(12vh, 96px)' }`, `panelClass: 'co-cmd-dialog-panel'`, `backdropClass: 'co-cmd-dialog-backdrop'`, `autoFocus: 'first-tabbable'`, and `restoreFocus: true`. |
| `togglePalette(options?)` | `options?: Partial<CoCommandsConfig>` | `void` | Closes the palette if currently open; otherwise calls `openPalette(options)`. |

#### Scope Ranking & Dispatch Precedence

When multiple commands match a keyboard event (or when ordering commands in the palette):
1. **Scope rank:** `'modal'` (only when a non-palette `MatDialog` is open) = `1000` > custom scope strings = `200` > `'global'` = `100`.
2. **Priority:** higher numeric `command.priority` (default `0`) wins.
3. **Order:**
   - Keyboard dispatch: most recently registered entry wins (`b.order - a.order`).
   - Palette listing: earliest registered entry appears first (`a.order - b.order`).

When a non-palette modal is open and the user presses the palette shortcut (default `mod+k`), a `'modal'`-scoped command bound to that same shortcut executes instead of toggling the palette. While the palette itself is open, background commands are suppressed (though matching non-editable shortcuts still call `event.preventDefault()` to block browser defaults like `Ctrl+S`).

#### Errors Handled by `execute()`

Errors thrown inside `execute()` are caught, logged via `CO_LOGGER?.error(...)` (unless aborted), and returned in `CoCommandExecutionResult` with `executed: false`, `reason: 'error'`, and the caught `error`:

| Condition | Exact Error Message |
| --- | --- |
| `action.type === 'modal'` with neither `component` nor `loadComponent` | ``Command "${id}" modal action requires "component" or "loadComponent".`` |
| `action.type === 'navigate'` when Angular `Router` is not provided | ``Command "${id}" navigate action requires Angular Router.`` |

On service destruction (`serviceDestroyRef.onDestroy`), the global `keydown` capture listener is removed and all in-flight operations are aborted with reason `'service-destroyed'`.

---

### `CoCommandTrigger`

OS-aware button that renders the formatted palette shortcut badge and opens the Command Palette.

- **Selector:** `co-command-trigger`
- **Standalone:** `true`
- **Change detection:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoButton`
- **Host directives:** `CoColorDirective` (exposes `[color]` input)
- **Projected `ng-content` slots:** None (label is provided via the `label` input)
- **Outputs / Models / Public methods:** None

#### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Commands'` | Button text label. |
| `icon` | `MaterialIcon` | `'search'` | Leading icon forwarded to `co-button`. |
| `variant` | `CoButtonVariant` | `'outline'` | Visual variant forwarded to `co-button`. |
| `size` | `CoButtonSize` | `'sm'` | Button size forwarded to `co-button`. |
| `shape` | `CoButtonShape` | `'default'` | Button shape forwarded to `co-button`. |
| `disabled` | `boolean` | `false` | Disables the trigger button. |
| `shortcut` | `string \| null` | `null` | Shortcut displayed in the badge. When `null`, falls back to `CoCommandService.paletteShortcut`. |
| `ariaLabel` | `string` | `''` | Explicit `aria-label`. When blank, computes `${label} (${formattedShortcut})` or `${label}`. |
| `placeholder` | `string \| undefined` | `undefined` | Optional override for `palettePlaceholder` when opening the palette from this trigger. |
| `emptyMessage` | `string \| undefined` | `undefined` | Optional override for `paletteEmptyMessage` when opening the palette from this trigger. |
| `color` *(host directive)* | `string` (via `CoColorDirective`) | — | Custom color accent propagated to both the button and the opened palette dialog (`data.color`). |

---

### `CoCommandPaletteDialog`

Accessible `MatDialog` content component with instant filtering across `label`, `description`, `group`, and `keywords`, section grouping, keyboard navigation, ARIA combobox/listbox semantics, running status badges, and OS-aware shortcut chips.

- **Selector:** `co-command-palette-dialog`
- **Standalone:** `true`
- **Change detection:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoBadge`, `CoIcon`
- **Host directives:** `CoColorDirective` (exposes `[color]` input)
- **Injected dialog data:** `MAT_DIALOG_DATA` typed as `CoCommandPaletteDialogContext`
- **Inputs / Outputs / Models / Projected `ng-content` slots:** None

#### Public Properties & Methods

| Member | Type / Signature | Description |
| --- | --- | --- |
| `dialogRef` | `MatDialogRef<CoCommandPaletteDialog>` | Reference to the hosting Material dialog. |
| `data` | `CoCommandPaletteDialogContext` | Context payload injected via `MAT_DIALOG_DATA`. |
| `focusSearch()` | `() => void` | Focuses the internal `#queryInput` search box (called by `CoCommandService.openPalette()` if already open). |

#### Keyboard Navigation & ARIA

- Input uses `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true"`, `aria-controls="co-cmd-dlg-listbox"`, and `aria-activedescendant="co-cmd-opt-{index}"`.
- Results container uses `role="listbox"`; empty state uses `role="status"`; group headers use `role="presentation"`; items use `role="option"` with `aria-selected` and `aria-disabled`.
- Keys handled inside the search input: `ArrowDown` (next, wraps), `ArrowUp` (previous, wraps), `Home` (first), `End` (last), `Enter` (closes dialog with command ID and executes highlighted enabled command), `Escape` (closes dialog).

#### CSS Custom Properties & Overlay Classes

| Token / Class | Fallback / Default | Purpose |
| --- | --- | --- |
| `--co-cmd-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family of the palette host. |
| `--co-cmd-text` | `var(--co-text-primary, #1d1d1b)` | Primary text and input color. |
| `--co-cmd-bg` | `var(--co-surface-layer-1, #ffffff)` | Host background color. |
| `--co-cmd-border` | `var(--co-border-subtle, #deded9)` | Search bar bottom border color. |
| `--co-cmd-muted` | `var(--co-text-secondary, #4a4a46)` | Search icon, description, and empty message color. |
| `--co-cmd-surface` | `var(--co-surface-layer-2, #ecece9)` | Active/highlighted option background. |
| `--co-cmd-accent` | `var(--co-accent, #1652cc)` | Icon color, focus-visible outline, and active shortcut chip tint (`--co-badge-color`, `--co-badge-bg`, `--co-badge-border`). |
| `--co-text-helper` | `#61615c` | Input placeholder and group header text color. |
| `--co-radius-sm` | `4px` | Option item border radius. |
| `.co-cmd-dialog-panel` | *(panelClass)* | Class applied by `CoCommandService.openPalette()` to the `MatDialog` panel. |
| `.co-cmd-dialog-backdrop` | *(backdropClass)* | Class applied by `CoCommandService.openPalette()` to the `MatDialog` backdrop. |

When `data.color` is provided, the constructor invokes `applyColorVarsToElement(this.hostEl.nativeElement, this.data.color)`.

---

### Shortcut Utilities

| Symbol | Kind | Signature | Description |
| --- | --- | --- | --- |
| `BROWSER_RESERVED_SHORTCUTS` | `const` | `ReadonlySet<string>` | Set of 11 browser-reserved combinations that cannot be reliably intercepted: `'mod+w'`, `'mod+t'`, `'mod+n'`, `'mod+q'`, `'mod+r'`, `'mod+l'`, `'mod+shift+t'`, `'mod+shift+n'`, `'mod+shift+w'`, `'mod+tab'`, `'mod+shift+tab'`. |
| `NormalizedShortcut` | `interface` | See Types table | Parsed shortcut descriptor returned by `parseShortcut()`. |
| `detectMacPlatform` | `function` | `(isBrowser: boolean) => boolean` | Returns `false` when `!isBrowser` or `navigator` is undefined. Checks `navigator.userAgentData?.platform \|\| navigator.platform \|\| navigator.userAgent` against `/mac\|iphone\|ipad\|ipod/i`. |
| `parseShortcut` | `function` | `(raw: string \| undefined \| null) => NormalizedShortcut \| null` | Parses modifier + key strings (case-insensitive, trimmed, split on `+`). Modifier aliases: `mod`/`cmdorctrl`/`primary` → `mod`, `ctrl`/`control` → `ctrl`, `meta`/`cmd`/`command`/`super` → `meta`, `alt`/`option`/`opt` → `alt`, `shift` → `shift`. Key aliases: `esc`/`escape` → `'escape'`, `return`/`enter` → `'enter'`, `space`/`spacebar` → `' '`, `up`/`down`/`left`/`right` → arrow names, `del` → `'delete'`, `bs` → `'backspace'`, `plus` → `'+'`. Returns `null` if empty or missing a non-modifier key. |
| `isReservedBrowserShortcut` | `function` | `(raw: string \| undefined \| null) => boolean` | Returns `true` if the parsed canonical shortcut is in `BROWSER_RESERVED_SHORTCUTS`, including explicit `ctrl+<key>` or `meta+<key>` equivalents when neither `mod` nor `alt` is set. |
| `matchesKeyboardEvent` | `function` | `(parsed: NormalizedShortcut, event: KeyboardEvent, isMac: boolean) => boolean` | Checks exact modifier state (mapping `mod` to `metaKey` on macOS or `ctrlKey` otherwise), compares normalized `event.key`, and falls back to physical `event.code` (`KeyA`–`KeyZ`, `Digit0`–`Digit9`) for Option+letter or non-Latin layouts. |
| `formatShortcutForOs` | `function` | `(raw: string \| undefined \| null, isMac: boolean) => string` | Formats a parsed shortcut using macOS symbols (`⌃`, `⌥`, `⇧`, `⌘`, concatenated) or `Ctrl+Meta+Alt+Shift+<Key>`. Key display labels: `escape` → `Esc`, `enter` → `↵`, `' '` → `Space`, arrows → `↑`/`↓`/`←`/`→`, `backspace` → `⌫`, `delete` → `Del`, `tab` → `Tab`. Returns `''` if invalid. |
| `isEditableEventTarget` | `function` | `(target: EventTarget \| null) => boolean` | Returns `true` if `target` is an `INPUT`, `TEXTAREA`, `SELECT`, has `isContentEditable === true`, or sits inside `[contenteditable="true"], [contenteditable=""]`. |

---

### Types & Interfaces

| Symbol | Kind | Definition / Members |
| --- | --- | --- |
| `CoCommandTriggerSource` | `type` | `'shortcut' \| 'palette' \| 'api'` |
| `CoCommandScope` | `type` | `'global' \| 'modal' \| (string & {})` |
| `CoCommandExecutionContext` | `interface` | `{ readonly command: CoCommand; readonly signal: AbortSignal; readonly triggeredBy: CoCommandTriggerSource }` |
| `CoCommandModalAction<TData = unknown>` | `interface` | `{ readonly type: 'modal'; readonly component?: Type<unknown>; readonly loadComponent?: () => Promise<Type<unknown>>; readonly data?: TData \| (() => TData); readonly dialogConfig?: Omit<MatDialogConfig<TData>, 'data'> }` |
| `CoCommandNavigateAction` | `interface` | `{ readonly type: 'navigate'; readonly commands: readonly unknown[]; readonly extras?: NavigationExtras }` |
| `CoCommandCancelAction` | `interface` | `{ readonly type: 'cancel'; readonly controller?: AbortController \| (() => AbortController \| null \| undefined); readonly targetCommandId?: string; readonly reason?: unknown }` |
| `CoCommandCallbackAction` | `interface` | `{ readonly type: 'callback'; readonly run: (ctx: CoCommandExecutionContext) => void \| Promise<void> }` |
| `CoCommandAction` | `type` | `CoCommandModalAction \| CoCommandNavigateAction \| CoCommandCancelAction \| CoCommandCallbackAction` |
| `CoCommand` | `interface` | `{ readonly id: string; readonly label: string; readonly description?: string; readonly group?: string; readonly icon?: MaterialIcon; readonly keywords?: readonly string[]; readonly shortcut?: string; readonly enabled?: boolean \| (() => boolean); readonly allowInInputs?: boolean; readonly scope?: CoCommandScope; readonly priority?: number; readonly action: CoCommandAction }` |
| `CoCommandRegisterOptions` | `interface` | `{ readonly destroyRef?: DestroyRef; readonly autoCleanup?: boolean }` |
| `CoCommandConflict` | `interface` | `{ readonly shortcut: string; readonly scope: string; readonly commandIds: readonly string[] }` |
| `CoCommandExecutionResult` | `interface` | `{ readonly id: string; readonly executed: boolean; readonly reason?: 'not-found' \| 'disabled' \| 'aborted' \| 'error'; readonly error?: unknown }` |
| `CoCommandsConfig` | `interface` | `{ readonly paletteShortcut?: string \| null; readonly palettePlaceholder?: string; readonly paletteEmptyMessage?: string; readonly paletteAriaLabel?: string; readonly paletteWidth?: string; readonly color?: string \| null }` |
| `CoCommandPaletteDialogData` | `interface` | `{ readonly placeholder: string; readonly emptyMessage: string; readonly ariaLabel: string }` (exported type subset; the dialog component injects the extended `CoCommandPaletteDialogContext`) |
| `CoCommandPaletteDialogContext` | `interface` | `{ readonly placeholder: string; readonly emptyMessage: string; readonly ariaLabel: string; readonly getCommands: () => readonly CoCommand[]; readonly isEnabled: (command: CoCommand) => boolean; readonly isRunning: (id: string) => boolean; readonly formatShortcut: (shortcut?: string) => string; readonly execute: (id: string) => Promise<CoCommandExecutionResult>; readonly color?: string \| null }` |
| `NormalizedShortcut` | `interface` | `{ readonly mod: boolean; readonly ctrl: boolean; readonly meta: boolean; readonly alt: boolean; readonly shift: boolean; readonly key: string; readonly canonical: string }` |

---

## Examples

### 1. Quick Start — Bootstrap Global Commands & Render Trigger

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCommands, type CoCommand } from '@co-company/angular/components/commands';

const GLOBAL_COMMANDS: readonly CoCommand[] = [
  {
    id: 'nav.dashboard',
    label: 'Go to Dashboard',
    description: 'Open workspace metrics overview',
    group: 'Navigation',
    icon: 'dashboard',
    keywords: ['home', 'overview', 'kpi'],
    shortcut: 'mod+shift+d',
    action: {
      type: 'navigate',
      commands: ['/dashboard'],
    },
  },
  {
    id: 'workspace.new-report',
    label: 'Create Daily Report',
    group: 'Workspace',
    icon: 'add',
    shortcut: 'alt+n',
    action: {
      type: 'modal',
      loadComponent: () =>
        import('./create-report-dialog.component').then((m) => m.CreateReportDialog),
      data: () => ({
        // Use TC39 Temporal instead of legacy Date
        reportDate: Temporal.Now.plainDateISO().toString(),
        createdAt: Temporal.Now.instant().toString(),
      }),
      dialogConfig: { width: '520px' },
    },
  },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideCommands(GLOBAL_COMMANDS, {
      paletteShortcut: 'mod+k',
      palettePlaceholder: 'Search commands or pages…',
      paletteEmptyMessage: 'No commands match your search.',
      paletteAriaLabel: 'Workspace command palette',
    }),
  ],
};
```

```ts
// app-header.component.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoCommandTrigger } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCommandTrigger],
  template: `
    <header class="toolbar">
      <co-command-trigger
        label="Search"
        variant="outline"
        size="sm"
        placeholder="Jump to a view or action…"
      />
    </header>
  `,
})
export class AppHeader {}
```

### 2. Component-Scoped Commands, Reactive `enabled`, and `AbortSignal` Cancellation

When `register()` or `registerMany()` runs inside an injection context, `CoCommandService` automatically registers teardown with `DestroyRef` and defaults `scope` to `'modal'` if a `MatDialogRef` is present.

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CoCommandService } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-invoice-sync',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="runSync()">
      {{ syncing() ? 'Syncing…' : 'Sync Invoices' }}
    </button>
    @if (lastSyncStamp()) {
      <p>Last synced: {{ lastSyncStamp() }}</p>
    }
    @if (errorText()) {
      <p role="alert">{{ errorText() }}</p>
    }
  `,
})
export class InvoiceSyncComponent {
  private readonly commands = inject(CoCommandService);
  protected readonly syncing = signal(false);
  protected readonly lastSyncStamp = signal<string | null>(null);
  protected readonly errorText = signal<string | null>(null);

  constructor() {
    this.commands.registerMany([
      {
        id: 'invoices.sync',
        label: 'Sync Invoices',
        group: 'Billing',
        icon: 'sync',
        shortcut: 'mod+shift+s',
        enabled: () => !this.syncing(),
        action: {
          type: 'callback',
          run: async ({ signal }) => {
            this.errorText.set(null);
            this.syncing.set(true);
            try {
              const res = await fetch('/api/invoices/sync', { method: 'POST', signal });
              if (!res.ok) {
                throw new Error(`Sync failed with HTTP ${res.status}`);
              }
              this.lastSyncStamp.set(Temporal.Now.zonedDateTimeISO('UTC').toString());
            } finally {
              this.syncing.set(false);
            }
          },
        },
      },
      {
        id: 'invoices.cancel-sync',
        label: 'Cancel Invoice Sync',
        group: 'Billing',
        icon: 'cancel',
        shortcut: 'escape',
        allowInInputs: true,
        enabled: () => this.commands.isRunning('invoices.sync'),
        action: {
          type: 'cancel',
          targetCommandId: 'invoices.sync',
          reason: 'user-cancelled',
        },
      },
    ]);
  }

  protected async runSync(): Promise<void> {
    const result = await this.commands.execute('invoices.sync', 'api');
    if (!result.executed && result.reason === 'error') {
      this.errorText.set(String(result.error));
    }
    if (!result.executed && result.reason === 'aborted') {
      this.errorText.set('Synchronization was cancelled.');
    }
  }
}
```

### 3. Modal Scope Precedence & Conflict Diagnostics

Inside a `MatDialog`, commands automatically receive `scope: 'modal'` and take precedence over `'global'` commands bound to the same shortcut (including `mod+k`).

```ts
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { CoCommandService } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-editor-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Press Ctrl+S / Cmd+S to save this dialog draft.</p>`,
})
export class EditorDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<EditorDialogComponent>);
  private readonly commands = inject(CoCommandService);

  constructor() {
    // Automatically assigned scope: 'modal' and removed on dialog destroy
    this.commands.register({
      id: 'editor-dialog.save',
      label: 'Save Draft',
      shortcut: 'mod+s',
      allowInInputs: true,
      priority: 10,
      action: {
        type: 'callback',
        run: () => {
          this.dialogRef.close({
            savedAt: Temporal.Now.instant().toString(),
          });
        },
      },
    });

    effect(() => {
      const collisions = this.commands.conflicts();
      if (collisions.length > 0) {
        console.warn('Shortcut conflicts detected:', collisions);
      }
    });
  }
}
```

### 4. Custom `[color]` Theming, Shortcut Utilities & SSR/Zoneless Notes

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  BROWSER_RESERVED_SHORTCUTS,
  CoCommandService,
  CoCommandTrigger,
  isReservedBrowserShortcut,
  parseShortcut,
} from '@co-company/angular/components/commands';

@Component({
  selector: 'app-themed-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCommandTrigger],
  template: `
    <!-- Branded dark/light accent propagated to both button and palette dialog -->
    <co-command-trigger
      label="Actions"
      color="#0f766e"
      [shortcut]="safeShortcut"
    />
  `,
})
export class ThemedToolbarComponent {
  private readonly commandService = inject(CoCommandService);
  protected readonly safeShortcut: string;

  constructor() {
    const candidate = 'mod+shift+p';
    if (isReservedBrowserShortcut(candidate)) {
      throw new Error(
        `Shortcut "${candidate}" is reserved. Reserved count: ${BROWSER_RESERVED_SHORTCUTS.size}`,
      );
    }
    const parsed = parseShortcut(candidate);
    this.safeShortcut = parsed?.canonical ?? 'mod+k';
    // Returns '' safely on SSR if empty; returns 'Ctrl+Shift+P' on SSR (isMac() is false)
    void this.commandService.formatShortcut(this.safeShortcut);
  }
}
```

> **SSR & Zoneless notes:** `CoCommandService` checks `isPlatformBrowser(PLATFORM_ID)` before attaching `keydown` listeners to `document`, and `detectMacPlatform(false)` returns `false` on the server. All components use `ChangeDetectionStrategy.OnPush` and Angular Signals (`signal`, `computed`), making them compatible with zoneless change detection.
