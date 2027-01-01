> **Language:** **English** | [Español](./image.es.md) · [Package README](../../README.md)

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

## Overview

`CoImage` is an accessible, zero-CLS (`aspect-ratio` reserved) standalone image component with:

- **Automatic `NgOptimizedImage` integration** (`ngSrc` + `fill`) for compatible URLs (HTTP, HTTPS, and relative paths), with seamless fallback to native `<img [src]>` for `data:` and `blob:` URLs or when `optimized` is set to `false`.
- **Three-tier progressive fallback cascade**: primary image (`src`) → secondary fallback image (`fallbackSrc`) → centered title-cased fallback text (`fallbackText`, formatted with `toTitleCase` from `@co-company/utils`) over a light/dark-aware monochrome gradient.
- **Skeleton loading state** via `CoSkeleton` and smooth opacity fade-in (`180ms ease`) after `img.decode()` resolves, preventing layout shifts and flicker.
- **Hydration & lazy-scroll recovery** using `afterRenderEffect`, `requestAnimationFrame` (for priority/eager/`data:` images), and `IntersectionObserver` (`rootMargin: '120px'`) so images that already loaded during SSR hydration or off-screen scrolling settle cleanly.
- **Opt-in browser deterrence controls** (`protected`, `blockContextMenu`, `blockDrag`, `blockSelection`, `blockLongPress`) and an **optional floating download button** (`downloadable`) with CORS blob download support.

Use `CoImage` for hero banners, editorial photography, product galleries, card thumbnails, and user-uploaded previews where aspect-ratio stability, fallback reliability, and accessibility matter.

> **Security notice:** Client-side protection options (`protected`, `blockContextMenu`, `blockDrag`, `blockSelection`, `blockLongPress`) act purely as UI deterrence in the browser. They do **not** prevent a user from obtaining the image via DevTools, network inspection, browser cache, or screenshots.

> **Precedence rule (`protected` + `downloadable`):** When `protected` is `true`, it takes strict precedence over `downloadable` — the download button is hidden/disabled and a warning is logged via `CO_LOGGER`. To combine partial deterrence with controlled downloads, enable individual `block*` flags (for example `blockContextMenu` + `blockDrag`) alongside `downloadable`.

> **Change detection, SSR & zoneless note:** `CoImage` is `standalone: true` with `ChangeDetectionStrategy.OnPush` and Signal APIs (`input()`, `output()`, `signal()`, `computed()`, `viewChild()`, `afterRenderEffect()`). Browser-only DOM calls (`decode()`, `IntersectionObserver`, `requestAnimationFrame`, `fetch`, anchor click) are guarded by `isPlatformBrowser(PLATFORM_ID)`, making it safe for SSR and zoneless Angular applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Description |
| --- | --- | --- |
| `CoImage` | Class (`@Component`) | Accessible, zero-CLS standalone image component (`co-image`). |
| `CO_IMAGE_CONFIG` | `InjectionToken<CoImageConfig>` | Global fallback configuration token (re-exported from `@co-company/angular`). |
| `CoImageConfig` | Interface | Shape of global image fallback defaults (`{ fallbackSrc?, fallbackText? }`). |
| `provideCoImage` | Function | Standalone provider helper: `provideCoImage(config: CoImageConfig): EnvironmentProviders`. |
| `IMAGE_ASPECT_RATIOS` | `const` tuple | Static supported aspect ratio presets: `'1 / 1'`, `'4 / 3'`, `'3 / 2'`, `'16 / 9'`, `'21 / 9'`, `'3 / 4'`, `'2 / 3'`, `'9 / 16'`, `'auto'`. |
| `ImageAspectRatio` | Type | Literal union derived from `IMAGE_ASPECT_RATIOS`. |
| `ImageStage` | Type | Lifecycle stage union: `'loading' \| 'primary' \| 'secondary' \| 'text'`. |
| `ImageObjectFit` | Type | CSS `object-fit` union: `'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'`. |
| `CoImageProtectionOptions` | Interface | Configuration object for granular client-side deterrence flags. |
| `CoImageDownloadEvent` | Interface | Payload emitted by `downloadRequested` (`{ src, filename }`). |

