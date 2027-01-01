> **Language:** **English** | [Español](./playback-core.es.md) · [Package README](../../README.md)

# Media Playback Core (`@co-company/angular/media`)

```ts
import {
  // Core engine & options
  MediaPlaybackCore,
  type MediaLiveOptions,
  type MediaPlaybackCoreOptions,
  // Adapters & options
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createShakaAdapter,
  createMpegTsAdapter,
  type WebRtcWhepAdapterOptions,
  type HlsJsAdapterOptions,
  type ShakaAdapterOptions,
  type MpegTsAdapterOptions,
  // Format registry & YouTube helpers
  SUPPORTED_MEDIA_FORMATS,
  parseYouTubeUrl,
  buildYouTubeEmbedUrl,
  detectMediaFormat,
  getBrowserPlayability,
  describeMediaError,
  type MediaContainerFamily,
  type MediaFormatDescriptor,
  type YouTubeSourceInfo,
  // Shared types & mode detection
  createIdleCapabilities,
  detectPlaybackModeAndCapabilities,
  type PlaybackMode,
  type PlaybackModeConfig,
  type PlaybackState,
  type PlaybackCapabilities,
  type MediaProtocolHint,
  type MediaSubtitleTrack,
  type MediaQualityLevel,
  type MediaDrmConfig,
  type MediaSource,
  type CoAudioPlaylistItem,
  type CoVideoPlaylistItemStatus,
  type CoVideoPlaylistItem,
  type CoPlayerLabels,
  type AdapterStreamMetadata,
  type MediaPlaybackSnapshot,
  type MediaPlaybackEventName,
  type MediaPlaybackEvent,
  type MediaProtocolAdapterHooks,
  type MediaProtocolAdapter,
  type ModeDetectionInput,
  type ModeDetectionResult,
} from '@co-company/angular/media';
```

`@co-company/angular/media` is the framework-level playback engine, format registry, protocol adapter layer, and shared TypeScript contract powering both `CoAudioPlayerComponent` and `CoVideoPlayerComponent`. It separates requested playback mode (`'auto' | 'vod' | 'live' | 'live-dvr'`), detected runtime mode, playback lifecycle state, and real capabilities so UI chrome never assumes a live stream supports pause, seek, or DVR.

All timestamps, playback positions, durations, DVR windows, and live-edge offsets in `MediaPlaybackSnapshot` and `MediaPlaybackEvent` use TC39 `Temporal` (`Temporal.Instant` and `Temporal.Duration`).

### When to use it
- Building custom Angular audio/video UIs on top of `MediaPlaybackCore` without adopting the prebuilt player templates.
- Registering optional adaptive/DRM protocol adapters (`hls.js`, `shaka-player`, `mpegts.js`) or writing your own `MediaProtocolAdapter`.
- Sharing typed `MediaSource`, `CoAudioPlaylistItem`, `CoVideoPlaylistItem`, and `CoPlayerLabels` models across services, resolvers, and player components.
- Detecting media containers/protocols, validating YouTube URLs, building privacy-enhanced YouTube embed URLs, or translating native `MediaError` instances into actionable messages.

---

## API Reference

### Exported Symbols Overview

