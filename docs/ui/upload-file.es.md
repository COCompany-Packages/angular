> **Idioma:** [English](./upload-file.md) | **Español** · [README del paquete](../../README.es.md)

# `CoUploadFile` y `getUploadFileKey`

```ts
import {
  CoUploadFile,
  getUploadFileKey,
  type CoUploadFileState,
  type CoUploadFileStatus,
  type CoUploadSummary,
} from '@co-company/angular/components/ui';
```

`CoUploadFile` (`<co-upload-file>`) es un cargador de archivos standalone con arrastrar y soltar (drag-and-drop) o selección por clic, validación de tipo/tamaño/cantidad en el cliente, iconos semánticos de archivo (`CoFileIcon`), barras de progreso por archivo opcionales (`CoProgressBar`), insignias de resumen en vivo (`CoBadge`), vista previa opcional y reporte automático al finalizar el lote.

**Cuándo usarlo**

- En formularios de carga en línea, paneles de adjuntos o flujos personalizados donde gestionas la subida HTTP/almacenamiento y devuelves el progreso por archivo mediante `[uploadStates]`.
- Para un diálogo listo para usar, utiliza `CoUploadFileModal` desde `@co-company/angular/components/modals`.

> **Nota:** `CoUploadFile` no es un control de formulario `ControlValueAccessor`; utiliza `(filesChange)`, `(filesConfirmed)` y `selectedFiles()` para integrarlo con tu estado o formularios.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Firma / Definición |
| --- | --- | --- |
| `CoUploadFile` | Clase (`@Component`) | Componente standalone con selector `co-upload-file`. |
| `getUploadFileKey` | Función | `(file: File) => string` — devuelve `` `${file.name}:${file.size}:${file.lastModified}` ``. |
| `CoUploadFileStatus` | Tipo | `'idle' \| 'uploading' \| 'success' \| 'error'` |
| `CoUploadFileState` | Interfaz | `{ readonly progress: number; readonly status: CoUploadFileStatus; readonly error?: string \| null }` |
| `CoUploadSummary` | Interfaz | `{ readonly total: number; readonly succeeded: number; readonly failed: number; readonly pending: number; readonly allSettled: boolean; readonly allSucceeded: boolean }` |

### Propiedades de `CoUploadFileState`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `progress` | `number` | Sí | Porcentaje de avance (`0`–`100`) pasado a `CoProgressBar` `[value]`. |
| `status` | `CoUploadFileStatus` | Sí | Estado del ciclo de vida: `'idle'` (oculta la barra), `'uploading'` (barra `'primary'` a rayas animada; deshabilita quitar archivo), `'success'` (barra `'success'` + icono de verificación) o `'error'` (barra `'error'` + icono de error + texto opcional). |
| `error` | `string \| null` | No | Mensaje de error opcional por archivo mostrado debajo de la barra con `role="alert"` cuando `status === 'error'`. |

