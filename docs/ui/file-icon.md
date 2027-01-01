> **Language:** **English** | [Español](./file-icon.es.md) · [Package README](../../README.md)

# `CoFileIcon` & File Type Utilities

```ts
import {
  CoFileIcon,
  CO_FILE_ACCEPT_PRESETS,
  resolveFileTypeInfo,
  type FileTypeCategory,
  type FileTypeInfo,
} from '@co-company/angular/components/ui';
```

`CoFileIcon` (`co-file-icon`) renders a crisp inline SVG folded-document icon with a semantic category micro-glyph and a color-coded extension badge. The companion utilities `resolveFileTypeInfo` and `CO_FILE_ACCEPT_PRESETS` resolve metadata for any filename or MIME type and expose typed, deduplicated `[accept]` preset lists aligned with `UploadableFileType` from `@co-company/angular`.

Use `CoFileIcon` in upload queues, attachment lists, document explorers, and media tables whenever users need to distinguish common file types (`PDF`, `DOCX`, `XLSX`, `CSV`, `PNG`, `MP4`, `ZIP`, `JSON`, `SQL`, etc.) at a glance across both light and dark themes.

---

## Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-file-icon` |
| Class | `CoFileIcon` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | None |
| Projected Content (`ng-content`) | None |
| Public Methods | None |
| Outputs | None |
| Referenced Types | `UploadableFileType` (from `@co-company/angular`) |
| Source File | [`file-icon.component.ts`](../../components/ui/file-icon.component.ts) |

---

## API Reference

### `CoFileIcon` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `filename` | `string` | `''` | Filename, path, or URL used to extract the extension (query strings and hash fragments are stripped; `.tar.gz` maps to `tgz`). |
| `mimeType` | `string \| null \| undefined` | `null` | Optional MIME type (parameters after `;` are ignored). Used to disambiguate colliding extensions (`.ts`, `.key`) and as a fallback when the extension is missing or unknown. |
| `size` | `string` | `'2rem'` | CSS width of the SVG icon. Height is derived automatically as `calc(<size> * 40 / 36)` to preserve the `36 × 40` viewBox aspect ratio. |
| `ariaLabel` | `string` | `''` | Accessible label for the rendered SVG. When empty, the icon renders with `aria-hidden="true"` and no `role` attribute. When non-empty, it renders with `role="img"` and `[attr.aria-label]`. |

> **Note:** `CoFileIcon` does not automatically apply `FileTypeInfo.ariaLabel` to the SVG when `ariaLabel` is omitted. Call `resolveFileTypeInfo()` and pass `[ariaLabel]="info.ariaLabel"` when the icon should be announced as meaningful content.

### `resolveFileTypeInfo`

```ts
export function resolveFileTypeInfo(
  filename: string,
  mimeType?: string | null,
): FileTypeInfo
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `filename` | `string` | — | Filename, file path, or URL. Query (`?`) and hash (`#`) segments are stripped before reading the last segment and extension. |
| `mimeType` | `string \| null` | `undefined` | Optional MIME type string. Lowercased and stripped of parameters (everything after `;`). |

**Return value:** `FileTypeInfo`

**Resolution precedence:**
1. **Ambiguous extension disambiguation**
   - `.ts` with MIME `video/mp2t` → `{ category: 'video', label: 'TS', color: '#e11d48', ariaLabel: 'TS file' }` (otherwise falls through to TypeScript under `code`).
   - `.key` with MIME containing `keynote` or equal to `application/vnd.apple.keynote` → `{ category: 'presentation', label: 'KEY', color: '#ea580c', ariaLabel: 'KEY file' }`.
   - `.key` with any other MIME (or no MIME) → `{ category: 'security', label: 'KEY', color: '#047857', ariaLabel: 'KEY file' }`.
2. **Exact extension match** against the internal 178-entry catalog (`EXTENSION_MAP`).
3. **Exact MIME match** against the internal 81-entry catalog (`MIME_MAP`).
4. **MIME prefix wildcard fallback:** `image/`, `audio/`, `video/`, `font/`, `model/`, `text/`.
5. **Generic fallback:** `{ category: 'generic', label, color: '#64748b', ariaLabel }`, truncating `label` to uppercase max 5 characters (or `'FILE'` if empty).

