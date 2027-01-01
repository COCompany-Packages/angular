> **Language:** **English** | [Español](./upload-file.es.md) · [Package README](../../README.md)

# `CoUploadFile` & `getUploadFileKey`

```ts
import {
  CoUploadFile,
  getUploadFileKey,
  type CoUploadFileState,
  type CoUploadFileStatus,
  type CoUploadSummary,
} from '@co-company/angular/components/ui';
```

`CoUploadFile` (`<co-upload-file>`) is a standalone drag-and-drop and click-to-browse file uploader with client-side type/size/count validation, semantic file icons (`CoFileIcon`), optional per-file progress bars (`CoProgressBar`), live upload summary badges (`CoBadge`), optional preview triggers, and automatic settled-batch reporting.

**When to use it**

- Inline upload forms, attachment panels, or custom workflows where you manage the HTTP/storage upload yourself and feed per-file progress back via `[uploadStates]`.
- For a ready-made dialog workflow, pair or use `CoUploadFileModal` from `@co-company/angular/components/modals`.

> **Note:** `CoUploadFile` is not a `ControlValueAccessor` form control; use `(filesChange)`, `(filesConfirmed)`, and `selectedFiles()` to integrate with your state or forms.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Signature / Definition |
| --- | --- | --- |
| `CoUploadFile` | Class (`@Component`) | Standalone component with selector `co-upload-file`. |
| `getUploadFileKey` | Function | `(file: File) => string` — returns `` `${file.name}:${file.size}:${file.lastModified}` ``. |
| `CoUploadFileStatus` | Type | `'idle' \| 'uploading' \| 'success' \| 'error'` |
| `CoUploadFileState` | Interface | `{ readonly progress: number; readonly status: CoUploadFileStatus; readonly error?: string \| null }` |
| `CoUploadSummary` | Interface | `{ readonly total: number; readonly succeeded: number; readonly failed: number; readonly pending: number; readonly allSettled: boolean; readonly allSucceeded: boolean }` |

### `CoUploadFileState` Properties

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `progress` | `number` | Yes | Completion percentage (`0`–`100`) forwarded to `CoProgressBar` `[value]`. |
| `status` | `CoUploadFileStatus` | Yes | Lifecycle state: `'idle'` (hides bar), `'uploading'` (striped animated `'primary'` bar; disables remove button), `'success'` (`'success'` bar + check icon), or `'error'` (`'error'` bar + error icon + optional error text). |
| `error` | `string \| null` | No | Optional per-file error message rendered beneath the progress bar with `role="alert"` when `status === 'error'`. |

### `CoUploadSummary` Properties

| Property | Type | Description |
| --- | --- | --- |
| `total` | `number` | Total number of currently selected files. |
| `succeeded` | `number` | Count of selected files whose state status is `'success'`. |
| `failed` | `number` | Count of selected files whose state status is `'error'`. |
| `pending` | `number` | Count of selected files whose state status is `'uploading'`. |
| `allSettled` | `boolean` | `true` when at least one file is tracked, `pending === 0`, and `succeeded + failed === total`. |
| `allSucceeded` | `boolean` | `true` when `allSettled === true` and `failed === 0`. |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-upload-file` |
| Standalone | Yes (`standalone: true`) |
| Change Detection | Default (does not explicitly set `ChangeDetectionStrategy.OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `CoBadge`, `CoButton`, `CoFileIcon`, `CoIcon`, `CoProgressBar` |
| Accessibility | Dropzone uses `role="button" tabindex="0"` with Enter/Space keyboard triggers; error messages use `role="alert"`; summary row uses `role="status" aria-live="polite"`; progress bars receive `[ariaLabel]="file.name"`. |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `accept` | `readonly UploadableFileType[]` | **required** | Allowed MIME types, wildcards (`'image/*'`, `'*/*'`), or extensions (`'.pdf'`). Empty array or `'*/*'` allows all formats. |
| `maxSizeMb` | `number` | `10` | Maximum allowed size per file in MiB (`maxSizeMb * 1024 * 1024` bytes). |
| `multiple` | `boolean` | `false` | Enables selecting/attaching multiple files. When `false`, the dropzone disables once 1 file is selected. |
| `maxFiles` | `number \| null` | `null` | Maximum total files when `multiple` is `true` (`null` means unlimited). |
| `showConfirmButton` | `boolean` | `true` | Shows **Clear** and confirm action buttons beneath the file list when at least one file is selected. |
| `dropzoneLabel` | `string` | `'Drag files here or click to select'` | Primary label displayed inside the dropzone. |
| `confirmLabel` | `string` | `'Confirm files'` | Label for the solid confirm button that emits `filesConfirmed`. |
| `acceptLabel` | `string` | `''` | Optional human-readable hint replacing the generated list of extensions/MIME types. |
| `allowPreview` | `boolean` | `false` | Displays a preview icon button (`visibility`) per file row that emits `filePreview`. |
| `previewLabel` | `string` | `'Preview file'` | Accessible label prefix for the preview button (`"${previewLabel}: ${file.name}"`). |
| `uploadStates` | `Readonly<Record<string, CoUploadFileState>> \| null` | `null` | Optional per-file state map keyed by `getUploadFileKey(file)` (preferred) or `file.name` (fallback). When `null`, progress bars and summary badges are hidden. |
| `successLabel` | `string` | `'Succeeded'` | Label used in the success summary badge and check icon `aria-label`. |
| `failedLabel` | `string` | `'Failed'` | Label used in the error summary badge and error icon `aria-label`. |
| `uploadingLabel` | `string` | `'Uploading'` | Label used in the pending/uploading summary badge. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Applies scoped `--co-*` variables to the host element. |

### Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `filesConfirmed` | `File[]` | Emitted when the user clicks the confirm button while `selectedFiles().length > 0`. |
| `filesChange` | `File[]` | Emitted whenever files are added, removed, or cleared via `clearAll()`. |
| `filePreview` | `File` | Emitted when a file row's preview button is clicked (`allowPreview="true"`). |
| `uploadResult` | `CoUploadSummary` | Emitted once each time every selected file reaches a terminal state (`'success'` or `'error'`), deduplicated by a signature of `getUploadFileKey(file)=status`. |

### Public Signals & Methods

| Member | Type / Signature | Description |
| --- | --- | --- |
| `selectedFiles` | `WritableSignal<File[]>` | Currently attached valid `File` instances. |
| `isDragging` | `WritableSignal<boolean>` | `true` while a drag gesture hovers over the enabled dropzone. |
| `errorMessage` | `WritableSignal<string \| null>` | Latest client-side validation error message, or `null`. |
| `clearAll()` | `() => void` | Empties `selectedFiles`, clears `errorMessage`, resets the native `<input type="file">`, and emits `filesChange([])`. |

### Validation & Exact Error Messages

| Condition | Exact Error Message |
| --- | --- |
| `!multiple()` and user drops/selects more than 1 file | `'Only a single file can be selected.'` |
| `file.size > maxSizeMb() * 1024 * 1024` | `'"<file.name>" exceeds the <maxSizeMb> MB limit.'` |
| File fails `accept` check (not wildcard) | `'The file type of "<file.name>" is not allowed.'` |
| `multiple()` and `maxFiles() !== null` and total exceeds `maxFiles` | `'You can attach up to <maxFiles> files.'` |

- **Accepted format label fallback:** Uses `acceptLabel().trim()` when provided; `'All formats supported'` for `'*/*'` or empty `accept`; lists up to 8 entries followed by `` +${types.length - 8} more `` when `accept.length > 10`.
- **Duplicate handling:** Incoming files matching an existing file's `name` and `size` are silently ignored.
- **State key lookup:** `uploadStates` resolves `states[getUploadFileKey(file)] ?? states[file.name] ?? null`. Using `getUploadFileKey(file)` avoids collisions when two files share the same filename.

### Content Projection (`ng-content`)

None.

### DI Tokens & Provider Functions

None.

### CSS Custom Properties (`--co-*`)

| Property | Fallback | Purpose |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Upload icon color and dragging dropzone border color. |
| `--co-border-strong` | `#cbd2d9` | Default dashed dropzone border color. |
| `--co-border-subtle` | `#e2e6ea` | Default file item border color. |
| `--co-surface-layer-1` | `#ffffff` | Dropzone background color. |
| `--co-surface-layer-2` | `#ecece9` | Dropzone background while dragging. |
| `--co-text-helper` | `#6b7280` | Dropzone hint and file size text color. |
| `--co-status-error` | `#dc2626` / `#c91d26` | Validation error text (`#dc2626`), per-file error icon, border mix, and error message (`#c91d26`). |
| `--co-status-success` | `#15803d` | Success icon and success item border mix. |
| `--co-radius-md` | `8px` | Dropzone border radius. |
| `--co-radius-sm` | `6px` | File list item border radius. |
| `--co-space-2` / `--co-space-3` / `--co-space-5` | `0.5rem` / `0.75rem` / `1.5rem` | Action gap, root vertical gap, and dropzone padding. |

Child components (`CoProgressBar`, `CoBadge`, `CoButton`, `CoFileIcon`) also respond to their own `--co-*` tokens and any `[color]` override applied on `<co-upload-file>`.

---

## Examples

### 1. Quick Start (Single PDF Upload)

```ts
import { Component } from '@angular/core';
import { CoUploadFile } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-contract-upload',
  standalone: true,
  imports: [CoUploadFile],
  template: `
    <co-upload-file
      [accept]="['application/pdf', '.pdf']"
      [maxSizeMb]="5"
      (filesConfirmed)="onUpload($event)"
    />
  `,
})
export class ContractUploadComponent {
  onUpload(files: File[]): void {
    const [contract] = files;
    if (!contract) return;
    // Submit `contract` via FormData / HttpClient
  }
}
```

