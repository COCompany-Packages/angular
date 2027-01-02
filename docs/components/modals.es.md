> **Idioma:** [English](./modals.md) | **Español** · [README del paquete](../../README.es.md)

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

Suite unificada de modales standalone sin barras de overflow en X/Y construida sobre **Angular Material Dialog** (`MatDialog`). Cada modal se autoajusta al contenido, scrollea únicamente su cuerpo interno cuando supera `92dvh` y responde a los tokens CSS `--co-modal-*`.

### Cuándo usarlo
- Abrir **cualquier componente standalone** o un `TemplateRef` inline dentro de un modal estilizado con `inputs` reactivos, `CO_MODAL_DATA`, guard `beforeClose`, estado `setBusy()` y marco automático opcional (`CoModalService.open`, `CoModalService.openTemplate`).
- Ejecutar flujos listos para usar con `CoModalService.confirm()`, `alert()`, `prompt()`, `upload()` y `viewDocument()`.
- Construir modales personalizados manualmente con `<co-modal-shell>` (`[coModalHeader]`, cuerpo principal y `[coModalFooter]`).

> Las interfaces (`CoModalGlobalConfig`, `CoModalSize`, `ConfirmModalData`, `AlertModalData`, `PromptModalData`, `UploadFileModalData`, `DocumentViewerModalData`, `UploadableFileType`) se importan desde `@co-company/angular`.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoModalService` | `class` (Servicio) | `@co-company/angular/components/modals` | Servicio raíz unificado: `open`, `openTemplate`, `confirm`, `alert`, `prompt`, `upload`, `viewDocument`, `closeAll`, `openCount`, `hasOpenModals`. |
| `CoModalRef` | `class` | `@co-company/angular/components/modals` | Manejador tipado del modal (`close`, `afterClosed`, `afterClosed$`, `setBusy`, `updateTitle`, `updateSize`, `componentInstance`). |
| `CoModalShell` | `class` (Componente) | `@co-company/angular/components/modals` | Contenedor reutilizable sin overflow (`<co-modal-shell>`) con cabecera, cuerpo autoajustable y slot `[coModalFooter]`. |
| `CO_MODAL_DATA` / `CO_MODAL_REF` | `InjectionToken` | `@co-company/angular/components/modals` | Tokens de inyección para datos y referencia activa `CoModalRef`. |
| `provideCoModal` | `function` | `@co-company/angular/components/modals` | Configura valores globales (`defaultSize`, `padding`, `position`, `scrollable`, `backdropBlur`, `closable`, `maxHeight`). También disponible vía `provideCoAngular({ modal })`. |
| `CoAlertModal` | `class` (Componente) | `@co-company/angular/components/modals` | Modal semántico de aviso con un solo botón (`<co-alert-modal>`). |
| `CoPromptModal` | `class` (Componente) | `@co-company/angular/components/modals` | Modal de entrada de texto con validación (`<co-prompt-modal>`). |
| `CoConfirmModal` | `class` (Componente) | `@co-company/angular/components/modals` | Diálogo standalone de confirmación basado en `<co-modal-shell>` (`<co-confirm-modal>`). |
| `CoConfirmDialogService` | `class` (Servicio) | `@co-company/angular/components/modals` | Servicio raíz retrocompatible que delega en `CoModalService.confirm()`. |
| `CoUploadFileModal` | `class` (Componente) | `@co-company/angular/components/modals` | Diálogo standalone de carga de archivos basado en `<co-modal-shell>` (`<co-upload-file-modal>`). |
| `CoDocumentViewer` | `class` (Componente) | `@co-company/angular/components/modals` | Visor universal standalone de documentos en diálogo (`<co-document-viewer>`). |
| `CoDocumentViewerService` | `class` (Servicio) | `@co-company/angular/components/modals` | Servicio raíz que abre `CoDocumentViewer` y ejecuta descargas en el navegador. |

---

### `CoModalService` (`providedIn: 'root'`)

```ts
const ref = this.modals.open<MiFormularioModal, { id: string }, boolean>(MiFormularioModal, {
  title: 'Programar publicación',
  subtitle: 'Selecciona fecha y zona horaria',
  icon: 'schedule',
  size: 'md',
  data: { id: article.id },
  inputs: { readonly: false },
  beforeClose: (saved) => saved || this.confirmarDescarte(),
  tokens: { '--co-modal-radius': '14px' },
});

