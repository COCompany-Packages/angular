import type { MaterialIcon } from '@co-company/angular';
import type { CoCommandAction } from '@co-company/angular/components/commands';

export type CoContextMenuMode = 'inherit' | 'replace';

export interface CoContextMenuContext<TData = unknown> {
  readonly target: HTMLElement;
  readonly clientX: number;
  readonly clientY: number;
  /** Data from the nearest registered element in the ancestor chain. */
  readonly data: TData | undefined;
  /** Data collected from the target up through all participating ancestor registrations. */
  readonly allData: readonly unknown[];
  /** Currently selected text at the moment the context menu was invoked. */
  readonly selectedText: string;
  /** Active text input, textarea, or contenteditable element, if any. */
  readonly editableElement: HTMLInputElement | HTMLTextAreaElement | HTMLElement | null;
  /** `true` when the target is inside a protected `CoImage`. */
  readonly isProtectedImage: boolean;
}

export interface CoContextMenuItem<TData = unknown> {
  readonly id: string;
  readonly label: string;
  readonly icon?: MaterialIcon;
  readonly shortcut?: string;
  readonly description?: string;
  readonly group?: string;
  readonly order?: number;
  readonly dividerBefore?: boolean;
  readonly danger?: boolean;
  readonly children?: readonly CoContextMenuItem<TData>[];
  readonly visible?: boolean | ((ctx: CoContextMenuContext<TData>) => boolean);
  readonly enabled?: boolean | ((ctx: CoContextMenuContext<TData>) => boolean);
  /** Custom contextual handler receiving full target/data/selection context. */
  readonly handler?: (ctx: CoContextMenuContext<TData>) => void | Promise<void>;
  /** Reusable discriminated action from `@co-company/angular/components/commands`. */
  readonly action?: CoCommandAction;
  /** Executes a registered command from `CoCommandService` by ID. */
  readonly commandId?: string;
}

export type CoContextMenuItemsSource<TData = unknown> =
  | readonly CoContextMenuItem<TData>[]
  | ((ctx: CoContextMenuContext<TData>) => readonly CoContextMenuItem<TData>[]);

export interface CoContextMenuRegistration<TData = unknown> {
  readonly items: CoContextMenuItemsSource<TData>;
  readonly data?: TData | (() => TData);
  readonly mode?: CoContextMenuMode | (() => CoContextMenuMode);
  readonly disabled?: boolean | (() => boolean);
  readonly color?: string | null | (() => string | null);
}

export interface CoContextMenuPersistentOptions {
  readonly id?: string;
  /**
   * Optional scope controlling where persistent items appear:
   * - CSS selector string matched via `target.closest(scope)`
   * - Predicate `(ctx) => boolean`
   * - Omitted: applies anywhere.
   */
  readonly scope?: string | ((ctx: CoContextMenuContext) => boolean);
  readonly order?: number;
}

export interface CoContextMenuEditLabels {
  readonly cut: string;
  readonly copy: string;
  readonly paste: string;
  readonly selectAll: string;
  readonly clipboardUnavailable: (pasteShortcut: string) => string;
}

export interface CoContextMenuConfig {
  /** When `true` (default), Shift + right-click bypasses the custom menu and opens the native browser menu. */
  readonly shiftBypassNative?: boolean;
  /** Mobile long-press delay in ms (default `520`). Set `0` to disable long-press trigger. */
  readonly longPressMs?: number;
  /** Automatically add Cut / Copy / Paste / Select All options for text selections and editable fields. */
  readonly enableTextEditing?: boolean;
  /** Default global scope for persistent items registered via `provideContextMenu`. */
  readonly persistentScope?: string | ((ctx: CoContextMenuContext) => boolean);
  /** Optional default accent color override for context menus. */
  readonly color?: string | null;
  readonly ariaLabel?: string;
  readonly labels?: Partial<CoContextMenuEditLabels>;
}
