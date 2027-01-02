> **Language:** **English** | [Español](./modals.es.md) · [Package README](../../README.md)

# Modals (`@co-company/angular/components/modals`)

```ts
import {
  CO_MODAL_DATA,
  CO_MODAL_REF,
  CoAlertModal,
  CoConfirmDialogService,
  CoConfirmModal,
  CoDocumentViewer,
  CoDocumentViewerService,
  CoModalRef,
  CoModalService,
  CoModalShell,
  CoPromptModal,
  CoUploadFileModal,
  provideCoModal,
} from '@co-company/angular/components/modals';
```

Unified, zero-overflow standalone modal suite built on **Angular Material Dialog** (`MatDialog`). Every modal auto-fits its content without spurious X/Y outer scrollbars, scrolls vertically only inside `.co-modal-body` when content exceeds `92dvh`, and reacts to `--co-modal-*` CSS custom properties.

### When to use it
- Opening any custom standalone component or inline `TemplateRef` inside a themed modal with signal `inputs`, `CO_MODAL_DATA`, `beforeClose` async guards, `setBusy()`, and optional automatic header/footer chrome (`CoModalService.open`, `CoModalService.openTemplate`).
- Running quick built-in workflows via `CoModalService.confirm()`, `alert()`, `prompt()`, `upload()`, and `viewDocument()`.
- Composing custom modal layouts manually with `<co-modal-shell>` (`[coModalHeader]`, default body, `[coModalFooter]`).

