> **Idioma:** [English](./image.md) | **Español** · [README del paquete](../../README.es.md)

# `CoImage` (`co-image`)

```ts
import {
  CoImage,
  CO_IMAGE_CONFIG,
  IMAGE_ASPECT_RATIOS,
  provideCoImage,
  type CoImageConfig,
  type CoImageDownloadEvent,
  type CoImageProtectionOptions,
  type ImageAspectRatio,
  type ImageObjectFit,
  type ImageStage,
} from '@co-company/angular/components/image';
```

## Descripción general

`CoImage` es un componente standalone de imagen accesible y libre de saltos de diseño (*zero-CLS*, con `aspect-ratio` reservado) que incluye:

- **Integración automática con `NgOptimizedImage`** (`ngSrc` + `fill`) para URLs compatibles (HTTP, HTTPS y rutas relativas), con respaldo transparente a `<img [src]>` nativo para URLs `data:` y `blob:` o cuando `optimized` es `false`.
- **Cascada progresiva de respaldo en tres niveles**: imagen principal (`src`) → imagen secundaria (`fallbackSrc`) → texto centrado con `toTitleCase` (`@co-company/utils`) sobre un degradado monocromático adaptable a tema claro/oscuro (`fallbackText`).
- **Estado de carga con skeleton** (`CoSkeleton`) y transición suave de opacidad (`180ms ease`) tras resolver `img.decode()`, evitando parpadeos y CLS.
- **Recuperación tras hidratación SSR y scroll diferido** mediante `afterRenderEffect`, `requestAnimationFrame` (para imágenes prioritarias, `eager` o `data:`) e `IntersectionObserver` (`rootMargin: '120px'`).
- **Controles disuasorios opt-in en el navegador** (`protected`, `blockContextMenu`, `blockDrag`, `blockSelection`, `blockLongPress`) y un **botón flotante opcional de descarga** (`downloadable`) con soporte CORS mediante `Blob`.

Úsalo en banners principales (*hero*), fotografía editorial, galerías de producto, miniaturas de tarjetas y vistas previas cargadas por usuarios donde la estabilidad del diseño, la resiliencia ante errores y la accesibilidad son críticas.

> **Aviso de seguridad:** Las opciones de protección del lado del cliente (`protected`, `blockContextMenu`, `blockDrag`, `blockSelection`, `blockLongPress`) actúan únicamente como medidas disuasorias en la interfaz del navegador. **No impiden** que una persona obtenga la imagen mediante DevTools, inspección de red, caché del navegador o capturas de pantalla.

> **Regla de precedencia (`protected` + `downloadable`):** Cuando `protected` es `true`, prevalece estrictamente sobre `downloadable`: el botón de descarga se oculta/deshabilita y se registra una advertencia vía `CO_LOGGER`. Para combinar disuasión parcial con descargas controladas, activa banderas granulares (`blockContextMenu`, `blockDrag`, etc.) junto con `downloadable`.

> **Nota sobre detección de cambios, SSR y modo zoneless:** `CoImage` es `standalone: true`, usa `ChangeDetectionStrategy.OnPush` y se basa exclusivamente en Signals (`input()`, `output()`, `signal()`, `computed()`, `viewChild()`, `afterRenderEffect()`). Las llamadas exclusivas del navegador (`decode()`, `IntersectionObserver`, `requestAnimationFrame`, `fetch`, descarga con `<a>`) están protegidas con `isPlatformBrowser(PLATFORM_ID)`, por lo que es seguro para SSR y aplicaciones Angular *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Descripción |
| --- | --- | --- |
| `CoImage` | Clase (`@Component`) | Componente standalone de imagen accesible y *zero-CLS* (`co-image`). |
| `CO_IMAGE_CONFIG` | `InjectionToken<CoImageConfig>` | Token global de configuración de fallbacks (re-exportado desde `@co-company/angular`). |
| `CoImageConfig` | Interfaz | Configuración global de fallbacks (`{ fallbackSrc?, fallbackText? }`). |
| `provideCoImage` | Función | Helper proveedor standalone: `provideCoImage(config: CoImageConfig): EnvironmentProviders`. |
| `IMAGE_ASPECT_RATIOS` | Tupla `const` | Presets estáticos soportados: `'1 / 1'`, `'4 / 3'`, `'3 / 2'`, `'16 / 9'`, `'21 / 9'`, `'3 / 4'`, `'2 / 3'`, `'9 / 16'`, `'auto'`. |
| `ImageAspectRatio` | Tipo | Unión literal derivada de `IMAGE_ASPECT_RATIOS`. |
| `ImageStage` | Tipo | Unión del ciclo de vida: `'loading' \| 'primary' \| 'secondary' \| 'text'`. |
| `ImageObjectFit` | Tipo | Unión CSS `object-fit`: `'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'`. |
| `CoImageProtectionOptions` | Interfaz | Objeto de configuración para banderas granulares de disuasión en navegador. |
| `CoImageDownloadEvent` | Interfaz | Carga útil emitida por `downloadRequested` (`{ src, filename }`). |

