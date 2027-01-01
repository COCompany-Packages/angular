> **Language:** **English** | [Español](./context-menu.es.md) · [Package README](../../README.md)

# Context Menu (`@co-company/angular/components/context-menu`)

```ts
import {
  CO_CONTEXT_MENU_CONFIG,
  CO_CONTEXT_MENU_PERSISTENT,
  CoContextMenuDirective,
  CoContextMenuOverlay,
  CoContextMenuService,
  DEFAULT_EDIT_LABELS,
  buildTextEditingItems,
  captureTextEditSnapshot,
  isTargetProtectedImage,
  provideContextMenu,
  type CoContextMenuConfig,
  type CoContextMenuContext,
  type CoContextMenuEditLabels,
  type CoContextMenuItem,
  type CoContextMenuItemsSource,
  type CoContextMenuMode,
  type CoContextMenuPersistentOptions,
  type CoContextMenuRegistration,
  type TextEditActionsHooks,
  type TextEditTargetSnapshot,
} from '@co-company/angular/components/context-menu';
```

## Overview & When to Use

`@co-company/angular/components/context-menu` provides a hierarchical, non-intrusive contextual right-click menu system built on `CoMenuPanel` and integrated with `@co-company/angular/components/commands`.

Use it when your application needs:
- Contextual right-click menus attached via `[coContextMenu]` that inherit or replace ancestor registrations **without leaking sibling items**.
- Preservation of the native browser context menu whenever no custom, text-editing, or persistent items apply (it never calls `preventDefault()` globally), plus `Shift` + right-click native bypass.
- Built-in Cut / Copy / Paste / Select All options for inputs, textareas, `contenteditable`, and selected text — automatically respecting `readonly`, `disabled`, `password`, `maxlength`, and protected `CoImage` elements.
- Keyboard activation (`ContextMenu` key, `Shift+F10`), `Escape` dismissal, outside click / scroll / resize / navigation auto-close, and mobile long-press support (default `520` ms).
- Seamless action reuse via `handler`, registered `CoCommandService` IDs (`commandId`), or discriminated `CoCommandAction` objects (`action`).

---

## API Reference

### Providers & DI Tokens

| Symbol | Kind | Signature / Type | Description |
| --- | --- | --- | --- |
| `CO_CONTEXT_MENU_CONFIG` | `InjectionToken` | `InjectionToken<CoContextMenuConfig>` | Optional configuration token for global context menu behavior, labels, scope, and accent color. |
| `CO_CONTEXT_MENU_PERSISTENT` | `InjectionToken` | `InjectionToken<readonly { readonly items: readonly CoContextMenuItem[]; readonly options?: CoContextMenuPersistentOptions }[]>` | Multi-provider token holding persistent global menu groups registered via `provideContextMenu()`. |
| `provideContextMenu` | `function` | `(config?: CoContextMenuConfig, persistentItems?: readonly CoContextMenuItem[]) => EnvironmentProviders` | Registers optional config and persistent items (scoped by `config?.persistentScope`), and eagerly instantiates `CoContextMenuService` via `provideEnvironmentInitializer()` so listeners are active immediately. |

#### `CoContextMenuConfig` Defaults

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `shiftBypassNative` | `boolean` | `true` | When `true`, `Shift` + right-click closes any custom menu and lets the native browser menu open. |
| `longPressMs` | `number` | `520` | Touch long-press delay in milliseconds. Set `0` to disable long-press triggering. Canceled if touch moves more than `10` px. |
| `enableTextEditing` | `boolean` | `true` | Automatically appends Cut / Copy / Paste / Select All items for text selections and editable fields. |
| `persistentScope` | `string \| ((ctx: CoContextMenuContext) => boolean)` | `undefined` | Default scope for persistent items registered via `provideContextMenu()` or `registerPersistent()`. When omitted, persistent items apply everywhere. |
| `color` | `string \| null` | `null` | Fallback accent color override when no ancestor registration or `data-co-color` attribute provides one. |
| `ariaLabel` | `string` | `'Context menu'` | Accessible label forwarded to `CoContextMenuOverlay` and `CoMenuPanel`. |
| `labels` | `Partial<CoContextMenuEditLabels>` | Merged with `DEFAULT_EDIT_LABELS` | Localized labels for built-in text editing actions and clipboard warnings. |