### Types & Interfaces

#### `ImageStage`

```ts
export type ImageStage = 'loading' | 'primary' | 'secondary' | 'text';
```

| Value | Meaning |
| --- | --- |
| `'loading'` | Initial state while attempting to load and decode the active image URL (`CoSkeleton` is visible). |
| `'primary'` | Primary `src` image loaded and decoded successfully. |
| `'secondary'` | Primary failed or was empty, and `fallbackSrc` loaded and decoded successfully. |
| `'text'` | Both `src` and `fallbackSrc` were empty or failed; fallback text container (`role="img"`) is displayed. |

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

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `blockContextMenu` | `boolean` | `undefined` (`false`) | Blocks the browser right-click context menu (`contextmenu`). |
| `blockDrag` | `boolean` | `undefined` (`false`) | Sets `draggable="false"` and cancels `dragstart` events. |
| `blockSelection` | `boolean` | `undefined` (`false`) | Applies `user-select: none` and cancels `selectstart` events. |
| `blockLongPress` | `boolean` | `undefined` (`false`) | Applies `-webkit-touch-callout: none`, `touch-action: manipulation`, and renders a transparent overlay shield to deter mobile long-press saving. |

#### `CoImageDownloadEvent`

```ts
export interface CoImageDownloadEvent {
  readonly src: string;
  readonly filename: string;
}
```

