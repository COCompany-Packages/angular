> **Idioma:** [English](./file-icon.md) | **Español** · [README del paquete](../../README.es.md)

# `CoFileIcon` y utilidades de tipos de archivo

```ts
import {
  CoFileIcon,
  CO_FILE_ACCEPT_PRESETS,
  resolveFileTypeInfo,
  type FileTypeCategory,
  type FileTypeInfo,
} from '@co-company/angular/components/ui';
```

`CoFileIcon` (`co-file-icon`) renderiza un icono SVG en línea de hoja doblada con un micro-glifo semántico por categoría y una insignia de extensión codificada por color. Las utilidades complementarias `resolveFileTypeInfo` y `CO_FILE_ACCEPT_PRESETS` resuelven metadatos para cualquier nombre de archivo o tipo MIME y exponen listas `[accept]` tipadas y sin duplicados alineadas con `UploadableFileType` de `@co-company/angular`.

Utiliza `CoFileIcon` en colas de subida, listas de adjuntos, exploradores de documentos y tablas multimedia cuando necesites distinguir visualmente los formatos más comunes (`PDF`, `DOCX`, `XLSX`, `CSV`, `PNG`, `MP4`, `ZIP`, `JSON`, `SQL`, etc.) tanto en tema claro como oscuro.

---

## Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-file-icon` |
| Clase | `CoFileIcon` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | Ninguna |
| Contenido proyectado (`ng-content`) | Ninguno |
| Métodos públicos | Ninguno |
| Salidas (`output`) | Ninguna |
| Tipos referenciados | `UploadableFileType` (desde `@co-company/angular`) |
| Archivo fuente | [`file-icon.component.ts`](../../components/ui/file-icon.component.ts) |

---

## Referencia de API

### Entradas de `CoFileIcon`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `filename` | `string` | `''` | Nombre de archivo, ruta o URL usada para extraer la extensión (se eliminan los parámetros de consulta y el fragmento hash; `.tar.gz` se asigna a `tgz`). |
| `mimeType` | `string \| null \| undefined` | `null` | Tipo MIME opcional (se ignoran los parámetros posteriores a `;`). Se utiliza para desambiguar extensiones en conflicto (`.ts`, `.key`) y como respaldo cuando falta la extensión o es desconocida. |
| `size` | `string` | `'2rem'` | Ancho CSS del icono SVG. La altura se calcula automáticamente como `calc(<size> * 40 / 36)` para conservar la proporción del `viewBox` (`36 × 40`). |
| `ariaLabel` | `string` | `''` | Etiqueta accesible del SVG renderizado. Cuando está vacía, el icono se marca con `aria-hidden="true"` sin atributo `role`. Cuando tiene contenido, se renderiza con `role="img"` y `[attr.aria-label]`. |

> **Nota:** `CoFileIcon` no aplica automáticamente `FileTypeInfo.ariaLabel` al SVG cuando `ariaLabel` se omite. Llama a `resolveFileTypeInfo()` y pasa `[ariaLabel]="info.ariaLabel"` cuando el icono deba ser anunciado como contenido significativo.

### `resolveFileTypeInfo`

```ts
export function resolveFileTypeInfo(
  filename: string,
  mimeType?: string | null,
): FileTypeInfo
```

| Parámetro | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `filename` | `string` | — | Nombre de archivo, ruta o URL. Se eliminan los segmentos `?` y `#` antes de leer el último segmento y la extensión. |
| `mimeType` | `string \| null` | `undefined` | Cadena de tipo MIME opcional. Se convierte a minúsculas y se recorta en el primer `;`. |

**Valor de retorno:** `FileTypeInfo`

**Orden de resolución:**
1. **Desambiguación de extensiones en conflicto**
   - `.ts` con MIME `video/mp2t` → `{ category: 'video', label: 'TS', color: '#e11d48', ariaLabel: 'TS file' }` (en caso contrario se resuelve como TypeScript en `code`).
   - `.key` con MIME que contenga `keynote` o sea igual a `application/vnd.apple.keynote` → `{ category: 'presentation', label: 'KEY', color: '#ea580c', ariaLabel: 'KEY file' }`.
   - `.key` con cualquier otro MIME (o sin MIME) → `{ category: 'security', label: 'KEY', color: '#047857', ariaLabel: 'KEY file' }`.
