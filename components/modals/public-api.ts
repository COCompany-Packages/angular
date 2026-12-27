import { CoColorDirective } from '@co-company/angular/directives';
import { isPlatformBrowser } from '@angular/common';
import { Component, computed, DestroyRef, ElementRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import {
  applyColorVarsToElement,
  type ConfirmModalData,
  type DocumentViewerModalData,
  type UploadFileModalData,
} from '@co-company/angular';
import {
  CoBadge,
  CoButton,
  CoStatePanel,
  CoUploadFile,
} from '@co-company/angular/components/ui';
import {
  detectDocumentPreviewKind,
  downloadBlob,
  formatBytes,
  openBlobDocument,
  parseCsvText,
  parseDocxArrayBuffer,
  parseXlsxArrayBuffer,
  type DocumentPreviewKind,
  type ParsedDocxDocument,
  type ParsedSpreadsheet,
} from '@co-company/utils';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'co-confirm-modal',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, CoButton],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content class="co-confirm-message">{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end" class="co-confirm-actions">
      <co-button variant="ghost" (clicked)="dialogRef.close()">
        {{ data.cancelText || 'Cancel' }}
      </co-button>
      <co-button
        [variant]="data.destructive ? 'danger' : 'solid'"
        (clicked)="dialogRef.close('confirm')"
      >
        {{ data.confirmText || 'Confirm' }}
      </co-button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .co-confirm-message { color: var(--co-text-secondary, #4a525a); line-height: 1.5; }
      .co-confirm-actions { gap: var(--co-space-2, 0.5rem); }
    `,
  ],
})
export class CoConfirmModal {
  readonly dialogRef = inject(MatDialogRef<CoConfirmModal, 'confirm' | undefined>);
  readonly data = inject<ConfirmModalData>(MAT_DIALOG_DATA);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }
}

@Injectable({ providedIn: 'root' })
export class CoConfirmDialogService {
  private readonly dialog = inject(MatDialog);

  async confirm(data: ConfirmModalData): Promise<boolean> {
    const ref = this.dialog.open<CoConfirmModal, ConfirmModalData, 'confirm' | undefined>(
      CoConfirmModal,
      { data, width: '440px', maxWidth: '92vw' },
    );
    const result = await firstValueFrom(ref.afterClosed());
    return result === 'confirm';
  }
}

@Component({
  selector: 'co-upload-file-modal',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, CoButton, CoUploadFile],
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Upload files' }}</h2>
    <mat-dialog-content>
      <co-upload-file
        [accept]="data.accept"
        [maxSizeMb]="data.maxSizeMb ?? 10"
        [multiple]="data.multiple ?? false"
        [maxFiles]="data.maxFiles ?? null"
        (filesConfirmed)="dialogRef.close($event)"
      />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <co-button variant="ghost" (clicked)="dialogRef.close()">Cancel</co-button>
    </mat-dialog-actions>
  `,
})
export class CoUploadFileModal {
  readonly dialogRef = inject(MatDialogRef<CoUploadFileModal, File[] | undefined>);
  readonly data = inject<UploadFileModalData>(MAT_DIALOG_DATA);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }
}

