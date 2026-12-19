# Theming, Real-Time HMR & Smart Media Player Architecture — `@co-company/angular`

> **Language:** **English** | [Español](./THEMING_AND_MEDIA_ARCHITECTURE.es.md)

---

## 1. Real-Time Styles & Theming (Development + Production)

### Architectural Rule
- **Compile-time processing:** `.css` and `.scss` files are processed exclusively at build time by Angular / Sass. The library never reads CSS or SCSS files from disk at runtime.
- **Runtime customization:** Every visual property in `@co-company/angular` resolves through **CSS Custom Properties** (`--co-*` and `--co-player-*`) with safe fallback defaults.

### Consumer Projects (CSS & SCSS)
- **CSS consumers** import `@co-company/angular/styles/tokens.css` once in `angular.json` or `styles.css`, and override any token in `:root`, `[data-theme="dark"]`, or a component wrapper selector.
- **SCSS consumers** `@use '@co-company/angular/styles/theming' as co;` and call `@include co.theme(...)`, `@include co.adaptive-theme(...)`, or `@include co.dark-theme(...)`.
- Because Angular Dev Server (`@angular/build:dev-server`) has **HMR enabled**, editing a consumer's `styles.css` or `styles.scss` updates CSS Custom Properties instantaneously in the browser **without rebuilding `@co-company/angular`**.
- In **production**, overriding CSS Custom Properties (e.g., per-tenant branding, light/dark toggle, or runtime theme switching) takes effect immediately with zero library rebuilds.

### Library Development Workflow (`showcase` App)
- `packages/angular/showcase` is a lightweight standalone Angular application configured with `@angular/build:application` + `@angular/build:dev-server` (`hmr: true`).
- `showcase/tsconfig.app.json` maps `@co-company/angular/*` directly to the library's secondary entry point sources so editing any component, template, or SCSS/CSS token triggers instant Angular HMR.
- To verify compiled APF output continuously alongside an external consumer app, run `npm run watch` (`ng-packagr --watch`) in `packages/angular`.

---

## 2. Smart Audio & Video Player Architecture

Both `CoAudioPlayerComponent` (`@co-company/angular/components/audio`) and `CoVideoPlayerComponent` (`@co-company/angular/components/video`) share **`MediaPlaybackCore`** (`@co-company/angular/media`), strictly separating three orthogonal concepts:

```text
PlaybackModeConfig ('auto' | 'vod' | 'live' | 'live-dvr')
        │  Multi-signal detection (source hints, manifest/adapter metadata, duration, seekable range)
        ▼
  PlaybackMode ('vod' | 'live' | 'live-dvr')
        │  What kind of media is playing
        ▼
  PlaybackState ('idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error' | 'reconnecting')
        │  What the player is currently doing (real DOM/adapter events)
        ▼
  PlaybackCapabilities (canPlay, canPause, canStop, canSeek, canGoLive, canChangePlaybackRate,
                        hasTimeline, hasDuration, hasDvrWindow, hasVolumeControl,
                        hasFullscreen, hasSubtitles, hasQualitySelection)
        │  What operations the active source truly supports (updated dynamically)
        ▼
  Adaptive UI Controls (never renders unsupported buttons, fake durations, or fake seek bars)
```

### Mode Behavior Matrix

| Mode | Timeline | Duration | Pause / Seek | Go Live | Playback Rate |
| --- | --- | --- | --- | --- | --- |
| **VOD** | Shown | Finite (`Temporal.Duration`) | Allowed | Hidden | Allowed |
| **LIVE** (no DVR) | Hidden | Hidden (never faked) | Only if source supports (`canPause=false` hides Pause) | Hidden | Hidden |
| **LIVE-DVR** | Shown (DVR window) | Hidden (shows `LIVE` edge + `-MM:SS` offset) | Allowed within seekable DVR window | Shown when behind live edge | Hidden |

### Pluggable Protocol Adapters
- Built-in zero-dependency adapters: `NativeHtml5Adapter` (MP4, WebM, MP3, AAC, WAV, native Safari HLS, Icecast) and `WebRtcWhepAdapter` (low-latency WebRTC WHEP live audio/video).
- Optional peer adapters: `createHlsJsAdapter()` (`hls.js`) and `createShakaAdapter()` (`shaka-player` for MPEG-DASH / Multi-DRM). Dynamic imports are lazy and optional.
- Every emitted event (`play`, `pause`, `ended`, `timeupdate`, `durationchange`, `buffering`, `error`, `sourcechange`, `modechange`, `capabilitieschange`, `liveedge`, `reconnecting`, `reconnected`) carries a `Temporal.Instant` timestamp, and all playback durations/offsets use `Temporal.Duration`.
