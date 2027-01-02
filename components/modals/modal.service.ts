import {
  computed,
  type EnvironmentProviders,
  inject,
  Injectable,
  makeEnvironmentProviders,
  signal,
  type TemplateRef,
  type Type,
} from '@angular/core';
import { MatDialog, type MatDialogConfig } from '@angular/material/dialog';
import {
  CO_MODAL_CONFIG,
  type AlertModalData,
  type CoModalGlobalConfig,
  type ConfirmModalData,
  type DocumentViewerModalData,
  type PromptModalData,
  type UploadFileModalData,
} from '@co-company/angular';
import { CoAlertModal, CoPromptModal } from './alert-prompt-modals';
import { CoConfirmModal, CoDocumentViewer, CoUploadFileModal } from './builtin-modals';
import { CoModalHost } from './modal-host.component';
import {
  CO_MODAL_SIZE_WIDTHS,
  type CoModalConfig,
  type CoModalHostPayload,
  CoModalRef,
  type CoModalTemplateContext,
} from './modal.tokens';

/** Provides global default configuration for `CoModalService`. */
export function provideCoModal(config: CoModalGlobalConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CO_MODAL_CONFIG, useValue: config }]);
}

/**
 * Unified, strongly-typed modal service (`CoModalService`) built on top of `MatDialog`.
 *
 * - Opens any standalone component (`open`) or inline `TemplateRef` (`openTemplate`)
 *   with automatic content sizing, zero X/Y frame scrollbars, dynamic `inputs` binding,
 *   optional `CoModalShell` chrome, `beforeClose` async guards, `setBusy()`, `color`,
 *   and per-instance `--co-modal-*` CSS tokens.
 * - Exposes ergonomic built-in factories: `confirm`, `alert`, `prompt`, `upload`, `viewDocument`.
 */
@Injectable({ providedIn: 'root' })
export class CoModalService {
  private readonly dialog = inject(MatDialog);
  private readonly globalConfig = inject(CO_MODAL_CONFIG, { optional: true });
  private readonly openCountState = signal<number>(0);

  /** Number of currently open modals managed by `CoModalService`. */
  readonly openCount = this.openCountState.asReadonly();
  /** Reactive boolean indicating whether at least one modal is currently open. */
  readonly hasOpenModals = computed(() => this.openCountState() > 0);

  /**
   * Opens any standalone Angular component inside a zero-overflow C. O. Company modal.
   */
  open<TComponent, TData = unknown, TResult = unknown>(
    component: Type<TComponent>,
    config: CoModalConfig<TData, TResult> = {},
  ): CoModalRef<TResult, TComponent> {
    return this.openInternal<TComponent, TData, TResult>({ component }, config);
  }

  /**
   * Opens an inline `TemplateRef` inside a zero-overflow C. O. Company modal without creating a component class.
   */
  openTemplate<TData = unknown, TResult = unknown>(
    template: TemplateRef<CoModalTemplateContext<TData, TResult>>,
    config: CoModalConfig<TData, TResult> = {},
  ): CoModalRef<TResult, null> {
    return this.openInternal<null, TData, TResult>({ template }, config);
  }

  /** Opens a confirmation dialog and resolves to `true` only when confirmed. */
  async confirm(data: ConfirmModalData): Promise<boolean> {
    const ref = this.open<CoConfirmModal, ConfirmModalData, 'confirm' | undefined>(CoConfirmModal, {
      data,
      size: 'sm',
      padding: 'none',
      color: data.color ?? null,
      role: 'alertdialog',
    });
    const result = await ref.afterClosed();
    return result === 'confirm';
  }

  /** Opens a single-action informational/status alert dialog. */
  async alert(data: AlertModalData): Promise<void> {
    const ref = this.open<CoAlertModal, AlertModalData, void>(CoAlertModal, {
      data,
      size: data.size ?? 'sm',
      padding: 'none',
      color: data.color ?? null,
      role: 'alertdialog',
    });
    await ref.afterClosed();
  }

  /** Opens a text-input prompt dialog and resolves to the submitted value, or `null` if cancelled. */
  async prompt(data: PromptModalData): Promise<string | null> {
    const ref = this.open<CoPromptModal, PromptModalData, string | null>(CoPromptModal, {
      data,
      size: data.size ?? 'sm',
      padding: 'none',
      color: data.color ?? null,
    });
    const result = await ref.afterClosed();
    return result ?? null;
  }

  /** Opens `CoUploadFileModal` and resolves to the confirmed `File[]` list (or `undefined` if cancelled). */
  async upload(
    data: UploadFileModalData = { accept: ['*/*'] },
  ): Promise<File[] | undefined> {
    const ref = this.open<CoUploadFileModal, UploadFileModalData, File[] | undefined>(
      CoUploadFileModal,
      {
        data,
        size: 'md',
        padding: 'none',
        color: data.color ?? null,
      },
    );
    return ref.afterClosed();
  }

  /** Opens the universal `CoDocumentViewer` modal for a file `Blob` or async `loadBlob`. */
  viewDocument(data: DocumentViewerModalData): CoModalRef<void, CoDocumentViewer> {
    return this.open<CoDocumentViewer, DocumentViewerModalData, void>(CoDocumentViewer, {
      data,
      size: 'auto',
      padding: 'none',
      scrollable: 'never',
      color: data.color ?? null,
      panelClass: 'co-doc-viewer-dialog',
    });
  }