### Tipos e interfaces

#### `ImageStage`

```ts
export type ImageStage = 'loading' | 'primary' | 'secondary' | 'text';
```

| Valor | Significado |
| --- | --- |
| `'loading'` | Estado inicial mientras intenta cargar y decodificar la URL activa (se muestra `CoSkeleton`). |
| `'primary'` | La imagen principal (`src`) cargó y se decodificó correctamente. |
| `'secondary'` | La imagen principal falló o estaba vacía, y `fallbackSrc` cargó y se decodificó correctamente. |
| `'text'` | Tanto `src` como `fallbackSrc` estaban vacías o fallaron; se muestra el contenedor de texto alternativo (`role="img"`). |

#### `ImageObjectFit`

```ts
export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';
```

#### `CoImageProtectionOptions`

```ts
export interface CoImageProtectionOptions {
  readonly blockContextMenu?: boolean;
  readonly blockDrag?: boolean;
  readonly blockSelection?: boolean;
  readonly blockLongPress?: boolean;
}
```

| Propiedad | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `blockContextMenu` | `boolean` | `undefined` (`false`) | Bloquea el menú contextual de clic derecho (`contextmenu`). |
| `blockDrag` | `boolean` | `undefined` (`false`) | Aplica `draggable="false"` y cancela eventos `dragstart`. |
| `blockSelection` | `boolean` | `undefined` (`false`) | Aplica `user-select: none` y cancela eventos `selectstart`. |
| `blockLongPress` | `boolean` | `undefined` (`false`) | Aplica `-webkit-touch-callout: none`, `touch-action: manipulation` y renderiza un escudo transparente para disuadir la pulsación larga en móviles. |

#### `CoImageDownloadEvent`