---

### `CoContextMenuService`

Singleton service (`@Injectable({ providedIn: 'root' })`) managing element registrations (`WeakMap<HTMLElement, CoContextMenuRegistration>`), persistent items, ancestor resolution, dynamic overlay mounting, and global browser listeners.

**Optional injected dependencies:** `Router`, `MatDialog`, `CoCommandService`, `CO_CLIPBOARD_NOTIFIER`, `CO_LOGGER`.  
**Required injected dependencies:** `PLATFORM_ID`, `DOCUMENT`, `ApplicationRef`, `EnvironmentInjector`, `DestroyRef`.

#### Reactive Signals

| Property | Type | Description |
| --- | --- | --- |
| `isOpen` | `Signal<boolean>` | Read-only signal indicating whether a custom context menu overlay is currently open. |
| `clipboardNotice` | `Signal<string \| null>` | Read-only signal containing the most recent clipboard permission or insecure-context notice message, if any. |

#### Public Methods

| Method | Parameters | Return Type | Behavior |
| --- | --- | --- | --- |
| `registerElement<TData = unknown>(element, registration, destroyRef?)` | `element: HTMLElement`, `registration: CoContextMenuRegistration<TData>`, `destroyRef?: DestroyRef` | `() => void` | Associates a registration with `element` in an internal `WeakMap` and returns an idempotent teardown function. Automatically binds cleanup to the provided `destroyRef` (or looks one up in the current injection context). |
| `registerPersistent(items, options?)` | `items: readonly CoContextMenuItem[]`, `options?: CoContextMenuPersistentOptions` | `() => void` | Adds or replaces a persistent item group (auto-ID `co-ctx-persistent-{n}`). Respects `options?.scope` (falling back to `config.persistentScope`) and `options?.order`. Auto-cleans up via `DestroyRef` when called inside an injection context. |
| `resolveForTarget(target, clientX?, clientY?)` | `target: HTMLElement`, `clientX = 0`, `clientY = 0` | `{ readonly items: readonly CoMenuItem[]; readonly context: CoContextMenuContext; readonly color: string \| null }` | Resolves applicable contextual items (walking `target` up via `parentElement`, stopping on `mode: 'replace'`), text editing items (when `enableTextEditing` is `true`), and scoped persistent items, without opening the overlay. |
| `openAt(x, y, target, options?)` | `x: number`, `y: number`, `target: HTMLElement`, `options?: { readonly focusFirst?: boolean }` | `boolean` | Resolves items and dynamically mounts `CoContextMenuOverlay` on `document.body` (guaranteeing a single open instance). Returns `true` if opened, `false` on SSR or if no items apply. |
| `close()` | — | `void` | Detaches and destroys the currently open overlay (if any) and sets `isOpen` to `false`. |

#### Resolution Order, Action Precedence & Color Inheritance

1. **Contextual chain:** Walks from `target` up through `parentElement`. Disabled registrations are skipped. Stops immediately after including a registration with `mode: 'replace'`. Sibling registrations are never collected. Dividers are automatically inserted between ancestor levels.
2. **Text editing section:** Appended after contextual items (with `dividerBefore` if prior items exist) when `config.enableTextEditing` is `true`.
3. **Persistent section:** Appended last, sorted ascending by `entry.order`, filtered by CSS selector (`target.closest(scope)`) or predicate (`scope(ctx)`).
4. **Item sorting:** Within each registration/group, items are sorted ascending by `(a.order ?? 0) - (b.order ?? 0)`.
5. **Submenu pruning:** If an item declares `children` and all children are filtered out (`visible: false`), the parent item is omitted as well.
6. **Action precedence:** For each clicked item, `CoContextMenuService` executes in strict order: `item.handler(ctx)` → `commandService.execute(item.commandId, 'api')` → `executeCommandAction(item.action)` (for `modal`, `navigate`, `cancel`, `callback`).
   - Note: for `action.type === 'callback'`, a fresh `AbortController` signal and synthetic command `{ id: 'co-context-action', label: 'Context action', action }` are passed with `triggeredBy: 'api'`.
   - Note: for `action.type === 'cancel'`, `action.controller` or `action.targetCommandId` (via `commandService.cancelOperation`) is aborted.
