import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import {
  applyColorVarsToElement,
  CO_LABELS_CONFIG,
  CO_MODAL_CONFIG,
  CO_UPLOAD_CONFIG,
  type ConfirmModalData,
  type DocumentViewerModalData,
  type UploadFileModalData,
} from '@co-company/angular';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoImage } from '@co-company/angular/components/image';
import {
  CoBadge,
  CoButton,
  CoFileIcon,
  CoStatePanel,
  CoUploadFile,
  resolveFileTypeInfo,
  type FileTypeInfo,
} from '@co-company/angular/components/ui';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import { CoColorDirective } from '@co-company/angular/directives';
import type { MediaSource } from '@co-company/angular/media';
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
import { CoModalShell } from './modal-shell.component';
import { CO_MODAL_DATA, CoModalRef } from './modal.tokens';

type CoDocumentViewerKind = DocumentPreviewKind | 'video' | 'audio';

@Component({
  selector: 'co-confirm-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoModalShell],
  template: `
    <co-modal-shell
      [title]="data.title"
      [showCloseButton]="true"
      scrollable="auto"
      (closed)="closeModal()"
    >
      <p class="co-confirm-message">{{ data.message }}</p>
      <div coModalFooter class="co-confirm-actions">
        <co-button variant="ghost" (clicked)="closeModal()">
          {{ cancelText() }}
        </co-button>
        <co-button
          [variant]="data.destructive ? 'danger' : 'solid'"
          (clicked)="closeModal('confirm')"
        >
          {{ confirmText() }}
        </co-button>
      </div>
    </co-modal-shell>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        width: 100%;
      }
      .co-confirm-message {
        margin: 0;
        font-size: 0.92rem;
        color: var(--co-modal-muted, var(--co-text-secondary, #4a525a));
        line-height: 1.55;
        overflow-wrap: anywhere;
      }
      .co-confirm-actions {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoConfirmModal {
  readonly modalRef = inject<CoModalRef<'confirm' | undefined, CoConfirmModal>>(CoModalRef, {
    optional: true,
  });
  readonly dialogRef = inject(MatDialogRef<CoConfirmModal, 'confirm' | undefined>);
  readonly data = (inject(CO_MODAL_DATA, { optional: true }) ??
    inject(MAT_DIALOG_DATA)) as ConfirmModalData;
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly cancelText = computed(
    () =>
      this.data.cancelText ||
      this.labels?.modal?.cancelText ||
      this.labels?.common?.cancel ||
      'Cancel',
  );
  protected readonly confirmText = computed(
    () =>
      this.data.confirmText ||
      this.labels?.modal?.confirmText ||
      this.labels?.common?.confirm ||
      'Confirm',
  );

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }

  protected closeModal(result?: 'confirm'): void {
    if (this.modalRef) {
      this.modalRef.close(result);
    } else {
      this.dialogRef.close(result);
    }
  }
}

@Component({
  selector: 'co-upload-file-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoModalShell, CoUploadFile],
  template: `
    <co-modal-shell
      [title]="modalTitle()"
      [showCloseButton]="true"
      scrollable="auto"
      (closed)="closeModal()"
    >
      <co-upload-file
        [accept]="data.accept"
        [maxSizeMb]="data.maxSizeMb"
        [multiple]="data.multiple ?? false"
        [maxFiles]="data.maxFiles"
        [allowPreview]="resolvedAllowPreview()"
        (filePreview)="previewFile($event)"
        (filesConfirmed)="closeModal($event)"
      />
      <div coModalFooter class="co-upload-modal-actions">
        <co-button variant="ghost" (clicked)="closeModal()">{{ cancelLabel() }}</co-button>
      </div>
    </co-modal-shell>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        width: 100%;
      }
      .co-upload-modal-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoUploadFileModal {
  readonly modalRef = inject<CoModalRef<File[] | undefined, CoUploadFileModal>>(CoModalRef, {
    optional: true,
  });
  readonly dialogRef = inject(MatDialogRef<CoUploadFileModal, File[] | undefined>);
  readonly data = (inject(CO_MODAL_DATA, { optional: true }) ??
    inject(MAT_DIALOG_DATA)) as UploadFileModalData;
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly uploadConfig = inject(CO_UPLOAD_CONFIG, { optional: true });
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly docViewer = inject(CoDocumentViewerService);

  protected readonly modalTitle = computed(
    () => this.data.title || this.labels?.upload?.title || 'Upload files',
  );
  protected readonly cancelLabel = computed(
    () => this.labels?.upload?.cancel ?? this.labels?.common?.cancel ?? 'Cancel',
  );
  protected readonly resolvedAllowPreview = computed(
    () => this.data.allowPreview ?? this.uploadConfig?.allowPreview ?? true,
  );

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }

  protected closeModal(files?: File[]): void {
    if (this.modalRef) {
      this.modalRef.close(files);
    } else {
      this.dialogRef.close(files);
    }
  }

  protected previewFile(file: File): void {
    this.docViewer.open({
      title: file.name,
      filename: file.name,
      mimeType: file.type || null,
      blob: file,
      color: this.data.color ?? null,
    });
  }
}

