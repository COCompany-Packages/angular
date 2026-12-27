import type { DestroyRef, Type } from '@angular/core';
import type { MatDialogConfig } from '@angular/material/dialog';
import type { NavigationExtras } from '@angular/router';
import type { MaterialIcon } from '@co-company/angular';

export type CoCommandTriggerSource = 'shortcut' | 'palette' | 'api';
export type CoCommandScope = 'global' | 'modal' | (string & {});

export interface CoCommandExecutionContext {
  readonly command: CoCommand;
  readonly signal: AbortSignal;
  readonly triggeredBy: CoCommandTriggerSource;
}

export interface CoCommandModalAction<TData = unknown> {
  readonly type: 'modal';
  /** Eager standalone component to open in `MatDialog`. */
  readonly component?: Type<unknown>;
  /** Lazy component loader (e.g. `() => import('./my-dialog').then(m => m.MyDialog)`). */
  readonly loadComponent?: () => Promise<Type<unknown>>;
  /** Static payload or factory passed as `MAT_DIALOG_DATA`. */
  readonly data?: TData | (() => TData);
  /** Additional `MatDialogConfig` options (excluding `data`). */
  readonly dialogConfig?: Omit<MatDialogConfig<TData>, 'data'>;
}

export interface CoCommandNavigateAction {
  readonly type: 'navigate';
  readonly commands: readonly unknown[];
  readonly extras?: NavigationExtras;
}

export interface CoCommandCancelAction {
  readonly type: 'cancel';
  /** Explicit `AbortController` (or resolver) to abort. */
  readonly controller?: AbortController | (() => AbortController | null | undefined);
  /** Optional ID of an in-flight command registered in `CoCommandService` to abort. */
  readonly targetCommandId?: string;
  /** Optional abort reason forwarded to `controller.abort(reason)`. */
  readonly reason?: unknown;
}

export interface CoCommandCallbackAction {
  readonly type: 'callback';
  readonly run: (ctx: CoCommandExecutionContext) => void | Promise<void>;
}

export type CoCommandAction =
  | CoCommandModalAction
  | CoCommandNavigateAction
  | CoCommandCancelAction
  | CoCommandCallbackAction;

export interface CoCommand {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly group?: string;
  readonly icon?: MaterialIcon;
  readonly keywords?: readonly string[];
  /**
   * Normalized keyboard shortcut using `mod` (Cmd on macOS, Ctrl on Windows/Linux),
   * `ctrl`, `meta`, `alt`, `shift` + key (e.g. `'mod+k'`, `'mod+shift+p'`, `'alt+n'`, `'escape'`).
   * Browser-reserved shortcuts (`mod+w`, `mod+t`, `mod+n`, `mod+q`, `mod+r`, `mod+l`) are rejected.
   */
  readonly shortcut?: string;
  /** Static flag or reactive getter / Angular `Signal<boolean>`. Defaults to `true`. */
  readonly enabled?: boolean | (() => boolean);
  /** Whether the shortcut may fire while focus is inside an editable input/textarea/contenteditable. Defaults to `false`. */
  readonly allowInInputs?: boolean;
  /** Execution scope. Commands registered in `'modal'` scope take precedence while a `MatDialog` is open. */
  readonly scope?: CoCommandScope;
  /** Optional numeric priority tie-breaker within the same scope (higher wins). */
  readonly priority?: number;
  readonly action: CoCommandAction;
}

export interface CoCommandRegisterOptions {
  /** Optional `DestroyRef` to auto-unregister the command when a component/view is destroyed. */
  readonly destroyRef?: DestroyRef;
  /** Set `false` to disable automatic `DestroyRef` lookup when called inside an injection context. */
  readonly autoCleanup?: boolean;
}

export interface CoCommandConflict {
  readonly shortcut: string;
  readonly scope: string;
  readonly commandIds: readonly string[];
}

export interface CoCommandExecutionResult {
  readonly id: string;
  readonly executed: boolean;
  readonly reason?: 'not-found' | 'disabled' | 'aborted' | 'error';
  readonly error?: unknown;
}

export interface CoCommandsConfig {
  /** Global shortcut that toggles the command palette (`'mod+k'` by default; `null` disables it). */
  readonly paletteShortcut?: string | null;
  readonly palettePlaceholder?: string;
  readonly paletteEmptyMessage?: string;
  readonly paletteAriaLabel?: string;
  readonly paletteWidth?: string;
  /** Optional explicit CSS color override for the palette dialog overlay. */
  readonly color?: string | null;
}

export interface CoCommandPaletteDialogData {
  readonly placeholder: string;
  readonly emptyMessage: string;
  readonly ariaLabel: string;
}