> Data and config interfaces (`CoModalGlobalConfig`, `CoModalSize`, `ConfirmModalData`, `AlertModalData`, `PromptModalData`, `UploadFileModalData`, `DocumentViewerModalData`, `UploadableFileType`) are imported from `@co-company/angular`.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoModalService` | `class` (Injectable) | `@co-company/angular/components/modals` | Unified root modal service: `open`, `openTemplate`, `confirm`, `alert`, `prompt`, `upload`, `viewDocument`, `closeAll`, `openCount`, `hasOpenModals`. |
| `CoModalRef` | `class` | `@co-company/angular/components/modals` | Typed modal handle (`close`, `afterClosed`, `afterClosed$`, `setBusy`, `updateTitle`, `updateSize`, `componentInstance`). |
| `CoModalShell` | `class` (Component) | `@co-company/angular/components/modals` | Zero-overflow modal frame (`<co-modal-shell>`) with header, auto-fitting body, and pinned `[coModalFooter]` slot. |
| `CO_MODAL_DATA` / `CO_MODAL_REF` | `InjectionToken` | `@co-company/angular/components/modals` | DI tokens injecting payload data and the active `CoModalRef` into opened components. |
| `provideCoModal` | `function` | `@co-company/angular/components/modals` | Configures global defaults (`defaultSize`, `padding`, `position`, `scrollable`, `backdropBlur`, `closable`, `maxHeight`). Also available via `provideCoAngular({ modal })`. |
| `CoAlertModal` | `class` (Component) | `@co-company/angular/components/modals` | Single-action semantic alert modal (`<co-alert-modal>`). |
| `CoPromptModal` | `class` (Component) | `@co-company/angular/components/modals` | Validated text-input prompt modal (`<co-prompt-modal>`). |
| `CoConfirmModal` | `class` (Component) | `@co-company/angular/components/modals` | Standalone confirmation dialog built on `<co-modal-shell>` (`<co-confirm-modal>`). |
| `CoConfirmDialogService` | `class` (Injectable) | `@co-company/angular/components/modals` | Backwards-compatible root service delegating to `CoModalService.confirm()`. |
| `CoUploadFileModal` | `class` (Component) | `@co-company/angular/components/modals` | Standalone file-upload dialog built on `<co-modal-shell>` (`<co-upload-file-modal>`). |
| `CoDocumentViewer` | `class` (Component) | `@co-company/angular/components/modals` | Standalone universal document preview dialog (`<co-document-viewer>`). |
| `CoDocumentViewerService` | `class` (Injectable) | `@co-company/angular/components/modals` | Root service opening `CoDocumentViewer` and triggering browser downloads. |

---

### `CoModalService` (`providedIn: 'root'`)

#### `CoModalService` Methods & Signals

| Member | Signature | Description |
| --- | --- | --- |
| `open` | `open<TComponent, TData, TResult>(component, config?: CoModalConfig<TData, TResult>): CoModalRef<TResult, TComponent>` | Opens any standalone component with `CO_MODAL_DATA`, `CoModalRef`, signal `inputs`, optional automatic chrome, `overflow`, `hideScrollbar`, `color`, and `tokens`. |
| `openTemplate` | `openTemplate<TData, TResult>(templateRef, config?: CoModalConfig<TData, TResult>): CoModalRef<TResult, null>` | Opens an inline `TemplateRef` providing `{ $implicit, data, modalRef, close }`. |
| `confirm` | `confirm(data: ConfirmModalData): Promise<boolean>` | Opens `CoConfirmModal` and resolves to `true` when confirmed. |
| `alert` | `alert(data: AlertModalData): Promise<void>` | Opens semantic `CoAlertModal` (`info \| success \| warning \| error`). |
| `prompt` | `prompt(data: PromptModalData): Promise<string \| null>` | Opens `CoPromptModal` with text input validation returning the entered value or `null`. |
| `upload` | `upload(data: UploadFileModalData): Promise<File[] \| null>` | Opens `CoUploadFileModal` and resolves to the confirmed files or `null`. |
| `viewDocument` | `viewDocument(data: DocumentViewerModalData): CoModalRef<void, CoDocumentViewer>` | Opens `CoDocumentViewer` with zoom/pan/spreadsheet/media preview. |
| `closeAll` | `closeAll(): void` | Closes all open modals. |
| `openCount` / `hasOpenModals` | `Signal<number>` / `Signal<boolean>` | Reactive open modal state. |

#### Complete `CoModalConfig<TData, TResult>` Options

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `TData` | `undefined` | Payload injected via `CO_MODAL_DATA` (and `MAT_DIALOG_DATA`) or `$implicit` for templates. |
| `inputs` | `Readonly<Record<string, unknown>>` | `undefined` | Key-value map bound directly to `@Input()` / `input()` signals via `setInput`. |
| `size` | `'auto' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'auto'` | Responsive preset width (`xs: 360px`, `sm: 440px`, `md: 560px`, `lg: 740px`, `xl: 960px`, `full: 96vw`). |
| `width` / `maxWidth` / `maxHeight` | `string` | `auto` / `'94vw'` / `'92dvh'` | Explicit CSS dimension overrides. |
| `title` / `subtitle` / `icon` | `string` / `string` / `MaterialIcon` | `undefined` | Enables automatic `CoModalShell` header chrome. Omitting `subtitle` vertically centers the title. |
| `chrome` | `boolean` | Auto when `title`/`actions` set | Explicitly forces automatic `CoModalShell` chrome on or off. |
| `showCloseButton` | `boolean` | `true` | Shows or hides the header `X` button in automatic chrome. |
| `actions` | `readonly CoModalAction<TResult>[]` | `undefined` | Declarative footer buttons (`{ label, variant, icon, result, disabled, handler }`). |
| `padding` | `'none' \| 'compact' \| 'normal'` | `'normal'` | Inner body padding preset. |
| `scrollable` | `'auto' \| 'never'` | `'auto'` | Basic vertical scroll toggle. |
| `overflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | `'auto'` | Granular axis overflow control (overrides `scrollable`). |
| `hideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | `'none'` | Visually hides scrollbars while keeping scrolling functional. |
| `position` | `'center' \| 'top'` | `'center'` | Vertical viewport placement. |
| `closable` / `disableClose` | `boolean` | `true` / `false` | Controls backdrop click, Escape key, and header close button behavior. |
| `beforeClose` | `(result) => boolean \| Promise<boolean>` | `undefined` | Sync or async close guard; returning `false` prevents closure. |
| `backdropBlur` | `boolean` | `true` | Applies subtle blur behind the modal backdrop. |
| `color` | `string \| null` | `null` | Dynamic CSS accent applied locally via `applyColorVarsToElement`. |
| `tokens` | `Readonly<Record<string, string>>` | `undefined` | Per-instance CSS custom properties (`--co-modal-*`, `--co-accent`, etc.). |
| `ariaLabel` / `role` / `panelClass` | `string` / `'dialog' \| 'alertdialog'` / `string \| string[]` | `'dialog'` | ARIA accessibility attributes and extra overlay panel classes. |
| `injector` / `viewContainerRef` / `restoreFocus` / `autoFocus` | Angular DI / Focus | `true` / `'first-tabbable'` | Custom injector and accessible focus handling. |

#### `<co-modal-shell>` (`CoModalShell`) — Inputs, Outputs & Slots

| Member | Type | Default | Description |
| --- | --- | --- | --- |
| `title` / `subtitle` / `icon` | `input<string \| undefined>()` | `undefined` | Modal header. When `subtitle` is omitted, `title` and `icon` vertically center automatically. |
| `showCloseButton` | `input<boolean>()` | `true` | Displays the header `X` button emitting `(closed)`. |
| `padding` | `input<CoModalPadding>()` | `'normal'` | Body padding (`'none' \| 'compact' \| 'normal'`). |
| `overflow` / `hideScrollbar` | `input<CoOverflowMode>` / `input<CoHideScrollbarMode>` | `'auto'` / `'none'` | Scroll axes and scrollbar visibility control. |
| `busy` | `input<boolean>()` | `false` | Disables the close button during async operations. |
| `color` | `input<string \| null>()` | `null` | Local CSS accent color (via `CoColorDirective`). |
| `(closed)` | `output<void>()` | — | Emitted when the user clicks the header close button. |
| `ng-content` Slots | `[coModalHeader]`, default body, `[coModalFooter]` | — | Projects custom header extras, main body content, and custom footer buttons. |

#### `CoModalRef<TResult, TComponent>`

| Member | Signature / Type | Description |
| --- | --- | --- |
| `close(result?, options?)` | `(result?: TResult, options?: { force?: boolean }) => void` | Closes the modal honoring `busy` and `beforeClose` unless `{ force: true }` is passed. |
| `afterClosed()` / `afterClosed$` | `Promise<TResult \| undefined>` / `Observable<TResult \| undefined>` | Resolves with the close result. |
| `setBusy(busy)` | `(busy: boolean) => void` | Prevents backdrop, Escape, and `X` close while an async action runs. |
| `updateTitle(title)` / `updateSubtitle(sub)` / `updateSize(size)` | Reactive methods | Dynamically updates header text or modal width while open. |
| `componentInstance` | `TComponent \| null` | Reference to the opened component instance. |

#### CSS Tokens (`--co-modal-*`)

`--co-modal-bg`, `--co-modal-header-bg`, `--co-modal-footer-bg`, `--co-modal-border`, `--co-modal-text`, `--co-modal-muted`, `--co-modal-radius`, `--co-modal-shadow`, `--co-modal-backdrop`, `--co-modal-padding`, `--co-modal-max-height`, `--co-modal-font`.

---

### `CoConfirmModal` & `CoConfirmDialogService`

#### `CoConfirmModal` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-confirm-modal` |
| Standalone | `true` |
| Change Detection | Default (not explicitly set to `OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected `ng-content` Slots | None |
| Public Properties | `dialogRef: MatDialogRef<CoConfirmModal, 'confirm' \| undefined>`, `data: ConfirmModalData` |
| Internal Imports | `MatDialogTitle`, `MatDialogContent`, `MatDialogActions`, `CoButton` |

Applies `data.color` directly to its host element via `applyColorVarsToElement` when provided. Clicking Cancel closes with `undefined`; clicking Confirm closes with `'confirm'`.

#### `ConfirmModalData` (from `@co-company/angular`)

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Dialog title. |
| `message` | `string` | Yes | — | Body prompt displayed inside `mat-dialog-content`. |
| `confirmText` | `string` | No | `'Confirm'` | Primary button label. |
| `cancelText` | `string` | No | `'Cancel'` | Cancel ghost button label. |
| `destructive` | `boolean` | No | `false` | Switches the confirm `<co-button>` variant from `'solid'` to `'danger'`. |
| `color` | `string \| null` | No | `null` | Custom CSS accent color applied to the modal host. |

#### `CoConfirmDialogService` (`providedIn: 'root'`)

| Method | Signature | Dialog Options | Description |
| --- | --- | --- | --- |
| `confirm(data)` | `(data: ConfirmModalData) => Promise<boolean>` | `{ data, width: '440px', maxWidth: '92vw' }` | Opens `CoConfirmModal` and resolves to `true` only when closed with `'confirm'`. |

---

### `CoUploadFileModal`

#### Metadata

| Property | Value |
| --- | --- |
| Selector | `co-upload-file-modal` |
| Standalone | `true` |
| Change Detection | Default |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected `ng-content` Slots | None |
| Public Properties | `dialogRef: MatDialogRef<CoUploadFileModal, File[] \| undefined>`, `data: UploadFileModalData` |
| Internal Imports | `MatDialogTitle`, `MatDialogContent`, `MatDialogActions`, `CoButton`, `CoUploadFile` |

Applies `data.color` to its host element via `applyColorVarsToElement` when provided. When the inner `<co-upload-file>` emits `filePreview`, `CoUploadFileModal` automatically opens `CoDocumentViewerService.open(...)` forwarding the file and `data.color`. When `filesConfirmed` fires, the modal closes with the confirmed `File[]`.

#### `UploadFileModalData` (from `@co-company/angular`)

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | `'Upload files'` | Dialog title. |
| `accept` | `readonly UploadableFileType[]` | Yes | — | Allowed MIME types or extensions (e.g., `['.pdf', '.xlsx', 'image/*']`). |
| `maxSizeMb` | `number` | No | `10` | Maximum allowed file size in megabytes. |
| `multiple` | `boolean` | No | `false` | Allows selecting multiple files at once. |
| `maxFiles` | `number \| null` | No | `null` | Maximum file count when `multiple` is `true`. |
| `allowPreview` | `boolean` | No | `true` | Enables inline preview action inside `<co-upload-file>` (opens `CoDocumentViewer`). |
| `color` | `string \| null` | No | `null` | Custom CSS accent color applied to both the upload modal and triggered previews. |

---

### `CoDocumentViewer` & `CoDocumentViewerService`

#### `CoDocumentViewer` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-document-viewer` |
| Standalone | `true` |
| Change Detection | Default |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Projected `ng-content` Slots | None |
| Public Properties | `dialogRef: MatDialogRef<CoDocumentViewer>`, `data: DocumentViewerModalData` |
| Internal Imports | `CoAudioPlayerComponent`, `CoBadge`, `CoButton`, `CoFileIcon`, `CoImage`, `CoStatePanel`, `CoVideoPlayerComponent` |

Resolves file metadata with `resolveFileTypeInfo(data.filename, data.mimeType ?? blob()?.type)` and uses `data.color ?? fileInfo().color` as the viewer accent color (applied via `applyColorVarsToElement` and bound to `--co-player-accent`).

#### Preview Kind Detection & Rendering

| Detected Kind | Trigger Conditions | Renderer |
| --- | --- | --- |
| `'video'` | `fileInfo().category === 'video'` | `<co-video-player mode="vod" [autoplay]="false">` |
| `'audio'` | `fileInfo().category === 'audio'` | `<co-audio-player mode="vod" layout="card" [allowLayoutToggle]="false" [allowDockToggle]="false" [autoplay]="false">` (compact modal width `min(760px, 92vw)`) |
| `'text'` | `category` is `'code'`, `'text'`, `'streaming'`, `.sql`, `\.(pem\|crt\|cer\|csr\|asc\|sig)$`, or `'data'` (excluding `.parquet` and `.avro`) | Monospace `<pre>` block with accent left border |
| `'pdf'` | `detectDocumentPreviewKind(...) === 'pdf'` | `<iframe>` pointing to sanitized object URL |
| `'image'` | `detectDocumentPreviewKind(...) === 'image'` | `<co-image objectFit="contain">` inside zoom/pan stage (`100%`–`400%` via toolbar buttons, mouse wheel `±25%`, double-click toggle `100% ↔ 200%`, and pointer drag panning when zoomed) |
| `'docx'` | `detectDocumentPreviewKind(...) === 'docx'` | Client-side parser (`parseDocxArrayBuffer`) rendering headings, formatted text runs (`bold`, `italic`, `underline`), and tables |
| `'xlsx'` | `detectDocumentPreviewKind(...) === 'xlsx'` | Client-side parser (`parseXlsxArrayBuffer`) with sheet switcher buttons and HTML table |
| `'csv'` | `detectDocumentPreviewKind(...) === 'csv'` | Client-side parser (`parseCsvText`) rendering an HTML table |
| fallback | Any other binary or unsupported format | `<co-state-panel mode="empty" title="Preview is not available for this format">` (users can still click **Open** or **Download**) |

#### Error States & Lifecycle
- While loading: displays `<co-state-panel mode="loading" title="Loading document…" />`.
- When neither `data.blob` nor `data.loadBlob()` returns a `Blob`: displays error panel with message `'No document content was provided.'`.
- When reading or parsing throws: displays error panel (`title="Unable to preview document"`) with `err.message`, or `'Failed to read document.'` for non-`Error` rejections.
- On destroy: revokes any created `URL.createObjectURL(...)` handle via `DestroyRef.onDestroy`.
- On SSR (`!isPlatformBrowser(platformId)`): skips blob loading immediately and turns off the loading spinner.

#### `DocumentViewerModalData` (from `@co-company/angular`)

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Heading shown in the viewer toolbar and passed to players/images. |
| `filename` | `string` | Yes | — | Filename used for format detection, icon lookup, and download filename. |
| `mimeType` | `string \| null` | No | `undefined` | Optional explicit MIME type when extension alone is insufficient. |
| `blob` | `Blob` | No | `undefined` | In-memory binary content. |
| `loadBlob` | `() => Promise<Blob>` | No | `undefined` | Async loader executed on open when `blob` is omitted. |
| `color` | `string \| null` | No | `null` | Overrides the automatic file-type accent color across header badge, code border, zoom readout, and media players. |

#### `CoDocumentViewerService` (`providedIn: 'root'`)

| Method | Signature | Dialog Options | Description |
| --- | --- | --- | --- |
| `open(data)` | `(data: DocumentViewerModalData) => MatDialogRef<CoDocumentViewer>` | `{ data, maxWidth: '95vw', panelClass: ['co-doc-viewer-dialog'] }` | Opens the document viewer modal. |
| `download(blob, filename)` | `(blob: Blob, filename: string) => void` | — | Downloads a `Blob` directly via `downloadBlob` from `@co-company/utils`. |

---

### CSS Custom Properties (`--co-*`) & Panel Classes

| Token / Class | Fallback / `tokens.css` Default | Purpose |
| --- | --- | --- |
| `.co-doc-viewer-dialog` | Defined in `tokens.css` | Strips default Material dialog padding, sets `overflow: hidden`, radius, border, background, and `--co-shadow-lg`. |
| `--co-surface-layer-1` | `#ffffff` | Document viewer background and zoom toolbar base. |
| `--co-surface-layer-2` | `#f1f3f5` | Image stage, code `<pre>` block, and table header background. |
| `--co-border-subtle` | `#e2e6ea` | Viewer header divider, zoom bar border, code/table borders. |
| `--co-text-primary` | `#1d1d1b` | Viewer body, code text, and zoom readout text color. |
| `--co-text-secondary` | `#4a525a` | Confirmation message and viewer metadata subtitle color. |
| `--co-accent` | `#1652cc` | `<pre>` left accent border and zoom readout hover color. |
| `--co-player-accent` | Bound to `viewerAccentColor()` | Propagated into embedded `<co-video-player>` and `<co-audio-player>`. |
| `--co-img-height` / `--co-img-border` | `100%` / `transparent` | Applied to `<co-image>` inside the zoom/pan stage. |
| `--co-radius-md` / `--co-radius-pill` | `6px` / `9999px` | Image stage, `<pre>` block, and floating zoom toolbar radii. |
| `--co-shadow-md` | `0 8px 24px rgba(0, 0, 0, 0.22)` | Floating image zoom toolbar shadow. |
| `--co-space-2` | `0.5rem` | Gap between confirmation modal action buttons. |
| `--co-font-mono` | `monospace` | Monospace font for text/code previews and zoom percentage readout. |

---

## Examples

### 1. Destructive Confirmation Prompt

```ts
import { Component, inject } from '@angular/core';
import { CoConfirmDialogService } from '@co-company/angular/components/modals';

@Component({
  selector: 'app-project-danger-zone',
  standalone: true,
  template: `<button type="button" (click)="archiveProject()">Delete project</button>`,
})
export class ProjectDangerZoneComponent {
  private readonly confirmDialog = inject(CoConfirmDialogService);

  async archiveProject(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete project permanently?',
      message: 'All pipelines, logs, and generated artifacts will be removed.',
      confirmText: 'Delete project',
      cancelText: 'Keep project',
      destructive: true,
    });

    if (confirmed) {
      const deletedAt = Temporal.Now.instant().toString();
      console.info(`Project deleted at ${deletedAt}`);
    }
  }
}
```

### 2. Upload Dialog with Custom `[color]` & Automatic Preview

```ts
import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { CoUploadFileModal } from '@co-company/angular/components/modals';
import type { UploadFileModalData } from '@co-company/angular';

@Component({
  selector: 'app-expense-uploader',
  standalone: true,
  template: `<button type="button" (click)="openUploader()">Attach receipts</button>`,
})
export class ExpenseUploaderComponent {
  private readonly dialog = inject(MatDialog);

  async openUploader(): Promise<void> {
    const ref = this.dialog.open<CoUploadFileModal, UploadFileModalData, File[] | undefined>(
      CoUploadFileModal,
      {
        data: {
          title: 'Upload receipts',
          accept: ['.pdf', 'image/*', '.csv'],
          maxSizeMb: 12,
          multiple: true,
          maxFiles: 5,
          allowPreview: true, // Clicking preview opens CoDocumentViewer with the same color
          color: '#0f766e',
        },
      },
    );

    const files = await firstValueFrom(ref.afterClosed());
    if (files?.length) {
      console.info('Uploaded:', files.map((file) => `${file.name} (${file.size} B)`));
    }
  }
}
```

### 3. Lazy-Loaded Document Viewer & Direct Download with Error Handling

```ts
import { Component, inject } from '@angular/core';
import { CoDocumentViewerService } from '@co-company/angular/components/modals';

@Component({
  selector: 'app-reports-actions',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.75rem;">
      <button type="button" (click)="previewQuarterlyReport()">Preview report</button>
      <button type="button" (click)="downloadInlineCsv()">Download CSV</button>
    </div>
  `,
})
export class ReportsActionsComponent {
  private readonly viewer = inject(CoDocumentViewerService);