@Component({
  selector: 'co-document-viewer',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoBadge, CoButton, CoStatePanel],
  template: `
    <div class="co-doc-modal">
      <header class="co-doc-header">
        <div class="co-doc-meta">
          <h2 class="co-doc-title">{{ data.title }}</h2>
          <div class="co-doc-sub">
            <co-badge [text]="kind().toUpperCase()" variant="info" />
            <span>{{ data.filename }}</span>
            @if (fileSizeLabel()) {
              <span>· {{ fileSizeLabel() }}</span>
            }
          </div>
        </div>
        <div class="co-doc-actions">
          @if (blob()) {
            <co-button variant="outline" size="sm" icon="open_in_new" (clicked)="openInNewTab()">
              Open
            </co-button>
            <co-button variant="solid" size="sm" icon="download" (clicked)="downloadCurrent()">
              Download
            </co-button>
          }
          <co-button
            variant="ghost"
            size="sm"
            icon="close"
            [iconOnly]="true"
            [rounded]="true"
            ariaLabel="Close"
            (clicked)="dialogRef.close()"
          />
        </div>
      </header>
      <div class="co-doc-body">
        @if (loading()) {
          <co-state-panel mode="loading" title="Loading document…" />
        } @else if (errorMessage()) {
          <co-state-panel mode="error" title="Unable to preview document" [description]="errorMessage()!" />
        } @else {
          @switch (kind()) {
            @case ('pdf') {
              @if (safeObjectUrl()) {
                <iframe class="co-doc-iframe" [src]="safeObjectUrl()" [title]="data.title"></iframe>
              }
            }
            @case ('image') {
              @if (safeObjectUrl()) {
                <div class="co-doc-image-wrap">
                  <img [src]="safeObjectUrl()" [alt]="data.title" class="co-doc-image" />
                </div>
              }
            }
            @case ('text') {
              <pre class="co-doc-pre">{{ textContent() }}</pre>
            }
            @case ('docx') {
              @if (docxDoc()) {
                <article class="co-doc-prose">
                  @for (block of docxDoc()!.blocks; track $index) {
                    @if (block.kind === 'paragraph') {
                      <p [class.co-doc-h1]="block.headingLevel === 1" [class.co-doc-h2]="block.headingLevel === 2">
                        @for (run of block.runs; track $index) {
                          <span
                            [style.font-weight]="run.bold ? '600' : null"
                            [style.font-style]="run.italic ? 'italic' : null"
                            [style.text-decoration]="run.underline ? 'underline' : null"
                            >{{ run.text }}</span
                          >
                        }
                      </p>
                    } @else {
                      <table class="co-doc-table">
                        <tbody>
                          @for (row of block.rows; track $index) {
                            <tr>
                              @for (cell of row; track $index) {
                                <td>{{ cell }}</td>
                              }
                            </tr>
                          }
                        </tbody>
                      </table>
                    }
                  }
                </article>
              }
            }
            @case ('xlsx') {
              @if (activeSheet()) {
                <div class="co-sheet-controls">
                  @for (sheet of spreadsheet()!.sheets; track sheet.name) {
                    <co-button
                      variant="outline"
                      size="sm"
                      [disabled]="activeSheetIndex() === $index"
                      (clicked)="activeSheetIndex.set($index)"
                    >
                      {{ sheet.name }}
                    </co-button>
                  }
                </div>
                <div class="co-sheet-wrap">
                  <table class="co-doc-table">
                    <thead>
                      <tr>
                        @for (col of activeSheet()!.columns; track col) {
                          <th>{{ col }}</th>
                        }
                      </tr>
                    </thead>
                    <tbody>
                      @for (row of activeSheet()!.rows; track $index) {
                        <tr>
                          @for (cell of row; track $index) {
                            <td>{{ cell }}</td>
                          }
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }
            @case ('csv') {
              @if (activeSheet()) {
                <div class="co-sheet-wrap">
                  <table class="co-doc-table">
                    <thead>
                      <tr>
                        @for (col of activeSheet()!.columns; track col) {
                          <th>{{ col }}</th>
                        }
                      </tr>
                    </thead>
                    <tbody>
                      @for (row of activeSheet()!.rows; track $index) {
                        <tr>
                          @for (cell of row; track $index) {
                            <td>{{ cell }}</td>
                          }
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            }
            @default {
              <co-state-panel
                mode="empty"
                title="Preview is not available for this format"
                description="Use the Download button to open the file locally."
              />
            }
          }
        }
      </div>
    </div>
  `,
  styles: [
    `
      .co-doc-modal { display: flex; flex-direction: column; width: min(1000px, 92vw); height: min(82vh, 760px); background: var(--co-surface-layer-1, #ffffff); color: var(--co-text-primary, #1d1d1b); }
      .co-doc-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem 1rem; padding: 0.85rem 1.25rem; border-bottom: 1px solid var(--co-border-subtle, #e2e6ea); }
      .co-doc-meta { min-width: 0; flex: 1 1 220px; }
      .co-doc-title { margin: 0; font-size: 1.05rem; font-weight: 600; }
      .co-doc-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.25rem; font-size: 0.8rem; color: var(--co-text-secondary, #4a525a); }
      .co-doc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
      .co-doc-body { flex: 1; overflow: auto; padding: 1rem; }
      .co-doc-iframe { width: 100%; height: 100%; border: 0; }
      .co-doc-image-wrap { display: flex; justify-content: center; }
      .co-doc-image { max-width: 100%; max-height: 68vh; object-fit: contain; }
      .co-doc-pre { margin: 0; font-family: var(--co-font-mono, monospace); font-size: 0.85rem; white-space: pre-wrap; }
      .co-doc-prose { max-width: 72ch; margin: 0 auto; line-height: 1.6; }
      .co-doc-h1 { font-size: 1.35rem; font-weight: 600; }
      .co-doc-h2 { font-size: 1.1rem; font-weight: 600; }
      .co-sheet-controls { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
      .co-sheet-wrap { overflow: auto; }
      .co-doc-table { width: 100%; border-collapse: collapse; font-size: 0.825rem; }
      .co-doc-table th, .co-doc-table td { border: 1px solid var(--co-border-subtle, #e2e6ea); padding: 0.4rem 0.6rem; text-align: left; }
      .co-doc-table th { background: var(--co-surface-layer-2, #f1f3f5); }
    `,
  ],
})
export class CoDocumentViewer {
  readonly dialogRef = inject(MatDialogRef<CoDocumentViewer>);
  readonly data = inject<DocumentViewerModalData>(MAT_DIALOG_DATA);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly blob = signal<Blob | null>(null);
  protected readonly safeObjectUrl = signal<SafeResourceUrl | null>(null);
  protected readonly textContent = signal<string>('');
  protected readonly docxDoc = signal<ParsedDocxDocument | null>(null);
  protected readonly spreadsheet = signal<ParsedSpreadsheet | null>(null);
  protected readonly activeSheetIndex = signal<number>(0);