| Symbol | Kind | Source File | Description |
| --- | --- | --- | --- |
| `PlaybackMode` | `type` | `types.ts` | `'vod' \| 'live' \| 'live-dvr'` |
| `PlaybackModeConfig` | `type` | `types.ts` | `'auto' \| PlaybackMode` |
| `PlaybackState` | `type` | `types.ts` | Lifecycle state union (`'idle'` through `'reconnecting'`). |
| `PlaybackCapabilities` | `interface` | `types.ts` | Runtime boolean flags describing supported controls and timeline features. |
| `MediaProtocolHint` | `type` | `types.ts` | Explicit protocol hint (`'native'`, `'hls'`, `'dash'`, `'webrtc'`, `'icecast'`, `'mpegts'`, `'flv'`, `'youtube'`). |
| `MediaSubtitleTrack` | `interface` | `types.ts` | Subtitle/caption track metadata. |
| `MediaQualityLevel` | `interface` | `types.ts` | Adaptive bitrate variant level descriptor. |
| `MediaDrmConfig` | `interface` | `types.ts` | EME / Multi-DRM license servers, advanced config, and headers. |
| `MediaSource` | `interface` | `types.ts` | Complete media source definition with optional fallback, headers, DRM, and URL transform. |
| `CoAudioPlaylistItem` | `interface` | `types.ts` | Audio playlist queue item wrapping a `MediaSource`. |
| `CoVideoPlaylistItemStatus` | `type` | `types.ts` | Runtime status for video playlist items. |
| `CoVideoPlaylistItem` | `interface` | `types.ts` | Video playlist queue item with optional `healthCheckUrl`. |
| `CoPlayerLabels` | `interface` | `types.ts` | Optional i18n label overrides shared across audio/video players. |
| `AdapterStreamMetadata` | `interface` | `types.ts` | Dynamic metadata reported by a `MediaProtocolAdapter`. |
| `MediaPlaybackSnapshot` | `interface` | `types.ts` | Reactive read-only playback state snapshot using `Temporal`. |
| `MediaPlaybackEventName` | `type` | `types.ts` | Union of 17 playback event names emitted by `MediaPlaybackCore`. |
| `MediaPlaybackEvent<TPayload>` | `interface` | `types.ts` | Typed event envelope with `type`, `timestamp: Temporal.Instant`, and `payload`. |
| `MediaProtocolAdapterHooks` | `interface` | `types.ts` | Callback hooks supplied to `adapter.attach()`. |
| `MediaProtocolAdapter` | `interface` | `types.ts` | Pluggable protocol adapter contract. |
| `ModeDetectionInput` | `interface` | `types.ts` | Pure input object for `detectPlaybackModeAndCapabilities()`. |
| `ModeDetectionResult` | `interface` | `types.ts` | `{ detectedMode, capabilities }` output. |
| `createIdleCapabilities` | `function` | `types.ts` | Returns default idle `PlaybackCapabilities` for `'audio'` or `'video'`. |
| `detectPlaybackModeAndCapabilities` | `function` | `types.ts` | Pure multi-signal detector computing `PlaybackMode` and `PlaybackCapabilities`. |
| `MediaContainerFamily` | `type` | `format-registry.ts` | Recognized container/protocol family union (21 values including `'unknown'`). |
| `MediaFormatDescriptor` | `interface` | `format-registry.ts` | Format metadata entry in `SUPPORTED_MEDIA_FORMATS`. |
| `YouTubeSourceInfo` | `interface` | `format-registry.ts` | Parsed YouTube URL metadata (`videoId`, `listId`, `startSeconds`, `isLiveUrl`). |
| `SUPPORTED_MEDIA_FORMATS` | `const` | `format-registry.ts` | Readonly array of 20 recognized container and protocol descriptors. |
| `parseYouTubeUrl` | `function` | `format-registry.ts` | Parses and validates standard YouTube URLs. |
| `buildYouTubeEmbedUrl` | `function` | `format-registry.ts` | Builds an official YouTube (default `youtube-nocookie.com`) embed URL. |
| `detectMediaFormat` | `function` | `format-registry.ts` | Resolves `MediaFormatDescriptor` from protocol hint, YouTube URL, MIME type, or extension. |
| `getBrowserPlayability` | `function` | `format-registry.ts` | Queries `HTMLMediaElement.canPlayType()` against a format's probe MIME list. |
| `describeMediaError` | `function` | `format-registry.ts` | Formats an actionable error message from a `MediaError` and `MediaSource`. |
| `NativeHtml5Adapter` | `class` | `adapters.ts` | Zero-dependency HTML5 native playback adapter. |
| `WebRtcWhepAdapterOptions` | `interface` | `adapters.ts` | Options for `WebRtcWhepAdapter`. |
| `WebRtcWhepAdapter` | `class` | `adapters.ts` | Zero-dependency WebRTC WHEP playback adapter using `RTCPeerConnection`. |
| `HlsJsAdapterOptions` | `interface` | `adapters.ts` | Options for `createHlsJsAdapter()`. |
| `createHlsJsAdapter` | `function` | `adapters.ts` | Optional pluggable `hls.js` adapter factory. |
| `ShakaAdapterOptions` | `interface` | `adapters.ts` | Options for `createShakaAdapter()`. |
| `createShakaAdapter` | `function` | `adapters.ts` | Optional pluggable `shaka-player` adapter factory for DASH & Multi-DRM. |
| `MpegTsAdapterOptions` | `interface` | `adapters.ts` | Options for `createMpegTsAdapter()`. |
| `createMpegTsAdapter` | `function` | `adapters.ts` | Optional pluggable `mpegts.js` adapter factory for MPEG-TS & FLV. |
| `MediaLiveOptions` | `interface` | `playback-core.ts` | Live/DVR thresholds, reconnection backoff, and autoplay mute fallback options. |
| `MediaPlaybackCoreOptions` | `interface` | `playback-core.ts` | Constructor options for `MediaPlaybackCore`. |
| `MediaPlaybackCore` | `class` | `playback-core.ts` | Signal-backed playback orchestrator with fallback and auto-reconnection. |

---

### Core Types & Contracts (`types.ts`)

#### Union Types

| Type | Definition |
| --- | --- |
| `PlaybackMode` | `'vod' \| 'live' \| 'live-dvr'` |
| `PlaybackModeConfig` | `'auto' \| PlaybackMode` |
| `PlaybackState` | `'idle' \| 'loading' \| 'ready' \| 'playing' \| 'paused' \| 'buffering' \| 'ended' \| 'error' \| 'reconnecting'` |
| `MediaProtocolHint` | `'native' \| 'hls' \| 'dash' \| 'webrtc' \| 'icecast' \| 'mpegts' \| 'flv' \| 'youtube'` |
| `CoVideoPlaylistItemStatus` | `'idle' \| 'playing' \| 'played' \| 'live-online' \| 'live-offline' \| 'error'` |
| `MediaPlaybackEventName` | `'play' \| 'pause' \| 'ended' \| 'timeupdate' \| 'durationchange' \| 'buffering' \| 'error' \| 'sourcechange' \| 'modechange' \| 'statechange' \| 'capabilitieschange' \| 'liveedge' \| 'reconnecting' \| 'reconnected' \| 'protocolchange' \| 'streamdrop' \| 'automuted'` |

