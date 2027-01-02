> **Idioma:** **Español** · [Modales completos](./modals.es.md) · [README del paquete](../../README.es.md)

# Visor de Documentos (`CoDocumentViewer` y `CoDocumentViewerService`)

```ts
import {
  CoDocumentViewer,
  CoDocumentViewerService,
} from '@co-company/angular/components/modals';
import type { DocumentViewerModalData } from '@co-company/angular';
```

`CoDocumentViewer` (`<co-document-viewer>`) es un visor universal standalone de archivos y documentos sobre **Angular Material Dialog**, respaldado por `CoDocumentViewerService` (`providedIn: 'root'`).

### Formatos soportados en cliente

- **Imágenes (`PNG`, `JPG`, `WebP`, `SVG`, `GIF`, `AVIF`):** vista previa con **Zoom interactivo** (`+`, `-`, rueda del ratón, ajuste/restablecer) y **paneo por arrastre** cuando hay zoom activo.
- **PDF (`.pdf`):** renderizado nativo embebido con descarga directa.
- **Texto y código (`.txt`, `.json`, `.md`, `.ts`, `.html`, `.css`, `.yaml`, `.sql`, `.csv`):** lectura segura en vista monoespaciada / tabla tabular.
- **Ofimática (`.docx`, `.xlsx`, `.csv`):** inspección local en cliente cuando los metadatos o parsers están disponibles, con descarga instantánea.
- **Multimedia (`.mp3`, `.wav`, `.ogg`, `.mp4`, `.webm`):** delega automáticamente en `CoAudioPlayerComponent` y `CoVideoPlayerComponent`.

---

## Referencia de API

### `DocumentViewerModalData` (desde `@co-company/angular`)

| Propiedad | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `title` | `string` | Sí | Título mostrado en la cabecera del visor. |
| `filename` | `string` | Sí | Nombre de archivo con extensión para detectar el icono (`CoFileIcon`) y el tipo de vista previa. |
| `mimeType` | `string \| null` | No | Tipo MIME explícito si difiere o no está presente en el `Blob`. |
| `blob` | `Blob` | No | `Blob` o `File` ya disponible en memoria. |
| `loadBlob` | `() => Promise<Blob>` | No | Cargador asíncrono bajo demanda (p. ej. descarga desde API con spinner integrado). |
| `color` | `string \| null` | No | Color CSS de acento aplicado al diálogo y a los controles internos (`--co-accent`, `--co-player-accent`). |

### `CoDocumentViewerService` (`providedIn: 'root'`)

| Método | Firma | Descripción |
| --- | --- | --- |
| `open(data)` | `(data: DocumentViewerModalData) => MatDialogRef<CoDocumentViewer>` | Abre el visor universal en un diálogo responsivo (`width: '920px'`, `maxWidth: '96vw'`). |
| `download(blob, filename)` | `(blob: Blob, filename: string) => void` | Dispara la descarga local del `Blob` liberando automáticamente el Object URL. |

---

## Tokens CSS

`CoDocumentViewer` sincroniza automáticamente `data.color` (o el color semántico de `resolveFileTypeInfo`) con `--co-accent`, `--co-player-accent`, `--co-radius-lg` y las superficies del tema activo (`--co-surface-layer-1`, `--co-border-subtle`).