  private rawObjectUrl: string | null = null;

  protected readonly kind = computed<DocumentPreviewKind>(() =>
    detectDocumentPreviewKind(this.data.filename, this.data.mimeType ?? this.blob()?.type),
  );
  protected readonly fileSizeLabel = computed(() => {
    const b = this.blob();
    return b ? formatBytes(b.size) : '';
  });
  protected readonly activeSheet = computed(() => {
    const ss = this.spreadsheet();
    return ss ? ss.sheets[this.activeSheetIndex()] ?? ss.sheets[0] ?? null : null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.rawObjectUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(this.rawObjectUrl);
        this.rawObjectUrl = null;
      }
    });
    void this.loadDocument();
  }

  protected openInNewTab(): void {
    const current = this.blob();
    if (current) openBlobDocument(current, this.data.filename);
  }

  protected downloadCurrent(): void {
    const current = this.blob();
    if (current) downloadBlob(current, this.data.filename);
  }

  private async loadDocument(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      this.loading.set(false);
      return;
    }
    try {
      const resolvedBlob =
        this.data.blob ?? (this.data.loadBlob ? await this.data.loadBlob() : null);
      if (!resolvedBlob) {
        this.errorMessage.set('No document content was provided.');
        return;
      }
      this.blob.set(resolvedBlob);
      const docKind = this.kind();

      if (docKind === 'pdf' || docKind === 'image') {
        this.rawObjectUrl = URL.createObjectURL(resolvedBlob);
        this.safeObjectUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.rawObjectUrl));
      } else if (docKind === 'text') {
        this.textContent.set(await resolvedBlob.text());
      } else if (docKind === 'docx') {
        this.docxDoc.set(await parseDocxArrayBuffer(await resolvedBlob.arrayBuffer()));
      } else if (docKind === 'xlsx') {
        this.spreadsheet.set(await parseXlsxArrayBuffer(await resolvedBlob.arrayBuffer()));
      } else if (docKind === 'csv') {
        this.spreadsheet.set(parseCsvText(await resolvedBlob.text(), this.data.filename));
      }
    } catch (err) {
      this.errorMessage.set(err instanceof Error ? err.message : 'Failed to read document.');
    } finally {
      this.loading.set(false);
    }
  }
}

@Injectable({ providedIn: 'root' })
export class CoDocumentViewerService {
  private readonly dialog = inject(MatDialog);

  open(data: DocumentViewerModalData): MatDialogRef<CoDocumentViewer> {
    return this.dialog.open(CoDocumentViewer, {
      data,
      maxWidth: '95vw',
      panelClass: ['co-doc-viewer-dialog'],
    });
  }

  download(blob: Blob, filename: string): void {
    downloadBlob(blob, filename);
  }
}