```ts
export interface CoImageDownloadEvent {
  readonly src: string;
  readonly filename: string;
}
```

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `src` | `string` | URL activa (`primary` o `secondary`) que originó la descarga. |
| `filename` | `string` | Nombre de archivo resuelto (`downloadFilename` explícito, segmento final de la ruta si tiene extensión de 2 a 5 caracteres, o `alt` normalizado terminado en `.png`). |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-image` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `NgOptimizedImage`, `CoSkeleton`, `CoButton` |
| Display del host | `display: block;` |
| Interfaces de ciclo de vida | `OnDestroy` |

### Tokens DI y dependencias opcionales

| Token | Opcional | Propósito |
| --- | --- | --- |
| `CO_IMAGE_CONFIG` (`@co-company/angular`) | Sí | Provee valores globales de `fallbackSrc` y `fallbackText` cuando los inputs del componente se omiten (`undefined`). Cualquier input explícito (incluso `""` o `null`) tiene prioridad estricta. |
| `CO_LOGGER` (`@co-company/angular/services`) | Sí | Registra advertencias cuando `protected` y `downloadable` son ambos `true` y cuando falla la carga de una imagen. |
| `PLATFORM_ID` | No | Protege APIs exclusivas del navegador (`decode()`, `IntersectionObserver`, `requestAnimationFrame`, descargas). |
| `DOCUMENT` | No | Crea el elemento `<a>` temporal utilizado para disparar descargas. |
| `IMAGE_LOADER` (`@angular/common`) | Externo | Requerido por `NgOptimizedImage` únicamente cuando se especifica `ngSrcset`. |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `src` | `string \| null \| undefined` | `null` | URL principal de la imagen. Si está vacía o nula, salta directamente a `fallbackSrc` o `'text'`. |
| `alt` *(requerido)* | `string` | — | Texto alternativo accesible obligatorio (`input.required<string>()`). También se usa para derivar `fallbackText` y el nombre de descarga si se omiten. |
| `fallbackSrc` | `string \| null \| undefined` | `undefined` | URL secundaria local. Si se omite (`undefined`), hereda `CO_IMAGE_CONFIG.fallbackSrc`. Si se pasa explícitamente (incluso `""` o `null`), ignora el valor del provider. |
| `fallbackText` | `string \| null \| undefined` | `undefined` | Texto de respaldo local. Si se omite (`undefined`), hereda `CO_IMAGE_CONFIG.fallbackText`. Si se pasa explícitamente (incluso `""` o `null`), ignora el provider y usa `alt()` o `'Image unavailable'`, formateado con `toTitleCase()`. |
| `aspectRatio` | `ImageAspectRatio \| undefined` | `'auto'` (o `CO_IMAGE_CONFIG.aspectRatio`) | Preset estático de CSS `aspect-ratio` (`'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'`) aplicado en `.co-img-frame` para reservar espacio y evitar CLS. |
| `width` | `string \| null` | `null` | Ancho CSS explícito del marco (`'100%'` cuando es `null`). |
| `borderRadius` | `string` | `'var(--co-radius-md, 8px)'` | Radio de borde CSS del marco. |
| `objectFit` | `ImageObjectFit` | `'cover'` | Ajuste CSS `object-fit` del elemento `<img>`. |
| `objectPosition` | `string` | `'center'` | Posición CSS `object-position` del elemento `<img>`. |
| `loading` | `'lazy' \| 'eager' \| 'auto'` | `'lazy'` | Estrategia de carga. Se omite en `NgOptimizedImage` cuando `priority` es `true` (que fuerza carga `eager`). |
| `decoding` | `'async' \| 'sync' \| 'auto'` | `'async'` | Estrategia de decodificación enviada al elemento `<img>`. |
| `timeoutMs` | `number \| null` | `null` | Tiempo máximo opcional en milisegundos. Si es `> 0`, programa un temporizador que llama a `handleError('timeout')` si sigue en `'loading'`. |
| `optimized` | `boolean` | `true` | Activa `NgOptimizedImage` (`[ngSrc]` + `[fill]="true"`) automáticamente cuando la URL no está vacía ni inicia con `data:` o `blob:`. |
| `priority` | `boolean` | `false` | Marca la imagen como prioridad LCP (`[priority]="true"` en `NgOptimizedImage`, o `loading="eager"` + `fetchpriority="high"` en `<img>` nativo). |
| `sizes` | `string \| undefined` | `undefined` | Atributo responsive `sizes` reenviado a `NgOptimizedImage`. |
| `ngSrcset` | `string \| undefined` | `undefined` | Descriptor `ngSrcset` reenviado a `NgOptimizedImage` (requiere configurar `IMAGE_LOADER`). |
| `disableOptimizedSrcset` | `boolean` | `false` | Desactiva la generación automática de `srcset` en `NgOptimizedImage`. |
| `placeholder` | `string \| boolean \| undefined` | `undefined` | Placeholder opcional de `NgOptimizedImage` (`true` o URL de baja resolución). Se envía como `placeholder() ?? false`. |
| `protected` | `boolean` | `false` | Preset opt-in que activa los cuatro controles de disuasión y suprime `downloadable`. Añade `data-protected="true"` al marco. |
| `blockContextMenu` | `boolean` | `false` | Bloquea el menú contextual de clic derecho (`contextmenu`). |
| `blockDrag` | `boolean` | `false` | Bloquea el arrastre (`draggable="false"` y `dragstart`). |
| `blockSelection` | `boolean` | `false` | Desactiva la selección de texto/imagen (`user-select: none` y `selectstart`). |
| `blockLongPress` | `boolean` | `false` | Activa `-webkit-touch-callout: none`, `touch-action: manipulation` y un escudo transparente `.co-img-shield` (también bloquea `contextmenu` y `dragstart`). |
| `downloadable` | `boolean` | `false` | Muestra un botón circular flotante de descarga cuando la imagen está en etapa `'primary'` o `'secondary'` (suprimido si `protected` es `true`). |
| `downloadFilename` | `string` | `''` | Nombre sugerido explícito para el archivo descargado. |
| `downloadAriaLabel` | `string` | `'Download image'` | Etiqueta accesible del botón de descarga. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados en el host. |

### Outputs

| Output | Tipo de payload | Descripción |
| --- | --- | --- |
| `stageChange` | `ImageStage` | Emite cada transición de estado (`'loading'`, `'primary'`, `'secondary'`, `'text'`). |
| `loadFailed` | `{ readonly failedSrc: string; readonly reason: string }` | Emite cuando una URL falla. Motivos emitidos: `'error-event'`, `'decode-failed'`, `'timeout'`, `'already-failed'`. |
| `downloadRequested` | `CoImageDownloadEvent` | Emite `{ src, filename }` inmediatamente al invocar `triggerDownload()` (incluso en SSR antes de la descarga en navegador). |

### Signals y propiedades computadas públicas

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `stage` | `WritableSignal<ImageStage>` | Etapa actual de renderizado (`'loading' \| 'primary' \| 'secondary' \| 'text'`). |
| `resolvedFallbackSrc` | `Signal<string>` | URL secundaria efectiva: `fallbackSrc` local si fue definida (incluso `""` / `null`), o `CO_IMAGE_CONFIG.fallbackSrc` en caso contrario. |
| `activeSrc` | `Signal<string>` | URL activa sin espacios externos (`resolvedFallbackSrc` durante respaldo secundario; `src` en caso contrario). |
| `useOptimizedImage` | `Signal<boolean>` | `true` cuando `optimized()` es `true` y `activeSrc()` no está vacío ni usa `data:`/`blob:`. |
| `effectiveBlockContextMenu` | `Signal<boolean>` | `protected() \|\| blockContextMenu()`. |
| `effectiveBlockDrag` | `Signal<boolean>` | `protected() \|\| blockDrag()`. |
| `effectiveBlockSelection` | `Signal<boolean>` | `protected() \|\| blockSelection()`. |
| `effectiveBlockLongPress` | `Signal<boolean>` | `protected() \|\| blockLongPress()`. |
| `canDownload` | `Signal<boolean>` | `true` solo cuando `downloadable()` es `true`, `protected()` es `false`, `stage()` es `'primary'` o `'secondary'` y `activeSrc()` no está vacío. |
| `resolvedFallbackText` | `Signal<string>` | Texto de respaldo con `toTitleCase()` (`fallbackText` local si fue definido → si no `CO_IMAGE_CONFIG.fallbackText` → `alt` → `'Image unavailable'`). |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `triggerDownload` | `triggerDownload(event?: MouseEvent): Promise<void>` | Detiene propagación en `event`, emite `downloadRequested` y en navegador intenta `fetch` CORS → `Blob` object URL (o clic directo en `<a download>` si falla CORS o es `data:`/`blob:`). Revoca el object URL tras `1000ms`. |
| `handleLoad` | `handleLoad(event: Event): Promise<void>` | Espera `img.decode()` si está disponible, protege contra intentos obsoletos con un nonce interno, limpia temporizadores y pasa a `'primary'` o `'secondary'`. Llama a `handleError('decode-failed')` si falla la decodificación. |
| `handleError` | `handleError(reason: string): void` | Limpia temporizadores, emite `loadFailed`, registra advertencia en `CO_LOGGER`, cambia a `fallbackSrc` (si existe y difiere de `failedSrc`) o pasa a `'text'`. |
| `ngOnDestroy` | `ngOnDestroy(): void` | Limpia temporizadores, `requestAnimationFrame` y desconecta cualquier `IntersectionObserver` activo. |

### Slots de contenido proyectado (`ng-content`)

`CoImage` no define slots `ng-content`.

### Propiedades CSS personalizadas (`--co-*`)

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-img-height` | *(sin definir)* | `auto` | Altura explícita de `.co-img-frame` (usada por `CoMediaCard` en modos `horizontal` y `overlay` con `100%`). |
| `--co-img-border` | *(sin definir)* | `var(--co-border-subtle, #e2e8f0)` | Color del borde de `.co-img-frame` (usa `transparent` para ocultarlo en tarjetas compuestas). |
| `--co-img-download-bg` | `rgba(29, 29, 27, 0.72)` | `rgba(29, 29, 27, 0.72)` | Fondo del botón flotante de descarga (mapeado a `--co-btn-bg`). |
| `--co-img-download-hover-bg` | `rgba(29, 29, 27, 0.9)` | `rgba(29, 29, 27, 0.9)` | Fondo en hover del botón de descarga (mapeado a `--co-btn-hover-bg`). |
| `--co-img-download-color` | `#f6f6f6` | `#f6f6f6` | Color del ícono del botón de descarga (mapeado a `--co-btn-text`). |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#f1f5f9` / `#ffffff` | Color inicial del degradado de texto de respaldo. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f5f9` | Fondo de carga del marco y parada intermedia del degradado. |
| `--co-surface-layer-3` | `light-dark(#e2e2dd, #3a3a35)` | `#e2e8f0` | Color final del degradado de texto de respaldo. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#0f172a` | Color del texto de respaldo. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#475569` | Color base de primer plano del marco. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e8f0` | Borde por defecto cuando `--co-img-border` no está definido. |
| `--co-radius-md` | `6px` | `8px` | Valor por defecto de `borderRadius`. |
| `--co-space-2` / `--co-space-3` | `0.5rem` / `0.75rem` | `0.5rem` / `0.75rem` | Separación del botón de descarga y relleno del texto de respaldo. |
| `--co-font-size-sm` | `0.875rem` | `0.875rem` | Tamaño de fuente del texto de respaldo. |