const saved = await ref.afterClosed();
```

#### Tokens CSS (`--co-modal-*`)

`--co-modal-bg`, `--co-modal-header-bg`, `--co-modal-footer-bg`, `--co-modal-border`, `--co-modal-text`, `--co-modal-muted`, `--co-modal-radius`, `--co-modal-shadow`, `--co-modal-backdrop`, `--co-modal-padding`, `--co-modal-max-height`, `--co-modal-font`.

---

### `CoConfirmModal` y `CoConfirmDialogService`

#### Metadatos de `CoConfirmModal`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-confirm-modal` |
| Standalone | `true` |
| Detección de cambios | Default (no configura `OnPush` explícitamente) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Slots `ng-content` proyectados | Ninguno |
| Propiedades públicas | `dialogRef: MatDialogRef<CoConfirmModal, 'confirm' \| undefined>`, `data: ConfirmModalData` |
| Importaciones internas | `MatDialogTitle`, `MatDialogContent`, `MatDialogActions`, `CoButton` |

Aplica `data.color` directamente en su elemento host con `applyColorVarsToElement` cuando está presente. Cancelar cierra con `undefined`; confirmar cierra con `'confirm'`.

#### `ConfirmModalData` (desde `@co-company/angular`)

| Propiedad | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | Sí | — | Título del diálogo. |
| `message` | `string` | Sí | — | Mensaje mostrado dentro de `mat-dialog-content`. |
| `confirmText` | `string` | No | `'Confirm'` | Etiqueta del botón principal. |
| `cancelText` | `string` | No | `'Cancel'` | Etiqueta del botón cancelar (`variant="ghost"`). |
| `destructive` | `boolean` | No | `false` | Cambia la variante del botón confirmar de `'solid'` a `'danger'`. |
| `color` | `string \| null` | No | `null` | Color CSS de acento aplicado al host del modal. |

#### `CoConfirmDialogService` (`providedIn: 'root'`)

| Método | Firma | Opciones del diálogo | Descripción |
| --- | --- | --- | --- |
| `confirm(data)` | `(data: ConfirmModalData) => Promise<boolean>` | `{ data, width: '440px', maxWidth: '92vw' }` | Abre `CoConfirmModal` y resuelve `true` únicamente si se cierra con `'confirm'`. |

---

### `CoUploadFileModal`

#### Metadatos

| Propiedad | Valor |
| --- | --- |
| Selector | `co-upload-file-modal` |
| Standalone | `true` |
| Detección de cambios | Default |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Slots `ng-content` proyectados | Ninguno |
| Propiedades públicas | `dialogRef: MatDialogRef<CoUploadFileModal, File[] \| undefined>`, `data: UploadFileModalData` |
| Importaciones internas | `MatDialogTitle`, `MatDialogContent`, `MatDialogActions`, `CoButton`, `CoUploadFile` |

Aplica `data.color` al elemento host vía `applyColorVarsToElement`. Cuando `<co-upload-file>` emite `filePreview`, `CoUploadFileModal` abre automáticamente `CoDocumentViewerService.open(...)` reenviando el archivo y `data.color`. Al emitirse `filesConfirmed`, cierra devolviendo el arreglo `File[]`.

#### `UploadFileModalData` (desde `@co-company/angular`)

