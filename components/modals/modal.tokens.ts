import {
  InjectionToken,
  type Injector,
  type Signal,
  signal,
  type TemplateRef,
  type Type,
  type ViewContainerRef,
} from '@angular/core';
import type { MatDialogRef } from '@angular/material/dialog';
import type {
  CoHideScrollbarMode,
  CoModalPadding,
  CoModalPosition,
  CoModalScrollable,
  CoModalSize,
  CoOverflowMode,
  MaterialIcon,
} from '@co-company/angular';
import { firstValueFrom, type Observable } from 'rxjs';

/** Injection token carrying the payload passed via `CoModalConfig.data`. */
export const CO_MODAL_DATA = new InjectionToken<unknown>('CO_MODAL_DATA');

/** Injection token carrying the active `CoModalRef` for the opened modal. */
export const CO_MODAL_REF = new InjectionToken<CoModalRef<unknown, unknown>>('CO_MODAL_REF');

export type CoModalActionVariant = 'solid' | 'outline' | 'ghost' | 'danger' | 'soft';

export interface CoModalAction<TResult = unknown> {
  readonly label: string;
  readonly variant?: CoModalActionVariant;
  readonly icon?: MaterialIcon;
  readonly result?: TResult;
  readonly disabled?: boolean;
  readonly handler?: () => void | Promise<void>;
}

export interface CoModalConfig<TData = unknown, TResult = unknown> {
  /** Payload injected into the opened component via `CO_MODAL_DATA` (and `MAT_DIALOG_DATA`) or template `$implicit`. */
  readonly data?: TData;
  /** Optional key-value map bound directly to `@Input()` / `input()` signals on the opened component via `setInput`. */
  readonly inputs?: Readonly<Record<string, unknown>>;
  /** Preset responsive width (`'auto'` fits content; presets clamp to `94vw`). */
  readonly size?: CoModalSize;
  /** Explicit CSS width override (e.g. `'640px'`, `'min(640px, 94vw)'`). */
  readonly width?: string;
  /** Explicit CSS max-width override (default: `'94vw'`). */
  readonly maxWidth?: string;
  /** Explicit CSS max-height override (default: `'92dvh'`). */
  readonly maxHeight?: string;
  /** Optional modal header title (enables automatic `CoModalShell` chrome when set). */
  readonly title?: string;
  /** Optional subtitle displayed below `title` inside the automatic header. */
  readonly subtitle?: string;
  /** Optional Material icon rendered beside `title`. */
  readonly icon?: MaterialIcon;
  /** Force automatic `CoModalShell` header/body/footer chrome on or off. */
  readonly chrome?: boolean;
  /** Whether to show the header close (`X`) button when chrome is active (default: `true`). */
  readonly showCloseButton?: boolean;
  /** Declarative footer action buttons rendered inside automatic chrome. */
  readonly actions?: readonly CoModalAction<TResult>[];
  /** Inner body padding mode (`'none' | 'compact' | 'normal'`). */
  readonly padding?: CoModalPadding;
  /** Body overflow mode: `'auto'` scrolls vertically only if > maxHeight (never X); `'never'` disables scrollbars. */
  readonly scrollable?: CoModalScrollable;
  /** Granular overflow axis control (`'none' | 'x' | 'y' | 'both' | 'auto'`). Overrides `scrollable` when set. */
  readonly overflow?: CoOverflowMode;
  /** Visually hide scrollbar track(s) while keeping scrolling functional (`'none' | 'x' | 'y' | 'both'`). */
  readonly hideScrollbar?: CoHideScrollbarMode;
  /** Vertical placement in the viewport (`'center'` or `'top'`). */
  readonly position?: CoModalPosition;
  /** Allow closing via backdrop click, Escape key, or header close button (default: `true`). */
  readonly closable?: boolean;
  /** Alias for `closable: false` matching Angular Material's convention. */
  readonly disableClose?: boolean;
  /** Optional sync or async guard invoked before closing; returning `false` prevents closure. */
  readonly beforeClose?: (result: TResult | undefined) => boolean | Promise<boolean>;
  /** Apply subtle blur behind the modal backdrop (default: `true`). */
  readonly backdropBlur?: boolean;
  /** Dynamic accent color applied to the modal via `applyColorVarsToElement`. */
  readonly color?: string | null;
  /** Per-instance CSS custom properties (`--co-modal-*`, `--co-accent`, etc.). */
  readonly tokens?: Readonly<Record<string, string>>;
  /** Accessible dialog label when no visible title is rendered. */
  readonly ariaLabel?: string;
  /** ARIA dialog role (default: `'dialog'`). */
  readonly role?: 'dialog' | 'alertdialog';
  /** Additional CSS classes applied to the overlay panel. */
  readonly panelClass?: string | readonly string[];
  /** Custom injector used when creating the inner component. */
  readonly injector?: Injector;
  /** Optional `ViewContainerRef` anchoring the dialog in a specific view hierarchy. */
  readonly viewContainerRef?: ViewContainerRef;
  /** Whether to restore focus to the trigger element on close (default: `true`). */
  readonly restoreFocus?: boolean;
  /** Whether to auto-focus the first tabbable element (default: `'first-tabbable'`). */
  readonly autoFocus?: 'first-tabbable' | 'first-heading' | 'dialog' | boolean;
}