| Property | Type | Description |
| --- | --- | --- |
| `src` | `string` | Active image URL (`primary` or `secondary`) that triggered the download. |
| `filename` | `string` | Resolved download filename (explicit `downloadFilename`, URL path segment with 2–5 char extension, or slugified `alt` ending in `.png`). |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-image` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `NgOptimizedImage`, `CoSkeleton`, `CoButton` |
| Host Display | `display: block;` |
| Lifecycle Interfaces | `OnDestroy` |

### DI Tokens & Optional Dependencies

| Token | Optional | Purpose |
| --- | --- | --- |
| `CO_IMAGE_CONFIG` (`@co-company/angular`) | Yes | Provides global `fallbackSrc` and `fallbackText` defaults when the corresponding component inputs are omitted (`undefined`). Explicit local inputs (even `""` or `null`) take strict precedence. |
| `CO_LOGGER` (`@co-company/angular/services`) | Yes | Logs warnings when `protected` and `downloadable` are both `true`, and when image loading fails. |
| `PLATFORM_ID` | No | Guards browser-only APIs (`decode()`, `IntersectionObserver`, `requestAnimationFrame`, downloads). |
| `DOCUMENT` | No | Creates the temporary `<a>` element used to trigger file downloads. |
| `IMAGE_LOADER` (`@angular/common`) | External | Required by Angular's `NgOptimizedImage` only when providing `ngSrcset`. |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string \| null \| undefined` | `null` | Primary image URL. Trimmed internally; empty/null skips directly to `fallbackSrc` or `'text'`. |
| `alt` *(required)* | `string` | — | Mandatory accessible alternative text (`input.required<string>()`). Also used to derive `fallbackText` and download filename when omitted. |
| `fallbackSrc` | `string \| null \| undefined` | `undefined` | Local secondary image URL. When omitted (`undefined`), inherits `CO_IMAGE_CONFIG.fallbackSrc`. When explicitly passed (even `""` or `null`), ignores the provider default. |
| `fallbackText` | `string \| null \| undefined` | `undefined` | Local fallback text. When omitted (`undefined`), inherits `CO_IMAGE_CONFIG.fallbackText`. When explicitly passed (even `""` or `null`), ignores the provider default and falls back to `alt()` then `'Image unavailable'`, formatted with `toTitleCase()`. |
| `aspectRatio` | `ImageAspectRatio \| undefined` | `'auto'` (or `CO_IMAGE_CONFIG.aspectRatio`) | Static CSS `aspect-ratio` preset (`'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'`) applied to `.co-img-frame` to reserve space and prevent CLS. |
| `width` | `string \| null` | `null` | Explicit CSS width of the frame (`'100%'` when `null`). |
| `borderRadius` | `string` | `'var(--co-radius-md, 8px)'` | CSS `border-radius` applied to the frame. |
| `objectFit` | `ImageObjectFit` | `'cover'` | CSS `object-fit` applied to the `<img>` element. |
| `objectPosition` | `string` | `'center'` | CSS `object-position` applied to the `<img>` element. |
| `loading` | `'lazy' \| 'eager' \| 'auto'` | `'lazy'` | Loading strategy. Omitted on `NgOptimizedImage` when `priority` is `true` (which enforces eager loading). |
| `decoding` | `'async' \| 'sync' \| 'auto'` | `'async'` | Image decoding hint forwarded to the `<img>` element. |
| `timeoutMs` | `number \| null` | `null` | Optional load timeout in milliseconds. Values `> 0` arm a timer that invokes `handleError('timeout')` if still `'loading'`. |
| `optimized` | `boolean` | `true` | Automatically uses `NgOptimizedImage` (`[ngSrc]` + `[fill]="true"`) when the active URL is non-empty and does not start with `data:` or `blob:`. |
| `priority` | `boolean` | `false` | Marks the image as LCP priority (`[priority]="true"` on `NgOptimizedImage`, or `loading="eager"` + `fetchpriority="high"` on native `<img>`). |
| `sizes` | `string \| undefined` | `undefined` | Responsive `sizes` attribute forwarded to `NgOptimizedImage`. |
| `ngSrcset` | `string \| undefined` | `undefined` | Responsive `ngSrcset` descriptor forwarded to `NgOptimizedImage` (requires a configured `IMAGE_LOADER`). |
| `disableOptimizedSrcset` | `boolean` | `false` | Disables automatic `srcset` generation on `NgOptimizedImage`. |
| `placeholder` | `string \| boolean \| undefined` | `undefined` | Optional `NgOptimizedImage` placeholder (`true` or low-res URL). Forwarded as `placeholder() ?? false`. |
| `protected` | `boolean` | `false` | Opt-in preset enabling all four browser deterrence controls and suppressing `downloadable`. Sets `data-protected="true"` on the frame. |
| `blockContextMenu` | `boolean` | `false` | Blocks right-click context menu (`contextmenu`). |
| `blockDrag` | `boolean` | `false` | Blocks drag-and-drop saving (`draggable="false"` and `dragstart`). |
| `blockSelection` | `boolean` | `false` | Disables text/image selection (`user-select: none` and `selectstart`). |
| `blockLongPress` | `boolean` | `false` | Enables `-webkit-touch-callout: none`, `touch-action: manipulation`, and a transparent `.co-img-shield` overlay (also blocks `contextmenu` and `dragstart` on the frame/shield). |
| `downloadable` | `boolean` | `false` | Shows a floating circular download button once the image is in `'primary'` or `'secondary'` stage (suppressed if `protected` is `true`). |
| `downloadFilename` | `string` | `''` | Optional explicit filename for downloaded files. |
| `downloadAriaLabel` | `string` | `'Download image'` | Accessible label for the floating download button. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens on the host. |

### Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `stageChange` | `ImageStage` | Emits every stage transition (`'loading'`, `'primary'`, `'secondary'`, `'text'`). |
| `loadFailed` | `{ readonly failedSrc: string; readonly reason: string }` | Emits when an image URL fails. Observed reasons: `'error-event'`, `'decode-failed'`, `'timeout'`, `'already-failed'`. |
| `downloadRequested` | `CoImageDownloadEvent` | Emits `{ src, filename }` immediately when `triggerDownload()` runs (even during SSR before browser download execution). |

### Public Signals & Computed Properties

