# `@co-company/angular`

> **Language:** **English** | [Español](./README.es.md)

Modular standalone **Angular** library (Angular Package Format — partial compilation mode) providing UI components, **Temporal-native** Angular Material forms, smart VOD/LIVE/LIVE-DVR Audio & Video players, runtime CSS/SCSS theming, services, pipes, directives, guards, and HTTP interceptors for **C. O. Company**.

- **Build & test runtime:** `Node.js >= 26.0.0`.
- **Angular compatibility:** Angular `>= 20.0.0 < 23.0.0` (Angular Material + CDK + Standalone + Signals).
- **100% TC39 Temporal API (zero `Date`):** Includes `TemporalDateAdapter` (`DateAdapter<Temporal.PlainDateTime>`) and `provideTemporalDateAdapter()` replacing `NativeDateAdapter` for `MatDatepicker`, `MatDateRangePicker`, and `MatTimepicker`.
- **14 tree-shakeable APF secondary entry points:** consumers import only the exact features they use.
- **Runtime CSS Custom Properties + SCSS theming helpers + HMR Showcase** (`packages/angular/showcase`).

---

## Installation

```bash
npm install @co-company/angular @co-company/utils
```

Optional protocol peer dependencies (only install if your app uses HLS.js or Shaka Player):

```bash
npm install hls.js        # optional — for createHlsJsAdapter()
npm install shaka-player  # optional — for createShakaAdapter()
```

### Browser Temporal Policy (Zero `Date`)

`@co-company/angular` uses TC39 `Temporal` natively and never falls back to legacy `Date`.
- Native browser support: **Chrome/Edge 144+**, **Firefox 139+**, **Safari 27.3+**.
- If your consuming Angular application must support older Safari versions, load a standard Temporal polyfill in `main.ts` before `bootstrapApplication(...)`:

```ts
if (!('Temporal' in globalThis)) {
  await import('temporal-polyfill/global');
}
```

---

## Secondary Entry Points (Individual Imports)

| Entry Point | Exports |
| --- | --- |
| `@co-company/angular` | `provideCoAngular`, DI tokens (`CO_THEME_CONFIG`, `CO_SEO_CONFIG`, `CO_CLIPBOARD_NOTIFIER`, `CO_TABLE_PREFERENCES`), shared types |
| `@co-company/angular/components/audio` | `CoAudioPlayerComponent` (smart VOD / LIVE / LIVE-DVR audio player) |
| `@co-company/angular/components/video` | `CoVideoPlayerComponent` (smart VOD / LIVE / LIVE-DVR video player) |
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
| `@co-company/angular/styles/tokens.css` | Runtime CSS Custom Properties (`--co-*`, `--co-player-*`, `[data-theme="dark"]`) |
| `@co-company/angular/styles/_theming.scss` | SCSS mixins (`@include co.theme(...)`, `@include co.adaptive-theme(...)`, `@include co.dark-theme(...)`) |

---

## Quick Usage

### 1. Bootstrap with `TemporalDateAdapter` & Theming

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

### 2. Smart Audio & Video Players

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

### 3. Live Development & HMR Showcase

```bash
# Terminal 1 — library watch mode (optional when testing compiled dist)
npm run watch

# Terminal 2 — HMR development showcase
cd showcase && npm start
```

---

## Documentation

- [Theming, HMR & Smart Media Player Architecture](./docs/THEMING_AND_MEDIA_ARCHITECTURE.md) ([Español](./docs/THEMING_AND_MEDIA_ARCHITECTURE.es.md))

---

## Scripts

```bash
npm run typecheck
npm run build
npm run watch
npm test
npm run prepublishOnly
```
