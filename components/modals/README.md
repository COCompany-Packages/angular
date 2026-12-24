# `@co-company/angular/components/modals`

Colección de diálogos modales standalone construidos sobre **Angular Material Dialog** (`MatDialog`) y servicios de conveniencia para confirmaciones, carga de archivos y previsualización en cliente de documentos (`PDF`, imágenes, texto plano, `.docx`, `.xlsx` y `.csv`).

```ts
import {
  CoConfirmModal,
  CoConfirmDialogService,
  CoUploadFileModal,
  CoDocumentViewerModal,
  CoDocumentViewerService,
} from '@co-company/angular/components/modals';
```

> Los tipos de entrada (`ConfirmModalData`, `UploadFileModalData`, `DocumentViewerModalData`) se importan desde la raíz `@co-company/angular`.

---

## 1. `CoConfirmModal` y `CoConfirmDialogService`

- **Selector del modal:** `co-confirm-modal`
- **Servicio:** `CoConfirmDialogService` (`providedIn: 'root'`)
- **Importación:** `@co-company/angular/components/modals`

Diálogo de confirmación reutilizable con soporte para acciones destructivas (botón en color de error `--co-status-error`).

### Datos (`ConfirmModalData` via `MAT_DIALOG_DATA`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | *(requerido)* | Título del diálogo de confirmación. |
| `message` | `string` | *(requerido)* | Descripción o pregunta mostrada al usuario. |
| `confirmText` | `string` | `'Confirm'` | Etiqueta del botón de confirmación. |
| `cancelText` | `string` | `'Cancel'` | Etiqueta del botón de cancelación. |
| `destructive` | `boolean` | `false` | Aplica estilo destructivo rojo (`--co-status-error`) al botón de confirmar. |

### Servicio `CoConfirmDialogService`

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `confirm(data)` | `(data: ConfirmModalData) => Promise<boolean>` | Ancho `440px`, `maxWidth: '92vw'` | Abre `CoConfirmModal` y resuelve a `true` si el usuario confirmó o `false` si canceló/cerró. |

---

## 2. `CoUploadFileModal`

- **Selector:** `co-upload-file-modal`
- **Importación:** `@co-company/angular/components/modals`

Envuelve el componente `<co-upload-file>` dentro de un diálogo de Angular Material y cierra devolviendo el arreglo `File[]` confirmado (o `undefined` al cancelar).

### Datos (`UploadFileModalData` via `MAT_DIALOG_DATA`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | `'Upload files'` | Encabezado del diálogo. |
| `accept` | `readonly UploadableFileType[]` | *(requerido)* | Extensiones o tipos MIME permitidos (ej. `['.pdf', '.docx', 'image/*']`). |
| `maxSizeMb` | `number` | `10` | Tamaño máximo permitido por archivo en megabytes. |
| `multiple` | `boolean` | `false` | Permite seleccionar múltiples archivos simultáneamente. |
| `maxFiles` | `number \| null` | `null` | Cantidad máxima de archivos permitidos cuando `multiple` es `true`. |

---

## 3. `CoDocumentViewerModal` y `CoDocumentViewerService`

- **Selector del modal:** `co-document-viewer-modal`
- **Servicio:** `CoDocumentViewerService` (`providedIn: 'root'`)
- **Importación:** `@co-company/angular/components/modals`

Visor universal de documentos en diálogo. Detecta automáticamente el formato mediante `@co-company/utils` (`detectDocumentPreviewKind`) y renderiza:

- **PDF:** visor `<iframe>` con URL de objeto revocada automáticamente al destruirse.
- **Imágenes:** previsualización contenida (`object-fit: contain`).
- **Texto plano:** bloque `<pre>` monoespaciado.
- **DOCX:** parseo en cliente de párrafos, encabezados, negritas, cursivas, subrayados y tablas (`parseDocxArrayBuffer`).
- **XLSX / CSV:** tabla interactiva con selector de hojas para libros Excel (`parseXlsxArrayBuffer`, `parseCsvText`).
- **Otros formatos:** panel informativo con botones directos para abrir en pestaña nueva o descargar.

