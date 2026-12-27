# `@co-company/angular/components/image`

Componente de imagen accesible, dinámico y libre de saltos de diseño (**zero-CLS**) con:

- **Integración automática con `NgOptimizedImage` (`ngSrc` + `fill`)** cuando la URL es compatible (HTTP/HTTPS/relativa), con fallback transparente a `<img [src]>` para URLs `data:` y `blob:`.
- **Cascada progresiva de respaldo**: imagen principal (`src`) → imagen secundaria (`fallbackSrc`) → texto centrado con `toTitleCase` y degradado monocromático adaptable a tema claro/oscuro (`fallbackText`).
- **Controles de disuasión opt-in y dinámicos**: bloqueo individual de menú contextual, arrastre, selección y pulsación larga en móvil, además del preset `protected`.
- **Botón de descarga opcional (`downloadable`)** con precedencia explícita de `protected`.

```ts
import {
  CoImage,
  type CoImageDownloadEvent,
  type CoImageProtectionOptions,
  type ImageObjectFit,
  type ImageStage,
} from '@co-company/angular/components/image';
```

---

## Aviso de seguridad sobre protección de imágenes

> **Importante:** Las opciones `protected`, `blockContextMenu`, `blockDrag`, `blockSelection` y `blockLongPress` son **únicamente medidas disuasorias en la interfaz del navegador**. **No impiden** que un usuario descargue u obtenga la imagen mediante las herramientas de desarrollo (DevTools), la pestaña de red, la caché del navegador o capturas de pantalla.

---

## Regla de precedencia: `protected` + `downloadable`

- Por defecto (`protected = false`), la imagen se puede copiar y descargar libremente; la protección es **opt-in**.
- Si se combinan `[protected]="true"` y `[downloadable]="true"`, **`protected` prevalece**: el botón de descarga se oculta/deshabilita y se emite una advertencia vía `CO_LOGGER` para evitar contradicciones.
- Si deseas disuasión parcial junto con un botón de descarga controlado, activa únicamente las banderas granulares necesarias (por ejemplo `[blockContextMenu]="true" [blockDrag]="true" [downloadable]="true"`).

---

## `CoImage` (`co-image`)

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `src` | `string \| null \| undefined` | `null` | URL principal de la imagen. |
| `alt` | `string` (**obligatorio**) | — | Texto alternativo accesible (`input.required<string>()`). |
| `fallbackSrc` | `string \| null \| undefined` | `null` | URL secundaria si falla la imagen principal. |
| `fallbackText` | `string` | `''` | Texto centrado si fallan ambas imágenes (formateado con `toTitleCase`). |
| `aspectRatio` | `string` | `'16 / 9'` | Relación de aspecto reservada para evitar CLS. |
| `objectFit` | `ImageObjectFit` | `'cover'` | Ajuste CSS `object-fit`. |
| `width` | `string \| null` | `null` | Ancho CSS explícito (`100%` si es `null`). |
| `borderRadius` | `string` | `'var(--co-radius-md, 8px)'` | Radio de borde del marco. |
| `optimized` | `boolean` | `true` | Usa `NgOptimizedImage` automáticamente en URLs compatibles. |
| `priority` | `boolean` | `false` | Marca la imagen como LCP (`fetchpriority="high"`, carga eager). |
| `sizes` | `string \| undefined` | `undefined` | Atributo responsive `sizes` para `NgOptimizedImage`. |
| `ngSrcset` | `string \| undefined` | `undefined` | Descriptor `ngSrcset` (requiere `IMAGE_LOADER`). |
| `disableOptimizedSrcset` | `boolean` | `false` | Desactiva generación automática de `srcset`. |
| `placeholder` | `string \| boolean \| undefined` | `undefined` | Placeholder de `NgOptimizedImage`. |
| `loading` | `'lazy' \| 'eager' \| 'auto'` | `'lazy'` | Estrategia de carga (omitida en `NgOptimizedImage` cuando `priority` es `true`). |
| `decoding` | `'async' \| 'sync' \| 'auto'` | `'async'` | Estrategia de decodificación. |
| `timeoutMs` | `number \| null` | `null` | Tiempo máximo en ms antes de activar fallback. |
| `protected` | `boolean` | `false` | Preset opt-in que activa los 4 bloqueos y oculta `downloadable`. |
| `blockContextMenu` | `boolean` | `false` | Bloquea clic derecho (`contextmenu`). |
| `blockDrag` | `boolean` | `false` | Bloquea arrastre (`draggable="false"` y `dragstart`). |
| `blockSelection` | `boolean` | `false` | Desactiva selección (`user-select: none` y `selectstart`). |
| `blockLongPress` | `boolean` | `false` | Desactiva callout de pulsación larga en móvil (`-webkit-touch-callout: none` + escudo transparente). |
| `downloadable` | `boolean` | `false` | Muestra un botón flotante de descarga (suprimido si `protected` es `true`). |
| `downloadFilename` | `string` | `''` | Nombre sugerido del archivo descargado. |
| `downloadAriaLabel` | `string` | `'Download image'` | Etiqueta accesible del botón de descarga. |

### Outputs (`output()`)

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `stageChange` | `ImageStage` | Emite `'loading' \| 'primary' \| 'secondary' \| 'text'`. |
| `loadFailed` | `{ failedSrc: string; reason: string }` | Emite cuando una imagen falla o excede `timeoutMs`. |
| `downloadRequested` | `CoImageDownloadEvent` | Emite `{ src, filename }` cuando el usuario pulsa descargar. |

---

## Ejemplo de uso dinámico

```html
<co-image
  [src]="imageUrl()"
  alt="Fotografía editorial de producto"
  aspectRatio="16 / 9"
  objectFit="cover"
  [protected]="isProtected()"
  [blockContextMenu]="blockRightClick()"
  [downloadable]="allowDownload()"
  downloadFilename="producto-editorial.webp"
  (downloadRequested)="onDownload($event)"
/>
```