#### `PlaybackCapabilities`

| Property | Type | Description |
| --- | --- | --- |
| `canPlay` | `boolean` | Play action is currently available. |
| `canPause` | `boolean` | Pause action is permitted by mode/source/adapter. |
| `canStop` | `boolean` | Stop action is available. |
| `canSeek` | `boolean` | Timeline seeking is supported. |
| `canGoLive` | `boolean` | Jump-to-live-edge action is available (`live-dvr` mode). |
| `canChangePlaybackRate` | `boolean` | Playback speed adjustment is supported. |
| `hasTimeline` | `boolean` | Scrubber/timeline UI should be rendered. |
| `hasDuration` | `boolean` | Finite total duration is known. |
| `hasDvrWindow` | `boolean` | Live stream exposes a seekable DVR window. |
| `hasVolumeControl` | `boolean` | Volume/mute controls should be shown (`true` by default). |
| `hasFullscreen` | `boolean` | Fullscreen is supported (only for `'video'` when `fullscreenSupported` is `true`). |
| `hasSubtitles` | `boolean` | At least one valid subtitle or caption track is available. |
| `hasQualitySelection` | `boolean` | More than one quality level is reported by the adapter (`qualities.length > 1`). |

#### `MediaSource`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `src` | `string` | Yes | Media URL (HTTP(S), blob URL, WHEP endpoint, or YouTube URL). |
| `mimeType` | `string` | No | Optional MIME type hint (e.g. `'video/mp4'`, `'application/vnd.apple.mpegurl'`). |
| `protocol` | `MediaProtocolHint` | No | Explicit protocol override bypassing MIME/extension detection. |
| `mode` | `PlaybackModeConfig` | No | Per-source playback mode override (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `isLive` | `boolean` | No | Hints whether the source is a live broadcast. |
| `dvrWindowSeconds` | `number` | No | Declared DVR seekable window length in seconds. |
| `allowPause` | `boolean` | No | Overrides default pause capability. |
| `allowSeek` | `boolean` | No | Overrides default seek capability. |
| `allowFallbackOnError` | `boolean` | No | When `false`, stops `loadSources()` from trying subsequent candidates after this source fails. |
| `title` | `string` | No | Display title fallback when player `[title]` is not set. |
| `posterUrl` | `string` | No | Poster image URL fallback for `<video>`. |
| `subtitles` | `readonly MediaSubtitleTrack[]` | No | External WebVTT subtitle tracks rendered as `<track>` elements. |
| `headers` | `Readonly<Record<string, string>>` | No | Extra HTTP headers (sent by `WebRtcWhepAdapter` on signaling `POST`). |
| `drm` | `MediaDrmConfig` | No | Multi-DRM configuration (forces handling via `createShakaAdapter`). |
| `transformUrl` | `(url: string) => string` | No | Dynamic URL transformer applied to master, sub-playlist, and segment requests. |
| `fallbackSrc` | `string` | No | Optional fallback URL (e.g. server-remuxed MP4) loaded automatically on native `<video>`/`<audio>` `error`. |

#### `MediaSubtitleTrack`, `MediaQualityLevel`, & `MediaDrmConfig`

| Interface | Property | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `MediaSubtitleTrack` | `id` | `string` | Yes | Unique track identifier. |
| `MediaSubtitleTrack` | `label` | `string` | Yes | Human-readable label shown by the browser/UI. |
| `MediaSubtitleTrack` | `language` | `string` | Yes | BCP 47 language code (`srclang`). |
| `MediaSubtitleTrack` | `src` | `string` | No | Track file URL (WebVTT). |
| `MediaSubtitleTrack` | `default` | `boolean` | No | Marks track as default. |
| `MediaQualityLevel` | `id` | `string` | Yes | Identifier (`'auto'` or level/track ID string). |
| `MediaQualityLevel` | `label` | `string` | Yes | Display label (e.g. `'Auto'`, `'1080p'`, `'Level 1'`). |
| `MediaQualityLevel` | `height` | `number` | No | Vertical video resolution in pixels. |
| `MediaQualityLevel` | `bitrate` | `number` | No | Variant bitrate/bandwidth in bits per second. |
| `MediaDrmConfig` | `servers` | `Readonly<Record<string, string>>` | Yes | Map of DRM key-system IDs to license server URLs. |
| `MediaDrmConfig` | `advanced` | `Readonly<Record<string, Readonly<Record<string, unknown>>>>` | No | Advanced per-key-system Shaka DRM config. |
| `MediaDrmConfig` | `licenseHeaders` | `Readonly<Record<string, string>> \| (() => Readonly<Record<string, string>>)` | No | Static headers or dynamic header factory injected on `LICENSE` requests. |

#### Playlist & i18n Interfaces

| Interface | Property | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `CoAudioPlaylistItem` | `id` | `string` | Yes | Unique audio item ID. |
| `CoAudioPlaylistItem` | `title` | `string` | Yes | Track title. |
| `CoAudioPlaylistItem` | `subtitle` | `string` | No | Artist, album, or subtitle text. |
| `CoAudioPlaylistItem` | `artworkUrl` | `string` | No | Track cover image URL. |
| `CoAudioPlaylistItem` | `durationLabel` | `string` | No | Formatted duration displayed in the queue row. |
| `CoAudioPlaylistItem` | `source` | `MediaSource` | Yes | Media source configuration. |
| `CoAudioPlaylistItem` | `played` | `boolean` | No | Pre-seeds item as already played. |
| `CoVideoPlaylistItem` | `id` | `string` | Yes | Unique video item ID. |
| `CoVideoPlaylistItem` | `title` | `string` | Yes | Video title. |
| `CoVideoPlaylistItem` | `subtitle` | `string` | No | Optional subtitle text. |
| `CoVideoPlaylistItem` | `thumbnailUrl` | `string` | No | Optional thumbnail image URL. |
| `CoVideoPlaylistItem` | `durationLabel` | `string` | No | Formatted duration displayed in the queue row. |
| `CoVideoPlaylistItem` | `source` | `MediaSource` | Yes | Media source configuration. |
| `CoVideoPlaylistItem` | `healthCheckUrl` | `string` | No | Optional probe URL checked before re-including a LIVE item during repeat cycles. |

`CoPlayerLabels` contains all optional `readonly string` overrides: `live`, `liveDvr`, `buffering`, `reconnecting`, `play`, `pause`, `pauseDisabled`, `stop`, `rewind`, `forward`, `previous`, `next`, `shuffle`, `repeat`, `goLive`, `mute`, `unmute`, `volume`, `playbackSpeed`, `subtitlesEnable`, `subtitlesDisable`, `subtitlesUnavailable`, `quality`, `fullscreenEnter`, `fullscreenExit`, `expandToBar`, `collapseToCard`, `pinBar`, `unpinBar`, `playlist`, `playlistEmpty`, `played`, `moveUp`, `moveDown`, `removeItem`, `position`.

#### `AdapterStreamMetadata`, `MediaPlaybackSnapshot`, `MediaPlaybackEvent`, & Adapter Contracts

| Interface | Key Properties |
| --- | --- |
| `AdapterStreamMetadata` | `protocolLabel?`, `isLive?`, `dvrWindowSeconds?`, `supportsPause?`, `supportsSeek?`, `supportsRateChange?`, `qualities?`, `liveSyncPositionSeconds?` |
| `MediaPlaybackSnapshot` | `mediaKind`, `requestedMode`, `detectedMode`, `state`, `capabilities`, `currentTimeSeconds`, `currentTime: Temporal.Duration`, `bufferedEndSeconds`, `durationSeconds: number \| null`, `duration: Temporal.Duration \| null`, `seekableStartSeconds`, `seekableEndSeconds`, `dvrWindow: Temporal.Duration \| null`, `liveEdgeOffsetSeconds: number \| null`, `liveEdgeOffset: Temporal.Duration \| null`, `isAtLiveEdge`, `playbackRate`, `volume`, `muted`, `protocolLabel`, `qualities`, `activeQualityId`, `errorMessage: string \| null`, `reconnectAttempt`, `updatedAt: Temporal.Instant` |
| `MediaPlaybackEvent<TPayload = unknown>` | `readonly type: MediaPlaybackEventName`, `readonly timestamp: Temporal.Instant`, `readonly payload: TPayload` |
| `MediaProtocolAdapterHooks` | `onMetadata(meta: AdapterStreamMetadata): void`, `onBuffering(buffering: boolean): void`, `onError(message: string, recoverable: boolean): void` |
| `MediaProtocolAdapter` | `readonly name: string`, `canHandle(source, mediaEl): boolean`, `attach(mediaEl, source, hooks): Promise<void>`, `setQuality?(qualityId: string): void`, `seekToLive?(mediaEl): void`, `detach(mediaEl): void` |

#### `ModeDetectionInput`, `ModeDetectionResult`, & Pure Functions

| Symbol | Signature | Behavior |
| --- | --- | --- |
| `createIdleCapabilities` | `(mediaKind: 'audio' \| 'video') => PlaybackCapabilities` | Returns all playback flags `false`, except `hasVolumeControl: true` and `hasFullscreen: mediaKind === 'video'`. |
| `detectPlaybackModeAndCapabilities` | `(input: ModeDetectionInput) => ModeDetectionResult` | Resolves `detectedMode` in order: `requestedMode` (if not `'auto'`), `source.mode` (if not `'auto'`), adapter `isLive`, source `isLive`, protocol nature (`'webrtc'`/`'icecast'`), infinite duration, finite duration. Treats live streams with `effectiveDvrSeconds >= minDvrWindowSeconds` (default `15`) as `'live-dvr'`, otherwise pure `'live'`. |

`ModeDetectionInput` fields: `mediaKind`, `requestedMode`, `source: MediaSource | null`, `adapterMeta`, `mediaDuration`, `seekableStart`, `seekableEnd`, `hasSubtitles`, `fullscreenSupported`, `minDvrWindowSeconds?` (default `15`).

`ModeDetectionResult` fields: `detectedMode: PlaybackMode`, `capabilities: PlaybackCapabilities`.

---

### Format Registry & YouTube Helpers (`format-registry.ts`)

| Symbol | Signature / Type | Description |
| --- | --- | --- |
| `MediaContainerFamily` | `'mp4' \| 'webm' \| 'mkv' \| 'mov' \| 'ogg' \| '3gp' \| 'mpeg-ts' \| 'flv' \| 'avi' \| 'wmv' \| 'hls' \| 'dash' \| 'webrtc' \| 'icecast' \| 'youtube' \| 'mp3' \| 'aac' \| 'wav' \| 'flac' \| 'opus' \| 'unknown'` | Container/protocol family identifier. |
| `MediaFormatDescriptor` | `{ family, label, kind: 'video' \| 'audio' \| 'adaptive', extensions, mimeTypes, probeMimeTypes, requiresAdapter: 'none' \| 'hls' \| 'dash' \| 'webrtc' \| 'mpegts' \| 'youtube' \| 'server-remux' }` | Metadata descriptor for a supported media format. |
| `YouTubeSourceInfo` | `{ readonly videoId: string; readonly listId?: string; readonly startSeconds?: number; readonly isLiveUrl: boolean }` | Validated YouTube video/playlist/live reference (`videoId` matches `/^[A-Za-z0-9_-]{11}$/`). |
| `SUPPORTED_MEDIA_FORMATS` | `readonly MediaFormatDescriptor[]` | Registry of 20 formats: `hls`, `dash`, `webrtc`, `icecast`, `youtube`, `mp4`, `webm`, `mkv`, `mov`, `ogg`, `3gp`, `mpeg-ts`, `flv`, `avi`, `wmv`, `mp3`, `aac`, `wav`, `flac`, `opus`. |
| `parseYouTubeUrl` | `(rawUrl: string) => YouTubeSourceInfo \| null` | Parses `watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`, `v/`, `m.youtube.com`, `music.youtube.com`, and `youtube-nocookie.com`. Supports numeric and `1h2m3s` timestamps via `t` or `start`. |
| `buildYouTubeEmbedUrl` | `(info: YouTubeSourceInfo, options?: { autoplay?; muted?; controls?; privacyEnhanced?; origin? }) => string` | Uses `https://www.youtube-nocookie.com` unless `privacyEnhanced === false`. Always sets `rel=0`, `modestbranding=1`, `playsinline=1`, `enablejsapi=1`. |
| `detectMediaFormat` | `(source: Pick<MediaSource, 'src' \| 'mimeType' \| 'protocol'>) => MediaFormatDescriptor` | Detection priority: `protocol` hint → YouTube URL → `mimeType` → `/whep` path suffix → file extension → `'unknown'` (`HTML5 Media`). |
| `getBrowserPlayability` | `(mediaEl: HTMLMediaElement, format: MediaFormatDescriptor) => 'probably' \| 'maybe' \| ''` | Returns the strongest `canPlayType()` result across `format.probeMimeTypes`. |
| `describeMediaError` | `(error: MediaError \| null \| undefined, source: MediaSource \| null) => string` | Returns `error.message` if present, otherwise maps codes `1` (aborted), `2` (network), `3` (decode failure), `4` (unsupported container/codec, with tailored guidance for MKV/AVI/WMV and MPEG-TS/FLV). |

---

### Protocol Adapters (`adapters.ts`)

| Adapter / Factory | `name` | Options | `canHandle()` Criteria | Thrown Errors / Notes |
| --- | --- | --- | --- | --- |
| `NativeHtml5Adapter` | `'native-html5'` | *(none)* | No DRM, not WebRTC/DASH/MPEG-TS/FLV/YouTube; HLS only if `mediaEl.canPlayType('application/vnd.apple.mpegurl')` is truthy. | Zero-dependency. Handles Icecast (`isLive: true, supportsPause: false, supportsSeek: false`) and native Safari HLS. |
| `WebRtcWhepAdapter` | `'webrtc-whep'` | `WebRtcWhepAdapterOptions`: `includeVideo: boolean`, `trackTimeoutMs?: number` (default `7500`) | Format family is `'webrtc'` and `typeof RTCPeerConnection !== 'undefined'`. | Throws `Error('WHEP signaling failed (HTTP <status>).')` on non-OK signaling response. Emits recoverable error `'WebRTC connection interrupted.'` on disconnect/failure or `'WebRTC media track timeout.'` after watchdog expires. |
| `createHlsJsAdapter` | `'hls.js'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| HlsJsAdapterOptions` (`loader?`, `transformUrl?`) | `!source.drm` and format family is `'hls'`. | Dynamically imports `'hls.js'` via optional peer if no `loader` is provided. Throws `Error('HLS playback is not supported in this browser.')` when `Hls.isSupported()` is false. Reports `'HLS DVR'`, `'HLS Live'`, or `'HLS VOD'`, qualities, and `seekToLive()`. |
| `createShakaAdapter` | `'shaka-dash'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| ShakaAdapterOptions` (`loader?`, `transformUrl?`) | Format family is `'dash'` or `Boolean(source.drm)`. | Dynamically imports `'shaka-player'` if no `loader` is provided. Throws `Error('Protected MPEG-DASH / EME playback is not supported in this browser.')` when unsupported. Injects `licenseHeaders` on `LICENSE` requests and `transformUrl` on `MANIFEST`/`SEGMENT` requests. Reports DRM error as **non-recoverable**. |
| `createMpegTsAdapter` | `'mpegts.js'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| MpegTsAdapterOptions` (`loader?`, `transformUrl?`) | `!source.drm` and format family is `'mpeg-ts'` or `'flv'`. | Dynamically imports `'mpegts.js'` if no `loader` is provided. Throws `Error('MPEG-TS / FLV playback is not supported in this browser.')` when unsupported. Uses `enableWorker: true` and `enableStashBuffer: !isLive`. |

> [!NOTE]
> All three optional adapter factories (`createHlsJsAdapter`, `createShakaAdapter`, `createMpegTsAdapter`) accept either a loader function directly or an options object `{ loader, transformUrl }`. Passing a static/dynamic `loader` keeps bundler resolution explicit (e.g. `() => import('hls.js')`).

---

### `MediaPlaybackCore` (`playback-core.ts`)

#### Constructor Options

| Interface | Option | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `MediaLiveOptions` | `maxReconnectAttempts` | `number` | `4` | Maximum automatic reconnection attempts for recoverable errors. |
| `MediaLiveOptions` | `reconnectBaseDelayMs` | `number` | `1500` | Base delay in ms for exponential backoff (`base * 2^(attempt - 1)`). |
| `MediaLiveOptions` | `liveEdgeThresholdSeconds` | `number` | `6` | Seconds from live edge considered "at live edge" in `live-dvr` mode. |
| `MediaLiveOptions` | `minDvrWindowSeconds` | `number` | `15` | Minimum seekable span (s) required to classify a live stream as `'live-dvr'`. |
| `MediaLiveOptions` | `mutedFallbackOnAutoplay` | `boolean` | `true` for `'video'`, `false` for `'audio'` | Retries `play()` muted if unmuted autoplay is rejected by browser policy, emitting `'automuted'`. |
| `MediaPlaybackCoreOptions` | `mediaKind` | `'audio' \| 'video'` | *(required)* | Target media element kind. |
| `MediaPlaybackCoreOptions` | `adapters` | `readonly MediaProtocolAdapter[]` | `[WebRtcWhepAdapter, NativeHtml5Adapter]` | Ordered adapter registry. First adapter where `canHandle()` returns `true` wins. |
| `MediaPlaybackCoreOptions` | `onEvent` | `(event: MediaPlaybackEvent) => void` | `undefined` | Optional event callback invoked on every playback event. |

#### Public Properties & Methods

| Member | Signature | Description |
| --- | --- | --- |
| `snapshot` | `readonly Signal<MediaPlaybackSnapshot>` | Read-only Angular Signal updated on every state, capability, time, or metadata change. |
| `setAdapters` | `(adapters?: readonly MediaProtocolAdapter[]) => void` | Replaces adapter list for subsequent `load()` / `loadSources()` calls. Passing empty/undefined restores defaults. |
| `configureLiveOptions` | `(options?: MediaLiveOptions) => void` | Updates live/DVR thresholds at runtime (clamps `maxReconnectAttempts >= 0`, `reconnectBaseDelayMs >= 100`, `liveEdgeThresholdSeconds >= 1`, `minDvrWindowSeconds >= 1`). |
| `attachElement` | `(mediaEl: HTMLMediaElement) => void` | Binds DOM media and `textTracks` listeners to the given `<audio>` or `<video>` element. |
| `load` | `(source: MediaSource \| null, options?: { mode?; autoplay?; isReconnect? }) => Promise<void>` | Convenience wrapper calling `loadSources(source ? [source] : [], options)`. |
| `loadSources` | `(sources: readonly MediaSource[], options?: { mode?; autoplay?; isReconnect? }) => Promise<void>` | Loads ordered candidate sources with automatic fallback on attach failure unless `candidate.allowFallbackOnError === false`. |
| `reload` | `() => Promise<void>` | Reloads the active candidate source list from scratch. |
| `setMode` | `(mode: PlaybackModeConfig) => void` | Updates requested mode and recomputes capabilities. |
| `play` | `(options?: { allowMutedFallback?: boolean }) => Promise<boolean>` | Starts playback; retries muted if `allowMutedFallback` is true and emits `'automuted'`. |
| `pause` | `() => void` | Pauses playback when `capabilities.canPause` is `true`. |
| `stop` | `() => void` | Pauses and seeks back to `seekableStartSeconds` when seekable, transitioning to `'ready'`. |
| `seek` | `(targetSeconds: number) => void` | Clamps and seeks within the active seekable/duration range when `capabilities.canSeek` is `true`. |
| `seekBy` | `(deltaSeconds: number) => void` | Relative seek from `currentTimeSeconds`. |
| `goLive` | `() => void` | Uses `adapter.seekToLive()` or jumps to `seekableEndSeconds`, then calls `play()`. |
| `setPlaybackRate` | `(rate: number) => void` | Clamps playback rate to `[0.5, 2]` when `capabilities.canChangePlaybackRate` is `true`. |
| `setVolume` | `(volume: number) => void` | Clamps volume to `[0, 1]` and auto-mutes when `volume === 0`. |
| `setMuted` | `(muted: boolean) => void` | Updates element muted state and snapshot. |
| `setQuality` | `(qualityId: string) => void` | Delegates quality selection to active adapter when `capabilities.hasQualitySelection` is `true`. |
| `refreshCapabilities` | `() => void` | Re-runs mode/capability detection immediately (useful after track load/error). |
| `detachElement` | `() => void` | Clears reconnect timers, unbinds DOM listeners, and detaches active adapter. |
| `destroy` | `() => void` | Invalidates pending async loads and calls `detachElement()`. |

---

## Examples

### 1. Quick Start — Using `MediaPlaybackCore` with a Custom `<audio>` Element

```ts
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import {
  MediaPlaybackCore,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-minimal-deck',
  standalone: true,
  template: `
    <audio #audioEl preload="metadata"></audio>
    <p>State: {{ core.snapshot().state }} · Mode: {{ core.snapshot().detectedMode }}</p>
    <p>Elapsed: {{ core.snapshot().currentTime.toString() }}</p>
    <button type="button" (click)="core.play()">Play</button>
    @if (core.snapshot().capabilities.canPause) {
      <button type="button" (click)="core.pause()">Pause</button>
    }
  `,
})
export class MinimalDeckComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly audioEl = viewChild.required<ElementRef<HTMLAudioElement>>('audioEl');

  readonly core = new MediaPlaybackCore({
    mediaKind: 'audio',
    onEvent: (event) => {
      // event.timestamp is a TC39 Temporal.Instant
      if (event.type === 'statechange') {
        console.info(`[${event.timestamp.toString()}] state ->`, event.payload);
      }
    },
  });

  private readonly episode: MediaSource = {
    src: 'https://cdn.example.com/podcasts/ep-42.mp3',
    mimeType: 'audio/mpeg',
    title: 'Architecture Deep Dive #42',
    mode: 'vod',
  };

  constructor() {
    // Wait for browser rendering so SSR never touches HTMLMediaElement
    afterNextRender(() => {
      this.core.attachElement(this.audioEl().nativeElement);
      void this.core.load(this.episode);
    });

    this.destroyRef.onDestroy(() => this.core.destroy());
  }
}
```

### 2. Optional Adapters, Multi-DRM, and Ordered Fallback (`WebRTC → HLS`)

```ts
import {
  MediaPlaybackCore,
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createMpegTsAdapter,
  createShakaAdapter,
  type MediaSource,
} from '@co-company/angular/media';

export function createEnterprisePlaybackCore(getAccessToken: () => string): MediaPlaybackCore {
  const withAuthToken = (url: string): string => {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}token=${encodeURIComponent(getAccessToken())}`;
  };

  return new MediaPlaybackCore({
    mediaKind: 'video',
    maxReconnectAttempts: 5,
    reconnectBaseDelayMs: 1200,
    liveEdgeThresholdSeconds: 5,
    minDvrWindowSeconds: 30,
    adapters: [
      new WebRtcWhepAdapter({ includeVideo: true, trackTimeoutMs: 6000 }),
      createShakaAdapter({
        loader: () => import('shaka-player'),
        transformUrl: withAuthToken,
      }),
      createHlsJsAdapter({
        loader: () => import('hls.js'),
        transformUrl: withAuthToken,
      }),
      createMpegTsAdapter({
        loader: () => import('mpegts.js'),
        transformUrl: withAuthToken,
      }),
      new NativeHtml5Adapter(),
    ],
  });
}