7. **Color inheritance:** Picks the first `data-co-color` attribute or non-disabled registration's `color` encountered while walking from `target` up to root, falling back to `config.color`.

#### Global Browser Triggers & Dismissal (Browser Only)

- `contextmenu`: calls `event.preventDefault()` **only** when `openAt()` returns `true`. Bypassed when `shiftBypassNative && event.shiftKey`.
- `keydown` (capture): `Escape` closes the open menu; `ContextMenu` or `Shift+F10` opens the menu at the active element's center (capped at `left + 48`) with `focusFirst: true`.
- `pointerdown` (capture): closes when clicking outside `overlay.containsNode(target)`.
- `scroll` (capture): closes when scrolling outside the overlay.
- `resize` and `Router` `NavigationStart`: closes immediately.
- `touchstart` / `touchmove` / `touchend` / `touchcancel`: triggers `openAt()` after `longPressMs` unless cancelled by finger movement `> 10` px or touch end/cancel.

---

### `CoContextMenuDirective`

Directive attaching contextual menu registrations to any host element with automatic `DestroyRef` cleanup.

- **Selector:** `[coContextMenu]`
- **Standalone:** `true`
- **Outputs / Models / Public methods:** None

#### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `coContextMenu` *(required)* | `CoContextMenuItemsSource<TData>` | — | Static array of items or dynamic factory `(ctx: CoContextMenuContext<TData>) => readonly CoContextMenuItem<TData>[]`. |
| `coContextMenuData` | `TData \| undefined` | `undefined` | Arbitrary data associated with this element, exposed via `ctx.data` and ancestor `ctx.allData`. |
| `coContextMenuMode` | `CoContextMenuMode` | `'inherit'` | `'inherit'` merges with ancestor registrations; `'replace'` stops ancestor traversal after this registration. |
| `coContextMenuDisabled` | `boolean` | `false` | When `true`, skips this registration during resolution (letting ancestors apply). |
| `coContextMenuColor` | `string \| null` | `null` | Optional accent color inherited by the rendered menu overlay. |

---

### `CoContextMenuOverlay`

Floating, viewport-clamped overlay component that renders resolved `CoMenuItem[]` using `CoMenuPanel` with `preserveFocus: true`.