| Propiedad | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | `'Upload files'` | Título del diálogo. |
| `accept` | `readonly UploadableFileType[]` | Sí | — | Tipos MIME o extensiones permitidas (ej. `['.pdf', '.xlsx', 'image/*']`). |
| `maxSizeMb` | `number` | No | `10` | Tamaño máximo por archivo en megabytes. |
| `multiple` | `boolean` | No | `false` | Permite seleccionar varios archivos a la vez. |
| `maxFiles` | `number \| null` | No | `null` | Cantidad máxima de archivos cuando `multiple` es `true`. |
| `allowPreview` | `boolean` | No | `true` | Habilita la vista previa integrada dentro de `<co-upload-file>` (abre `CoDocumentViewer`). |
| `color` | `string \| null` | No | `null` | Color CSS de acento aplicado al modal de carga y a las vistas previas abiertas desde él. |

---

### `CoDocumentViewer` y `CoDocumentViewerService`

#### Metadatos de `CoDocumentViewer`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-document-viewer` |
| Standalone | `true` |
| Detección de cambios | Default |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Slots `ng-content` proyectados | Ninguno |
| Propiedades públicas | `dialogRef: MatDialogRef<CoDocumentViewer>`, `data: DocumentViewerModalData` |
| Importaciones internas | `CoAudioPlayerComponent`, `CoBadge`, `CoButton`, `CoFileIcon`, `CoImage`, `CoStatePanel`, `CoVideoPlayerComponent` |

Resuelve los metadatos con `resolveFileTypeInfo(data.filename, data.mimeType ?? blob()?.type)` y utiliza `data.color ?? fileInfo().color` como color de acento (aplicado con `applyColorVarsToElement` y enlazado a `--co-player-accent`).

#### Detección de formato y renderizadores

| Tipo detectado | Condición | Renderizador |
| --- | --- | --- |
| `'video'` | `fileInfo().category === 'video'` | `<co-video-player mode="vod" [autoplay]="false">` |
| `'audio'` | `fileInfo().category === 'audio'` | `<co-audio-player mode="vod" layout="card" [allowLayoutToggle]="false" [allowDockToggle]="false" [autoplay]="false">` (ancho compacto `min(760px, 92vw)`) |
| `'text'` | `category` es `'code'`, `'text'`, `'streaming'`, `.sql`, `\.(pem\|crt\|cer\|csr\|asc\|sig)$` o `'data'` (excepto `.parquet` y `.avro`) | Bloque `<pre>` monoespaciado con borde izquierdo de acento |
| `'pdf'` | `detectDocumentPreviewKind(...) === 'pdf'` | `<iframe>` con URL de objeto sanitizada |
| `'image'` | `detectDocumentPreviewKind(...) === 'image'` | `<co-image objectFit="contain">` con zoom y paneo (`100%`–`400%` mediante botones, rueda del ratón `±25%`, doble clic `100% ↔ 200%` y arrastre con puntero cuando está ampliada) |
| `'docx'` | `detectDocumentPreviewKind(...) === 'docx'` | Parser en cliente (`parseDocxArrayBuffer`) con encabezados, estilos (`bold`, `italic`, `underline`) y tablas |
| `'xlsx'` | `detectDocumentPreviewKind(...) === 'xlsx'` | Parser en cliente (`parseXlsxArrayBuffer`) con selector de hojas y tabla HTML |
| `'csv'` | `detectDocumentPreviewKind(...) === 'csv'` | Parser en cliente (`parseCsvText`) renderizado en tabla HTML |
| fallback | Cualquier otro formato binario o no soportado | `<co-state-panel mode="empty" title="Preview is not available for this format">` (mantiene botones **Open** y **Download**) |

#### Estados de error y ciclo de vida
- Durante la carga: muestra `<co-state-panel mode="loading" title="Loading document…" />`.
- Si ni `data.blob` ni `data.loadBlob()` devuelven un `Blob`: muestra panel de error con el mensaje `'No document content was provided.'`.
- Si la lectura o el parseo lanzan un error: muestra panel de error (`title="Unable to preview document"`) con `err.message`, o `'Failed to read document.'` si no es una instancia de `Error`.
- Al destruirse: revoca cualquier URL creada con `URL.createObjectURL(...)` mediante `DestroyRef.onDestroy`.
- En SSR (`!isPlatformBrowser(platformId)`): omite la carga del `Blob` inmediatamente y desactiva el indicador de carga.