### Datos (`DocumentViewerModalData` via `MAT_DIALOG_DATA`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | *(requerido)* | Título mostrado en la barra superior del visor. |
| `filename` | `string` | *(requerido)* | Nombre del archivo (usado para inferir el formato y nombrar la descarga). |
| `mimeType` | `string \| null` | `undefined` | Tipo MIME explícito opcional si la extensión no es suficiente. |
| `blob` | `Blob` | `undefined` | Contenido binario ya disponible en memoria. |
| `loadBlob` | `() => Promise<Blob>` | `undefined` | Cargador diferido asíncrono (por ejemplo `fetch` o servicio HTTP); muestra `CoStatePanel` en modo `'loading'` mientras resuelve. |

### Servicio `CoDocumentViewerService`

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `open(data)` | `(data: DocumentViewerModalData) => MatDialogRef<CoDocumentViewerModal>` | `maxWidth: '95vw'`, `panelClass: ['co-doc-viewer-dialog']` | Abre el visor modal con el documento indicado. |
| `download(blob, filename)` | `(blob: Blob, filename: string) => void` | — | Descarga directamente un `Blob` en el navegador con el nombre especificado. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | Color CSS | `#ffffff` | Fondo del visor de documentos. |
| `--co-surface-layer-2` | Color CSS | `#f1f3f5` | Fondo de cabeceras de tablas XLSX/CSV/DOCX. |
| `--co-border-subtle` | Color CSS | `#e2e6ea` | Divisores de cabecera y bordes de tabla. |
| `--co-text-primary` / `--co-text-secondary` | Color CSS | `#1d1d1b` / `#4a525a` | Jerarquía tipográfica de mensajes y metadatos. |
| `--co-status-error` | Color CSS | `#dc2626` | Fondo del botón destructivo en `CoConfirmModal`. |
| `--co-font-mono` | Fuente CSS | `monospace` | Fuente para vistas de texto plano. |

---

## Ejemplo práctico completo

```ts
import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import {
  CoConfirmDialogService,
  CoDocumentViewerService,
  CoUploadFileModal,
} from '@co-company/angular/components/modals';
import type { UploadFileModalData } from '@co-company/angular';

@Component({
  selector: 'app-documents-toolbar',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.75rem;">
      <button type="button" (click)="uploadInvoices()">Subir facturas</button>
      <button type="button" (click)="previewCsv()">Ver reporte CSV</button>
      <button type="button" (click)="deleteWorkspace()">Eliminar carpeta</button>
    </div>
  `,
})
export class DocumentsToolbarComponent {
  private readonly confirmDialog = inject(CoConfirmDialogService);
  private readonly documentViewer = inject(CoDocumentViewerService);
  private readonly dialog = inject(MatDialog);

  async deleteWorkspace(): Promise<void> {
    const accepted = await this.confirmDialog.confirm({
      title: 'Eliminar carpeta compartida',
      message: 'Esta acción eliminará permanentemente los archivos internos.',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      destructive: true, // Resalta el botón principal con --co-status-error
    });
    if (accepted) {
      console.info('Carpeta eliminada en:', Temporal.Now.instant().toString());
    }
  }

  async uploadInvoices(): Promise<void> {
    const ref = this.dialog.open<CoUploadFileModal, UploadFileModalData, File[] | undefined>(
      CoUploadFileModal,
      {
        data: {
          title: 'Cargar facturas PDF o Excel',
          accept: ['.pdf', '.xlsx', '.csv'],
          maxSizeMb: 15,
          multiple: true,
          maxFiles: 5,
        },
      },
    );
    const files = await firstValueFrom(ref.afterClosed());
    if (files?.length) {
      console.info('Archivos confirmados:', files.map((f) => f.name));
    }
  }

  previewCsv(): void {
    const csv = 'Fecha,Concepto,Total\n2026-05-01,Suscripción Cloud,450\n2026-05-02,Soporte,120';
    this.documentViewer.open({
      title: 'Resumen financiero',
      filename: 'resumen-mayo.csv',
      mimeType: 'text/csv',
      blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    });
  }
}
```