### Errores lanzados

`CoImage` no lanza errores sincrónicos. Los fallos de ejecución (red, decodificación, timeout) se notifican mediante `loadFailed` y opcionalmente `CO_LOGGER.warn()`.

---

## Ejemplos

### 1. Inicio rápido — Banner principal con prioridad LCP

```ts
import { Component } from '@angular/core';
import { CoImage } from '@co-company/angular/components/image';

@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [CoImage],
  template: `
    <co-image
      src="https://cdn.example.com/banners/annual-report-2026.webp"
      alt="Portada del informe anual de sostenibilidad"
      aspectRatio="21 / 9"
      objectFit="cover"
      [priority]="true"
      sizes="(max-width: 768px) 100vw, 1200px"
      borderRadius="var(--co-radius-lg)"
    />
  `,
})
export class HeroBannerComponent {}
```

### 2. Respaldo progresivo, timeout y observabilidad de errores

```ts
import { Component, signal } from '@angular/core';
import { CoImage, type ImageStage } from '@co-company/angular/components/image';

@Component({
  selector: 'app-asset-preview',
  standalone: true,
  imports: [CoImage],
  template: `
    <co-image
      [src]="primaryUrl()"
      fallbackSrc="/assets/placeholders/editorial-fallback.webp"
      fallbackText="vista previa editorial no disponible"
      alt="Fotografía editorial del boletín de versión"
      aspectRatio="4 / 3"
      [timeoutMs]="4000"
      (stageChange)="stage.set($event)"
      (loadFailed)="onLoadFailed($event)"
    />
    <p>Etapa actual: {{ stage() }} · Último error: {{ lastErrorAt() ?? 'ninguno' }}</p>
  `,
})
export class AssetPreviewComponent {
  readonly primaryUrl = signal('https://cdn.example.com/missing-asset.webp');
  readonly stage = signal<ImageStage>('loading');
  readonly lastErrorAt = signal<string | null>(null);

  onLoadFailed(event: { readonly failedSrc: string; readonly reason: string }): void {
    // Usar siempre TC39 Temporal en lugar de Date heredado
    this.lastErrorAt.set(Temporal.Now.instant().toString());
    console.warn('Respaldo de CoImage activado', event.failedSrc, event.reason);
  }
}
```