#### `DocumentViewerModalData` (desde `@co-company/angular`)

| Propiedad | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | Sí | — | Título mostrado en la barra superior y pasado a reproductores/imágenes. |
| `filename` | `string` | Sí | — | Nombre del archivo usado para detectar formato, icono y nombre de descarga. |
| `mimeType` | `string \| null` | No | `undefined` | Tipo MIME explícito opcional si la extensión no basta. |
| `blob` | `Blob` | No | `undefined` | Contenido binario ya disponible en memoria. |
| `loadBlob` | `() => Promise<Blob>` | No | `undefined` | Cargador asíncrono invocado al abrir si `blob` no se proporciona. |
| `color` | `string \| null` | No | `null` | Sobrescribe el color automático del tipo de archivo en insignia, borde de código, zoom y reproductores. |

#### `CoDocumentViewerService` (`providedIn: 'root'`)

| Método | Firma | Opciones del diálogo | Descripción |
| --- | --- | --- | --- |
| `open(data)` | `(data: DocumentViewerModalData) => MatDialogRef<CoDocumentViewer>` | `{ data, maxWidth: '95vw', panelClass: ['co-doc-viewer-dialog'] }` | Abre el modal visor de documentos. |
| `download(blob, filename)` | `(blob: Blob, filename: string) => void` | — | Descarga directamente un `Blob` usando `downloadBlob` de `@co-company/utils`. |

---

### Propiedades CSS personalizadas (`--co-*`) y clases de panel

| Token / Clase | Respaldo / Valor en `tokens.css` | Propósito |
| --- | --- | --- |
| `.co-doc-viewer-dialog` | Definida en `tokens.css` | Elimina el relleno por defecto de Material Dialog y aplica `overflow: hidden`, radio, borde, fondo y `--co-shadow-lg`. |
| `--co-surface-layer-1` | `#ffffff` | Fondo del visor y base de la barra flotante de zoom. |
| `--co-surface-layer-2` | `#f1f3f5` | Fondo del escenario de imagen, bloque `<pre>` y cabeceras de tabla. |
| `--co-border-subtle` | `#e2e6ea` | Divisores de cabecera, barra de zoom y bordes de código/tabla. |
| `--co-text-primary` | `#1d1d1b` | Color principal de texto, código y porcentaje de zoom. |
| `--co-text-secondary` | `#4a525a` | Color del mensaje de confirmación y metadatos del visor. |
| `--co-accent` | `#1652cc` | Borde izquierdo de `<pre>` y hover del indicador de zoom. |
| `--co-player-accent` | Enlazado a `viewerAccentColor()` | Propagado a los componentes `<co-video-player>` y `<co-audio-player>` internos. |
| `--co-img-height` / `--co-img-border` | `100%` / `transparent` | Aplicados a `<co-image>` dentro del escenario de zoom/paneo. |
| `--co-radius-md` / `--co-radius-pill` | `6px` / `9999px` | Radios de esquina para escenario de imagen, `<pre>` y barra de zoom. |
| `--co-shadow-md` | `0 8px 24px rgba(0, 0, 0, 0.22)` | Sombra de la barra flotante de zoom. |
| `--co-space-2` | `0.5rem` | Separación entre botones del modal de confirmación. |
| `--co-font-mono` | `monospace` | Fuente monoespaciada para vistas de texto/código y lectura de zoom. |

---

## Ejemplos

### 1. Diálogo de confirmación destructiva