**Thrown errors:** None. Empty or unexpected inputs safely fall back to `'generic'` / `'FILE'`.

> **Subtle `.key` behavior:** In the extension map used to generate `CO_FILE_ACCEPT_PRESETS`, `.key` is categorized under `presentation` (so `CO_FILE_ACCEPT_PRESETS.presentations` and `.office` include `.key`, while `.security` does not). At runtime, `resolveFileTypeInfo('server.key')` without a Keynote MIME returns `category: 'security'`.

### `FileTypeInfo` Interface

| Property | Type | Description |
| --- | --- | --- |
| `category` | `FileTypeCategory` | Semantic category used to select the top micro-glyph and default color. |
| `label` | `string` | Uppercase badge label truncated to at most 5 characters (e.g. `'PDF'`, `'DOCX'`, `'SQLDB'`, `'FILE'`). |
| `color` | `string` | Hex accent color applied to the micro-glyph and badge rectangle. |
| `ariaLabel` | `string` | Suggested accessible description formatted as `"<LABEL> file"` (e.g. `"PDF file"`). |

### `FileTypeCategory` Type

Union of 20 string literals:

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

| Category | Default Color | Built-in Extensions | Micro-Glyph |
| --- | --- | --- | --- |
| `pdf` | `#dc2626` | `.pdf`, `.xps` | Horizontal lines |
| `document` | `#2563eb` | `.epub`, `.mobi`, `.docx`, `.doc`, `.docm`, `.dotx`, `.odt`, `.rtf`, `.pages` | Default document lines |
| `spreadsheet` | `#15803d` | `.xlsx`, `.xls`, `.xlsm`, `.xlsb`, `.ods`, `.csv`, `.tsv`, `.numbers` | Grid table |
| `presentation` | `#ea580c` | `.pptx`, `.ppt`, `.pptm`, `.ppsx`, `.odp`, `.key` | Slide screen |
| `image` | `#7c3aed` | `.png`, `.jpg`, `.jpeg`, `.jfif`, `.webp`, `.gif`, `.svg`, `.bmp`, `.ico`, `.avif`, `.tif`, `.tiff`, `.heic`, `.heif` | Mountain & sun |
| `design` | `#c026d3` | `.psd`, `.ai`, `.eps`, `.fig`, `.sketch`, `.xd`, `.indd` | Circle & square |
| `audio` | `#0891b2` | `.mp3`, `.wav`, `.ogg`, `.oga`, `.m4a`, `.aac`, `.flac`, `.opus`, `.wma`, `.aiff`, `.mid`, `.midi` | Equalizer bars |
| `video` | `#e11d48` | `.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, `.m4v`, `.wmv`, `.flv`, `.mpg`, `.mpeg`, `.3gp`, `.ogv`, `.m2ts` | Play triangle |
| `streaming` | `#be123c` | `.m3u8`, `.mpd`, `.vtt`, `.srt`, `.ass`, `.sub` | Signal waves |
| `archive` | `#b45309` | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.tgz`, `.bz2`, `.xz`, `.iso`, `.apk`, `.dmg` | Zipper teeth |
| `text` | `#475569` | `.txt`, `.md`, `.mdx`, `.log`, `.rst`, `.tex`, `.nfo` | Default document lines |
| `data` | `#0f766e` | `.json`, `.jsonl`, `.xml`, `.yaml`, `.yml`, `.toml`, `.ini`, `.env`, `.properties`, `.plist`, `.parquet`, `.avro` | Curly braces `{ }` |
| `code` | `#4f46e5` | `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.html`, `.css`, `.scss`, `.sass`, `.less`, `.py`, `.java`, `.kt`, `.go`, `.rs`, `.c`, `.cpp`, `.h`, `.cs`, `.php`, `.rb`, `.sh`, `.ps1`, `.bat`, `.graphql`, `.proto`, `.vue`, `.svelte` | Angle brackets `</>` |
| `database` | `#0369a1` | `.sql`, `.db`, `.sqlite`, `.sqlite3`, `.mdb`, `.accdb`, `.bak`, `.dump` | Cylinder |
| `security` | `#047857` | `.pem`, `.crt`, `.cer`, `.pfx`, `.p12`, `.csr`, `.jks`, `.asc`, `.sig` | Padlock |
| `email` | `#0284c7` | `.eml`, `.msg`, `.mbox`, `.ics`, `.vcf` | Envelope |
| `font` | `#52525b` | `.woff`, `.woff2`, `.ttf`, `.otf`, `.eot` | Serif `Aa` |
| `model3d` | `#ca8a04` | `.dwg`, `.dxf`, `.stl`, `.obj`, `.fbx`, `.gltf`, `.glb`, `.step`, `.iges` | Isometric cube |
| `binary` | `#334155` | `.exe`, `.msi`, `.deb`, `.rpm`, `.wasm`, `.bin` | Default document lines |
| `generic` | `#64748b` | Unknown extensions / fallback | Default document lines |