| Property | Type | Description |
| --- | --- | --- |
| `stage` | `WritableSignal<ImageStage>` | Current rendering stage (`'loading' \| 'primary' \| 'secondary' \| 'text'`). |
| `resolvedFallbackSrc` | `Signal<string>` | Effective secondary fallback URL: trimmed local `fallbackSrc` when defined (even `""` / `null`), otherwise `CO_IMAGE_CONFIG.fallbackSrc`. |
| `activeSrc` | `Signal<string>` | Trimmed active URL (`resolvedFallbackSrc` when using secondary fallback, otherwise `src`). |
| `useOptimizedImage` | `Signal<boolean>` | `true` when `optimized()` is `true` and `activeSrc()` is neither empty, `data:`, nor `blob:`. |
| `effectiveBlockContextMenu` | `Signal<boolean>` | `protected() \|\| blockContextMenu()`. |
| `effectiveBlockDrag` | `Signal<boolean>` | `protected() \|\| blockDrag()`. |
| `effectiveBlockSelection` | `Signal<boolean>` | `protected() \|\| blockSelection()`. |
| `effectiveBlockLongPress` | `Signal<boolean>` | `protected() \|\| blockLongPress()`. |
| `canDownload` | `Signal<boolean>` | `true` only when `downloadable()` is `true`, `protected()` is `false`, `stage()` is `'primary'` or `'secondary'`, and `activeSrc()` is non-empty. |
| `resolvedFallbackText` | `Signal<string>` | Title-cased fallback text (local `fallbackText` when defined → else `CO_IMAGE_CONFIG.fallbackText` → `alt` → `'Image unavailable'`). |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `triggerDownload` | `triggerDownload(event?: MouseEvent): Promise<void>` | Stops propagation on `event`, emits `downloadRequested`, and in the browser attempts a CORS `fetch` → `Blob` object URL download (falling back to a direct `<a download>` click if CORS fails or the URL is `data:`/`blob:`). Revokes object URLs after `1000ms`. |
| `handleLoad` | `handleLoad(event: Event): Promise<void>` | Awaits `img.decode()` when available, guards against stale attempts via an internal nonce, clears any timeout timer, and transitions to `'primary'` or `'secondary'`. Calls `handleError('decode-failed')` if decoding rejects. |
| `handleError` | `handleError(reason: string): void` | Clears timers, emits `loadFailed`, logs a warning via `CO_LOGGER`, advances to `fallbackSrc` (if configured and distinct from `failedSrc`), or transitions to `'text'`. |
| `ngOnDestroy` | `ngOnDestroy(): void` | Clears pending timeout timers, animation frames, and disconnects any active `IntersectionObserver`. |

### Projected Content Slots (`ng-content`)

`CoImage` defines no `ng-content` slots.