### 3. Disuasión parcial combinada con descarga controlada

Como `protected="true"` suprime `downloadable`, combina las banderas granulares `block*` cuando necesites disuasión de clic derecho/arrastre junto con una acción explícita de descarga:

```ts
import { Component, signal } from '@angular/core';
import {
  CoImage,
  type CoImageDownloadEvent,
} from '@co-company/angular/components/image';

@Component({
  selector: 'app-gallery-item',
  standalone: true,
  imports: [CoImage],
  template: `
    <co-image
      src="https://cdn.example.com/gallery/studio-portrait.webp"
      alt="Retrato de estudio de maqueta arquitectónica"
      aspectRatio="3 / 4"
      objectFit="cover"
      objectPosition="top center"
      [blockContextMenu]="true"
      [blockDrag]="true"
      [downloadable]="allowDownload()"
      downloadFilename="retrato-estudio-2026.webp"
      downloadAriaLabel="Descargar retrato de estudio"
      (downloadRequested)="recordDownload($event)"
    />
  `,
})
export class GalleryItemComponent {
  readonly allowDownload = signal(true);

  recordDownload(event: CoImageDownloadEvent): void {
    const timestamp = Temporal.Now.instant().toString();
    console.info('Descarga solicitada:', event.filename, 'desde', event.src, 'en', timestamp);
  }
}
```

