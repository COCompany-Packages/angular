> **Language:** **English** · [Modals overview](./modals.md) · [Package README](../../README.md)

# Document Viewer (`CoDocumentViewer` & `CoDocumentViewerService`)

```ts
import {
  CoDocumentViewer,
  CoDocumentViewerService,
} from '@co-company/angular/components/modals';
import type { DocumentViewerModalData } from '@co-company/angular';
```

`CoDocumentViewer` (`<co-document-viewer>`) is a standalone universal file and document viewer built on **Angular Material Dialog**, powered by `CoDocumentViewerService` (`providedIn: 'root'`).

### Supported Client-Side Formats

- **Images (`PNG`, `JPG`, `WebP`, `SVG`, `GIF`, `AVIF`):** interactive preview with **Zoom** (`+`, `-`, mouse wheel, fit/reset) and **drag panning** while zoomed in.
- **PDF (`.pdf`):** embedded native rendering with one-click download.
- **Text & code (`.txt`, `.json`, `.md`, `.ts`, `.html`, `.css`, `.yaml`, `.sql`, `.csv`):** safe monospaced or tabular preview.
- **Office documents (`.docx`, `.xlsx`, `.csv`):** client-side inspection when metadata/parsers are available, with instant download.
- **Media (`.mp3`, `.wav`, `.ogg`, `.mp4`, `.webm`):** automatically delegates to `CoAudioPlayerComponent` and `CoVideoPlayerComponent`.

---

## API Reference

### `DocumentViewerModalData` (from `@co-company/angular`)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Title rendered in the viewer header. |
| `filename` | `string` | Yes | Filename with extension used to infer the icon (`CoFileIcon`) and preview mode. |
| `mimeType` | `string \| null` | No | Explicit MIME type if it differs from or is missing on the `Blob`. |
| `blob` | `Blob` | No | In-memory `Blob` or `File` instance to preview immediately. |
| `loadBlob` | `() => Promise<Blob>` | No | Async lazy loader (e.g. API download with built-in loading state). |
| `color` | `string \| null` | No | Accent CSS color applied to the dialog and internal controls (`--co-accent`, `--co-player-accent`). |

### `CoDocumentViewerService` (`providedIn: 'root'`)

| Method | Signature | Description |
| --- | --- | --- |
| `open(data)` | `(data: DocumentViewerModalData) => MatDialogRef<CoDocumentViewer>` | Opens the universal viewer in a responsive dialog (`width: '920px'`, `maxWidth: '96vw'`). |
| `download(blob, filename)` | `(blob: Blob, filename: string) => void` | Triggers a local download of the `Blob` and automatically revokes the Object URL. |

---

## CSS Tokens

`CoDocumentViewer` synchronizes `data.color` (or the semantic color from `resolveFileTypeInfo`) with `--co-accent`, `--co-player-accent`, `--co-radius-lg`, and the active theme surfaces (`--co-surface-layer-1`, `--co-border-subtle`).