### Propiedades de `CoUploadSummary`

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `total` | `number` | Número total de archivos actualmente seleccionados. |
| `succeeded` | `number` | Cantidad de archivos seleccionados con estado `'success'`. |
| `failed` | `number` | Cantidad de archivos seleccionados con estado `'error'`. |
| `pending` | `number` | Cantidad de archivos seleccionados con estado `'uploading'`. |
| `allSettled` | `boolean` | `true` cuando al menos un archivo está seguido, `pending === 0` y `succeeded + failed === total`. |
| `allSucceeded` | `boolean` | `true` cuando `allSettled === true` y `failed === 0`. |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-upload-file` |
| Standalone | Sí (`standalone: true`) |
| Detección de cambios | Por defecto (no define explícitamente `ChangeDetectionStrategy.OnPush`) |
| Directivas de host | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `CoBadge`, `CoButton`, `CoFileIcon`, `CoIcon`, `CoProgressBar` |
| Accesibilidad | La zona drop usa `role="button" tabindex="0"` con Enter/Espacio; los errores usan `role="alert"`; el resumen usa `role="status" aria-live="polite"`; cada barra de progreso recibe `[ariaLabel]="file.name"`. |

### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `accept` | `readonly UploadableFileType[]` | **obligatorio** | Tipos MIME permitidos, comodines (`'image/*'`, `'*/*'`) o extensiones (`'.pdf'`). Un arreglo vacío o `'*/*'` permite todos los formatos. |
| `maxSizeMb` | `number` | `10` | Tamaño máximo por archivo en MiB (`maxSizeMb * 1024 * 1024` bytes). |
| `multiple` | `boolean` | `false` | Permite seleccionar varios archivos. Cuando es `false`, el dropzone se deshabilita al haber 1 archivo seleccionado. |
| `maxFiles` | `number \| null` | `null` | Límite total de archivos cuando `multiple` es `true` (`null` significa sin límite). |
| `showConfirmButton` | `boolean` | `true` | Muestra los botones **Clear** y confirmar debajo de la lista cuando hay al menos un archivo. |
| `dropzoneLabel` | `string` | `'Drag files here or click to select'` | Texto principal dentro del dropzone. |
| `confirmLabel` | `string` | `'Confirm files'` | Texto del botón sólido de confirmación que emite `filesConfirmed`. |
| `acceptLabel` | `string` | `''` | Resumen legible opcional que reemplaza el listado automático de extensiones/MIME. |
| `allowPreview` | `boolean` | `false` | Muestra un botón de vista previa (`visibility`) por archivo que emite `filePreview`. |
| `previewLabel` | `string` | `'Preview file'` | Prefijo accesible del botón de vista previa (`"${previewLabel}: ${file.name}"`). |
| `uploadStates` | `Readonly<Record<string, CoUploadFileState>> \| null` | `null` | Mapa opcional de estado por archivo indexado por `getUploadFileKey(file)` (recomendado) o `file.name` (respaldo). Si es `null`, se ocultan las barras y las insignias de resumen. |
| `successLabel` | `string` | `'Succeeded'` | Etiqueta para la insignia de éxito y el `aria-label` del icono de confirmación. |
| `failedLabel` | `string` | `'Failed'` | Etiqueta para la insignia de error y el `aria-label` del icono de error. |
| `uploadingLabel` | `string` | `'Uploading'` | Etiqueta para la insignia de archivos en progreso. |
| `color` | `string \| null` | `null` | Heredado de `CoColorDirective`. Aplica variables `--co-*` locales al elemento host. |

### Outputs

| Output | Tipo de payload | Descripción |
| --- | --- | --- |
| `filesConfirmed` | `File[]` | Se emite al pulsar el botón de confirmación cuando `selectedFiles().length > 0`. |
| `filesChange` | `File[]` | Se emite cada vez que se añaden, eliminan o limpian archivos mediante `clearAll()`. |
| `filePreview` | `File` | Se emite al pulsar el botón de vista previa de una fila (`allowPreview="true"`). |
| `uploadResult` | `CoUploadSummary` | Se emite una sola vez cuando todos los archivos seleccionados alcanzan un estado terminal (`'success'` o `'error'`), deduplicado mediante la firma `getUploadFileKey(file)=status`. |

### Signals y métodos públicos

| Miembro | Tipo / Firma | Descripción |
| --- | --- | --- |
| `selectedFiles` | `WritableSignal<File[]>` | Instancias válidas de `File` actualmente adjuntas. |
| `isDragging` | `WritableSignal<boolean>` | `true` mientras un arrastre pasa sobre el dropzone habilitado. |
| `errorMessage` | `WritableSignal<string \| null>` | Último mensaje de error de validación en cliente, o `null`. |
| `clearAll()` | `() => void` | Vacía `selectedFiles`, limpia `errorMessage`, reinicia el `<input type="file">` nativo y emite `filesChange([])`. |

### Validación y mensajes de error exactos

| Condición | Mensaje de error exacto (emitido por el componente) |
| --- | --- |
| `!multiple()` y el usuario suelta/elige más de 1 archivo | `'Only a single file can be selected.'` |
| `file.size > maxSizeMb() * 1024 * 1024` | `'"<file.name>" exceeds the <maxSizeMb> MB limit.'` |
| El archivo no cumple `accept` (no es comodín) | `'The file type of "<file.name>" is not allowed.'` |
| `multiple()` y `maxFiles() !== null` y el total supera `maxFiles` | `'You can attach up to <maxFiles> files.'` |

- **Etiqueta de formatos aceptados:** Usa `acceptLabel().trim()` si existe; `'All formats supported'` para `'*/*'` o `accept` vacío; trunca listas de más de 10 entradas mostrando los primeros 8 elementos seguidos de `` +${types.length - 8} more ``.
- **Manejo de duplicados:** Los archivos entrantes con el mismo `name` y `size` que uno existente se omiten en silencio.
- **Búsqueda en `uploadStates`:** Evalúa `states[getUploadFileKey(file)] ?? states[file.name] ?? null`. Usar `getUploadFileKey(file)` evita colisiones cuando dos archivos comparten nombre.

### Proyección de contenido (`ng-content`)

Ninguna.

### Tokens DI y funciones proveedoras

Ninguno.

### Propiedades CSS personalizadas (`--co-*`)

| Propiedad | Respaldo | Propósito |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Color del icono de carga y del borde del dropzone al arrastrar. |
| `--co-border-strong` | `#cbd2d9` | Color por defecto del borde discontinuo del dropzone. |
| `--co-border-subtle` | `#e2e6ea` | Color de borde por defecto de cada elemento de archivo. |
| `--co-surface-layer-1` | `#ffffff` | Color de fondo del dropzone. |
| `--co-surface-layer-2` | `#ecece9` | Color de fondo del dropzone al arrastrar. |
| `--co-text-helper` | `#6b7280` | Color de la pista del dropzone y el tamaño de archivo. |
| `--co-status-error` | `#dc2626` / `#c91d26` | Color del error de validación (`#dc2626`), icono/borde/texto de error por archivo (`#c91d26`). |
| `--co-status-success` | `#15803d` | Color del icono de éxito y mezcla de borde en estado completado. |
| `--co-radius-md` | `8px` | Radio de borde del dropzone. |
| `--co-radius-sm` | `6px` | Radio de borde de cada fila de archivo. |
| `--co-space-2` / `--co-space-3` / `--co-space-5` | `0.5rem` / `0.75rem` / `1.5rem` | Espaciado de acciones, separación vertical raíz y relleno del dropzone. |

