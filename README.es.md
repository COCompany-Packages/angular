# `@co-company/angular`

> **Idioma:** [English](./README.md) | **Español**

Librería modular **Angular** standalone (Angular Package Format — modo de compilación parcial) con componentes visuales, formularios Angular Material **nativos en Temporal API**, reproductores inteligentes de Audio y Vídeo (VOD / LIVE / LIVE-DVR), sistema de theming CSS/SCSS en tiempo real, servicios, pipes, directivas, guards e interceptors para **C. O. Company**.

- **Entorno de compilación y pruebas:** `Node.js >= 26.0.0`.
- **Compatibilidad Angular:** Angular `>= 20.0.0 < 23.0.0` (Angular Material + CDK + Standalone + Signals).
- **100 % TC39 Temporal API (cero `Date`):** incluye `TemporalDateAdapter` (`DateAdapter<Temporal.PlainDateTime>`) y `provideTemporalDateAdapter()`, reemplazando `NativeDateAdapter` en `MatDatepicker`, `MatDateRangePicker` y `MatTimepicker`.
- **14 puntos de entrada secundarios APF (tree-shakeables):** las aplicaciones importan únicamente lo que necesitan.
- **CSS Custom Properties en tiempo de ejecución + mixins SCSS + aplicación Showcase con HMR** (`packages/angular/showcase`).

---

## Instalación

```bash
npm install @co-company/angular @co-company/utils
```

Peer dependencies opcionales de protocolos multimedia (instálalas solo si usas HLS.js o Shaka Player):

```bash
npm install hls.js        # opcional — para createHlsJsAdapter()
npm install shaka-player  # opcional — para createShakaAdapter()
```

### Política de Temporal en navegadores (Cero `Date`)

`@co-company/angular` utiliza TC39 `Temporal` de forma nativa y nunca utiliza `Date` como respaldo.
- Soporte nativo en navegadores: **Chrome/Edge 144+**, **Firefox 139+**, **Safari 27.3+**.
- Si una aplicación consumidora requiere soporte para versiones anteriores de Safari, carga un polyfill estándar de Temporal en `main.ts` antes de `bootstrapApplication(...)`:

```ts
if (!('Temporal' in globalThis)) {
  await import('temporal-polyfill/global');
}
```

---

## Puntos de entrada secundarios (Imports individuales)

| Punto de entrada | Exportaciones |
| --- | --- |
| `@co-company/angular` | `provideCoAngular`, DI tokens (`CO_THEME_CONFIG`, `CO_SEO_CONFIG`, `CO_CLIPBOARD_NOTIFIER`, `CO_TABLE_PREFERENCES`), tipos compartidos |
| `@co-company/angular/components/audio` | `CoAudioPlayerComponent` (reproductor inteligente VOD / LIVE / LIVE-DVR) |
| `@co-company/angular/components/video` | `CoVideoPlayerComponent` (reproductor inteligente VOD / LIVE / LIVE-DVR) |
| `@co-company/angular/media` | `MediaPlaybackCore`, `detectPlaybackModeAndCapabilities`, `NativeHtml5Adapter`, `WebRtcWhepAdapter`, `createHlsJsAdapter`, `createShakaAdapter`, `PlaybackMode`, `PlaybackState`, `PlaybackCapabilities` |
| `@co-company/angular/forms` | `TemporalDateAdapter`, `provideTemporalDateAdapter`, `TEMPORAL_DATE_FORMATS`, `CoDatePicker`, `CoInput`, `CoSelect`, `CoToggle`, `CoCheckbox`, `CoInputChips`, `createControlErrorSignal` |
| `@co-company/angular/components/ui` | `CoIcon`, `CoBadge`, `CoCard`, `CoHeaderPage`, `CoStatePanel`, `CoLoadingScreen`, `CoThemeToggle`, `CoBrandBadge`, `CoAppShell`, `CoUploadFile` |
| `@co-company/angular/components/table` | `CoTable`, `CoButtonTable`, `CoToggleTable`, `CoConditionalTableCell`, `CoParallelCell`, `CoFilterTable`, `CoModalFilter` |
| `@co-company/angular/components/modals` | `CoConfirmModal`, `CoConfirmDialogService`, `CoUploadFileModal`, `CoDocumentViewerModal`, `CoDocumentViewerService` |
| `@co-company/angular/components/toast` | `CoSimpleToast`, `CoDetailedToast`, `CoToastService` |
| `@co-company/angular/services` | `CoThemeService`, `CoClipboardService`, `CoSeoService`, `createRuntimeConfig` |
| `@co-company/angular/pipes` | `CoBytesPipe`, `CoDurationPipe`, `CoDateTimePipe` |
| `@co-company/angular/directives` | `CoCardHeader`, `CoCardFooter` |
| `@co-company/angular/guards` | `createAuthGuard`, `createGuestGuard`, `createRoleGuard` |
| `@co-company/angular/interceptors` | `extractHttpErrorMessage`, `createApiHeadersInterceptor`, `createUnauthorizedInterceptor` |
| `@co-company/angular/styles/tokens.css` | CSS Custom Properties en tiempo de ejecución (`--co-*`, `--co-player-*`, `[data-theme="dark"]`) |
| `@co-company/angular/styles/_theming.scss` | Mixins SCSS (`@include co.theme(...)`, `@include co.adaptive-theme(...)`, `@include co.dark-theme(...)`) |

---

## Inicio rápido

### 1. Bootstrap con `TemporalDateAdapter` y Theming

```ts
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';

export const appConfig = {
  providers: [
    provideCoAngular({ theme: { defaultPreference: 'system' } }),
    provideTemporalDateAdapter(),
  ],
};
```

### 2. Reproductores inteligentes de Audio y Vídeo

```ts
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import { createHlsJsAdapter } from '@co-company/angular/media';
```

```html
<co-video-player
  [source]="{ src: 'https://live.example.com/channel/index.m3u8', protocol: 'hls', isLive: true }"
  mode="auto"
  [adapters]="[hlsAdapter]"
  title="Main Stage Broadcast"
/>
```

### 3. Desarrollo en caliente (HMR) con Showcase

```bash
# Terminal 1 — compilación en modo watch (opcional al probar dist compilado)
npm run watch

# Terminal 2 — aplicación showcase con HMR
cd showcase && npm start
```

---

## Documentación

- [Arquitectura de Theming, HMR y Reproductores Multimedia](./docs/THEMING_AND_MEDIA_ARCHITECTURE.es.md) ([English](./docs/THEMING_AND_MEDIA_ARCHITECTURE.md))

---

## Comandos

```bash
npm run typecheck
npm run build
npm run watch
npm test
npm run prepublishOnly
```
