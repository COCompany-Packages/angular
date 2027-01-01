> **Language:** **English** | [Español](./menu.es.md) · [Package README](../../README.md)

# `CoMenu`, `CoMenuPanel` & Overlay Positioning

```ts
import {
  CoMenu,
  CoMenuPanel,
  type CoMenuAlign,
  type CoMenuItem,
  type CoMenuPosition,
  type CoMenuTriggerVariant,
} from '@co-company/angular/components/ui';
```

`CoMenu` (`co-menu`) is a standalone contextual dropdown menu usable inside toolbars, cards, tables, or overlays. It composes `CoMenuPanel` (`co-menu-panel`) — the same accessible panel shared by `CoContextMenu` — to provide nested submenus, dividers, group headers, danger items, keyboard shortcuts, smooth scale-and-fade animations, custom triggers, `--co-menu-*` CSS tokens, and per-component `[color]`.

Viewport-aware positioning (including transformed ancestors such as video control bars, drawers, and modals) is handled internally by `overlay-position.utils.ts`.

---

## Component Metadata

### `CoMenu`

| Property | Value |
| --- | --- |
| Selector | `co-menu` |
| Class | `CoMenu` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoIcon`, `CoMenuPanel` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected Content (`ng-content`) | `[coMenuTrigger]` (must also carry `#coMenuTrigger` template ref — see note below) |
| Public Methods | `open(): void`, `close(): void` |
| Referenced Types | `MaterialIcon` (from `@co-company/angular`) |
| Source File | [`menu.component.ts`](../../components/ui/menu.component.ts) |

### `CoMenuPanel`

| Property | Value |
| --- | --- |
| Selector | `co-menu-panel` |
| Class | `CoMenuPanel` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoBadge`, `CoIcon` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected Content (`ng-content`) | None |
| Public Methods | `focusFirst(): void` |
| Referenced Types | `MaterialIcon` (from `@co-company/angular`) |
| Source File | [`menu-panel.component.ts`](../../components/ui/menu-panel.component.ts) |

> **Important custom trigger requirement:** `CoMenu` projects content via `<ng-content select="[coMenuTrigger]" />`, while detecting the presence of a custom trigger via `contentChild<ElementRef>('coMenuTrigger')`. Therefore, a custom trigger element **must include both** the attribute `coMenuTrigger` and the template reference variable `#coMenuTrigger`:
> ```html
> <co-menu [items]="items">
>   <button #coMenuTrigger coMenuTrigger type="button">Options</button>
> </co-menu>
> ```
> Omitting `#coMenuTrigger` causes the default trigger button to render alongside the projected element.

---

## API Reference

### `CoMenu` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly CoMenuItem[]` | **Required** | Menu items passed to `CoMenuPanel`. Entries with `hidden: true` are filtered out. |
| `triggerIcon` | `MaterialIcon` | `'more_vert'` | Material icon shown in the built-in trigger button. |
| `triggerLabel` | `string` | `''` | Optional label displayed inside the built-in trigger button. When set, a rotating `expand_more` caret is shown and `icon` variant automatically switches to outline styling. |
| `triggerVariant` | `CoMenuTriggerVariant` | `'icon'` | Built-in trigger visual style: `'icon'`, `'outline'`, `'ghost'`, or `'solid'`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Built-in trigger height/padding size (`32px`, `38px`, `44px`) when not rendered as a circular `34px × 34px` icon button. |
| `triggerAriaLabel` | `string` | `'Open menu'` | Fallback `aria-label` on the trigger button and inner `role="menu"` when `triggerLabel` is empty. |
| `align` | `CoMenuAlign` | `'end'` | Horizontal edge alignment relative to the trigger (`'start'` or `'end'`). Also sets `submenuFlipLeft` on `CoMenuPanel` when `'end'`. |
| `position` | `CoMenuPosition` | `'below'` | Preferred vertical placement (`'below'` or `'above'`). Automatically flips to the opposite side if viewport space is insufficient. |
| `minWidth` | `string` | `'196px'` | CSS `min-width` applied to the floating panel container. |
| `disabled` | `boolean` | `false` | Disables the built-in trigger and blocks `open()`. |
| `closeOnSelect` | `boolean` | `true` | Automatically closes the menu after a leaf item is selected. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Resolved color is also forwarded to the top-level `<co-menu-panel>`. |