@Component({
  selector: 'co-document-viewer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [
    CoAudioPlayerComponent,
    CoBadge,
    CoButton,
    CoFileIcon,
    CoImage,
    CoStatePanel,
    CoVideoPlayerComponent,
  ],
  template: `
    <div
      class="co-doc-modal"
      [class.co-doc-modal--audio]="kind() === 'audio'"
      [style.--co-player-accent]="viewerAccentColor()"
    >
      <header class="co-doc-header">
        <div class="co-doc-heading">
          <co-file-icon
            [filename]="data.filename"
            [mimeType]="data.mimeType ?? blob()?.type"
            size="2.25rem"
          />
          <div class="co-doc-meta">
            <h2 class="co-doc-title">{{ data.title }}</h2>
            <div class="co-doc-sub">
              <co-badge [text]="fileInfo().label" [color]="viewerAccentColor()" />
              <span>{{ data.filename }}</span>
              @if (fileSizeLabel()) {
                <span>· {{ fileSizeLabel() }}</span>
              }
            </div>
          </div>
        </div>
        <div class="co-doc-actions">
          @if (blob()) {
            <co-button variant="outline" size="sm" icon="open_in_new" (clicked)="openInNewTab()">
              {{ openLabel() }}
            </co-button>
            <co-button variant="solid" size="sm" icon="download" (clicked)="downloadCurrent()">
              {{ downloadLabel() }}
            </co-button>
          }
          <co-button
            variant="ghost"
            size="sm"
            icon="close"
            [iconOnly]="true"
            [rounded]="true"
            [ariaLabel]="closeLabel()"
            (clicked)="closeModal()"
          />
        </div>
      </header>
      <div
        class="co-doc-body"
        [class.co-doc-body--fitted]="
          kind() === 'image' || kind() === 'pdf' || kind() === 'video' || kind() === 'audio'
        "
      >
        @if (loading()) {
          <co-state-panel mode="loading" [title]="loadingLabel()" />
        } @else if (errorMessage()) {
          <co-state-panel mode="error" [title]="errorTitleLabel()" [description]="errorMessage()!" />
        } @else {
          @switch (kind()) {
            @case ('pdf') {
              @if (safeObjectUrl()) {
                <iframe class="co-doc-iframe" [src]="safeObjectUrl()" [title]="data.title"></iframe>
              }
            }
            @case ('image') {
              @if (objectUrl()) {
                <div class="co-doc-image-wrap">
                  <div
                    #imageStage
                    class="co-doc-image-stage"
                    [class.co-doc-image-stage--zoomed]="imageZoom() > 1"
                    [class.co-doc-image-stage--panning]="imagePanning()"
                    (wheel)="onImageWheel($event)"
                    (pointerdown)="onImagePointerDown($event)"
                    (pointermove)="onImagePointerMove($event)"
                    (pointerup)="onImagePointerUp($event)"
                    (pointercancel)="onImagePointerUp($event)"
                    (dblclick)="toggleImageDoubleClickZoom()"
                  >
                    <div
                      class="co-doc-image-canvas"
                      [class.co-doc-image-canvas--panning]="imagePanning()"
                      [style.transform]="imageTransform()"
                    >
                      <co-image
                        class="co-doc-image"
                        [src]="objectUrl()"
                        [alt]="data.title"
                        [fallbackText]="data.title"
                        objectFit="contain"
                        aspectRatio="auto"
                        loading="eager"
                        [blockDrag]="true"
                        [blockSelection]="true"
                        [color]="viewerAccentColor()"
                      />
                    </div>
                  </div>

                  <div class="co-doc-zoom-bar" role="toolbar" aria-label="Image zoom controls">
                    <co-button
                      variant="ghost"
                      size="sm"
                      icon="zoom_out"
                      [iconOnly]="true"
                      [rounded]="true"
                      [disabled]="imageZoom() <= 1"
                      [ariaLabel]="zoomOutLabel()"
                      (clicked)="zoomOut()"
                    />
                    <button
                      type="button"
                      class="co-doc-zoom-readout"
                      [disabled]="imageZoom() === 1 && imagePan().x === 0 && imagePan().y === 0"
                      [attr.aria-label]="resetZoomLabel()"
                      (click)="resetImageZoom()"
                    >
                      {{ imageZoomPercent() }}%
                    </button>
                    <co-button
                      variant="ghost"
                      size="sm"
                      icon="zoom_in"
                      [iconOnly]="true"
                      [rounded]="true"
                      [disabled]="imageZoom() >= 4"
                      [ariaLabel]="zoomInLabel()"
                      (clicked)="zoomIn()"
                    />
                    <co-button
                      variant="ghost"
                      size="sm"
                      icon="fit_screen"
                      [iconOnly]="true"
                      [rounded]="true"
                      [disabled]="imageZoom() === 1 && imagePan().x === 0 && imagePan().y === 0"
                      [ariaLabel]="fitToScreenLabel()"
                      (clicked)="resetImageZoom()"
                    />
                  </div>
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
            @case ('video') {
              @if (mediaSource(); as src) {
                <div class="co-doc-media-wrap">
                  <co-video-player
                    [source]="src"
                    mode="vod"
                    [title]="data.title"
                    [color]="viewerAccentColor()"
                    [autoplay]="false"
                  />
                </div>
              }
            }
            @case ('audio') {
              @if (mediaSource(); as src) {
                <div class="co-doc-media-wrap co-doc-media-wrap--audio">
                  <co-audio-player
                    [source]="src"
                    mode="vod"
                    layout="card"
                    [allowLayoutToggle]="false"
                    [allowDockToggle]="false"
                    [title]="data.title"
                    [subtitle]="fileInfo().label + (fileSizeLabel() ? ' · ' + fileSizeLabel() : '')"
                    [color]="viewerAccentColor()"
                    [autoplay]="false"
                  />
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
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: var(--co-modal-max-height, 92dvh);
        overflow: hidden;
      }
      .co-doc-modal {
        display: flex;
        flex-direction: column;
        width: min(1000px, 94vw);
        max-width: 100%;
        height: min(82dvh, 760px);
        max-height: var(--co-modal-max-height, 92dvh);
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        background: var(--co-modal-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-modal-text, var(--co-text-primary, #1d1d1b));
      }
      .co-doc-modal--audio {
        width: min(760px, 94vw);
        height: auto;
        min-height: 0;
        max-height: var(--co-modal-max-height, 92dvh);
      }
      .co-doc-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1rem;
        flex-shrink: 0;
        padding: 0.85rem 1.25rem;
        border-bottom: 1px solid var(--co-modal-border, var(--co-border-subtle, #e2e6ea));
      }
      .co-doc-heading {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 0;
        flex: 1 1 240px;
      }
      .co-doc-meta {
        min-width: 0;
        flex: 1;
      }
      .co-doc-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .co-doc-sub {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.25rem;
        font-size: 0.8rem;
        color: var(--co-modal-muted, var(--co-text-secondary, #4a525a));
      }
      .co-doc-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }
      .co-doc-body {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        padding: 1rem;
      }
      .co-doc-body--fitted {
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .co-doc-media-wrap {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .co-doc-media-wrap--audio {
        height: auto;
        padding: 0.5rem 0;
      }
      .co-doc-iframe {
        width: 100%;
        height: 100%;
        flex: 1;
        border: 0;
      }
      .co-doc-image-wrap {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        min-height: 280px;
        overflow: hidden;
        border-radius: var(--co-radius-md, 6px);
        background: var(--co-surface-layer-2, #f1f3f5);
      }
      .co-doc-image-stage {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        user-select: none;
      }
      .co-doc-image-stage--zoomed {
        cursor: grab;
        touch-action: none;
      }
      .co-doc-image-stage--panning {
        cursor: grabbing;
      }
      .co-doc-image-canvas {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-origin: center center;
        transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }
      .co-doc-image-canvas--panning {
        transition: none;
      }
      .co-doc-image {
        width: 100%;
        height: 100%;
        --co-img-height: 100%;
        --co-img-border: transparent;
      }
      .co-doc-zoom-bar {
        position: absolute;
        bottom: 0.75rem;
        left: 50%;
        transform: translateX(-50%);
        z-index: 5;
        display: inline-flex;
        align-items: center;
        gap: 0.15rem;
        padding: 0.25rem 0.4rem;
        border-radius: var(--co-radius-pill, 9999px);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        background: color-mix(in srgb, var(--co-surface-layer-1, #ffffff) 90%, transparent);
        backdrop-filter: blur(8px);
        box-shadow: var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.22));
      }
      .co-doc-zoom-readout {
        min-width: 3.1rem;
        height: 28px;
        padding: 0 0.4rem;
        border: 0;
        border-radius: var(--co-radius-pill, 9999px);
        background: transparent;
        color: var(--co-text-primary, #1d1d1b);
        font-family: var(--co-font-mono, monospace);
        font-size: 0.75rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
      }
      .co-doc-zoom-readout:disabled {
        cursor: default;
        opacity: 0.8;
      }
      .co-doc-zoom-readout:not(:disabled):hover {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-accent, #1652cc);
      }
      .co-doc-pre {
        margin: 0;
        padding: 1rem 1.15rem;
        font-family: var(--co-font-mono, monospace);
        font-size: 0.84rem;
        line-height: 1.55;
        white-space: pre;
        overflow-x: auto;
        border-radius: var(--co-radius-md, 6px);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-left: 3px solid var(--co-accent, #1652cc);
        background: var(--co-surface-layer-2, #f1f3f5);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-doc-prose {
        max-width: 72ch;
        margin: 0 auto;
        line-height: 1.6;
      }
      .co-doc-h1 {
        font-size: 1.35rem;
        font-weight: 600;
      }
      .co-doc-h2 {
        font-size: 1.1rem;
        font-weight: 600;
      }
      .co-sheet-controls {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
        flex-wrap: wrap;
      }
      .co-sheet-wrap {
        overflow: auto;
      }
      .co-doc-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.825rem;
      }
      .co-doc-table th,
      .co-doc-table td {
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        padding: 0.4rem 0.6rem;
        text-align: left;
      }
      .co-doc-table th {
        background: var(--co-surface-layer-2, #f1f3f5);
      }
    `,
  ],
})
export class CoDocumentViewer {
  readonly modalRef = inject<CoModalRef<void, CoDocumentViewer>>(CoModalRef, { optional: true });
  readonly dialogRef = inject(MatDialogRef<CoDocumentViewer>);
  readonly data = (inject(CO_MODAL_DATA, { optional: true }) ??
    inject(MAT_DIALOG_DATA)) as DocumentViewerModalData;
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly imageStage = viewChild<ElementRef<HTMLElement>>('imageStage');
  private readonly sanitizer = inject(DomSanitizer);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly blob = signal<Blob | null>(null);
  protected readonly objectUrl = signal<string>('');
  protected readonly safeObjectUrl = signal<SafeResourceUrl | null>(null);
  protected readonly mediaSource = signal<MediaSource | null>(null);
  protected readonly textContent = signal<string>('');
  protected readonly docxDoc = signal<ParsedDocxDocument | null>(null);
  protected readonly spreadsheet = signal<ParsedSpreadsheet | null>(null);
  protected readonly activeSheetIndex = signal<number>(0);