2. **Coincidencia exacta por extensión** en el catálogo interno de 178 entradas (`EXTENSION_MAP`).
3. **Coincidencia exacta por MIME** en el catálogo interno de 81 entradas (`MIME_MAP`).
4. **Respaldo por prefijo MIME:** `image/`, `audio/`, `video/`, `font/`, `model/`, `text/`.
5. **Respaldo genérico:** `{ category: 'generic', label, color: '#64748b', ariaLabel }`, truncando `label` en mayúsculas a un máximo de 5 caracteres (o `'FILE'` si está vacío).

**Errores lanzados:** Ninguno. Entradas vacías o inesperadas devuelven de forma segura `'generic'` / `'FILE'`.

> **Comportamiento sutil con `.key`:** En el mapa de extensiones usado para construir `CO_FILE_ACCEPT_PRESETS`, `.key` pertenece a `presentation` (por lo que `CO_FILE_ACCEPT_PRESETS.presentations` y `.office` incluyen `.key`, mientras que `.security` no). En tiempo de ejecución, `resolveFileTypeInfo('server.key')` sin un MIME de Keynote devuelve `category: 'security'`.

### Interfaz `FileTypeInfo`

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `category` | `FileTypeCategory` | Categoría semántica usada para elegir el micro-glifo superior y el color por defecto. |
| `label` | `string` | Etiqueta de la insignia en mayúsculas truncada a máximo 5 caracteres (p. ej. `'PDF'`, `'DOCX'`, `'SQLDB'`, `'FILE'`). |
| `color` | `string` | Color hexadecimal de acento aplicado al micro-glifo y al rectángulo de la insignia. |
| `ariaLabel` | `string` | Descripción accesible sugerida con formato `"<LABEL> file"` (p. ej. `"PDF file"`). |

### Tipo `FileTypeCategory`

Unión de 20 literales de cadena:

```ts
export type FileTypeCategory =
  | 'pdf'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'image'
  | 'design'
  | 'audio'
  | 'video'
  | 'streaming'
  | 'archive'
  | 'text'
  | 'data'
  | 'code'
  | 'database'
  | 'security'
  | 'email'
  | 'font'
  | 'model3d'
  | 'binary'
  | 'generic';
```