### `CoMenu` Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Emitted when a non-disabled leaf item is activated (after calling `item.action?.()`). |
| `openedChange` | `boolean` | Emitted with `true` when `open()` transitions the menu open and `false` when `close()` begins closing. |

### `CoMenu` Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `open` | `open(): void` | No-op when disabled or already open. Cancels any pending close timer, computes viewport/containing-block coordinates, mounts the panel, and emits `openedChange(true)`. |
| `close` | `close(): void` | Starts the 130 ms exit animation (unmounts after 135 ms), sets `isOpen` to `false`, and emits `openedChange(false)`. |

### `CoMenuPanel` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly CoMenuItem[]` | **Required** | Menu items rendered inside `role="menu"`. Items with `hidden: true` are excluded. |
| `ariaLabel` | `string` | `'Menu'` | Accessible label applied to `[attr.aria-label]` on the `role="menu"` container. |
| `preserveFocus` | `boolean` | `false` | When `true`, calls `event.preventDefault()` on `mousedown` so active text selections or focused inputs stay intact (used by context menus). |
| `submenuFlipLeft` | `boolean` | `false` | Opens nested submenus to the left of their parent item instead of the right. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Nested submenu panels inherit the cascaded CSS custom properties from their ancestor DOM host. |

### `CoMenuPanel` Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Emitted when a non-disabled leaf item (or nested submenu leaf item) is clicked. |
| `requestClose` | `void` | Emitted when `ArrowLeft` or `Escape` is pressed inside the panel (nested submenus intercept this to close only the submenu and restore focus to its parent button). |

### `CoMenuPanel` Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `focusFirst` | `focusFirst(): void` | Focuses the first non-disabled `menuitem` button in the panel. |

### `CoMenuItem` Interface

Re-exported from both `menu-panel.component.ts` and `menu.component.ts`:

| Property | Type | Optional | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable identifier used in `@for` tracking (`item.id ?? item.label + '-' + $index`). |
| `label` | `string` | No | Primary item text. |
| `icon` | `MaterialIcon` | Yes | Optional leading icon rendered with `<co-icon size="1.1rem">`. |
| `shortcut` | `string` | Yes | Optional keyboard shortcut badge (hidden automatically when the item has visible `children`). |
| `description` | `string` | Yes | Optional secondary `<small>` text below `label`. |
| `disabled` | `boolean` | Yes | Disables the button, reduces opacity to `0.45`, and ignores clicks/selection. |
| `hidden` | `boolean` | Yes | Excludes the item from `visibleItems()` and submenu presence checks. |
| `danger` | `boolean` | Yes | Styles text, icon, and hover background with error/destructive colors. |
| `dividerBefore` | `boolean` | Yes | Renders a `<div role="separator">` above the item when `idx > 0`. |
| `groupLabel` | `string` | Yes | Renders an uppercase presentation label above the item. |
| `children` | `readonly CoMenuItem[]` | Yes | Nested submenu items. Opened on hover, click, or `ArrowRight`; closed on mouse leave, `ArrowLeft`, or `Escape`. |
| `action` | `() => void` | Yes | Optional callback invoked automatically by `CoMenu` (before `itemSelect.emit(item)`). Note: standalone `CoMenuPanel` only emits `itemSelect` and does **not** call `item.action`. |

### Exported Union Types

```ts
export type CoMenuAlign = 'start' | 'end';
export type CoMenuPosition = 'below' | 'above';
export type CoMenuTriggerVariant = 'icon' | 'outline' | 'ghost' | 'solid';
```

### Internal Positioning Helpers (`overlay-position.utils.ts`)

> These symbols live in [`overlay-position.utils.ts`](../../components/ui/overlay-position.utils.ts) and are **internal** (not re-exported from `@co-company/angular/components/ui`).