- **Selector:** `co-context-menu-overlay`
- **Standalone:** `true`
- **Change detection:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoMenuPanel`
- **Host directives:** `CoColorDirective` (exposes `[color]` input)
- **Projected `ng-content` slots:** None

#### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `items` *(required)* | `readonly CoMenuItem[]` | — | Resolved menu items passed to `co-menu-panel`. |
| `x` | `number` | `0` | Requested viewport X coordinate in pixels. |
| `y` | `number` | `0` | Requested viewport Y coordinate in pixels. |
| `ariaLabel` | `string` | `'Context menu'` | Accessible label forwarded to `co-menu-panel`. |
| `color` *(host directive)* | `string` (via `CoColorDirective`) | — | Custom color theme applied to the overlay host. |

#### Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Emits when a menu item is selected in `co-menu-panel`. |
| `requestClose` | `void` | Emits when `co-menu-panel` requests dismissal. |

#### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `reposition()` | `() => void` | Clamps the surface within an `8` px viewport margin (using fallback dimensions `220×200` and fallback viewport `1024×768`). Sets `submenuFlipLeft` to `true` when `finalX + width + 200 > vw - 8`. Automatically called inside `afterNextRender()`. |
| `focusFirstItem()` | `() => void` | Delegates to `panel()?.focusFirst()`. |
| `containsNode(node)` | `(node: Node \| null) => boolean` | Returns `true` if `node` lies inside the overlay surface element. |

#### CSS Custom Properties

| Token | Fallback / Default | Purpose |
| --- | --- | --- |
| `--co-z-context-menu` | `1500` | `z-index` of the fixed full-viewport overlay host. |
| `--co-menu-radius` | `var(--co-radius-lg, 10px)` | Border radius of `.co-ctx-surface`. |
| `--co-menu-bg` | `var(--co-surface-layer-1, #ffffff)` | Background color of `.co-ctx-surface`. |
| `--co-menu-border` | `var(--co-border-subtle, #deded9)` | Border color of `.co-ctx-surface`. |
| `--co-menu-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.26))` | Elevation shadow of `.co-ctx-surface`. |

The entrance animation (`co-ctx-in`, `150ms cubic-bezier(0.22, 1, 0.36, 1)`) is automatically disabled under `@media (prefers-reduced-motion: reduce)`.

---

### Text Editing Utilities

| Symbol | Kind | Signature / Value | Description |
| --- | --- | --- | --- |
| `DEFAULT_EDIT_LABELS` | `const` | `CoContextMenuEditLabels` | Default English labels: `{ cut: 'Cut', copy: 'Copy', paste: 'Paste', selectAll: 'Select all', clipboardUnavailable: (shortcut) => \`Clipboard access is blocked in this browser context. Use ${shortcut} instead.\` }`. |
| `isTargetProtectedImage` | `function` | `(target: HTMLElement \| null) => boolean` | Returns `true` when `target` is inside `[data-protected="true"], .co-img-frame--no-select, .co-img-frame--no-long-press`, or is an `img[draggable="false"]` inside `.co-img-frame`. |
| `captureTextEditSnapshot` | `function` | `(target: HTMLElement, doc: Document) => TextEditTargetSnapshot` | Inspects `target` and `doc.defaultView?.getSelection()`, capturing editable element type (ignoring non-text inputs: `button`, `checkbox`, `color`, `file`, `hidden`, `image`, `radio`, `range`, `reset`, `submit`), `password`, `readonly`, `disabled`, selection offsets, and cloned `Range` for `contenteditable`. |
| `buildTextEditingItems` | `function` | `(snapshot: TextEditTargetSnapshot, isProtectedImage: boolean, hooks: TextEditActionsHooks) => readonly CoContextMenuItem[]` | Returns context-appropriate editing items: `[]` for protected images or disabled fields; Copy + Select All for `readonly` (omitting Copy on `password`); Cut/Copy/Paste/Select All for editable fields (omitting Cut/Copy on `password`); Copy only for non-editable text selections. Respects `maxLength` / `maxlength` / `data-maxlength` and dispatches a bubbling `input` event after Cut/Paste. Triggers `hooks.notifyClipboardError(...)` when Clipboard API is unavailable, `window.isSecureContext === false`, or permission is denied. |

---

### Types & Interfaces

| Symbol | Kind | Definition / Members |
| --- | --- | --- |
| `CoContextMenuMode` | `type` | `'inherit' \| 'replace'` |
| `CoContextMenuContext<TData = unknown>` | `interface` | `{ readonly target: HTMLElement; readonly clientX: number; readonly clientY: number; readonly data: TData \| undefined; readonly allData: readonly unknown[]; readonly selectedText: string; readonly editableElement: HTMLInputElement \| HTMLTextAreaElement \| HTMLElement \| null; readonly isProtectedImage: boolean }` |
| `CoContextMenuItem<TData = unknown>` | `interface` | `{ readonly id: string; readonly label: string; readonly icon?: MaterialIcon; readonly shortcut?: string; readonly description?: string; readonly group?: string; readonly order?: number; readonly dividerBefore?: boolean; readonly danger?: boolean; readonly children?: readonly CoContextMenuItem<TData>[]; readonly visible?: boolean \| ((ctx: CoContextMenuContext<TData>) => boolean); readonly enabled?: boolean \| ((ctx: CoContextMenuContext<TData>) => boolean); readonly handler?: (ctx: CoContextMenuContext<TData>) => void \| Promise<void>; readonly action?: CoCommandAction; readonly commandId?: string }` |
| `CoContextMenuItemsSource<TData = unknown>` | `type` | `readonly CoContextMenuItem<TData>[] \| ((ctx: CoContextMenuContext<TData>) => readonly CoContextMenuItem<TData>[])` |
| `CoContextMenuRegistration<TData = unknown>` | `interface` | `{ readonly items: CoContextMenuItemsSource<TData>; readonly data?: TData \| (() => TData); readonly mode?: CoContextMenuMode \| (() => CoContextMenuMode); readonly disabled?: boolean \| (() => boolean); readonly color?: string \| null \| (() => string \| null) }` |
| `CoContextMenuPersistentOptions` | `interface` | `{ readonly id?: string; readonly scope?: string \| ((ctx: CoContextMenuContext) => boolean); readonly order?: number }` |
| `CoContextMenuEditLabels` | `interface` | `{ readonly cut: string; readonly copy: string; readonly paste: string; readonly selectAll: string; readonly clipboardUnavailable: (pasteShortcut: string) => string }` |
| `CoContextMenuConfig` | `interface` | `{ readonly shiftBypassNative?: boolean; readonly longPressMs?: number; readonly enableTextEditing?: boolean; readonly persistentScope?: string \| ((ctx: CoContextMenuContext) => boolean); readonly color?: string \| null; readonly ariaLabel?: string; readonly labels?: Partial<CoContextMenuEditLabels> }` |
| `TextEditTargetSnapshot` | `interface` | `{ readonly editableElement: HTMLInputElement \| HTMLTextAreaElement \| HTMLElement \| null; readonly selectedText: string; readonly isInputOrTextarea: boolean; readonly isContentEditable: boolean; readonly isPassword: boolean; readonly isReadonly: boolean; readonly isDisabled: boolean; readonly hasContent: boolean; readonly selectionStart: number \| null; readonly selectionEnd: number \| null; readonly savedRange: Range \| null }` |
| `TextEditActionsHooks` | `interface` | `{ readonly isMac: boolean; readonly labels: CoContextMenuEditLabels; readonly notifyClipboardError: (message: string) => void; readonly doc: Document }` |

---

## Examples

### 1. Quick Start — Bootstrap Provider & Directive on a Data List

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideContextMenu } from '@co-company/angular/components/context-menu';