Los componentes hijos (`CoProgressBar`, `CoBadge`, `CoButton`, `CoFileIcon`) también responden a sus propios tokens `--co-*` y al `[color]` aplicado en `<co-upload-file>`.

---

## Ejemplos

### 1. Inicio rápido (Carga única de PDF)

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
    // Enviar `contract` mediante FormData / HttpClient
  }
}
```

### 2. Carga múltiple con `CO_FILE_ACCEPT_PRESETS` y vista previa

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
      acceptLabel="PDF, Word, Excel o PowerPoint"
      [multiple]="true"
      [maxFiles]="5"
      [maxSizeMb]="25"
      [allowPreview]="true"
      previewLabel="Ver adjunto"
      confirmLabel="Adjuntar documentos"
      dropzoneLabel="Arrastra archivos aquí o haz clic para seleccionar"
      (filePreview)="openPreview($event)"
      (filesConfirmed)="attachFiles($event)"
    />
  `,
})
export class OfficeAttachmentsComponent {
  readonly acceptedTypes = CO_FILE_ACCEPT_PRESETS.office;

  openPreview(file: File): void {
    // Abrir CoDocumentViewerService con `file`
  }

  attachFiles(files: File[]): void {
    // Procesar lote confirmado
  }
}
```

### 3. Barras de progreso por archivo, errores y resumen final (`getUploadFileKey`)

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
      successLabel="Subidos"
      failedLabel="Fallidos"
      uploadingLabel="Subiendo"
      (filesConfirmed)="startBatchUpload($event)"
      (uploadResult)="onBatchSettled($event)"
    />

    @if (lastSummary(); as summary) {
      <p>
        Lote finalizado a las {{ lastSettledAt()?.toString({ smallestUnit: 'second' }) }}:
        {{ summary.succeeded }}/{{ summary.total }} correctos.
      </p>
      @if (summary.allSucceeded) {
        <button type="button" (click)="reset()">Iniciar nuevo lote</button>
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
            error: err instanceof Error ? err.message : 'Error al subir archivo',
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
    // Reemplaza por tu llamada real de streaming/XHR/Fetch
    if (file.name.includes('corrupt')) {
      throw new Error('El servidor rechazó un archivo dañado');
    }
    onProgress(100);
  }
}
```

### 4. Notas sobre SSR y temas

- **APIs exclusivas del navegador:** La selección de `File`, `DataTransfer` (drag-and-drop) e `<input type="file">` ocurren solo en el cliente. En SSR se renderiza el HTML estático del dropzone sin acceder a `window` ni `document`.
- **Modo claro/oscuro y `[color]`:** Pasar `color="#0f766e"` recolorea el icono de carga, el borde al arrastrar y el relleno `'primary'` de `CoProgressBar`, conservando los colores semánticos `--co-status-success` y `--co-status-error`.
- **Reemplazar los botones por defecto:** Establece `[showConfirmButton]="false"` y reacciona de inmediato a `(filesChange)` cuando integres `CoUploadFile` en un formulario o barra de acciones propia.