| Symbol | Signature / Shape | Description |
| --- | --- | --- |
| `FixedContainingBlockBox` | `{ readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }` | Inner border-box viewport coordinates of an element establishing a CSS `position: fixed` containing block. |
| `findFixedContainingBlock` | `(el: HTMLElement) => HTMLElement \| null` | Walks ancestors (stopping before `document.body`/`document.documentElement`) looking for `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change` (`transform\|perspective\|filter\|backdrop-filter`), or `contain` (`paint\|layout\|strict\|content`). Returns `null` under SSR (`window`/`document` undefined). |
| `getFixedContainingBlockBox` | `(cb: HTMLElement) => FixedContainingBlockBox` | Subtracts computed border widths from `cb.getBoundingClientRect()` so `position: fixed` offsets (`top`, `bottom`, `left`, `right`) align accurately inside transformed/filtered containers. |

**Thrown errors:** None across `CoMenu`, `CoMenuPanel`, or `overlay-position.utils.ts`.

---

## Keyboard Navigation & Scroll Behavior

| Key | Where | Behavior |
| --- | --- | --- |
| `ArrowDown`, `Enter`, `Space` | Closed `CoMenu` trigger | Prevents default, opens menu, and calls `menuPanel()?.focusFirst()` after 10 ms. |
| `Escape` | Open `CoMenu` trigger | Prevents default and closes menu. |
| `ArrowDown` / `ArrowUp` | `CoMenuPanel` | Moves focus cyclically across enabled `menuitem` buttons. |
| `Home` / `End` | `CoMenuPanel` | Focuses the first / last enabled item. |
| `ArrowRight` | `CoMenuPanel` | Opens the submenu if the focused item has visible `children`. |
| `ArrowLeft` / `Escape` | `CoMenuPanel` | Closes any open submenu and emits `requestClose` (closes the menu or returns focus to the parent item). |

- **Flat vs. submenu scrolling:** When no item has `children.length > 0`, `CoMenu` applies `.co-menu-panel--scrollable` (`overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin`) and constrains `maxHeight` to the available viewport or containing-block space. When any item defines `children`, scrolling and `maxHeight` are omitted so flyout submenus are never clipped.
- **Outside clicks & scroll/resize:** A capture-phase `document` scroll listener (skipping events originating inside the panel itself), `window:resize`, and `document:pointerdown` keep the menu positioned or close it automatically.

---

## CSS Custom Properties

| Token | Default | Usage |
| --- | --- | --- |
| `--co-menu-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family for trigger, panel, and submenus. |
| `--co-menu-bg` | `var(--co-surface-layer-1, #ffffff)` | Background of floating panels and submenu flyouts. |
| `--co-menu-border` | `var(--co-border-subtle, #deded9)` | Panel border, submenu border, and separator divider color. |
| `--co-menu-shadow` | `var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18))` | Elevation shadow for panels and submenus. |
| `--co-menu-radius` | `var(--co-radius-lg, 10px)` | Panel and submenu border radius. |
| `--co-menu-text` | `var(--co-text-primary, #1d1d1b)` | Menu item text color. |
| `--co-menu-muted` | `var(--co-text-secondary, #4a4a46)` | Item icon, description, and submenu arrow color. |
| `--co-menu-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Item hover/focus/open-submenu background. |
| `--co-menu-danger` | `var(--co-status-error, #c91d26)` | Text and icon color for `danger: true` items. |
| `--co-menu-trigger-color` | `var(--co-text-secondary, #4a4a46)` | Icon-only trigger color. |
| `--co-menu-trigger-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Icon-only trigger hover/open background. |
| `--co-menu-trigger-hover-color` | `var(--co-text-primary, #1d1d1b)` | Icon-only trigger hover/open icon color. |
| `--co-accent` | `#1652cc` | Solid trigger fill, focus ring, hovered item icon, and hovered shortcut badge tint (updated by `[color]`). |
| `--co-accent-hover` | `#1244ab` | Solid trigger hover background. |
| `--co-accent-contrast` | `#f6f6f6` | Solid trigger foreground color. |

---

## Usage Examples

### 1. Basic Row Action Menu with Dividers, Shortcuts & Danger Item

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoMenu, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-document-actions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenu],
  template: `
    <co-menu
      [items]="menuItems"
      triggerAriaLabel="Document actions"
      align="end"
      (itemSelect)="lastAction.set($event.id ?? $event.label)"
    />
    @if (lastAction()) {
      <span class="status">Last action: {{ lastAction() }}</span>
    }
  `,
})
export class DocumentActionsComponent {
  readonly lastAction = signal<string>('');

