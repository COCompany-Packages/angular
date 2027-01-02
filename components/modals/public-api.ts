import { inject, Injectable } from '@angular/core';
import type { ConfirmModalData } from '@co-company/angular';
import { CoModalService } from './modal.service';

export { CoAlertModal, CoPromptModal } from './alert-prompt-modals';
export {
  CoConfirmModal,
  CoDocumentViewer,
  CoDocumentViewerService,
  CoUploadFileModal,
} from './builtin-modals';
export { CoModalHost } from './modal-host.component';
export { CoModalShell } from './modal-shell.component';
export { CoModalService, provideCoModal } from './modal.service';
export {
  CO_MODAL_DATA,
  CO_MODAL_REF,
  CO_MODAL_SIZE_WIDTHS,
  CoModalRef,
  type CoModalAction,
  type CoModalActionVariant,
  type CoModalCloseOptions,
  type CoModalConfig,
  type CoModalTemplateContext,
} from './modal.tokens';

/**
 * Convenience confirmation dialog service delegating to `CoModalService.confirm()`.
 * Preserved for full backwards compatibility alongside `CoModalService`.
 */
@Injectable({ providedIn: 'root' })
export class CoConfirmDialogService {
  private readonly modals = inject(CoModalService);

  confirm(data: ConfirmModalData): Promise<boolean> {
    return this.modals.confirm(data);
  }
}