### 2. Multi-File Upload with `CO_FILE_ACCEPT_PRESETS` and Preview

```ts
import { Component } from '@angular/core';
import {
  CO_FILE_ACCEPT_PRESETS,
  CoUploadFile,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-office-attachments',
  standalone: true,
  imports: [CoUploadFile],
  template: `
    <co-upload-file
      [accept]="acceptedTypes"
      acceptLabel="PDF, Word, Excel, or PowerPoint"
      [multiple]="true"
      [maxFiles]="5"
      [maxSizeMb]="25"
      [allowPreview]="true"
      previewLabel="Inspect attachment"
      confirmLabel="Attach documents"
      (filePreview)="openPreview($event)"
      (filesConfirmed)="attachFiles($event)"
    />
  `,
})
export class OfficeAttachmentsComponent {
  readonly acceptedTypes = CO_FILE_ACCEPT_PRESETS.office;

  openPreview(file: File): void {
    // Open CoDocumentViewerService with `file`
  }

  attachFiles(files: File[]): void {
    // Process confirmed batch
  }
}
```

### 3. Per-File Progress Bars, Error Handling & Settled Summary (`getUploadFileKey`)

```ts
import { Component, signal, viewChild } from '@angular/core';
import {
  CoUploadFile,
  getUploadFileKey,
  type CoUploadFileState,
  type CoUploadSummary,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-batch-uploader',
  standalone: true,
  imports: [CoUploadFile],
  template: `
    <co-upload-file
      #uploader
      color="#0f766e"
      [accept]="['image/*', '.pdf']"
      [multiple]="true"
      [uploadStates]="states()"
      successLabel="Uploaded"
      failedLabel="Failed"
      uploadingLabel="Uploading"
      (filesConfirmed)="startBatchUpload($event)"
      (uploadResult)="onBatchSettled($event)"
    />

    @if (lastSummary(); as summary) {
      <p>
        Batch finished at {{ lastSettledAt()?.toString({ smallestUnit: 'second' }) }}:
        {{ summary.succeeded }}/{{ summary.total }} succeeded.
      </p>
      @if (summary.allSucceeded) {
        <button type="button" (click)="reset()">Start new batch</button>
      }
    }
  `,
})
export class BatchUploaderComponent {
  private readonly uploader = viewChild.required<CoUploadFile>('uploader');

  readonly states = signal<Record<string, CoUploadFileState>>({});
  readonly lastSummary = signal<CoUploadSummary | null>(null);
  readonly lastSettledAt = signal<Temporal.Instant | null>(null);

  async startBatchUpload(files: File[]): Promise<void> {
    this.lastSummary.set(null);
    const initial: Record<string, CoUploadFileState> = {};
    for (const file of files) {
      initial[getUploadFileKey(file)] = { progress: 15, status: 'uploading' };
    }
    this.states.set(initial);

    for (const file of files) {
      const key = getUploadFileKey(file);
      try {
        await this.uploadSingleFile(file, (pct) => {
          this.states.update((curr) => ({
            ...curr,
            [key]: { progress: pct, status: 'uploading' },
          }));
        });
        this.states.update((curr) => ({
          ...curr,
          [key]: { progress: 100, status: 'success' },
        }));
      } catch (err) {
        this.states.update((curr) => ({
          ...curr,
          [key]: {
            progress: 100,
            status: 'error',
            error: err instanceof Error ? err.message : 'Upload failed',
          },
        }));
      }
    }
  }

  onBatchSettled(summary: CoUploadSummary): void {
    this.lastSummary.set(summary);
    this.lastSettledAt.set(Temporal.Now.instant());
  }

  reset(): void {
    this.states.set({});
    this.lastSummary.set(null);
    this.uploader().clearAll();
  }

  private async uploadSingleFile(
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<void> {
    onProgress(60);
    // Replace with real streaming/XHR/Fetch upload call
    if (file.name.includes('corrupt')) {
      throw new Error('Server rejected malformed file');
    }
    onProgress(100);
  }
}
```

### 4. SSR & Theming Notes

- **Browser-Only APIs:** `File` selection, drag-and-drop `DataTransfer`, and `<input type="file">` interaction happen exclusively in the browser. Initial SSR renders the static dropzone markup cleanly without touching `window` or `document`.
- **Light/Dark Mode & `[color]`:** Passing `color="#0f766e"` recolors the dropzone upload icon, dragging border, and `CoProgressBar` `'primary'` fill while preserving semantic `--co-status-success` and `--co-status-error` colors.
- **Replacing the Default Action Buttons:** Set `[showConfirmButton]="false"` and react immediately to `(filesChange)` when embedding `CoUploadFile` inside a parent form or custom toolbar.