// Ordered failover: low-latency WHEP first, HLS DVR fallback second
export const liveBroadcastSources: readonly MediaSource[] = [
  {
    src: 'https://live.example.com/studio-a/whep',
    protocol: 'webrtc',
    mode: 'live',
    isLive: true,
    title: 'Studio A Feed',
  },
  {
    src: 'https://cdn.example.com/studio-a/master.m3u8',
    protocol: 'hls',
    mode: 'auto',
    isLive: true,
    dvrWindowSeconds: 1800,
    title: 'Studio A Feed (HLS Backup)',
  },
];

// Multi-DRM DASH source with dynamic license Authorization header
export const protectedMovieSource: MediaSource = {
  src: 'https://drm.example.com/assets/keynote/manifest.mpd',
  protocol: 'dash',
  mode: 'vod',
  drm: {
    servers: {
      'com.widevine.alpha': 'https://license.example.com/widevine',
    },
    licenseHeaders: () => ({
      Authorization: `Bearer ${sessionStorage.getItem('drm_jwt') ?? ''}`,
    }),
  },
};
```

### 3. Format Detection, YouTube Parsing, and Actionable Error Handling

```ts
import {
  SUPPORTED_MEDIA_FORMATS,
  buildYouTubeEmbedUrl,
  describeMediaError,
  detectMediaFormat,
  getBrowserPlayability,
  parseYouTubeUrl,
  type MediaSource,
} from '@co-company/angular/media';