  /** Closes all currently open Material/Co modals. */
  closeAll(): void {
    this.dialog.closeAll();
  }

  private openInternal<TComponent, TData, TResult>(
    source: {
      readonly component?: Type<TComponent>;
      readonly template?: TemplateRef<CoModalTemplateContext<TData, TResult>>;
    },
    config: CoModalConfig<TData, TResult>,
  ): CoModalRef<TResult, TComponent> {
    const defaults = this.globalConfig;
    const resolvedSize = config.size ?? defaults?.defaultSize ?? 'auto';
    const resolvedPosition = config.position ?? defaults?.position ?? 'center';
    const resolvedBackdropBlur = config.backdropBlur ?? defaults?.backdropBlur ?? true;
    const resolvedClosable =
      config.disableClose !== undefined
        ? !config.disableClose
        : (config.closable ?? defaults?.closable ?? true);
    const resolvedMaxHeight = config.maxHeight ?? defaults?.maxHeight ?? '92dvh';
    const resolvedWidth =
      config.width ?? CO_MODAL_SIZE_WIDTHS[resolvedSize];
    const resolvedMaxWidth =
      config.maxWidth ?? (resolvedSize === 'full' ? '96vw' : '94vw');
    const resolvedHeight = resolvedSize === 'full' ? resolvedMaxHeight : undefined;

    const hasAutoChromeProps = Boolean(
      config.title || config.subtitle || config.icon || (config.actions && config.actions.length > 0),
    );
    const useChrome = config.chrome ?? hasAutoChromeProps;

    const mergedConfig: CoModalConfig<TData, TResult> = {
      ...config,
      padding: config.padding ?? (useChrome ? (defaults?.padding ?? 'normal') : 'none'),
      scrollable: config.scrollable ?? defaults?.scrollable ?? 'auto',
      overflow: config.overflow ?? defaults?.overflow,
      hideScrollbar: config.hideScrollbar ?? defaults?.hideScrollbar ?? 'none',
    };

    const extraPanels = config.panelClass
      ? Array.isArray(config.panelClass)
        ? [...config.panelClass]
        : [config.panelClass]
      : [];

    const panelClasses = [
      'co-modal-dialog-panel',
      ...(resolvedPosition === 'top' ? ['co-modal-dialog-panel--top'] : []),
      ...extraPanels,
    ];

    const backdropClasses = resolvedBackdropBlur
      ? ['co-modal-dialog-backdrop', 'co-modal-dialog-backdrop--blur']
      : ['co-modal-dialog-backdrop'];

    const modalRef = new CoModalRef<TResult, TComponent>(
      config.beforeClose,
      config.title,
      config.subtitle,
    );

    const payload: CoModalHostPayload<TComponent, TData, TResult> = {
      component: source.component,
      template: source.template,
      config: mergedConfig,
      modalRef,
      useChrome,
      closable: resolvedClosable,
    };

    const matConfig: MatDialogConfig<CoModalHostPayload<TComponent, TData, TResult>> = {
      data: payload,
      width: resolvedWidth,
      maxWidth: resolvedMaxWidth,
      height: resolvedHeight,
      maxHeight: resolvedMaxHeight,
      // Always manage backdrop/Escape through CoModalRef so busy() & beforeClose work uniformly
      disableClose: true,
      panelClass: panelClasses,
      backdropClass: backdropClasses,
      role: config.role ?? 'dialog',
      ariaLabel: config.ariaLabel ?? config.title,
      restoreFocus: config.restoreFocus ?? true,
      autoFocus: config.autoFocus ?? 'first-tabbable',
      ...(config.viewContainerRef ? { viewContainerRef: config.viewContainerRef } : {}),
    };

    const matDialogRef = this.dialog.open<
      CoModalHost,
      CoModalHostPayload<TComponent, TData, TResult>,
      TResult
    >(CoModalHost, matConfig);

    modalRef._attachDialogRef(matDialogRef);
    matDialogRef.componentRef?.changeDetectorRef.detectChanges();
    matDialogRef.componentInstance?.mountComponentIfNeeded?.();

    this.openCountState.update((n) => n + 1);

    const backdropSub =
      typeof matDialogRef.backdropClick === 'function'
        ? matDialogRef.backdropClick().subscribe(() => {
            if (resolvedClosable) {
              modalRef.close(undefined);
            }
          })
        : null;

    const keySub =
      typeof matDialogRef.keydownEvents === 'function'
        ? matDialogRef.keydownEvents().subscribe((event) => {
            if (event.key === 'Escape' && resolvedClosable) {
              event.preventDefault();
              modalRef.close(undefined);
            }
          })
        : null;

    if (typeof matDialogRef.afterClosed === 'function') {
      matDialogRef.afterClosed().subscribe(() => {
        backdropSub?.unsubscribe();
        keySub?.unsubscribe();
        this.openCountState.update((n) => Math.max(0, n - 1));
      });
    }

    return modalRef;
  }
}