```ts
import { Component, inject } from '@angular/core';
import { CoConfirmDialogService } from '@co-company/angular/components/modals';

@Component({
  selector: 'app-project-danger-zone',
  standalone: true,
  template: `<button type="button" (click)="archiveProject()">Eliminar proyecto</button>`,
})
export class ProjectDangerZoneComponent {
  private readonly confirmDialog = inject(CoConfirmDialogService);

  async archiveProject(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: '¿Eliminar proyecto permanentemente?',
      message: 'Todos los pipelines, registros y artefactos generados serán eliminados.',
      confirmText: 'Eliminar proyecto',
      cancelText: 'Conservar proyecto',
      destructive: true,
    });

    if (confirmed) {
      const deletedAt = Temporal.Now.instant().toString();
      console.info(`Proyecto eliminado en ${deletedAt}`);
    }
  }
}
```

### 2. Diálogo de carga con `[color]` personalizado y vista previa automática

```ts
import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { CoUploadFileModal } from '@co-company/angular/components/modals';
import type { UploadFileModalData } from '@co-company/angular';

@Component({
  selector: 'app-expense-uploader',
  standalone: true,
  template: `<button type="button" (click)="openUploader()">Adjuntar comprobantes</button>`,
})
export class ExpenseUploaderComponent {
  private readonly dialog = inject(MatDialog);

  async openUploader(): Promise<void> {
    const ref = this.dialog.open<CoUploadFileModal, UploadFileModalData, File[] | undefined>(
      CoUploadFileModal,
      {
        data: {
          title: 'Subir comprobantes',
          accept: ['.pdf', 'image/*', '.csv'],
          maxSizeMb: 12,
          multiple: true,
          maxFiles: 5,
          allowPreview: true, // La vista previa abre CoDocumentViewer con el mismo color
          color: '#0f766e',
        },
      },
    );

    const files = await firstValueFrom(ref.afterClosed());
    if (files?.length) {
      console.info('Subidos:', files.map((file) => `${file.name} (${file.size} B)`));
    }
  }
}
```

### 3. Visor con carga diferida (`loadBlob`) y descarga directa con manejo de errores

```ts
import { Component, inject } from '@angular/core';
import { CoDocumentViewerService } from '@co-company/angular/components/modals';

@Component({
  selector: 'app-reports-actions',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.75rem;">
      <button type="button" (click)="previewQuarterlyReport()">Previsualizar reporte</button>
      <button type="button" (click)="downloadInlineCsv()">Descargar CSV</button>
    </div>
  `,
})
export class ReportsActionsComponent {
  private readonly viewer = inject(CoDocumentViewerService);

  previewQuarterlyReport(): void {
    this.viewer.open({
      title: 'Reporte Operativo Q4',
      filename: 'reporte-operativo-q4.pdf',
      mimeType: 'application/pdf',
      color: '#4f46e5',
      loadBlob: async () => {
        const res = await fetch('/api/reports/q4.pdf');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: no se pudo descargar el reporte.`);
        }
        return res.blob();
      },
    });
  }

  downloadInlineCsv(): void {
    const generatedAt = Temporal.Now.plainDateISO().toString();
    const csv = `Fecha,Métrica,Valor\n${generatedAt},Usuarios activos,12840\n${generatedAt},Errores,2`;
    this.viewer.download(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      `metricas-${generatedAt}.csv`,
    );
  }
}
```

### Notas de SSR y estilos
- Incluye `@co-company/angular/styles/tokens.css` de forma global para que `.co-doc-viewer-dialog .mat-mdc-dialog-surface` elimine el relleno por defecto del diálogo y se vea correctamente en modos claro y oscuro.
- Durante SSR, `CoDocumentViewer` omite `loadBlob` y la creación de object URLs para no ejecutar APIs exclusivas del navegador (`URL.createObjectURL`, `File`, `Blob.arrayBuffer`) en el servidor.
- Debido a que `CoDocumentViewer` delega las vistas previas de video/audio a `CoVideoPlayerComponent` y `CoAudioPlayerComponent` y las imágenes a `CoImage`, la propiedad `color` se propaga de manera consistente a los reproductores y barras integradas.