// Parse YouTube URL and build a privacy-enhanced embed URL
const ytInfo = parseYouTubeUrl('https://youtu.be/dQw4w9WgXcQ?t=1m30s');
if (ytInfo) {
  // ytInfo = { videoId: 'dQw4w9WgXcQ', startSeconds: 90, isLiveUrl: false }
  const embedUrl = buildYouTubeEmbedUrl(ytInfo, {
    autoplay: false,
    muted: true,
    controls: true,
    privacyEnhanced: true,
    origin: 'https://app.example.com',
  });
  console.info('Embed URL:', embedUrl);
}

// Inspect format requirements and browser codec playability
export function inspectSourceCompatibility(
  mediaEl: HTMLMediaElement,
  source: MediaSource,
): { label: string; adapter: string; playability: 'probably' | 'maybe' | ''; totalRegistry: number } {
  const format = detectMediaFormat(source);
  return {
    label: format.label,
    adapter: format.requiresAdapter,
    playability: getBrowserPlayability(mediaEl, format),
    totalRegistry: SUPPORTED_MEDIA_FORMATS.length,
  };
}

// Convert browser MediaError to actionable UI feedback stamped with Temporal
export function logPlaybackFailure(
  error: MediaError | null,
  source: MediaSource,
): { message: string; occurredAt: Temporal.Instant } {
  return {
    message: describeMediaError(error, source),
    occurredAt: Temporal.Now.instant(),
  };
}
```

### 4. Pure Capability Detection & Writing a Custom `MediaProtocolAdapter`

```ts
import {
  detectPlaybackModeAndCapabilities,
  type MediaProtocolAdapter,
  type MediaProtocolAdapterHooks,
  type MediaSource,
} from '@co-company/angular/media';