### 4. URLs `data:` en línea y tema personalizado con `[color]`

Al recibir una URL `data:` o `blob:`, `CoImage` cambia automáticamente de `NgOptimizedImage` a `<img [src]>` nativo:

```ts
import { Component, input } from '@angular/core';
import { CoImage } from '@co-company/angular/components/image';

@Component({
  selector: 'app-signature-preview',
  standalone: true,
  imports: [CoImage],
  styles: [`
    .custom-frame {
      --co-img-border: color-mix(in srgb, var(--co-accent) 40%, transparent);
      --co-img-download-bg: color-mix(in srgb, var(--co-accent) 88%, #000000);
      --co-img-download-hover-bg: var(--co-accent);
      --co-img-download-color: #ffffff;
    }
  `],
  template: `
    <co-image
      class="custom-frame"
      color="#0d9488"
      [src]="dataUrl()"
      alt="Vista previa de firma cargada"
      aspectRatio="3 / 1"
      width="320px"
      objectFit="contain"
      [protected]="true"
    />
  `,
})
export class SignaturePreviewComponent {
  readonly dataUrl = input.required<string>();
}
```


### Provider global de fallbacks (`provideCoAngular` / `provideCoImage`) y presets estáticos `IMAGE_ASPECT_RATIOS`

Configura `fallbackSrc` y `fallbackText` una sola vez en el arranque; cualquier `<co-image>` que reciba `[fallbackSrc]` o `[fallbackText]` explícitamente (incluso `""` o `null`) ignora los valores del provider:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
// O standalone: import { provideCoImage } from '@co-company/angular/components/image';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      image: {
        fallbackSrc: 'https://cdn.example.com/global-fallback.webp',
        fallbackText: 'imagen no disponible',
      },
    }),
  ],
};
```

```html
<!-- Hereda fallbackSrc y fallbackText globales desde CO_IMAGE_CONFIG -->
<co-image [src]="heroUrl()" alt="Banner principal" aspectRatio="16 / 9" />

<!-- Ignora el provider y usa sus propios valores -->
<co-image
  [src]="avatarUrl()"
  [fallbackSrc]="customBackupUrl()"
  fallbackText="Avatar alternativo"
  alt="Perfil de usuario"
  aspectRatio="1 / 1"
/>

<!-- Desactiva explícitamente el fallbackSrc global (pasa directo a alt) -->
<co-image [src]="brokenUrl()" [fallbackSrc]="null" [fallbackText]="''" alt="Vista previa" aspectRatio="4 / 3" />
```