  readonly menuItems: readonly CoMenuItem[] = [
    { id: 'open', label: 'Open preview', icon: 'open_in_new', shortcut: 'Enter' },
    { id: 'rename', label: 'Rename', icon: 'edit', shortcut: 'F2' },
    {
      id: 'export',
      label: 'Export as',
      icon: 'download',
      children: [
        { id: 'export-pdf', label: 'PDF Document', icon: 'description' },
        { id: 'export-csv', label: 'CSV Spreadsheet', icon: 'download' },
      ],
    },
    {
      id: 'delete',
      label: 'Move to trash',
      icon: 'delete',
      description: 'Restorable for 30 days',
      danger: true,
      dividerBefore: true,
      shortcut: 'Del',
      action: () => {
        console.log('Deleted at', Temporal.Now.instant().toString());
      },
    },
  ];
}
```

### 2. Custom Trigger + Solid Themed Trigger

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoMenu, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-custom-menus',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenu],
  template: `
    <!-- Built-in solid button with custom [color] -->
    <co-menu
      triggerLabel="Create"
      triggerIcon="add"
      triggerVariant="solid"
      size="sm"
      align="start"
      color="#7c3aed"
      [items]="createItems"
    />

    <!-- Custom trigger MUST include both #coMenuTrigger and coMenuTrigger -->
    <co-menu [items]="createItems" position="above" align="end">
      <button #coMenuTrigger coMenuTrigger type="button" class="pill-trigger">
        Quick Actions
      </button>
    </co-menu>
  `,
})
export class CustomMenusComponent {
  readonly createItems: readonly CoMenuItem[] = [
    { id: 'note', groupLabel: 'Workspace', label: 'New note', icon: 'description' },
    { id: 'upload', label: 'Upload file', icon: 'upload_file' },
  ];
}
```

### 3. Standalone `CoMenuPanel` with `preserveFocus`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoMenuPanel, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-inline-context-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenuPanel],
  template: `
    <co-menu-panel
      [items]="items"
      ariaLabel="Selection actions"
      [preserveFocus]="true"
      [submenuFlipLeft]="false"
      color="#0f766e"
      (itemSelect)="handleSelection($event)"
      (requestClose)="closeOverlay()"
    />
  `,
})
export class InlineContextPanelComponent {
  readonly items: readonly CoMenuItem[] = [
    { id: 'copy', label: 'Copy selection', icon: 'content_copy', shortcut: 'Ctrl+C' },
    { id: 'disabled-item', label: 'Paste (empty clipboard)', disabled: true },
  ];

  handleSelection(item: CoMenuItem): void {
    // Remember: standalone CoMenuPanel does not invoke item.action() automatically.
    console.log('Selected:', item.id, Temporal.Now.instant().toString());
  }

  closeOverlay(): void {
    // Hide the host overlay container.
  }
}
```

### 4. SSR, Reduced Motion & Cleanup Notes

- **SSR:** All `document.addEventListener`, `window.innerWidth/innerHeight`, and `getBoundingClientRect()` calls are guarded by `isPlatformBrowser(this.platformId)` and `typeof window !== 'undefined'`.
- **Cleanup:** Capture-phase scroll listener, `closeTimer` (135 ms), and `focusTimer` (10 ms) are cleaned up via `DestroyRef.onDestroy`.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables trigger, caret, and panel open/close animations.