  protected readonly imageZoom = signal<number>(1);
  protected readonly imagePan = signal<{ readonly x: number; readonly y: number }>({ x: 0, y: 0 });
  protected readonly imagePanning = signal<boolean>(false);
  protected readonly imageZoomPercent = computed(() => Math.round(this.imageZoom() * 100));
  protected readonly imageTransform = computed(
    () => `translate3d(${this.imagePan().x}px, ${this.imagePan().y}px, 0) scale(${this.imageZoom()})`,
  );

  private activePointerId: number | null = null;
  private panStartClientX = 0;
  private panStartClientY = 0;
  private panStartX = 0;
  private panStartY = 0;
  private rawObjectUrl: string | null = null;

  protected readonly fileInfo = computed<FileTypeInfo>(() =>
    resolveFileTypeInfo(this.data.filename, this.data.mimeType ?? this.blob()?.type),
  );
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  protected readonly openLabel = computed(() => this.labels?.documentViewer?.open ?? 'Open');
  protected readonly downloadLabel = computed(
    () => this.labels?.documentViewer?.download ?? 'Download',
  );
  protected readonly closeLabel = computed(
    () => this.labels?.documentViewer?.close ?? this.labels?.common?.close ?? 'Close',
  );
  protected readonly loadingLabel = computed(
    () =>
      this.labels?.documentViewer?.loading ?? this.labels?.common?.loading ?? 'Loading document…',
  );
  protected readonly errorTitleLabel = computed(
    () => this.labels?.documentViewer?.errorTitle ?? 'Unable to preview document',
  );
  protected readonly zoomInLabel = computed(
    () => this.labels?.documentViewer?.zoomIn ?? 'Zoom in',
  );
  protected readonly zoomOutLabel = computed(
    () => this.labels?.documentViewer?.zoomOut ?? 'Zoom out',
  );
  protected readonly resetZoomLabel = computed(
    () => this.labels?.documentViewer?.resetZoom ?? 'Reset zoom',
  );
  protected readonly fitToScreenLabel = computed(
    () => this.labels?.documentViewer?.fitToScreen ?? 'Fit to screen',
  );
  protected readonly viewerAccentColor = computed<string>(
    () => this.data.color ?? this.fileInfo().color,
  );
  protected readonly kind = computed<CoDocumentViewerKind>(() => {
    const category = this.fileInfo().category;
    if (category === 'video') return 'video';
    if (category === 'audio') return 'audio';
    const lowerName = this.data.filename.toLowerCase();
    const isBinaryData = lowerName.endsWith('.parquet') || lowerName.endsWith('.avro');
    const isTextCert = /\.(pem|crt|cer|csr|asc|sig)$/i.test(lowerName);
    if (
      category === 'code' ||
      category === 'text' ||
      category === 'streaming' ||
      lowerName.endsWith('.sql') ||
      isTextCert ||
      (category === 'data' && !isBinaryData)
    ) {
      return 'text';
    }
    return detectDocumentPreviewKind(this.data.filename, this.data.mimeType ?? this.blob()?.type);
  });
  protected readonly fileSizeLabel = computed(() => {
    const b = this.blob();
    return b ? formatBytes(b.size) : '';
  });
  protected readonly activeSheet = computed(() => {
    const ss = this.spreadsheet();
    return ss ? ss.sheets[this.activeSheetIndex()] ?? ss.sheets[0] ?? null : null;
  });