| Categoría | Color por defecto | Extensiones integradas | Micro-glifo |
| --- | --- | --- | --- |
| `pdf` | `#dc2626` | `.pdf`, `.xps` | Líneas horizontales |
| `document` | `#2563eb` | `.epub`, `.mobi`, `.docx`, `.doc`, `.docm`, `.dotx`, `.odt`, `.rtf`, `.pages` | Líneas de documento por defecto |
| `spreadsheet` | `#15803d` | `.xlsx`, `.xls`, `.xlsm`, `.xlsb`, `.ods`, `.csv`, `.tsv`, `.numbers` | Tabla en cuadrícula |
| `presentation` | `#ea580c` | `.pptx`, `.ppt`, `.pptm`, `.ppsx`, `.odp`, `.key` | Pantalla de diapositiva |
| `image` | `#7c3aed` | `.png`, `.jpg`, `.jpeg`, `.jfif`, `.webp`, `.gif`, `.svg`, `.bmp`, `.ico`, `.avif`, `.tif`, `.tiff`, `.heic`, `.heif` | Montaña y sol |
| `design` | `#c026d3` | `.psd`, `.ai`, `.eps`, `.fig`, `.sketch`, `.xd`, `.indd` | Círculo y cuadrado |
| `audio` | `#0891b2` | `.mp3`, `.wav`, `.ogg`, `.oga`, `.m4a`, `.aac`, `.flac`, `.opus`, `.wma`, `.aiff`, `.mid`, `.midi` | Barras de ecualizador |
| `video` | `#e11d48` | `.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, `.m4v`, `.wmv`, `.flv`, `.mpg`, `.mpeg`, `.3gp`, `.ogv`, `.m2ts` | Triángulo de reproducción |
| `streaming` | `#be123c` | `.m3u8`, `.mpd`, `.vtt`, `.srt`, `.ass`, `.sub` | Ondas de señal |
| `archive` | `#b45309` | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.tgz`, `.bz2`, `.xz`, `.iso`, `.apk`, `.dmg` | Dientes de cremallera |
| `text` | `#475569` | `.txt`, `.md`, `.mdx`, `.log`, `.rst`, `.tex`, `.nfo` | Líneas de documento por defecto |
| `data` | `#0f766e` | `.json`, `.jsonl`, `.xml`, `.yaml`, `.yml`, `.toml`, `.ini`, `.env`, `.properties`, `.plist`, `.parquet`, `.avro` | Llaves `{ }` |
| `code` | `#4f46e5` | `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.html`, `.css`, `.scss`, `.sass`, `.less`, `.py`, `.java`, `.kt`, `.go`, `.rs`, `.c`, `.cpp`, `.h`, `.cs`, `.php`, `.rb`, `.sh`, `.ps1`, `.bat`, `.graphql`, `.proto`, `.vue`, `.svelte` | Corchetes angulares `</>` |
| `database` | `#0369a1` | `.sql`, `.db`, `.sqlite`, `.sqlite3`, `.mdb`, `.accdb`, `.bak`, `.dump` | Cilindro |
| `security` | `#047857` | `.pem`, `.crt`, `.cer`, `.pfx`, `.p12`, `.csr`, `.jks`, `.asc`, `.sig` | Candado |
| `email` | `#0284c7` | `.eml`, `.msg`, `.mbox`, `.ics`, `.vcf` | Sobre |
| `font` | `#52525b` | `.woff`, `.woff2`, `.ttf`, `.otf`, `.eot` | Serif `Aa` |
| `model3d` | `#ca8a04` | `.dwg`, `.dxf`, `.stl`, `.obj`, `.fbx`, `.gltf`, `.glb`, `.step`, `.iges` | Cubo isométrico |
| `binary` | `#334155` | `.exe`, `.msi`, `.deb`, `.rpm`, `.wasm`, `.bin` | Líneas de documento por defecto |
| `generic` | `#64748b` | Extensiones desconocidas / respaldo | Líneas de documento por defecto |

### Constante `CO_FILE_ACCEPT_PRESETS`

Diccionario de solo lectura con valores `readonly UploadableFileType[]` generado directamente desde el catálogo interno de extensiones (178 extensiones en 19 categorías no genéricas):

| Clave del preset | Categorías incluidas | Cantidad de extensiones |
| --- | --- | --- |
| `pdf` | `pdf` | 2 |
| `documents` | `pdf`, `document` | 11 |
| `spreadsheets` | `spreadsheet` | 8 |
| `presentations` | `presentation` | 6 |
| `office` | `pdf`, `document`, `spreadsheet`, `presentation` | 25 |
| `images` | `image` | 14 |
| `design` | `design` | 7 |
| `audio` | `audio` | 12 |
| `video` | `video` | 13 |
| `streaming` | `streaming` | 6 |
| `media` | `image`, `audio`, `video`, `streaming` | 45 |
| `archives` | `archive` | 11 |
| `text` | `text` | 7 |
| `data` | `data` | 12 |
| `code` | `code`, `data`, `text` (excluye `database` / `.sql`) | 48 |
| `databases` | `database` (incluye `.sql`) | 8 |
| `security` | `security` | 9 |
| `email` | `email` | 5 |
| `fonts` | `font` | 5 |
| `models3d` | `model3d` | 9 |
| `binaries` | `binary` | 6 |
| `all` | Las 19 categorías no genéricas | 178 |

---

## Propiedades CSS personalizadas

| Token | Valor por defecto | Uso |
| --- | --- | --- |
| `--co-surface-layer-1` | `#ffffff` | Color de relleno de la hoja doblada (`.co-file-sheet`). |
| `--co-surface-layer-2` | `#ecece9` | Color de relleno de la esquina superior derecha doblada (`.co-file-fold`). |
| `--co-border-strong` | `#cbd2d9` | Color del trazo tanto para la hoja como para el doblez. |
| `--co-font-sans` | `system-ui, -apple-system, sans-serif` | Familia tipográfica de la etiqueta de extensión. |