export interface CoModalTemplateContext<TData = unknown, TResult = unknown> {
  readonly $implicit: TData;
  readonly data: TData;
  readonly modalRef: CoModalRef<TResult, null>;
  readonly close: (result?: TResult) => void;
}

export const CO_MODAL_SIZE_WIDTHS: Readonly<Record<CoModalSize, string | undefined>> = {
  auto: undefined,
  xs: 'min(360px, 94vw)',
  sm: 'min(440px, 94vw)',
  md: 'min(560px, 94vw)',
  lg: 'min(740px, 94vw)',
  xl: 'min(960px, 94vw)',
  full: '96vw',
};

export interface CoModalCloseOptions {
  /** Bypasses `busy` and `beforeClose` guards when `true`. */
  readonly force?: boolean;
}

/**
 * Strongly-typed handle to an open modal created by `CoModalService`.
 * Injectable inside the opened component via `inject(CoModalRef)` or `inject(CO_MODAL_REF)`.
 */
export class CoModalRef<TResult = unknown, TComponent = unknown> {
  private readonly titleState: ReturnType<typeof signal<string | undefined>>;
  private readonly subtitleState: ReturnType<typeof signal<string | undefined>>;
  private readonly busyState = signal<boolean>(false);
  private dialogRef: MatDialogRef<unknown, TResult> | null = null;
  private closing = false;
  private instance: TComponent | null = null;

  readonly title: Signal<string | undefined>;
  readonly subtitle: Signal<string | undefined>;
  readonly busy: Signal<boolean>;

  constructor(
    private readonly beforeCloseGuard?: (result: TResult | undefined) => boolean | Promise<boolean>,
    initialTitle?: string,
    initialSubtitle?: string,
  ) {
    this.titleState = signal<string | undefined>(initialTitle);
    this.subtitleState = signal<string | undefined>(initialSubtitle);
    this.title = this.titleState.asReadonly();
    this.subtitle = this.subtitleState.asReadonly();
    this.busy = this.busyState.asReadonly();
  }

  /** Reference to the instantiated component inside the modal (or `null` for `openTemplate`). */
  get componentInstance(): TComponent | null {
    return this.instance;
  }

  /** Observable that emits the close result once the modal finishes closing. */
  get afterClosed$(): Observable<TResult | undefined> {
    if (!this.dialogRef) {
      throw new Error('CoModalRef is not attached to a dialog instance.');
    }
    return this.dialogRef.afterClosed();
  }

  /** Promise resolving to the close result once the modal finishes closing. */
  afterClosed(): Promise<TResult | undefined> {
    return firstValueFrom(this.afterClosed$);
  }

  /** Closes the modal, honoring `busy` and `beforeClose` unless `{ force: true }` is passed. */
  close(result?: TResult, options?: CoModalCloseOptions): void {
    void this.attemptClose(result, options);
  }

  /** Marks the modal as busy (blocks backdrop, Escape, close button, and non-forced closes). */
  setBusy(busy: boolean): void {
    this.busyState.set(busy);
  }

  /** Updates the shell title reactively while the modal is open. */
  updateTitle(title: string | undefined, subtitle?: string): void {
    this.titleState.set(title);
    if (subtitle !== undefined) {
      this.subtitleState.set(subtitle);
    }
  }

  /** Updates modal width/height dynamically using a preset size or explicit CSS dimensions. */
  updateSize(sizeOrWidth: CoModalSize | string, height?: string): void {
    if (!this.dialogRef) return;
    const resolvedWidth =
      sizeOrWidth in CO_MODAL_SIZE_WIDTHS
        ? (CO_MODAL_SIZE_WIDTHS[sizeOrWidth as CoModalSize] ?? 'auto')
        : sizeOrWidth;
    this.dialogRef.updateSize(resolvedWidth, height);
  }

  /** @internal */
  _attachDialogRef(dialogRef: MatDialogRef<unknown, TResult>): void {
    this.dialogRef = dialogRef;
  }

  /** @internal */
  _attachInstance(instance: TComponent | null): void {
    this.instance = instance;
  }

  /** @internal */
  async attemptClose(result?: TResult, options?: CoModalCloseOptions): Promise<boolean> {
    if (this.closing || !this.dialogRef) return false;
    if (!options?.force && this.busyState()) return false;

    if (!options?.force && this.beforeCloseGuard) {
      this.closing = true;
      try {
        const allowed = await Promise.resolve(this.beforeCloseGuard(result));
        if (!allowed) {
          this.closing = false;
          return false;
        }
      } catch {
        this.closing = false;
        return false;
      }
    }

    this.closing = true;
    this.dialogRef.close(result);
    return true;
  }
}

/** @internal */
export interface CoModalHostPayload<TComponent = unknown, TData = unknown, TResult = unknown> {
  readonly component?: Type<TComponent>;
  readonly template?: TemplateRef<CoModalTemplateContext<TData, TResult>>;
  readonly config: CoModalConfig<TData, TResult>;
  readonly modalRef: CoModalRef<TResult, TComponent>;
  readonly useChrome: boolean;
  readonly closable: boolean;
}