### `CO_FILE_ACCEPT_PRESETS` Constant

Readonly dictionary of `readonly UploadableFileType[]` generated directly from the internal extension catalog (178 total extensions across 19 non-generic categories):

| Preset Key | Included Categories | Extension Count |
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
| `code` | `code`, `data`, `text` (excludes `database` / `.sql`) | 48 |
| `databases` | `database` (includes `.sql`) | 8 |
| `security` | `security` | 9 |
| `email` | `email` | 5 |
| `fonts` | `font` | 5 |
| `models3d` | `model3d` | 9 |
| `binaries` | `binary` | 6 |
| `all` | All 19 non-generic categories | 178 |

---

## CSS Custom Properties

| Token | Default | Usage |
| --- | --- | --- |
| `--co-surface-layer-1` | `#ffffff` | Fill color of the folded document sheet (`.co-file-sheet`). |
| `--co-surface-layer-2` | `#ecece9` | Fill color of the folded top-right ear (`.co-file-fold`). |
| `--co-border-strong` | `#cbd2d9` | Stroke color for both the document sheet and folded ear. |
| `--co-font-sans` | `system-ui, -apple-system, sans-serif` | Font family for the badge extension label. |

Light and dark themes work automatically as long as `--co-surface-layer-1`, `--co-surface-layer-2`, and `--co-border-strong` are defined in your theme tokens. Note that `CoFileIcon` does **not** attach `CoColorDirective` — badge colors are semantic per file type.

---

## Usage Examples

### 1. Basic Attachment List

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
            <span>Uploaded {{ file.uploadedAt.toString() }}</span>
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
      name: 'quarterly-report.pdf',
      uploadedAt: Temporal.Now.instant().subtract({ hours: 2 }),
    },
    {
      id: 'att-2',
      name: 'budget-2026.xlsx',
      uploadedAt: Temporal.Now.instant().subtract({ minutes: 45 }),
    },
    {
      id: 'att-3',
      name: 'release-bundle.tar.gz',
      uploadedAt: Temporal.Now.instant(),
    },
  ]);
}
```

### 2. Disambiguating `.ts` / `.key` and Providing Accessible Labels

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

  // Returns video/TS for 'segment.ts' + 'video/mp2t',
  // or code/TS for 'service.ts' without video MIME.
  readonly fileInfo = computed<FileTypeInfo>(() =>
    resolveFileTypeInfo(this.filename(), this.mimeType()),
  );
}
```

### 3. Using `CO_FILE_ACCEPT_PRESETS` with File Inputs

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
      <co-file-icon filename="preview.mp4" size="1.75rem" />
      <span>Upload office documents or images</span>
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

### 4. Dark Surface Overrides & SSR/Zoneless Compatibility

```css
.dark-panel {
  --co-surface-layer-1: #1e2430;
  --co-surface-layer-2: #2b3344;
  --co-border-strong: #43506a;
}
```

- **SSR:** Pure template + computed signals with zero DOM or `window` access, safe for server-side rendering and hydration.
- **Zoneless:** Uses `OnPush` and signal-based `input()` / `computed()`, compatible with `provideZonelessChangeDetection()`.
- **Long unknown extensions:** Unknown extensions such as `archive.customformat` render safely under the `generic` category with a truncated uppercase badge (`CUSTO`) and automatically adjusted font size (`6.3` for 5 chars, `7.4` for 4 chars, `8.6` for ≤ 3 chars).