  constructor() {
    effect(() => {
      applyColorVarsToElement(this.hostEl.nativeElement, this.viewerAccentColor());
    });
    this.destroyRef.onDestroy(() => {
      if (this.rawObjectUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(this.rawObjectUrl);
        this.rawObjectUrl = null;
      }
    });
    void this.loadDocument();
  }

  protected closeModal(): void {
    if (this.modalRef) {
      this.modalRef.close();
    } else {
      this.dialogRef.close();
    }
  }

  protected openInNewTab(): void {
    const current = this.blob();
    if (current) openBlobDocument(current, this.data.filename);
  }

  protected downloadCurrent(): void {
    const current = this.blob();
    if (current) downloadBlob(current, this.data.filename);
  }

  protected zoomIn(): void {
    this.setImageZoom(this.imageZoom() + 0.5);
  }

  protected zoomOut(): void {
    this.setImageZoom(this.imageZoom() - 0.5);
  }

  protected resetImageZoom(): void {
    this.imageZoom.set(1);
    this.imagePan.set({ x: 0, y: 0 });
    this.imagePanning.set(false);
    this.activePointerId = null;
  }

  protected toggleImageDoubleClickZoom(): void {
    if (this.imageZoom() > 1) {
      this.resetImageZoom();
    } else {
      this.setImageZoom(2);
    }
  }