export const appConfig: ApplicationConfig = {
  providers: [
    provideContextMenu(
      {
        shiftBypassNative: true,
        longPressMs: 520,
        enableTextEditing: true,
        persistentScope: '[data-workspace]',
        ariaLabel: 'Workspace context menu',
      },
      [
        {
          id: 'app.copy-timestamp',
          label: 'Copy UTC timestamp',
          icon: 'schedule',
          order: 100,
          handler: async () => {
            await navigator.clipboard.writeText(Temporal.Now.instant().toString());
          },
        },
      ],
    ),
  ],
};
```

```ts
// file-list.component.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CoContextMenuDirective,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';

interface DocumentRow {
  readonly id: string;
  readonly name: string;
  readonly locked: boolean;
}

@Component({
  selector: 'app-file-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoContextMenuDirective],
  template: `
    <section data-workspace>
      @for (row of rows(); track row.id) {
        <div
          class="doc-row"
          [coContextMenu]="rowMenu"
          [coContextMenuData]="row"
        >
          {{ row.name }}
        </div>
      }
    </section>
  `,
})
export class FileListComponent {
  protected readonly rows = signal<readonly DocumentRow[]>([
    { id: 'doc-1', name: 'Q4 Summary.pdf', locked: false },
    { id: 'doc-2', name: 'Signed Contract.pdf', locked: true },
  ]);

  protected readonly rowMenu: readonly CoContextMenuItem<DocumentRow>[] = [
    {
      id: 'doc.open',
      label: 'Open',
      icon: 'open_in_new',
      order: 1,
      handler: (ctx) => {
        if (ctx.data) console.log('Opening', ctx.data.id);
      },
    },
    {
      id: 'doc.delete',
      label: 'Delete',
      icon: 'delete',
      danger: true,
      dividerBefore: true,
      order: 2,
      enabled: (ctx) => Boolean(ctx.data && !ctx.data.locked),
      handler: (ctx) => {
        if (ctx.data) {
          this.rows.update((list) => list.filter((r) => r.id !== ctx.data!.id));
        }
      },
    },
  ];
}
```

### 2. Hierarchical `inherit` vs `replace`, Submenus & Command Integration

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  CoContextMenuDirective,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';

@Component({
  selector: 'app-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoContextMenuDirective],
  template: `
    <!-- Parent registration inherited by inner cards -->
    <div
      class="board"
      [coContextMenu]="boardMenu"
      [coContextMenuData]="{ boardId: 'eng-roadmap' }"
    >
      <!-- Inherits board actions below a divider -->
      <article
        class="card"
        [coContextMenu]="cardMenu"
        [coContextMenuData]="{ cardId: 'task-42' }"
      >
        Inherited card menu
      </article>

      <!-- Stops ancestor traversal: shows ONLY isolatedMenu (+ text editing / persistent) -->
      <article
        class="card card--isolated"
        [coContextMenu]="isolatedMenu"
        coContextMenuMode="replace"
        coContextMenuColor="#b45309"
      >
        Replaced & custom-colored card menu
      </article>
    </div>
  `,
})
export class BoardComponent {
  protected readonly boardMenu: readonly CoContextMenuItem[] = [
    {
      id: 'board.open-palette',
      label: 'Run Command…',
      icon: 'terminal',
      shortcut: 'mod+k',
      commandId: 'workspace.new-report',
    },
  ];

  protected readonly cardMenu: readonly CoContextMenuItem[] = [
    {
      id: 'card.share',
      label: 'Share',
      icon: 'share',
      children: [
        {
          id: 'card.share.audit',
          label: 'Log share timestamp',
          action: {
            type: 'callback',
            run: async () => {
              console.log('Shared at', Temporal.Now.instant().toString());
            },
          },
        },
      ],
    },
  ];

  protected readonly isolatedMenu: readonly CoContextMenuItem[] = [
    {
      id: 'card.inspect',
      label: 'Inspect details',
      icon: 'info',
      handler: (ctx) => console.log('Selected text:', ctx.selectedText),
    },
  ];
}
```