// Unit-testable pure mode/capability check
const result = detectPlaybackModeAndCapabilities({
  mediaKind: 'video',
  requestedMode: 'auto',
  source: {
    src: 'https://cdn.example.com/event/live.m3u8',
    protocol: 'hls',
    isLive: true,
    dvrWindowSeconds: 900,
  },
  adapterMeta: { protocolLabel: 'HLS DVR', isLive: true, dvrWindowSeconds: 900 },
  mediaDuration: Number.POSITIVE_INFINITY,
  seekableStart: 0,
  seekableEnd: 900,
  hasSubtitles: true,
  fullscreenSupported: true,
  minDvrWindowSeconds: 15,
});
// result.detectedMode === 'live-dvr'
// result.capabilities.canGoLive === true, result.capabilities.hasDuration === false

// Minimal custom adapter skeleton
export function createSignedUrlAdapter(sign: (url: string) => Promise<string>): MediaProtocolAdapter {
  return {
    name: 'signed-http',
    canHandle: (source: MediaSource) => source.src.startsWith('signed://'),
    async attach(mediaEl: HTMLMediaElement, source: MediaSource, hooks: MediaProtocolAdapterHooks) {
      const signedUrl = await sign(source.src);
      hooks.onMetadata({ protocolLabel: 'Signed MP4', isLive: false });
      mediaEl.src = signedUrl;
      mediaEl.load();
    },
    detach(mediaEl: HTMLMediaElement) {
      mediaEl.removeAttribute('src');
      mediaEl.load();
    },
  };
}
```

> [!TIP]
> **SSR & Zoneless notes:** `MediaPlaybackCore` manages reactive state via Angular `signal()` and reads `document`, `RTCPeerConnection`, and `HTMLMediaElement` only inside browser methods (`attachElement`, `loadSources`, `recomputeMetricsAndCapabilities`). Always defer `attachElement()` / `load()` to `afterNextRender()` or guard with `isPlatformBrowser(inject(PLATFORM_ID))`.