  protected onImageWheel(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.25 : -0.25;
    this.setImageZoom(this.imageZoom() + delta);
  }

  protected onImagePointerDown(event: PointerEvent): void {
    if (this.imageZoom() <= 1 || event.button !== 0) return;
    const stage = this.imageStage()?.nativeElement;
    if (!stage) return;
    event.preventDefault();
    this.activePointerId = event.pointerId;
    this.panStartClientX = event.clientX;
    this.panStartClientY = event.clientY;
    this.panStartX = this.imagePan().x;
    this.panStartY = this.imagePan().y;
    this.imagePanning.set(true);
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {
      // Ignore in headless environments without pointer capture
    }
  }

  protected onImagePointerMove(event: PointerEvent): void {
    if (!this.imagePanning() || this.activePointerId !== event.pointerId) return;
    const dx = event.clientX - this.panStartClientX;
    const dy = event.clientY - this.panStartClientY;
    this.imagePan.set(this.clampPan(this.panStartX + dx, this.panStartY + dy, this.imageZoom()));
  }

  protected onImagePointerUp(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) return;
    const stage = this.imageStage()?.nativeElement;
    if (stage) {
      try {
        stage.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    this.activePointerId = null;
    this.imagePanning.set(false);
  }

  private setImageZoom(nextRaw: number): void {
    const next = Math.min(4, Math.max(1, Math.round(nextRaw * 100) / 100));
    this.imageZoom.set(next);
    if (next <= 1) {
      this.imagePan.set({ x: 0, y: 0 });
    } else {
      const cur = this.imagePan();
      this.imagePan.set(this.clampPan(cur.x, cur.y, next));
    }
  }

  private clampPan(
    x: number,
    y: number,
    zoom: number,
  ): { readonly x: number; readonly y: number } {
    const stage = this.imageStage()?.nativeElement;
    if (!stage) return { x, y };
    const rect = stage.getBoundingClientRect();
    const maxX = Math.max(0, (rect.width * (zoom - 1)) / 2);
    const maxY = Math.max(0, (rect.height * (zoom - 1)) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, Math.round(x))),
      y: Math.min(maxY, Math.max(-maxY, Math.round(y))),
    };
  }

  private async loadDocument(): Promise<void> {
    this.resetImageZoom();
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

      if (docKind === 'pdf') {
        this.rawObjectUrl = URL.createObjectURL(resolvedBlob);
        this.objectUrl.set(this.rawObjectUrl);
        this.safeObjectUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.rawObjectUrl));
      } else if (docKind === 'image') {
        this.rawObjectUrl = URL.createObjectURL(resolvedBlob);
        this.objectUrl.set(this.rawObjectUrl);
      } else if (docKind === 'video' || docKind === 'audio') {
        this.rawObjectUrl = URL.createObjectURL(resolvedBlob);
        this.mediaSource.set({
          src: this.rawObjectUrl,
          protocol: 'native',
          mimeType: resolvedBlob.type || this.data.mimeType || undefined,
          isLive: false,
          title: this.data.title,
        });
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
  private readonly globalConfig = inject(CO_MODAL_CONFIG, { optional: true });

  open(data: DocumentViewerModalData): MatDialogRef<CoDocumentViewer> {
    const useBlur = this.globalConfig?.backdropBlur ?? true;
    return this.dialog.open(CoDocumentViewer, {
      data,
      maxWidth: '94vw',
      maxHeight: this.globalConfig?.maxHeight ?? '92dvh',
      panelClass: ['co-modal-dialog-panel', 'co-doc-viewer-dialog'],
      backdropClass: useBlur
        ? ['co-modal-dialog-backdrop', 'co-modal-dialog-backdrop--blur']
        : ['co-modal-dialog-backdrop'],
    });
  }

  download(blob: Blob, filename: string): void {
    downloadBlob(blob, filename);
  }
}