### 3. Observing Clipboard Notices & Programmatic `openAt()` / `resolveForTarget()`

```ts
import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import {
  CoContextMenuService,
  buildTextEditingItems,
  captureTextEditSnapshot,
  isTargetProtectedImage,
} from '@co-company/angular/components/context-menu';

@Component({
  selector: 'app-editor-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <textarea #notes placeholder="Right-click or click the button below"></textarea>
    <button type="button" (click)="openProgrammatically()">Open Menu</button>

    @if (contextMenu.clipboardNotice(); as notice) {
      <p role="alert" class="notice">{{ notice }}</p>
    }
  `,
})
export class EditorPanelComponent {
  protected readonly contextMenu = inject(CoContextMenuService);
  private readonly notes = viewChild.required<ElementRef<HTMLTextAreaElement>>('notes');

  protected openProgrammatically(): void {
    const el = this.notes().nativeElement;
    const rect = el.getBoundingClientRect();

    // Optional dry-run inspection before opening
    const resolved = this.contextMenu.resolveForTarget(el, rect.left + 12, rect.top + 12);
    if (resolved.items.length > 0) {
      this.contextMenu.openAt(rect.left + 12, rect.top + 12, el, { focusFirst: true });
    }
  }

  protected inspectEditability(el: HTMLElement): number {
    const snapshot = captureTextEditSnapshot(el, document);
    const items = buildTextEditingItems(snapshot, isTargetProtectedImage(el), {
      isMac: false,
      labels: {
        cut: 'Cut',
        copy: 'Copy',
        paste: 'Paste',
        selectAll: 'Select all',
        clipboardUnavailable: (shortcut) => `Clipboard blocked. Press ${shortcut}.`,
      },
      notifyClipboardError: (msg) => console.warn(msg),
      doc: document,
    });
    return items.length;
  }
}
```

### 4. Custom `[color]` & Localized Edit Labels

```ts
import { type ApplicationConfig } from '@angular/core';
import { provideContextMenu } from '@co-company/angular/components/context-menu';

export const localizedConfig: ApplicationConfig = {
  providers: [
    provideContextMenu({
      color: '#4338ca',
      ariaLabel: 'Menú contextual',
      labels: {
        cut: 'Cortar',
        copy: 'Copiar',
        paste: 'Pegar',
        selectAll: 'Seleccionar todo',
        clipboardUnavailable: (shortcut) =>
          `El portapapeles está bloqueado en este contexto. Usa ${shortcut}.`,
      },
    }),
  ],
};
```

> **SSR & Zoneless notes:** `CoContextMenuService` attaches DOM listeners only when `isPlatformBrowser(PLATFORM_ID)` is `true`, and `openAt()` immediately returns `false` during SSR. `CoContextMenuOverlay` uses `ChangeDetectionStrategy.OnPush`, Signals, and `afterNextRender()` for viewport clamping, making it fully compatible with zoneless Angular applications.