Los temas claro y oscuro funcionan automáticamente mientras `--co-surface-layer-1`, `--co-surface-layer-2` y `--co-border-strong` estén definidos en tus tokens de tema. `CoFileIcon` **no** incluye `CoColorDirective`; los colores de insignia son semánticos según el tipo de archivo.

---

## Ejemplos de uso

### 1. Lista básica de adjuntos

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoFileIcon } from '@co-company/angular/components/ui';

interface AttachmentItem {
  readonly id: string;
  readonly name: string;
  readonly uploadedAt: Temporal.Instant;
}

@Component({
  selector: 'app-attachments',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoFileIcon],
  template: `
    <ul class="attachment-list">
      @for (file of files(); track file.id) {
        <li class="attachment-row">
          <co-file-icon [filename]="file.name" size="2.25rem" />
          <div class="attachment-meta">
            <strong>{{ file.name }}</strong>
            <span>Subido {{ file.uploadedAt.toString() }}</span>
          </div>
        </li>
      }
    </ul>
  `,
})
export class AttachmentsComponent {
  readonly files = signal<readonly AttachmentItem[]>([
    {
      id: 'att-1',
      name: 'informe-trimestral.pdf',
      uploadedAt: Temporal.Now.instant().subtract({ hours: 2 }),
    },
    {
      id: 'att-2',
      name: 'presupuesto-2026.xlsx',
      uploadedAt: Temporal.Now.instant().subtract({ minutes: 45 }),
    },
    {
      id: 'att-3',
      name: 'paquete-release.tar.gz',
      uploadedAt: Temporal.Now.instant(),
    },
  ]);
}
```

### 2. Desambiguación de `.ts` / `.key` y etiquetas accesibles

```ts
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  CoFileIcon,
  resolveFileTypeInfo,
  type FileTypeInfo,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-asset-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoFileIcon],
  template: `
    <div class="asset-badge">
      <co-file-icon
        [filename]="filename()"
        [mimeType]="mimeType()"
        [ariaLabel]="fileInfo().ariaLabel"
        size="2.5rem"
      />
      <span [style.color]="fileInfo().color">
        {{ fileInfo().category }} · {{ fileInfo().label }}
      </span>
    </div>
  `,
})
export class AssetBadgeComponent {
  readonly filename = input.required<string>();
  readonly mimeType = input<string | null>(null);

  // Devuelve video/TS para 'segmento.ts' + 'video/mp2t',
  // o code/TS para 'servicio.ts' sin MIME de video.
  readonly fileInfo = computed<FileTypeInfo>(() =>
    resolveFileTypeInfo(this.filename(), this.mimeType()),
  );
}
```

### 3. Uso de `CO_FILE_ACCEPT_PRESETS` en campos de carga

```ts
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CO_FILE_ACCEPT_PRESETS, CoFileIcon } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-media-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoFileIcon],
  template: `
    <label class="picker-label">
      <co-file-icon filename="vista-previa.mp4" size="1.75rem" />
      <span>Sube documentos de oficina o imágenes</span>
      <input type="file" [attr.accept]="acceptAttr()" multiple />
    </label>
  `,
})
export class MediaPickerComponent {
  readonly acceptAttr = computed(() =>
    [...CO_FILE_ACCEPT_PRESETS.office, ...CO_FILE_ACCEPT_PRESETS.images].join(','),
  );
}
```

### 4. Personalización en tema oscuro y compatibilidad SSR/zoneless

```css
.dark-panel {
  --co-surface-layer-1: #1e2430;
  --co-surface-layer-2: #2b3344;
  --co-border-strong: #43506a;
}
```

- **SSR:** Plantilla pura y `computed()` sin acceso al DOM ni a `window`, seguro para renderizado en servidor e hidratación.
- **Zoneless:** Usa `OnPush` e `input()` / `computed()` basados en señales, compatible con `provideZonelessChangeDetection()`.
- **Extensiones desconocidas largas:** Extensiones como `archivo.formatoespecial` se renderizan bajo la categoría `generic` con etiqueta truncada en mayúsculas (`FORMA`) y tamaño de fuente ajustado automáticamente (`6.3` para 5 caracteres, `7.4` para 4 y `8.6` para ≤ 3).