### CSS Custom Properties (`--co-*`)

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-img-height` | *(unset)* | `auto` | Explicit height for `.co-img-frame` (used by `CoMediaCard` in `horizontal` and `overlay` modes to set `100%`). |
| `--co-img-border` | *(unset)* | `var(--co-border-subtle, #e2e8f0)` | Border color of `.co-img-frame` (pass `transparent` to remove border inside composite cards). |
| `--co-img-download-bg` | `rgba(29, 29, 27, 0.72)` | `rgba(29, 29, 27, 0.72)` | Background of the floating download button (mapped to `--co-btn-bg`). |
| `--co-img-download-hover-bg` | `rgba(29, 29, 27, 0.9)` | `rgba(29, 29, 27, 0.9)` | Hover background of the floating download button (mapped to `--co-btn-hover-bg`). |
| `--co-img-download-color` | `#f6f6f6` | `#f6f6f6` | Icon color of the floating download button (mapped to `--co-btn-text`). |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#f1f5f9` / `#ffffff` | Start color of the fallback text gradient. |
| `--co-surface-layer-2` | `light-dark(#ecece9, #2f2f2b)` | `#f1f5f9` | Frame loading background and mid gradient stop. |
| `--co-surface-layer-3` | `light-dark(#e2e2dd, #3a3a35)` | `#e2e8f0` | End color of the fallback text gradient. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#0f172a` | Fallback text color. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#475569` | Base frame foreground color. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e8f0` | Default border fallback when `--co-img-border` is unset. |
| `--co-radius-md` | `6px` | `8px` | Default value of `borderRadius`. |
| `--co-space-2` / `--co-space-3` | `0.5rem` / `0.75rem` | `0.5rem` / `0.75rem` | Download button offset and fallback text padding. |
| `--co-font-size-sm` | `0.875rem` | `0.875rem` | Font size of the fallback text. |

### Thrown Errors

`CoImage` does not throw synchronous errors. Runtime failures (network errors, decode rejections, timeouts) are reported via `loadFailed` and optional `CO_LOGGER.warn()`.

---

## Examples

### 1. Quick Start — Hero Banner with LCP Priority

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
      alt="Annual sustainability report cover photo"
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

### 2. Progressive Fallback, Timeout & Error Observability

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
      fallbackText="editorial preview unavailable"
      alt="Editorial photography for release bulletin"
      aspectRatio="4 / 3"
      [timeoutMs]="4000"
      (stageChange)="stage.set($event)"
      (loadFailed)="onLoadFailed($event)"
    />
    <p>Current stage: {{ stage() }} · Last error at: {{ lastErrorAt() ?? 'none' }}</p>
  `,
})
export class AssetPreviewComponent {
  readonly primaryUrl = signal('https://cdn.example.com/missing-asset.webp');
  readonly stage = signal<ImageStage>('loading');
  readonly lastErrorAt = signal<string | null>(null);

  onLoadFailed(event: { readonly failedSrc: string; readonly reason: string }): void {
    // Use TC39 Temporal instead of legacy Date
    this.lastErrorAt.set(Temporal.Now.instant().toString());
    console.warn('CoImage fallback triggered', event.failedSrc, event.reason);
  }
}
```

### 3. Partial Deterrence Combined with Controlled Download

Because `protected="true"` suppresses `downloadable`, combine individual `block*` flags when you want right-click/drag deterrence alongside an explicit download action:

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
      alt="Studio portrait of architectural model"
      aspectRatio="3 / 4"
      objectFit="cover"
      objectPosition="top center"
      [blockContextMenu]="true"
      [blockDrag]="true"
      [downloadable]="allowDownload()"
      downloadFilename="studio-portrait-2026.webp"
      downloadAriaLabel="Download studio portrait"
      (downloadRequested)="recordDownload($event)"
    />
  `,
})
export class GalleryItemComponent {
  readonly allowDownload = signal(true);

  recordDownload(event: CoImageDownloadEvent): void {
    const timestamp = Temporal.Now.instant().toString();
    console.info('Download requested:', event.filename, 'from', event.src, 'at', timestamp);
  }
}
```

### 4. Inline `data:` URLs & Custom `[color]` / Dark Theme Styling

When a `data:` or `blob:` URL is passed, `CoImage` automatically switches from `NgOptimizedImage` to native `<img [src]>`:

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
      alt="Uploaded signature preview"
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


### Global Fallback Provider (`provideCoAngular` / `provideCoImage`) & Static `IMAGE_ASPECT_RATIOS`

Configure `fallbackSrc` and `fallbackText` once at bootstrap; any component that passes `[fallbackSrc]` or `[fallbackText]` explicitly (even `""` or `null`) overrides and ignores the provider default:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
// Or standalone: import { provideCoImage } from '@co-company/angular/components/image';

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
<!-- Inherits global fallbackSrc and fallbackText from CO_IMAGE_CONFIG -->
<co-image [src]="heroUrl()" alt="Hero banner" aspectRatio="16 / 9" />

<!-- Overrides provider fallbackSrc & fallbackText -->
<co-image
  [src]="avatarUrl()"
  [fallbackSrc]="customBackupUrl()"
  fallbackText="Avatar alternativo"
  alt="Perfil de usuario"
  aspectRatio="1 / 1"
/>

<!-- Explicitly disables provider fallbackSrc (falls back straight to alt) -->
<co-image [src]="brokenUrl()" [fallbackSrc]="null" [fallbackText]="''" alt="Vista previa" aspectRatio="4 / 3" />
```