  previewQuarterlyReport(): void {
    this.viewer.open({
      title: 'Q4 Operating Report',
      filename: 'q4-operating-report.pdf',
      mimeType: 'application/pdf',
      color: '#4f46e5',
      loadBlob: async () => {
        const res = await fetch('/api/reports/q4.pdf');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: could not fetch report.`);
        }
        return res.blob();
      },
    });
  }

  downloadInlineCsv(): void {
    const generatedAt = Temporal.Now.plainDateISO().toString();
    const csv = `Date,Metric,Value\n${generatedAt},Active Users,12840\n${generatedAt},Errors,2`;
    this.viewer.download(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      `metrics-${generatedAt}.csv`,
    );
  }
}
```

### SSR & Dialog Styling Notes
- Include `@co-company/angular/styles/tokens.css` globally so `.co-doc-viewer-dialog .mat-mdc-dialog-surface` removes default dialog padding and renders cleanly in both light and dark modes.
- During SSR, `CoDocumentViewer` skips `loadBlob` and object URL creation so no browser-only APIs (`URL.createObjectURL`, `File`, `Blob.arrayBuffer`) run on the server.
- Because `CoDocumentViewer` delegates video/audio previews to `CoVideoPlayerComponent` and `CoAudioPlayerComponent` and image previews to `CoImage`, custom `color` overrides flow consistently into embedded players and toolbars.
